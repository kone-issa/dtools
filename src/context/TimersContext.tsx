import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useToast } from '@/context/ToastContext';
import { usePersistentState } from '@/hooks/usePersistentState';
import { createAlarmClock, type AlarmClock } from '@/lib/alarm';
import {
  notificationStatus as readNotificationStatus,
  requestNotificationPermission,
  showNotification,
  watchNotificationStatus,
  type NotificationStatus,
} from '@/lib/notifications';
import { hrefs } from '@/lib/routes';
import { isSoundId, playSound, primeAudio, startAlarmLoop, stopAlarmLoop, type SoundId } from '@/lib/sound';
import { readStorage, STORAGE_KEYS, storageKey } from '@/lib/storage';
import { formatCountdown, formatDurationWords, formatStopwatch } from '@/lib/timer-format';
import { setTitlePrefix } from '@/lib/title';
import {
  addCountdownTime,
  countdownRemaining,
  DEFAULT_COUNTDOWN,
  pauseCountdown,
  resetCountdown,
  sanitizeCountdown,
  setCountdownDuration,
  settleCountdown,
  startCountdown,
  type CountdownState,
} from '@/tools/countdown-timer/countdown';
import {
  applyFocusSettings,
  createFocusState,
  FOCUS_MODE_LABELS,
  focusRemaining,
  modeDuration,
  pauseFocus,
  resetFocusCycle,
  resetFocusSession,
  sanitizeFocusSettings,
  sanitizeFocusState,
  selectFocusMode,
  settleFocus,
  skipFocus,
  startFocus,
  type FocusCompletion,
  type FocusMode,
  type FocusSettings,
  type FocusState,
} from '@/tools/focus-timer/focus';
import {
  clearLaps,
  DEFAULT_STOPWATCH,
  pauseStopwatch,
  recordLap,
  resetStopwatch,
  sanitizeStopwatch,
  startStopwatch,
  stopwatchElapsed,
  type StopwatchState,
} from '@/tools/stopwatch/stopwatch';
import type { ToolId } from '@/types';

/**
 * Application-level timer service. The three Time Tools keep their state here,
 * not in their pages, so a timer keeps running while you use other tools and
 * there is only ever one instance of each. State is saved to localStorage
 * (timestamps and settings only) and restored after a reload.
 */

export interface TimerAlertSettings {
  sound: boolean;
  soundId: SoundId;
  /** 0–100. */
  volume: number;
  /** Ring again and again until stopped (off by default). */
  loop: boolean;
  notifications: boolean;
}

/** A finished timer whose alarm is ringing in a loop. */
export interface RingingAlarm {
  toolId: ToolId;
  title: string;
  body: string;
}

export interface TimerSettings {
  alerts: TimerAlertSettings;
  focus: FocusSettings;
}

interface TimersState {
  countdown: CountdownState;
  stopwatch: StopwatchState;
  focus: FocusState;
}

export const DEFAULT_ALERTS: TimerAlertSettings = { sound: true, soundId: 'chime', volume: 80, loop: false, notifications: false };

function sanitizeSettings(raw: unknown): TimerSettings {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const alerts = typeof source.alerts === 'object' && source.alerts !== null ? (source.alerts as Record<string, unknown>) : {};
  const volume = typeof alerts.volume === 'number' && Number.isFinite(alerts.volume) ? Math.round(Math.min(100, Math.max(0, alerts.volume))) : DEFAULT_ALERTS.volume;
  return {
    alerts: {
      sound: typeof alerts.sound === 'boolean' ? alerts.sound : DEFAULT_ALERTS.sound,
      soundId: isSoundId(alerts.soundId) ? alerts.soundId : DEFAULT_ALERTS.soundId,
      volume,
      loop: typeof alerts.loop === 'boolean' ? alerts.loop : DEFAULT_ALERTS.loop,
      notifications: typeof alerts.notifications === 'boolean' ? alerts.notifications : DEFAULT_ALERTS.notifications,
    },
    focus: sanitizeFocusSettings(source.focus),
  };
}

function sanitizeTimers(raw: unknown): TimersState {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const settings = sanitizeSettings(readStorage(STORAGE_KEYS.timerSettings));
  return {
    countdown: sanitizeCountdown(source.countdown),
    stopwatch: sanitizeStopwatch(source.stopwatch),
    focus: sanitizeFocusState(source.focus, settings.focus),
  };
}

/** Lets only one open tab announce a given completion. */
function claimAlert(key: string): boolean {
  try {
    const storeKey = storageKey(STORAGE_KEYS.timerAlert);
    if (window.localStorage.getItem(storeKey) === key) return false;
    window.localStorage.setItem(storeKey, key);
  } catch {
    // Storage unavailable: announce in this tab.
  }
  return true;
}

function describeFocusCompletion(completion: FocusCompletion, state: FocusState, settings: FocusSettings): { title: string; body: string } {
  const next = FOCUS_MODE_LABELS[completion.next].toLowerCase();
  const nextLength = formatDurationWords(modeDuration(completion.next, settings));
  if (completion.mode === 'focus') {
    return {
      title: 'Focus session complete',
      body: settings.autoStart ? `Your ${next} (${nextLength}) has started.` : `Time for a ${next} (${nextLength}).`,
    };
  }
  const session = `focus session ${state.completedInCycle + 1} of ${settings.sessionsBeforeLongBreak}`;
  return {
    title: 'Break is over',
    body: settings.autoStart ? `Your ${session} has started.` : `Ready for ${session}?`,
  };
}

interface TimersContextValue {
  countdown: CountdownState;
  stopwatch: StopwatchState;
  focus: FocusState;
  settings: TimerSettings;
  countdownActions: {
    start: () => void;
    pause: () => void;
    reset: () => void;
    setDuration: (ms: number) => void;
    addTime: (ms: number) => void;
  };
  stopwatchActions: {
    start: () => void;
    pause: () => void;
    reset: () => void;
    lap: () => void;
    clearLaps: () => void;
  };
  focusActions: {
    start: () => void;
    pause: () => void;
    reset: () => void;
    skip: () => void;
    selectMode: (mode: FocusMode) => void;
    resetCycle: () => void;
  };
  updateAlerts: (patch: Partial<TimerAlertSettings>) => void;
  updateFocusSettings: (patch: Partial<FocusSettings>) => void;
  previewSound: (id?: SoundId) => Promise<boolean>;
  notificationStatus: NotificationStatus;
  /** Turns notifications on, asking for permission first if needed. */
  enableNotifications: () => Promise<NotificationStatus>;
  resetAllTimers: () => void;
  /** The alarm currently ringing in a loop, if any. */
  ringing: RingingAlarm | null;
  stopAlarm: () => void;
}

const TimersContext = createContext<TimersContextValue | null>(null);

export function TimersProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [state, setState] = usePersistentState(STORAGE_KEYS.timers, sanitizeTimers);
  const [settings, setSettings] = usePersistentState(STORAGE_KEYS.timerSettings, sanitizeSettings);
  const [notifStatus, setNotifStatus] = useState<NotificationStatus>(readNotificationStatus);
  const [ringing, setRinging] = useState<RingingAlarm | null>(null);

  // Refs give event handlers (alarms, visibility, ticks) the latest values without re-subscribing.
  const stateRef = useRef(state);
  const settingsRef = useRef(settings);
  const toastRef = useRef(toast);
  const announced = useRef(new Set<string>());
  const loadedAt = useRef(Date.now());
  const clockRef = useRef<AlarmClock | null>(null);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  const commit = useCallback(
    (next: TimersState) => {
      stateRef.current = next;
      setState(next);
    },
    [setState],
  );

  const announce = useCallback((key: string, toolId: ToolId, title: string, body: string, missed: boolean) => {
    if (announced.current.has(key)) return;
    announced.current.add(key);
    const onToolPage = window.location.hash === hrefs.tool(toolId);
    if (missed) {
      // Ended while Dtools was closed: say so quietly instead of ringing late.
      toastRef.current(`${title} while Dtools was closed`, 'info');
      return;
    }
    if (!claimAlert(key)) return;
    const { alerts } = settingsRef.current;
    const looping = alerts.sound && alerts.loop;
    if (looping) {
      setRinging({ toolId, title, body });
      startAlarmLoop(alerts.soundId, alerts.volume, () => setRinging(null));
    } else if (alerts.sound) {
      void playSound(alerts.soundId, alerts.volume);
    }
    if (alerts.notifications) {
      showNotification(title, body, `dtools-${toolId}`, () => {
        stopAlarmLoop();
        window.location.hash = hrefs.tool(toolId);
      });
    }
    // The alarm banner already says it when the sound loops.
    if (!onToolPage && !looping) toastRef.current(`${title} - ${body}`, 'info');
  }, []);

  /** Completes every timer whose end time has passed. Safe to call at any time. */
  const settle = useCallback(() => {
    const now = Date.now();
    const current = stateRef.current;
    const focusSettings = settingsRef.current.focus;
    const countdown = settleCountdown(current.countdown, now);
    const focus = settleFocus(current.focus, focusSettings, now);
    if (!countdown.finished && !focus.completed.length) return;
    commit({ ...current, countdown: countdown.state, focus: focus.state });

    if (countdown.finished && countdown.state.finishedAt !== null) {
      const endedAt = countdown.state.finishedAt;
      announce(
        `countdown:${endedAt}`,
        'countdown-timer',
        "Time's up",
        `Your ${formatDurationWords(countdown.state.total)} countdown has finished.`,
        endedAt < loadedAt.current,
      );
    }
    const last = focus.completed.at(-1);
    if (last) {
      const { title, body } = describeFocusCompletion(last, focus.state, focusSettings);
      announce(`focus:${last.endedAt}`, 'focus-timer', title, body, last.endedAt < loadedAt.current);
    }
  }, [commit, announce]);

  const updateTitle = useCallback(() => {
    const now = Date.now();
    const { countdown, focus, stopwatch } = stateRef.current;
    if (countdown.status === 'running') return setTitlePrefix(formatCountdown(countdownRemaining(countdown, now)));
    if (focus.status === 'running') {
      return setTitlePrefix(`${focus.mode === 'focus' ? 'Focus' : 'Break'} ${formatCountdown(focusRemaining(focus, now))}`);
    }
    if (countdown.status === 'finished' && document.hidden) return setTitlePrefix("Time's up!");
    if (stopwatch.status === 'running') return setTitlePrefix(formatStopwatch(stopwatchElapsed(stopwatch, now)).main);
    setTitlePrefix('');
  }, []);

  // One alarm clock for the whole app (created once; StrictMode's double effect disposes the first).
  useEffect(() => {
    const clock = createAlarmClock(
      () => {
        settle();
        updateTitle();
      },
      () => {
        settle();
        updateTitle();
      },
    );
    clockRef.current = clock;
    return () => {
      clock.dispose();
      if (clockRef.current === clock) clockRef.current = null;
    };
  }, [settle, updateTitle]);

  // Re-arm deadlines and the tick whenever a timer changes state.
  useEffect(() => {
    const clock = clockRef.current;
    settle();
    updateTitle();
    if (!clock) return;
    const { countdown, focus, stopwatch } = state;
    if (countdown.status === 'running' && countdown.endsAt !== null) clock.set('countdown', countdown.endsAt);
    else clock.clear('countdown');
    if (focus.status === 'running' && focus.endsAt !== null) clock.set('focus', focus.endsAt);
    else clock.clear('focus');
    clock.tick(countdown.status === 'running' || focus.status === 'running' || stopwatch.status === 'running' || countdown.status === 'finished');
  }, [state, settle, updateTitle]);

  // Catch up as soon as the page is visible or focused again (Page Visibility API).
  useEffect(() => {
    const onWake = () => {
      settle();
      updateTitle();
    };
    document.addEventListener('visibilitychange', onWake);
    window.addEventListener('focus', onWake);
    window.addEventListener('pageshow', onWake);
    // Page Lifecycle API: a frozen background tab was resumed.
    document.addEventListener('resume', onWake);
    return () => {
      document.removeEventListener('visibilitychange', onWake);
      window.removeEventListener('focus', onWake);
      window.removeEventListener('pageshow', onWake);
      document.removeEventListener('resume', onWake);
      setTitlePrefix('');
    };
  }, [settle, updateTitle]);

  // A timer restored after a reload has no click to unlock audio yet: unlock on the next interaction.
  useEffect(() => {
    const unlock = () => {
      const { countdown, focus } = stateRef.current;
      if (countdown.status === 'running' || focus.status === 'running') primeAudio();
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    return () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };
  }, []);

  useEffect(() => watchNotificationStatus(setNotifStatus), []);

  const update = useCallback(
    (fn: (current: TimersState, now: number) => TimersState) => {
      // Any timer action (start, reset, skip…) also silences a ringing alarm.
      stopAlarmLoop();
      settle();
      commit(fn(stateRef.current, Date.now()));
    },
    [settle, commit],
  );

  const countdownActions = useMemo(
    () => ({
      start: () => {
        primeAudio();
        update((s, now) => ({ ...s, countdown: startCountdown(s.countdown, now) }));
      },
      pause: () => update((s, now) => ({ ...s, countdown: pauseCountdown(s.countdown, now) })),
      reset: () => update((s) => ({ ...s, countdown: resetCountdown(s.countdown) })),
      setDuration: (ms: number) => update((s) => ({ ...s, countdown: setCountdownDuration(s.countdown, ms) })),
      addTime: (ms: number) => update((s) => ({ ...s, countdown: addCountdownTime(s.countdown, ms) })),
    }),
    [update],
  );

  const stopwatchActions = useMemo(
    () => ({
      start: () => update((s, now) => ({ ...s, stopwatch: startStopwatch(s.stopwatch, now) })),
      pause: () => update((s, now) => ({ ...s, stopwatch: pauseStopwatch(s.stopwatch, now) })),
      reset: () => update((s) => ({ ...s, stopwatch: resetStopwatch() })),
      lap: () => update((s, now) => ({ ...s, stopwatch: recordLap(s.stopwatch, now) })),
      clearLaps: () => update((s) => ({ ...s, stopwatch: clearLaps(s.stopwatch) })),
    }),
    [update],
  );

  const focusActions = useMemo(
    () => ({
      start: () => {
        primeAudio();
        update((s, now) => ({ ...s, focus: startFocus(s.focus, now) }));
      },
      pause: () => update((s, now) => ({ ...s, focus: pauseFocus(s.focus, now) })),
      reset: () => update((s) => ({ ...s, focus: resetFocusSession(s.focus, settingsRef.current.focus) })),
      skip: () => update((s, now) => ({ ...s, focus: skipFocus(s.focus, settingsRef.current.focus, now) })),
      selectMode: (mode: FocusMode) => update((s) => ({ ...s, focus: selectFocusMode(s.focus, mode, settingsRef.current.focus) })),
      resetCycle: () => update((s) => ({ ...s, focus: resetFocusCycle(s.focus) })),
    }),
    [update],
  );

  const updateAlerts = useCallback(
    (patch: Partial<TimerAlertSettings>) => {
      if (patch.loop === false || patch.sound === false) stopAlarmLoop();
      const next = sanitizeSettings({ ...settingsRef.current, alerts: { ...settingsRef.current.alerts, ...patch } });
      settingsRef.current = next;
      setSettings(next);
    },
    [setSettings],
  );

  const updateFocusSettings = useCallback(
    (patch: Partial<FocusSettings>) => {
      const next = sanitizeSettings({ ...settingsRef.current, focus: { ...settingsRef.current.focus, ...patch } });
      settingsRef.current = next;
      setSettings(next);
      update((s) => ({ ...s, focus: applyFocusSettings(s.focus, next.focus) }));
    },
    [setSettings, update],
  );

  const previewSound = useCallback((id?: SoundId) => {
    primeAudio();
    const { alerts } = settingsRef.current;
    return playSound(id ?? alerts.soundId, alerts.volume);
  }, []);

  const enableNotifications = useCallback(async () => {
    const status = await requestNotificationPermission();
    setNotifStatus(status);
    if (status === 'granted') updateAlerts({ notifications: true });
    return status;
  }, [updateAlerts]);

  const stopAlarm = useCallback(() => stopAlarmLoop(), []);

  // Never leave an alarm ringing once the app is gone.
  useEffect(() => () => stopAlarmLoop(), []);

  const resetAllTimers = useCallback(() => {
    stopAlarmLoop();
    commit({ countdown: DEFAULT_COUNTDOWN, stopwatch: DEFAULT_STOPWATCH, focus: createFocusState(settingsRef.current.focus) });
  }, [commit]);

  const value = useMemo<TimersContextValue>(
    () => ({
      countdown: state.countdown,
      stopwatch: state.stopwatch,
      focus: state.focus,
      settings,
      countdownActions,
      stopwatchActions,
      focusActions,
      updateAlerts,
      updateFocusSettings,
      previewSound,
      notificationStatus: notifStatus,
      enableNotifications,
      resetAllTimers,
      ringing,
      stopAlarm,
    }),
    [state, settings, countdownActions, stopwatchActions, focusActions, updateAlerts, updateFocusSettings, previewSound, notifStatus, enableNotifications, resetAllTimers, ringing, stopAlarm],
  );

  return <TimersContext.Provider value={value}>{children}</TimersContext.Provider>;
}

export function useTimers(): TimersContextValue {
  const context = useContext(TimersContext);
  if (!context) throw new Error('useTimers must be used within a TimersProvider');
  return context;
}

