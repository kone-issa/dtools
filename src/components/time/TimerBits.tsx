import { cn } from '@/lib/cn';
import { Kbd } from '@/components/common/Kbd';

export type StatusTone = 'idle' | 'running' | 'paused' | 'done';

const DOT: Record<StatusTone, string> = {
  idle: 'bg-zinc-400',
  running: 'bg-primary-500 motion-safe:animate-pulse',
  paused: 'bg-amber-500',
  done: 'bg-emerald-500',
};

/** Small state label ("Running", "Paused"…) with a colored dot; the text carries the meaning. */
export function StatusPill({ tone, children }: { tone: StatusTone; children: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-field px-2 py-1 text-xs font-medium text-zinc-700">
      <span className={cn('size-1.5 rounded-full', DOT[tone])} aria-hidden="true" />
      {children}
    </span>
  );
}

/** Keyboard hints shown under the timer controls (hidden on touch-sized screens). */
export function ShortcutHints({ items }: { items: [key: string, label: string][] }) {
  return (
    <p className="mt-6 hidden flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-zinc-500 sm:flex">
      {items.map(([key, label]) => (
        <span key={key} className="inline-flex items-center gap-1.5">
          <Kbd>{key}</Kbd>
          {label}
        </span>
      ))}
    </p>
  );
}

/** Short explanation of why the timers can be trusted in the background. */
export function BackgroundNote() {
  return (
    <div className="surface rounded-md px-4 py-3.5 text-sm text-zinc-600">
      <p className="font-medium text-zinc-900">Keeps time in the background</p>
      <p className="mt-1">
        Timers run from their end time, not by counting ticks, so they stay exact in a background tab. They keep running while you use other tools and
        survive a page reload.
      </p>
    </div>
  );
}
