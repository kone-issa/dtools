import { Pause } from 'lucide-react';
import { useTimers } from '@/context/TimersContext';
import { TOOL_MAP } from '@/data/tools';
import { useNow } from '@/hooks/useNow';
import { cn } from '@/lib/cn';
import { hrefs } from '@/lib/routes';
import { formatCountdown, formatElapsed } from '@/lib/timer-format';
import { countdownRemaining } from '@/tools/countdown-timer/countdown';
import { FOCUS_MODE_LABELS, focusRemaining } from '@/tools/focus-timer/focus';
import { stopwatchElapsed } from '@/tools/stopwatch/stopwatch';
import type { Route, ToolId } from '@/types';

interface Chip {
  id: ToolId;
  time: string;
  label: string;
  running: boolean;
}

/** Live clock text; re-renders only while a timer is running. */
function useChips(): Chip[] {
  const { countdown, stopwatch, focus } = useTimers();
  const anyRunning = countdown.status === 'running' || stopwatch.status === 'running' || focus.status === 'running';
  const now = useNow(anyRunning ? 250 : 60_000);
  const chips: Chip[] = [];
  if (countdown.status === 'running' || countdown.status === 'paused') {
    chips.push({ id: 'countdown-timer', time: formatCountdown(countdownRemaining(countdown, now)), label: 'Countdown', running: countdown.status === 'running' });
  }
  if (focus.status === 'running' || focus.status === 'paused') {
    chips.push({ id: 'focus-timer', time: formatCountdown(focusRemaining(focus, now)), label: FOCUS_MODE_LABELS[focus.mode], running: focus.status === 'running' });
  }
  if (stopwatch.status === 'running' || stopwatch.status === 'paused') {
    chips.push({ id: 'stopwatch', time: formatElapsed(stopwatchElapsed(stopwatch, now)), label: 'Stopwatch', running: stopwatch.status === 'running' });
  }
  return chips;
}

/**
 * Compact indicators in the header for timers that are running or paused,
 * shown on every page except the timer's own. Each one links back to its tool.
 */
export function ActiveTimers({ route }: { route: Route }) {
  const chips = useChips().filter((chip) => !(route.name === 'tool' && route.id === chip.id));
  if (!chips.length) return null;

  return (
    <div className="flex shrink-0 items-center gap-1.5" aria-label="Active timers" role="group">
      {chips.map((chip, index) => {
        const Icon = TOOL_MAP[chip.id].icon;
        return (
          <a
            key={chip.id}
            href={hrefs.tool(chip.id)}
            aria-label={`${chip.label} ${chip.running ? 'running' : 'paused'}: ${chip.time}. Open ${TOOL_MAP[chip.id].name}`}
            title={`${TOOL_MAP[chip.id].name} - ${chip.running ? 'running' : 'paused'}`}
            className={cn(
              'h-8 items-center gap-1.5 rounded-md px-2 font-mono text-[13px] tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-primary-500 sm:px-2.5',
              // On phones only the first timer fits; the others are summarized as "+N".
              index === 0 ? 'inline-flex' : 'hidden sm:inline-flex',
              chip.running ? 'bg-primary-100 text-primary-700 hover:bg-primary-200' : 'bg-field text-zinc-500 hover:bg-field-hover hover:text-zinc-900',
            )}
          >
            {chip.running ? <Icon className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
            <span className="hidden font-sans text-xs font-medium xl:inline">{chip.label}</span>
            {chip.time}
          </a>
        );
      })}
      {chips.length > 1 && (
        <span className="rounded-md bg-field px-1.5 py-1 text-xs font-medium text-zinc-600 sm:hidden" title={chips.slice(1).map((chip) => `${chip.label} ${chip.time}`).join(', ')}>
          +{chips.length - 1}
        </span>
      )}
    </div>
  );
}
