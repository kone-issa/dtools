import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { hrefs } from '@/lib/routes';
import type { ToolDefinition } from '@/types';
import { ToolIcon } from './ToolIcon';

interface ToolListItemProps {
  tool: ToolDefinition;
  /** Secondary line; defaults to the tool description. */
  meta?: ReactNode;
  /** Extra controls rendered before the chevron (kept clickable above the stretched link). */
  trailing?: ReactNode;
}

/** Compact row used for recent and favorite tools. Render inside a `<ul>`. */
export function ToolListItem({ tool, meta, trailing }: ToolListItemProps) {
  return (
    <li className="group relative flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-hover has-[a:focus-visible]:bg-surface-hover">
      <ToolIcon tool={tool} size="sm" />
      <div className="min-w-0 flex-1">
        <a
          href={hrefs.tool(tool.id)}
          className="block truncate text-sm font-medium text-zinc-900 outline-none after:absolute after:inset-0 focus-visible:underline"
        >
          {tool.name}
        </a>
        <p className="truncate text-xs text-zinc-500">{meta ?? tool.description}</p>
      </div>
      {trailing && <div className="relative z-10 flex items-center gap-1">{trailing}</div>}
      <ChevronRight className="size-4 shrink-0 text-zinc-400 transition-colors group-hover:text-zinc-600" aria-hidden="true" />
    </li>
  );
}
