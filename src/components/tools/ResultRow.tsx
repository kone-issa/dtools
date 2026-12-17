import { CopyButton } from '@/components/common/CopyButton';
import { cn } from '@/lib/cn';
import type { ReactNode } from 'react';

interface ResultRowProps {
  label: string;
  value: string;
  /** Extra info next to the label (e.g. "256-bit"). */
  hint?: ReactNode;
  /** Name used in the copy toast; defaults to the label. */
  copyLabel?: string;
  loading?: boolean;
  placeholder?: string;
  mono?: boolean;
  className?: string;
}

/** Label + value + copy button. Used for converted values, hashes and formats. */
export function ResultRow({
  label,
  value,
  hint,
  copyLabel,
  loading = false,
  placeholder = '-',
  mono = true,
  className,
}: ResultRowProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-md bg-field py-2.5 pr-1.5 pl-3.5',
        className
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-zinc-600">{label}</span>
          {hint && <span className="text-zinc-400">{hint}</span>}
        </div>
        {loading ? (
          <div className="mt-2 mb-1 space-y-1.5" aria-label={`Computing ${label}`} role="status">
            <div className="h-3 w-full animate-pulse rounded bg-surface-hover" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-surface-hover" />
          </div>
        ) : (
          <p
            className={cn(
              'mt-0.5 text-sm text-zinc-900 [overflow-wrap:anywhere]',
              mono && 'font-mono text-[13px] leading-6',
              !value && 'text-zinc-400'
            )}
          >
            {value || placeholder}
          </p>
        )}
      </div>
      <CopyButton value={loading ? '' : value} label={copyLabel ?? label} />
    </div>
  );
}
