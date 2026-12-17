import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

interface NavItemProps {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  count?: number;
  trailing?: ReactNode;
  onNavigate?: () => void;
}

export function NavItem({ href, label, icon: Icon, active, count, trailing, onNavigate }: NavItemProps) {
  return (
    <a
      href={href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
        active ? 'bg-surface font-medium text-primary-700' : 'text-zinc-600 hover:bg-surface/60 hover:text-zinc-900',
      )}
    >
      <Icon
        className={cn('size-4 shrink-0', active ? 'text-primary-600' : 'text-zinc-500 group-hover:text-zinc-600')}
        strokeWidth={1.85}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
      {count !== undefined && count > 0 && (
        <span className="rounded bg-surface px-1.5 text-[11px] leading-[18px] font-medium text-zinc-500 tabular-nums group-aria-[current=page]:bg-page">
          {count}
        </span>
      )}
    </a>
  );
}

export function NavSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div>
      {title && <p className="mb-1 px-2.5 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">{title}</p>}
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}
