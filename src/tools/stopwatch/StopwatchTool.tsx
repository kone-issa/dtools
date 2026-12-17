import { Flag, Pause, Play, RotateCcw, Trash2 } from 'lucide-react';
import { useTimers } from '@/context/TimersContext';
import { useAnimationNow } from '@/hooks/useAnimationNow';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useTimerShortcuts } from '@/hooks/useTimerShortcuts';
import { cn } from '@/lib/cn';
import { pluralize } from '@/lib/format';
import { formatLapTime, formatStopwatch, MINUTE } from '@/lib/timer-format';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { Panel } from '@/components/common/Panel';
import { ProgressRing } from '@/components/time/ProgressRing';
import { BackgroundNote, ShortcutHints, StatusPill, type StatusTone } from '@/components/time/TimerBits';
import { TimerStage } from '@/components/time/TimerStage';
import { currentLapTime, lapExtremes, lapsToText, MAX_LAPS, stopwatchElapsed, type StopwatchStatus } from './stopwatch';

const STATUS: Record<StopwatchStatus, { label: string; tone: StatusTone }> = {
  idle: { label: 'Ready', tone: 'idle' },
  running: { label: 'Running', tone: 'running' },
  paused: { label: 'Paused', tone: 'paused' },
};

export default function Stopwatch() {
  const { stopwatch, stopwatchActions } = useTimers();
  const fullscreen = useFullscreen<HTMLElement>();
  const { status, laps } = stopwatch;
  const running = status === 'running';
  const now = useAnimationNow(running);
  const elapsed = stopwatchElapsed(stopwatch, now);
  const time = formatStopwatch(elapsed);
  const { fastest, slowest } = lapExtremes(laps);
  const lapNow = currentLapTime(stopwatch, now);

  const primary = running ? stopwatchActions.pause : stopwatchActions.start;
  const primaryLabel = running ? 'Pause' : status === 'paused' ? 'Resume' : 'Start';

  useTimerShortcuts({
    ' ': primary,
    l: running ? stopwatchActions.lap : undefined,
    r: running ? undefined : stopwatchActions.reset,
    f: fullscreen.toggle,
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-6">
        <TimerStage label="Stopwatch" fullscreen={fullscreen} toolbar={<StatusPill tone={STATUS[status].tone}>{STATUS[status].label}</StatusPill>}>
          <ProgressRing
            fraction={status === 'idle' ? 0 : (elapsed % MINUTE) / MINUTE}
            dimmed={status === 'paused'}
            className={fullscreen.active ? 'max-w-[min(58vh,560px)]' : 'max-w-[320px]'}
          >
            <span className="text-xs font-medium tracking-wider text-zinc-500 uppercase">Elapsed</span>
            <span role="timer" aria-label="Elapsed time" className="my-1 flex items-baseline font-mono font-semibold tracking-tight text-zinc-900 tabular-nums">
              <span className={fullscreen.active ? 'text-5xl sm:text-7xl' : 'text-[2rem] sm:text-[2.6rem]'}>{time.main}</span>
              <span className={cn('text-zinc-400', fullscreen.active ? 'text-2xl sm:text-4xl' : 'text-lg sm:text-xl')}>.{time.fraction}</span>
            </span>
            <span className="h-5 text-sm text-zinc-500 tabular-nums">{laps.length > 0 && `Lap ${laps.length + 1} · ${formatLapTime(lapNow)}`}</span>
          </ProgressRing>
          <p className="sr-only" aria-live="polite">
            {running ? 'Stopwatch running' : status === 'paused' ? 'Stopwatch paused' : ''}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {running ? (
              <Button size="lg" icon={Flag} onClick={stopwatchActions.lap} disabled={laps.length >= MAX_LAPS} title="Record a lap (L)">
                Lap
              </Button>
            ) : (
              <Button size="lg" icon={RotateCcw} onClick={stopwatchActions.reset} disabled={status === 'idle'} title="Reset to zero and clear laps (R)">
                Reset
              </Button>
            )}
            <Button size="lg" variant="primary" icon={running ? Pause : Play} onClick={primary} className="min-w-36">
              {primaryLabel}
            </Button>
          </div>
          <ShortcutHints items={[['Space', 'Start / pause'], ['L', 'Lap'], ['R', 'Reset'], ['F', 'Fullscreen']]} />
        </TimerStage>
        <BackgroundNote />
      </div>

      <Panel
        title="Laps"
        description={laps.length ? `${pluralize(laps.length, 'lap')} recorded` : 'Split times appear here.'}
        actions={
          laps.length > 0 && (
            <>
              <CopyButton value={lapsToText(laps)} label="Laps" showText />
              <Button size="sm" variant="ghost" icon={Trash2} onClick={stopwatchActions.clearLaps}>
                Clear
              </Button>
            </>
          )
        }
        className="self-start"
        bodyClassName="p-0"
      >
        {laps.length === 0 ? (
          <div className="px-4 pb-4">
            <EmptyState icon={Flag} title="No laps yet" description="Press Lap (or L) while the stopwatch runs to record split times." />
          </div>
        ) : (
          <div className="max-h-[440px] overflow-y-auto px-2 pb-2">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-surface text-left text-xs text-zinc-500">
                <tr>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Lap
                  </th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">
                    Lap time
                  </th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {[...laps].reverse().map((lap, index) => {
                  const latest = index === 0;
                  return (
                    <tr key={lap.number} className={cn(latest ? 'bg-primary-100 text-zinc-900' : 'text-zinc-700')} aria-current={latest ? 'true' : undefined}>
                      <td className="rounded-l-md px-2 py-2">
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span className="font-sans font-medium">{lap.number}</span>
                          {latest && <Badge>Latest</Badge>}
                          {lap.number === fastest && <Badge variant="success">Fastest</Badge>}
                          {lap.number === slowest && <Badge variant="warning">Slowest</Badge>}
                        </span>
                      </td>
                      <td className="px-2 py-2 text-right">{formatLapTime(lap.split)}</td>
                      <td className="rounded-r-md px-2 py-2 text-right text-zinc-500">{formatLapTime(lap.total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
