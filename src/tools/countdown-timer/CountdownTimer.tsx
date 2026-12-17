import { useId } from 'react';
import { Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { useTimers } from '@/context/TimersContext';
import { useAnimationNow } from '@/hooks/useAnimationNow';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useTimerShortcuts } from '@/hooks/useTimerShortcuts';
import { cn } from '@/lib/cn';
import { formatClockTime, formatCountdown, formatDurationWords, HOUR, joinDuration, MINUTE, splitDuration } from '@/lib/timer-format';
import { Button } from '@/components/common/Button';
import { NumberField } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { ProgressRing } from '@/components/time/ProgressRing';
import { TimerAlertsPanel } from '@/components/time/TimerAlertsPanel';
import { BackgroundNote, ShortcutHints, StatusPill, type StatusTone } from '@/components/time/TimerBits';
import { TimerStage } from '@/components/time/TimerStage';
import { COUNTDOWN_PRESETS, countdownFraction, countdownRemaining, type CountdownStatus } from './countdown';

const STATUS: Record<CountdownStatus, { label: string; tone: StatusTone }> = {
  idle: { label: 'Ready', tone: 'idle' },
  running: { label: 'Running', tone: 'running' },
  paused: { label: 'Paused', tone: 'paused' },
  finished: { label: "Time's up", tone: 'done' },
};

export default function CountdownTimer() {
  const { countdown, countdownActions } = useTimers();
  const fullscreen = useFullscreen<HTMLElement>();
  const fieldId = useId();
  const { status, duration } = countdown;
  const running = status === 'running';
  const finished = status === 'finished';
  const now = useAnimationNow(running);
  const remaining = countdownRemaining(countdown, now);
  const fraction = finished ? 1 : countdownFraction(countdown, now);
  const parts = splitDuration(duration);
  const atStart = status === 'idle';

  const primary = running ? countdownActions.pause : countdownActions.start;
  const primaryLabel = { idle: 'Start', running: 'Pause', paused: 'Resume', finished: 'Restart' }[status];
  const PrimaryIcon = running ? Pause : finished ? RotateCcw : Play;

  useTimerShortcuts({ ' ': primary, r: countdownActions.reset, f: fullscreen.toggle });

  const setPart = (key: keyof typeof parts, value: number) => countdownActions.setDuration(joinDuration({ ...parts, [key]: value }));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-6">
        <TimerStage label="Countdown" fullscreen={fullscreen} toolbar={<StatusPill tone={STATUS[status].tone}>{STATUS[status].label}</StatusPill>}>
          <ProgressRing
            fraction={fraction}
            tone={finished ? 'success' : 'primary'}
            dimmed={status === 'paused'}
            pulse={finished}
            className={fullscreen.active ? 'max-w-[min(58vh,560px)]' : 'max-w-[320px]'}
          >
            <span className={cn('text-xs font-medium tracking-wider uppercase', finished ? 'text-emerald-600' : 'text-zinc-500')}>
              {finished ? "Time's up" : 'Remaining'}
            </span>
            <span
              role="timer"
              aria-label="Time remaining"
              className={cn(
                'my-1 font-mono font-semibold tracking-tight tabular-nums',
                fullscreen.active ? 'text-7xl sm:text-8xl' : countdown.total >= HOUR ? 'text-4xl sm:text-5xl' : 'text-5xl sm:text-6xl',
                finished ? 'text-emerald-600' : 'text-zinc-900',
              )}
            >
              {formatCountdown(remaining, countdown.total >= HOUR)}
            </span>
            <span className="text-sm text-zinc-500">of {formatDurationWords(countdown.total)}</span>
          </ProgressRing>

          <p className="sr-only" aria-live="polite">
            {finished ? 'Countdown finished' : status === 'paused' ? 'Countdown paused' : running ? 'Countdown running' : ''}
          </p>
          <p className="mt-3 h-5 text-sm text-zinc-500">
            {finished && countdown.finishedAt !== null && `Finished at ${formatClockTime(countdown.finishedAt)}`}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="lg"
              icon={RotateCcw}
              onClick={countdownActions.reset}
              disabled={atStart}
              title={`Stop and reset to ${formatCountdown(duration, duration >= HOUR)} (R)`}
            >
              Reset
            </Button>
            <Button size="lg" variant="primary" icon={PrimaryIcon} onClick={primary} className="min-w-36">
              {primaryLabel}
            </Button>
            <Button
              size="lg"
              icon={Plus}
              onClick={() => countdownActions.addTime(MINUTE)}
              disabled={!(running || status === 'paused')}
              aria-label="Add 1 minute"
              title="Add 1 minute"
            >
              1 min
            </Button>
          </div>
          <ShortcutHints items={[['Space', 'Start / pause'], ['R', 'Reset'], ['F', 'Fullscreen']]} />
        </TimerStage>

        <Panel title="Duration" description={running ? 'Pause or reset the countdown to change its duration.' : 'Pick a preset or set your own.'}>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8" role="group" aria-label="Preset durations">
            {COUNTDOWN_PRESETS.map((preset) => {
              const active = duration === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  disabled={running}
                  onClick={() => countdownActions.setDuration(preset)}
                  className={cn(
                    'h-10 rounded-md text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:pointer-events-none disabled:opacity-45',
                    active ? 'bg-primary-500 text-white' : 'bg-field text-zinc-700 hover:bg-field-hover hover:text-zinc-900',
                  )}
                >
                  {preset / MINUTE} min
                </button>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 sm:max-w-md">
            <NumberField id={`${fieldId}-h`} label="Hours" value={parts.hours} min={0} max={99} onChange={(v) => setPart('hours', v)} disabled={running} />
            <NumberField id={`${fieldId}-m`} label="Minutes" value={parts.minutes} min={0} max={59} onChange={(v) => setPart('minutes', v)} disabled={running} />
            <NumberField id={`${fieldId}-s`} label="Seconds" value={parts.seconds} min={0} max={59} onChange={(v) => setPart('seconds', v)} disabled={running} />
          </div>
        </Panel>
      </div>

      <div className="space-y-6">
        <TimerAlertsPanel />
        <BackgroundNote />
      </div>
    </div>
  );
}

