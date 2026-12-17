import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface PanelProps {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** Flat #eaeef4 card with an optional header row. No border, no shadow. */
export function Panel({ title, description, actions, children, className, bodyClassName }: PanelProps) {
  const hasHeader = title || description || actions;
  return (
    <section className={cn('surface rounded-md', className)}>
      {hasHeader && (
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pt-4 pb-3">
          <div className="min-w-0">
            {title && <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-zinc-500">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('p-4', Boolean(hasHeader) && 'pt-0', bodyClassName)}>{children}</div>
    </section>
  );
}
