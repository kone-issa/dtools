import type { ToolDefinition } from '@/types';
import { Badge } from '@/components/common/Badge';
import { FavoriteButton } from './FavoriteButton';
import { ToolIcon } from './ToolIcon';

export function ToolHeader({ tool }: { tool: ToolDefinition }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 gap-4">
        <ToolIcon tool={tool} size="lg" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-zinc-900">{tool.name}</h2>
            <Badge>{tool.category}</Badge>
            <Badge variant="success">
              Runs locally
            </Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-500">{tool.longDescription}</p>
        </div>
      </div>
      <FavoriteButton tool={tool} variant="button" className="self-start" />
    </div>
  );
}
