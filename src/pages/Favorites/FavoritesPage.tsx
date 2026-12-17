import { LayoutGrid, Star } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { useToast } from '@/context/ToastContext';
import { TOOL_MAP } from '@/data/tools';
import { pluralize } from '@/lib/format';
import { hrefs } from '@/lib/routes';
import { buttonClasses } from '@/components/common/Button';
import { ConfirmButton } from '@/components/common/ConfirmButton';
import { EmptyState } from '@/components/common/EmptyState';
import { ToolGrid } from '@/components/tools/ToolCard';

export function FavoritesPage() {
  const { favorites, clearFavorites } = useAppState();
  const { toast } = useToast();
  const tools = favorites.map((id) => TOOL_MAP[id]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">Favorites</h2>
          <p className="mt-1 text-sm text-zinc-500">
            {tools.length ? `${pluralize(tools.length, 'tool')} pinned for quick access.` : 'Pin the tools you use most.'}
          </p>
        </div>
        {tools.length > 0 && (
          <ConfirmButton
            size="sm"
            onConfirm={() => {
              clearFavorites();
              toast('All favorites removed', 'info');
            }}
          >
            Remove all
          </ConfirmButton>
        )}
      </div>

      {tools.length > 0 ? (
        <ToolGrid tools={tools} />
      ) : (
        <div className="surface rounded-md">
          <EmptyState
            icon={Star}
            title="No favorites yet"
            description="Select the star on any tool card or tool page to add it here. Favorites are saved in this browser."
            action={
              <a href={hrefs.tools} className={buttonClasses({ variant: 'primary' })}>
                <LayoutGrid className="size-4" aria-hidden="true" />
                Browse all tools
              </a>
            }
          />
        </div>
      )}
    </div>
  );
}
