import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { ToastVariant } from '@/types';

export interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

const icons = {
  success: { Icon: CircleCheck, className: 'text-emerald-600' },
  error: { Icon: CircleAlert, className: 'text-red-600' },
  info: { Icon: Info, className: 'text-primary-600' },
} as const;

export function ToastViewport({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end sm:p-6"
    >
      {toasts.map((toast) => {
        const { Icon, className } = icons[toast.variant];
        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-md surface py-2.5 pr-2 pl-3.5 text-sm text-zinc-800"
          >
            <Icon className={cn('size-4 shrink-0', className)} aria-hidden="true" />
            <p className="min-w-0 flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded p-1 text-zinc-500 hover:bg-field hover:text-zinc-800 focus-visible:outline-2 focus-visible:outline-primary-500"
              aria-label="Dismiss notification"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
