import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { Kbd, modKeyLabel } from '@/components/common/Kbd';
import { Panel } from '@/components/common/Panel';
import { FavoriteButton } from '@/components/tools/FavoriteButton';
import { ToolGrid } from '@/components/tools/ToolCard';
import { ToolIcon } from '@/components/tools/ToolIcon';
import { ToolListItem } from '@/components/tools/ToolListItem';
import { useAppState } from '@/context/AppStateContext';
import { FEATURED_TOOLS, TOOL_MAP, TOOLS } from '@/data/tools';
import { formatRelativeTime } from '@/lib/format';
import { hrefs } from '@/lib/routes';
import { searchTools } from '@/lib/search';
import { openSearch } from '@/lib/ui-events';
import type { ToolDefinition } from '@/types';
import {
  ArrowRight,
  History,
  Search,
  SearchX,
  Lock,
  Zap,
  Star,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'Working late';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function SectionHeading({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-zinc-900">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
      </div>
      {href && (
        <a
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          {linkLabel}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

function FeaturedCard({ tool }: { tool: ToolDefinition }) {
  return (
    <article className="group relative flex flex-col surface rounded-md p-5 transition-colors hover:bg-surface-hover has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary-500 has-[a:focus-visible]:ring-offset-2">
      <div className="flex items-center gap-3">
        <ToolIcon tool={tool} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-semibold tracking-tight text-zinc-900">
            <a
              href={hrefs.tool(tool.id)}
              className="outline-none after:absolute after:inset-0 after:rounded-md"
            >
              {tool.name}
            </a>
          </h3>
          <code className="font-mono text-xs text-zinc-400">{tool.command}</code>
        </div>
        <FavoriteButton tool={tool} className="relative z-10 -mr-1.5" />
      </div>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-500">{tool.description}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {tool.highlights.map((highlight) => (
          <span
            key={highlight}
            className="rounded bg-field px-1.5 py-0.5 text-[11px] font-medium text-zinc-600"
          >
            {highlight}
          </span>
        ))}
      </div>
    </article>
  );
}

export function DashboardPage() {
  const { favorites, recent } = useAppState();
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchTools(TOOLS, query), [query]);
  const searching = query.trim().length > 0;
  const favoriteTools = favorites.map((id) => TOOL_MAP[id]);

  return (
    <div className="space-y-10">
      {/* Welcome */}
      <section className="overflow-hidden surface rounded-md">
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12">
          <div>
            <p className="text-sm font-medium text-primary-600">{greeting()}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance text-zinc-900 sm:text-3xl">
              Everyday tools for developers.
            </h2>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-zinc-500">
              Format, generate, encode and convert - instantly, right in your browser. Nothing you
              type ever leaves this device.
            </p>
            <div className="relative mt-6 max-w-xl">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setQuery('');
                  if (event.key === 'Enter' && results.length > 0 && searching)
                    window.location.hash = hrefs.tool(results[0].id).slice(1);
                }}
                placeholder="Try “json”, “uuid” or “sha256”"
                aria-label="Filter tools"
                spellCheck={false}
                autoComplete="off"
                className="h-11 w-full rounded-md bg-field pr-10 pl-10 text-[15px] text-zinc-900 outline-none transition-shadow placeholder:text-zinc-400 focus:ring-2 focus:ring-primary-500/50"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1.5 text-zinc-400 hover:bg-surface hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-primary-500"
                  aria-label="Clear search"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <ul className="space-y-4 self-center text-sm">
            {[
              {
                icon: Lock,
                title: '100% local',
                text: 'All processing happens in your browser.',
              },
              {
                icon: Zap,
                title: `${TOOLS.length} focused tools`,
                text: 'Fast, keyboard-friendly, no clutter.',
              },
              {
                icon: Star,
                title: 'Yours to arrange',
                text: 'Favorites and history persist locally.',
              },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <Icon
                  className="mt-0.5 size-4 shrink-0 text-zinc-700"
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium text-zinc-900">{title}</p>
                  <p className="text-zinc-500">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {searching ? (
        <section aria-live="polite">
          <SectionHeading
            title="Search results"
            description={`${results.length} ${results.length === 1 ? 'tool matches' : 'tools match'} “${query.trim()}”`}
          />
          {results.length > 0 ? (
            <ToolGrid tools={results} />
          ) : (
            <div className="surface rounded-md">
              <EmptyState
                icon={SearchX}
                title="No matching tools"
                description="Try a different keyword, such as “uuid”, “color” or “epoch”."
                action={<Button onClick={() => setQuery('')}>Clear search</Button>}
              />
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Recent + favorites */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel
              title="Recently used"
              actions={
                recent.length > 0 ? (
                  <a
                    href={hrefs.recent}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700"
                  >
                    View all
                  </a>
                ) : undefined
              }
              bodyClassName="p-0"
            >
              {recent.length === 0 ? (
                <EmptyState
                  compact
                  icon={History}
                  title="Nothing here yet"
                  description="Tools you open will show up here for quick access."
                />
              ) : (
                <ul className="divide-y divide-page">
                  {recent.slice(0, 4).map((entry) => (
                    <ToolListItem
                      key={entry.id}
                      tool={TOOL_MAP[entry.id]}
                      meta={`Used ${formatRelativeTime(entry.usedAt)}`}
                    />
                  ))}
                </ul>
              )}
            </Panel>

            <Panel
              title="Favorites"
              actions={
                favoriteTools.length > 0 ? (
                  <a
                    href={hrefs.favorites}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700"
                  >
                    View all
                  </a>
                ) : undefined
              }
              bodyClassName="p-0"
            >
              {favoriteTools.length === 0 ? (
                <EmptyState
                  compact
                  icon={Star}
                  title="No favorites yet"
                  description="Star any tool to pin it here and in the sidebar."
                />
              ) : (
                <ul className="divide-y divide-page">
                  {favoriteTools.slice(0, 4).map((tool) => (
                    <ToolListItem key={tool.id} tool={tool} />
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          {/* Featured */}
          <section>
            <SectionHeading title="Featured" description="The tools developers reach for most." />
            <div className="grid gap-4 md:grid-cols-3">
              {FEATURED_TOOLS.map((tool) => (
                <FeaturedCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>

          {/* All tools */}
          <section>
            <SectionHeading
              title="All tools"
              description={`${TOOLS.length} utilities, ready when you are.`}
              href={hrefs.tools}
              linkLabel="Browse by category"
            />
            <ToolGrid tools={TOOLS} />
          </section>
        </>
      )}

      <div className="flex justify-center pb-2">
        <button
          type="button"
          onClick={openSearch}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-500 transition-colors hover:text-zinc-800 focus-visible:outline-2 focus-visible:outline-primary-500"
        >
          Press <Kbd>/</Kbd> or <Kbd>{modKeyLabel}</Kbd>
          <Kbd>K</Kbd> anywhere to search tools
        </button>
      </div>
    </div>
  );
}
