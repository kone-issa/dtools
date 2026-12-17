import { History, LayoutGrid, X } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { useToast } from '@/context/ToastContext';
import { TOOL_MAP } from '@/data/tools';
import { formatRelativeTime } from '@/lib/format';
import { hrefs } from '@/lib/routes';
import { buttonClasses } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { ConfirmButton } from '@/components/common/ConfirmButton';
import { EmptyState } from '@/components/common/EmptyState';
import { Panel } from '@/components/common/Panel';
import { ToolListItem } from '@/components/tools/ToolListItem';

export function RecentPage() {
  const { recent, removeRecent, clearRecent, preferences } = useAppState();
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">Recently used</h2>
          <p className="mt-1 text-sm text-zinc-500">The last tools you opened, most recent first. History is stored only in this browser.</p>
        </div>
        {recent.length > 0 && (
          <ConfirmButton
            size="sm"
            onConfirm={() => {
              clearRecent();
              toast('Recent history cleared', 'info');
            }}
          >
            Clear history
          </ConfirmButton>
        )}
      </div>

      {!preferences.trackRecent && (
        <Callout
          variant="warning"
          title="History is paused"
          action={
            <a href={hrefs.settings} className={buttonClasses({ size: 'sm' })}>
              Open settings
            </a>
          }
        >
          New tool visits are not being recorded. You can turn history back on in Settings.
        </Callout>
      )}

      {recent.length > 0 ? (
        <Panel bodyClassName="p-0">
          <ul className="divide-y divide-page">
            {recent.map((entry) => {
              const tool = TOOL_MAP[entry.id];
              return (
                <ToolListItem
                  key={entry.id}
                  tool={tool}
                  meta={
                    <>
                      <span className="text-zinc-700">{formatRelativeTime(entry.usedAt)}</span>
                      <span className="hidden sm:inline"> · {tool.description}</span>
                    </>
                  }
                  trailing={
                    <button
                      type="button"
                      onClick={() => {
                        removeRecent(entry.id);
                        toast(`${tool.name} removed from history`, 'info');
                      }}
                      className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-field hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-primary-500"
                      aria-label={`Remove ${tool.name} from history`}
                      title="Remove from history"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  }
                />
              );
            })}
          </ul>
        </Panel>
      ) : (
        <div className="surface rounded-md">
          <EmptyState
            icon={History}
            title="No recent tools"
            description="Open any tool and it will appear here, so you can jump straight back to it."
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
