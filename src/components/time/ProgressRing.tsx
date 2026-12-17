import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type RingTone = 'primary' | 'success' | 'break' | 'long-break';

const TONES: Record<RingTone, string> = {
  primary: 'stroke-primary-500',
  success: 'stroke-emerald-500',
  break: 'stroke-emerald-500',
  'long-break': 'stroke-amber-500',
};

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface ProgressRingProps {
  /** 0 (empty) to 1 (full). */
  fraction: number;
  tone?: RingTone;
  /** Dims the ring, e.g. while paused. */
  dimmed?: boolean;
  /** Pulses gently, e.g. when a countdown reaches zero. */
  pulse?: boolean;
  className?: string;
  children?: ReactNode;
}

/** Circular progress indicator with content (the time) in its center. */
export function ProgressRing({ fraction, tone = 'primary', dimmed, pulse, className, children }: ProgressRingProps) {
  const safe = Math.min(1, Math.max(0, fraction));
  return (
    <div className={cn('relative aspect-square w-full', className)}>
      <svg viewBox="0 0 120 120" className={cn('size-full -rotate-90', pulse && 'motion-safe:animate-pulse')} aria-hidden="true">
        <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="5" className="stroke-field" />
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - safe)}
          className={cn(TONES[tone], 'transition-[stroke,opacity] duration-300', dimmed && 'opacity-45', safe <= 0.0005 && 'opacity-0')}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}
