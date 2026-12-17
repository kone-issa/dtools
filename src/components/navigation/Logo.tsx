import { hrefs } from '@/lib/routes';

export function LogoMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" className="fill-primary-500" />
      <path
        d="M9.5 11l5 5-5 5"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17 21h6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <a
      href={hrefs.dashboard}
      onClick={onNavigate}
      className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      aria-label="Dtools - go to dashboard"
    >
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-tight text-zinc-900">Dtools</span>
      <span className="rounded bg-surface px-1 font-mono text-[10px] leading-4 text-zinc-400">
        v0.1
      </span>
    </a>
  );
}
