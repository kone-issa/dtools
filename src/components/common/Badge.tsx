import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

const variants: Record<Variant, string> = {
  neutral: 'bg-field text-zinc-600',
  accent: 'bg-primary-100 text-primary-700',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-700',
};

export function Badge({ children, variant = 'neutral', className }: { children: ReactNode; variant?: Variant; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded px-1.5 py-px text-[11px] font-medium whitespace-nowrap', variants[variant], className)}>
      {children}
    </span>
  );
}
