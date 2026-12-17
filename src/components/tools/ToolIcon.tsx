import type { ToolDefinition } from '@/types';
import { cn } from '@/lib/cn';

const sizes = {
  sm: 'size-5',
  md: 'size-6',
  lg: 'size-7',
} as const;

/** Plain tool icon used across the app: no tile, no background, neutral color. */
export function ToolIcon({ tool, size = 'md', className }: { tool: ToolDefinition; size?: keyof typeof sizes; className?: string }) {
  const Icon = tool.icon;
  return (
    <Icon
      className={cn('shrink-0 text-zinc-700', sizes[size], className)}
      strokeWidth={1.75}
      aria-hidden="true"
    />
  );
}
