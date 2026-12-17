import { useId } from 'react';
import { Brain, Coffee, Pause, Play, RotateCcw, SkipForward, Sofa } from 'lucide-react';
import { useTimers } from '@/context/TimersContext';
import { useToast } from '@/context/ToastContext';
import { useAnimationNow } from '@/hooks/useAnimationNow';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useNow } from '@/hooks/useNow';
import { useTimerShortcuts } from '@/hooks/useTimerShortcuts';
import { cn } from '@/lib/cn';
import { pluralize } from '@/lib/format';
import { formatCountdown, formatDurationWords, HOUR } from '@/lib/timer-format';
import { Button } from '@/components/common/Button';
import { ConfirmButton } from '@/components/common/ConfirmButton';
import { NumberField } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Switch } from '@/components/common/Switch';
import { ProgressRing, type RingTone } from '@/components/time/ProgressRing';
import { TimerAlertsPanel } from '@/components/time/TimerAlertsPanel';
import { BackgroundNote, ShortcutHints, StatusPill, type StatusTone } from '@/components/time/TimerBits';
import { TimerStage } from '@/components/time/TimerStage';
import {
  DEFAULT_FOCUS_SETTINGS,
  FOCUS_LIMITS,
  FOCUS_MODE_LABELS,
  focusFraction,
  focusRemaining,
  modeDuration,
  nextMode,
  todayStats,
  type FocusMode,
  type FocusSettings,
} from './focus';

const MODE_STYLE: Record<FocusMode, { ring: RingTone; text: string }> = {
  focus: { ring: 'primary', text: 'text-primary-600' },
  shortBreak: { ring: 'break', text: 'text-emerald-600' },
  longBreak: { ring: 'long-break', text: 'text-amber-600' },
};

const MODE_OPTIONS = [
  { value: 'focus' as const, label: 'Focus', icon: Brain },
  { value: 'shortBreak' as const, label: 'Short break', icon: Coffee },
  { value: 'longBreak' as const, label: 'Long break', icon: Sofa },
];

export default function FocusTimer() {
  const { focus, focusActions, settings } = useTimers();
  const { toast } = useToast();
  const fullscreen = useFullscreen<HTMLElement>();
  const focusSettings = settings.focus;
  const { status, mode, completedInCycle } = focus;
  const running = status === 'running';
  const now = useAnimationNow(running);
  const remaining = focusRemaining(focus, now);
  const target = focusSettings.sessionsBeforeLongBreak;
  const upcoming = nextMode(mode, mode === 'focus' ? completedInCycle + 1 : completedInCycle, focusSettings);
  // Skipping does not count the current focus session, so the session after a skip can differ.
  const afterSkip = nextMode(mode, completedInCycle, focusSettings);
  const primary = running ? focusActions.pause : focusActions.start;
  const primaryLabel = running ? 'Pause' : status === 'paused' ? 'Resume' : 'Start';
  const statusInfo: { label: string; tone: StatusTone } = running
    ? { label: 'Running', tone: 'running' }
    : status === 'paused'
      ? { label: 'Paused', tone: 'paused' }
      : { label: 'Ready', tone: 'idle' };

  useTimerShortcuts({ ' ': primary, r: focusActions.reset, s: focusActions.skip, f: fullscreen.toggle });

  const switchMode = (next: FocusMode) => {
    if (next === mode) return;
    if (running) {
      toast('Pause the session before switching mode', 'info');
      return;
    }
    focusActions.selectMode(next);
  };

  const sessionLine =
    mode === 'focus'
      ? `Session ${Math.min(completedInCycle + 1, target)} of ${target}`
      : `Next: ${FOCUS_MODE_LABELS[upcoming].toLowerCase()} · ${formatDurationWords(modeDuration(upcoming, focusSettings))}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
        <TimerStage label="Focus timer" fullscreen={fullscreen} toolbar={<StatusPill tone={statusInfo.tone}>{statusInfo.label}</StatusPill>}>
          <SegmentedControl label="Session type" options={MODE_OPTIONS} value={mode} onChange={switchMode} className="mb-8 max-w-full overflow-x-auto" />

          <ProgressRing
            fraction={focusFraction(focus, now)}
            tone={MODE_STYLE[mode].ring}
            dimmed={status === 'paused'}
            className={fullscreen.active ? 'max-w-[min(52vh,540px)]' : 'max-w-[320px]'}
          >
            <span className={cn('text-xs font-semibold tracking-wider uppercase', MODE_STYLE[mode].text)}>{FOCUS_MODE_LABELS[mode]}</span>
            <span
              role="timer"
              aria-label={`${FOCUS_MODE_LABELS[mode]} time remaining`}
              className={cn('my-1 font-mono font-semibold tracking-tight text-zinc-900 tabular-nums', fullscreen.active ? 'text-7xl sm:text-8xl' : 'text-5xl sm:text-6xl')}
            >
              {formatCountdown(remaining, focus.duration >= HOUR)}
            </span>
            <span className="text-sm text-zinc-500">{sessionLine}</span>
          </ProgressRing>
          <p className="sr-only" aria-live="polite">
            {`${FOCUS_MODE_LABELS[mode]} ${running ? 'running' : status === 'paused' ? 'paused' : 'ready'}`}
          </p>

          <SessionDots completed={completedInCycle} target={target} />

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" icon={RotateCcw} onClick={focusActions.reset} disabled={status === 'idle'} title="Restart this session from the beginning (R)">
              Reset
            </Button>
            <Button size="lg" variant="primary" icon={running ? Pause : Play} onClick={primary} className="min-w-36">
              {primaryLabel}
            </Button>
            <Button size="lg" icon={SkipForward} onClick={focusActions.skip} title={`Skip to ${FOCUS_MODE_LABELS[afterSkip].toLowerCase()} (S)`}>
              Skip
            </Button>
          </div>
          <ShortcutHints items={[['Space', 'Start / pause'], ['S', 'Skip'], ['R', 'Reset'], ['F', 'Fullscreen']]} />
        </TimerStage>
        <TodayPanel />
      </div>

      <div className="space-y-6">
        <FocusSettingsPanel />
        <TimerAlertsPanel />
        <BackgroundNote />
      </div>
    </div>
  );
}

/** "Focus sessions: 2 / 4" with one dot per session of the cycle. */
function SessionDots({ completed, target }: { completed: number; target: number }) {
  const done = Math.min(completed, target);
  return (
    <div className="mt-6 flex flex-col items-center gap-2">
      <div className="flex flex-wrap justify-center gap-1.5" aria-hidden="true">
        {Array.from({ length: target }, (_, index) => (
          <span key={index} className={cn('h-2 w-6 rounded-full transition-colors', index < done ? 'bg-primary-500' : 'bg-field')} />
        ))}
      </div>
      <p className="text-sm text-zinc-600 tabular-nums">
        Focus sessions: <span className="font-semibold text-zinc-900">{done}</span> / {target}
      </p>
    </div>
  );
}

function TodayPanel() {
  const { focus, focusActions } = useTimers();
  const now = useNow(60_000);
  const today = todayStats(focus, now);
  return (
    <Panel
      title="Today"
      description="Completed focus sessions on this device."
      actions={
        <ConfirmButton size="sm" variant="ghost" disabled={focus.completedInCycle === 0} onConfirm={focusActions.resetCycle}>
          Reset cycle
        </ConfirmButton>
      }
    >
      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-md bg-field px-4 py-3">
          <dt className="text-xs text-zinc-500">Focus sessions</dt>
          <dd className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">{today.sessions}</dd>
        </div>
        <div className="rounded-md bg-field px-4 py-3">
          <dt className="text-xs text-zinc-500">Focused time</dt>
          <dd className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">{today.focusMs ? formatDurationWords(today.focusMs) : '0 min'}</dd>
        </div>
      </dl>
    </Panel>
  );
}

function FocusSettingsPanel() {
  const { settings, updateFocusSettings } = useTimers();
  const { toast } = useToast();
  const id = useId();
  const current = settings.focus;
  const field = (key: keyof typeof FOCUS_LIMITS, label: string, suffix: string) => (
    <NumberField
      id={`${id}-${key}`}
      label={label}
      value={current[key]}
      min={FOCUS_LIMITS[key][0]}
      max={FOCUS_LIMITS[key][1]}
      suffix={suffix}
      onChange={(value) => updateFocusSettings({ [key]: value } as Partial<FocusSettings>)}
    />
  );
  const isDefault = (Object.keys(DEFAULT_FOCUS_SETTINGS) as (keyof FocusSettings)[]).every((key) => current[key] === DEFAULT_FOCUS_SETTINGS[key]);

  return (
    <Panel title="Settings" description="Saved in this browser. A running session keeps its length.">
      <div className="grid grid-cols-2 gap-3">
        {field('focusMinutes', 'Focus', 'min')}
        {field('shortBreakMinutes', 'Short break', 'min')}
        {field('longBreakMinutes', 'Long break', 'min')}
        {field('sessionsBeforeLongBreak', 'Long break after', pluralize(current.sessionsBeforeLongBreak, 'session').replace(/^\d+ /, ''))}
      </div>
      <div className="mt-4 space-y-3">
        <Switch label="Start the next session automatically" checked={current.autoStart} onChange={(autoStart) => updateFocusSettings({ autoStart })} />
        <Button
          size="sm"
          variant="ghost"
          disabled={isDefault}
          onClick={() => {
            updateFocusSettings(DEFAULT_FOCUS_SETTINGS);
            toast('Focus settings restored to 25 / 5 / 15', 'info');
          }}
        >
          Restore defaults
        </Button>
      </div>
    </Panel>
  );
}
