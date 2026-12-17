import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'info' | 'success' | 'warning' | 'error';

const styles: Record<Variant, { container: string; icon: string; Icon: typeof Info }> = {
  info: { container: 'bg-primary-100/70 text-primary-950', icon: 'text-primary-600', Icon: Info },
  success: { container: 'bg-emerald-50 text-emerald-950', icon: 'text-emerald-600', Icon: CircleCheck },
  warning: { container: 'bg-amber-50 text-amber-950', icon: 'text-amber-600', Icon: TriangleAlert },
  error: { container: 'bg-red-50 text-red-950', icon: 'text-red-600', Icon: CircleAlert },
};

interface CalloutProps {
  variant?: Variant;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function Callout({ variant = 'info', title, children, action, className }: CalloutProps) {
  const { container, icon, Icon } = styles[variant];
  return (
    <div role={variant === 'error' ? 'alert' : undefined} className={cn('flex gap-3 rounded-md px-3.5 py-3 text-sm', container, className)}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', icon)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn('opacity-90', Boolean(title) && 'mt-0.5')}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}
