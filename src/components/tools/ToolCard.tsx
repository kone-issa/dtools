import { ArrowRight } from 'lucide-react';
import { hrefs } from '@/lib/routes';
import type { ToolDefinition } from '@/types';
import { FavoriteButton } from './FavoriteButton';
import { ToolIcon } from './ToolIcon';

/**
 * Card for a single tool. The title link is stretched over the whole card so the
 * entire surface is clickable while the favorite button stays independently focusable.
 */
export function ToolCard({ tool }: { tool: ToolDefinition }) {
  return (
    <article className="group relative flex flex-col surface rounded-md p-5 transition-colors hover:bg-surface-hover has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary-500 has-[a:focus-visible]:ring-offset-2">
      <div className="flex items-start justify-between gap-3">
        <ToolIcon tool={tool} />
        <FavoriteButton tool={tool} className="relative z-10 -mt-1 -mr-1.5" />
      </div>
      <h3 className="mt-4 text-[15px] font-semibold tracking-tight text-zinc-900">
        <a href={hrefs.tool(tool.id)} className="outline-none after:absolute after:inset-0 after:rounded-md">
          {tool.name}
        </a>
      </h3>
      <p className="mt-1 flex-1 text-sm leading-relaxed text-zinc-500">{tool.description}</p>
      <div className="mt-5 flex items-center justify-between">
        <code className="font-mono text-xs text-zinc-400">{tool.command}</code>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-600">
          Open
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}

export function ToolGrid({ tools }: { tools: ToolDefinition[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tools.map((tool) => (
        <ToolCard key={tool.id} tool={tool} />
      ))}
    </div>
  );
}
