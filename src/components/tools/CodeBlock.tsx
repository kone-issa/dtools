import { cn } from '@/lib/cn';

/** Read-only monospaced block for formatted output (JSON, HTML…). */
export function CodeBlock({ code, className, label }: { code: string; className?: string; label?: string }) {
  return (
    <pre
      aria-label={label}
      tabIndex={0}
      className={cn(
        'overflow-auto rounded-md bg-field px-3.5 py-3 font-mono text-[13px] leading-6 whitespace-pre text-zinc-800 outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50',
        className,
      )}
    >
      {code}
    </pre>
  );
}
