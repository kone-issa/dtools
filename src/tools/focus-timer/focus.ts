import { MINUTE, clamp, isFiniteNumber, localDayKey } from '@/lib/timer-format';

/**
 * Focus (Pomodoro) timer. Like the countdown, a running session stores its
 * absolute end time. `settleFocus` replays every session boundary that has
 * passed since the last check, so the cycle stays right even if the tab slept
 * through one or more sessions with automatic transitions on.
 */
export type FocusMode = 'focus' | 'shortBreak' | 'longBreak';
export type FocusStatus = 'idle' | 'running' | 'paused';

export interface FocusSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  /** Completed focus sessions before a long break. */
  sessionsBeforeLongBreak: number;
  /** Start the next session automatically when one ends. */
  autoStart: boolean;
}

export interface FocusDayStats {
  /** Local day, `YYYY-MM-DD`. */
  date: string;
  sessions: number;
  focusMs: number;
}

export interface FocusState {
  mode: FocusMode;
  status: FocusStatus;
  /** Length of the current session in ms (fixed when it starts). */
  duration: number;
  endsAt: number | null;
  /** Remaining ms while idle or paused. */
  remaining: number;
  /** Focus sessions completed in the current cycle (reset after a long break). */
  completedInCycle: number;
  today: FocusDayStats;
}

export interface FocusCompletion {
  mode: FocusMode;
  endedAt: number;
  next: FocusMode;
}

export const FOCUS_LIMITS = {
  focusMinutes: [1, 180],
  shortBreakMinutes: [1, 60],
  longBreakMinutes: [1, 120],
  sessionsBeforeLongBreak: [1, 12],
} as const satisfies Record<string, readonly [number, number]>;

export const DEFAULT_FOCUS_SETTINGS: FocusSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  autoStart: false,
};

export const FOCUS_MODE_LABELS: Record<FocusMode, string> = {
  focus: 'Focus',
  shortBreak: 'Short break',
  longBreak: 'Long break',
};

export function modeDuration(mode: FocusMode, settings: FocusSettings): number {
  const minutes = mode === 'focus' ? settings.focusMinutes : mode === 'shortBreak' ? settings.shortBreakMinutes : settings.longBreakMinutes;
  return minutes * MINUTE;
}

export function createFocusState(settings: FocusSettings = DEFAULT_FOCUS_SETTINGS, now = Date.now()): FocusState {
  const duration = modeDuration('focus', settings);
  return {
    mode: 'focus',
    status: 'idle',
    duration,
    endsAt: null,
    remaining: duration,
    completedInCycle: 0,
    today: { date: localDayKey(now), sessions: 0, focusMs: 0 },
  };
}

export function focusRemaining(state: FocusState, now: number): number {
  if (state.status === 'running' && state.endsAt !== null) return Math.max(0, state.endsAt - now);
  return state.remaining;
}

export function focusFraction(state: FocusState, now: number): number {
  return state.duration > 0 ? clamp(focusRemaining(state, now) / state.duration, 0, 1) : 0;
}

/** Today's statistics, or zeros if the stored ones belong to another day. */
export function todayStats(state: FocusState, now: number): FocusDayStats {
  const date = localDayKey(now);
  return state.today.date === date ? state.today : { date, sessions: 0, focusMs: 0 };
}

/** The session that follows the current one, given the sessions completed so far. */
export function nextMode(mode: FocusMode, completedInCycle: number, settings: FocusSettings): FocusMode {
  if (mode !== 'focus') return 'focus';
  return completedInCycle >= settings.sessionsBeforeLongBreak ? 'longBreak' : 'shortBreak';
}

/** An idle session of the given mode at its full length. */
function enterMode(state: FocusState, mode: FocusMode, settings: FocusSettings): FocusState {
  const duration = modeDuration(mode, settings);
  return { ...state, mode, status: 'idle', duration, endsAt: null, remaining: duration };
}

export function startFocus(state: FocusState, now: number): FocusState {
  if (state.status === 'running') return state;
  return { ...state, status: 'running', endsAt: now + state.remaining };
}

export function pauseFocus(state: FocusState, now: number): FocusState {
  if (state.status !== 'running' || state.endsAt === null) return state;
  return { ...state, status: 'paused', endsAt: null, remaining: Math.max(0, state.endsAt - now) };
}

/** Restarts the current session from its full length, stopped. */
export function resetFocusSession(state: FocusState, settings: FocusSettings): FocusState {
  return enterMode(state, state.mode, settings);
}

/** Manually switches to a mode; the current session is discarded. */
export function selectFocusMode(state: FocusState, mode: FocusMode, settings: FocusSettings): FocusState {
  return enterMode(state, mode, settings);
}

/**
 * Moves to the next session without completing the current one: a skipped
 * focus session is not counted. Ending a long break starts a new cycle. The
 * next session starts right away if the current one was running.
 */
export function skipFocus(state: FocusState, settings: FocusSettings, now: number): FocusState {
  const next = nextMode(state.mode, state.completedInCycle, settings);
  const completedInCycle = state.mode === 'longBreak' ? 0 : state.completedInCycle;
  const entered = enterMode({ ...state, completedInCycle }, next, settings);
  return state.status === 'running' ? startFocus(entered, now) : entered;
}

/** Clears the session counter of the current cycle. */
export function resetFocusCycle(state: FocusState): FocusState {
  return { ...state, completedInCycle: 0 };
}

/** Applies new settings: an idle session takes the new length right away, others keep theirs. */
export function applyFocusSettings(state: FocusState, settings: FocusSettings): FocusState {
  return state.status === 'idle' ? enterMode(state, state.mode, settings) : state;
}

/** Completes every session whose end time has passed. */
export function settleFocus(state: FocusState, settings: FocusSettings, now: number): { state: FocusState; completed: FocusCompletion[] } {
  const completed: FocusCompletion[] = [];
  let current = state;
  // A bound on iterations guards against a pathological clock jump.
  while (current.status === 'running' && current.endsAt !== null && now >= current.endsAt && completed.length < 500) {
    const endedAt = current.endsAt;
    let { completedInCycle, today } = current;
    const day = localDayKey(endedAt);
    if (today.date !== day) today = { date: day, sessions: 0, focusMs: 0 };
    if (current.mode === 'focus') {
      completedInCycle += 1;
      today = { ...today, sessions: today.sessions + 1, focusMs: today.focusMs + current.duration };
    } else if (current.mode === 'longBreak') {
      completedInCycle = 0;
    }
    const next = nextMode(current.mode, completedInCycle, settings);
    completed.push({ mode: current.mode, endedAt, next });
    current = enterMode({ ...current, completedInCycle, today }, next, settings);
    if (settings.autoStart) current = { ...current, status: 'running', endsAt: endedAt + current.duration };
  }
  return { state: current, completed };
}

export function sanitizeFocusSettings(raw: unknown): FocusSettings {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const pickNumber = (key: keyof typeof FOCUS_LIMITS) => {
    const value = source[key];
    const [min, max] = FOCUS_LIMITS[key];
    return isFiniteNumber(value) ? clamp(Math.round(value), min, max) : DEFAULT_FOCUS_SETTINGS[key];
  };
  return {
    focusMinutes: pickNumber('focusMinutes'),
    shortBreakMinutes: pickNumber('shortBreakMinutes'),
    longBreakMinutes: pickNumber('longBreakMinutes'),
    sessionsBeforeLongBreak: pickNumber('sessionsBeforeLongBreak'),
    autoStart: typeof source.autoStart === 'boolean' ? source.autoStart : DEFAULT_FOCUS_SETTINGS.autoStart,
  };
}

const isMode = (value: unknown): value is FocusMode => value === 'focus' || value === 'shortBreak' || value === 'longBreak';

export function sanitizeFocusState(raw: unknown, settings: FocusSettings): FocusState {
  const fresh = createFocusState(settings);
  if (typeof raw !== 'object' || raw === null) return fresh;
  const source = raw as Record<string, unknown>;
  const mode = isMode(source.mode) ? source.mode : 'focus';
  const base = enterMode(fresh, mode, settings);
  const duration = isFiniteNumber(source.duration) && source.duration > 0 ? source.duration : base.duration;
  const completedInCycle = isFiniteNumber(source.completedInCycle) ? clamp(Math.floor(source.completedInCycle), 0, 99) : 0;
  const rawToday = typeof source.today === 'object' && source.today !== null ? (source.today as Record<string, unknown>) : {};
  const today: FocusDayStats =
    typeof rawToday.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawToday.date) && isFiniteNumber(rawToday.sessions) && isFiniteNumber(rawToday.focusMs)
      ? { date: rawToday.date, sessions: Math.max(0, Math.floor(rawToday.sessions)), focusMs: Math.max(0, rawToday.focusMs) }
      : fresh.today;
  const withCounts = { ...base, completedInCycle, today };
  if (source.status === 'running' && isFiniteNumber(source.endsAt)) {
    return { ...withCounts, status: 'running', duration, endsAt: source.endsAt, remaining: 0 };
  }
  if (source.status === 'paused' && isFiniteNumber(source.remaining)) {
    return { ...withCounts, status: 'paused', duration, remaining: clamp(source.remaining, 0, duration) };
  }
  return withCounts;
}
