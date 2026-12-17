import { useMemo, useState } from 'react';
import { Search, SearchX } from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS } from '@/data/tools';
import { cn } from '@/lib/cn';
import { searchTools } from '@/lib/search';
import type { ToolCategory } from '@/types';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { inputClasses } from '@/components/common/Field';
import { ToolGrid } from '@/components/tools/ToolCard';

type Filter = 'All' | ToolCategory;

export function AllToolsPage() {
  const [filter, setFilter] = useState<Filter>('All');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([['All', TOOLS.length]]);
    for (const tool of TOOLS) map.set(tool.category, (map.get(tool.category) ?? 0) + 1);
    return map;
  }, []);

  const visible = useMemo(() => {
    const byCategory = filter === 'All' ? TOOLS : TOOLS.filter((tool) => tool.category === filter);
    return searchTools(byCategory, query);
  }, [filter, query]);

  const reset = () => {
    setFilter('All');
    setQuery('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">All tools</h2>
        <p className="mt-1 text-sm text-zinc-500">Every Dtools utility, grouped by what it does. All of them run entirely in your browser.</p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
          {(['All', ...TOOL_CATEGORIES] as Filter[]).map((category) => {
            const active = filter === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                aria-pressed={active}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary-500',
                  active ? 'bg-primary-500 text-white' : 'bg-surface text-zinc-600 hover:bg-surface-hover hover:text-zinc-900',
                )}
              >
                {category}
                <span className={cn('text-xs tabular-nums', active ? 'text-zinc-400' : 'text-zinc-400')}>{counts.get(category) ?? 0}</span>
              </button>
            );
          })}
        </div>
        <div className="relative md:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter tools…"
            aria-label="Filter tools"
            className={cn(inputClasses, 'pl-9')}
          />
        </div>
      </div>

      {visible.length > 0 ? (
        <ToolGrid tools={visible} />
      ) : (
        <div className="surface rounded-md">
          <EmptyState
            icon={SearchX}
            title="No tools found"
            description={query ? `Nothing in ${filter === 'All' ? 'any category' : filter} matches “${query.trim()}”.` : 'There are no tools in this category yet.'}
            action={<Button onClick={reset}>Reset filters</Button>}
          />
        </div>
      )}
    </div>
  );
}
