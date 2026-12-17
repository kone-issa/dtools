import { ChevronRight, Menu } from 'lucide-react';
import { hrefs, routeTitle } from '@/lib/routes';
import type { Route } from '@/types';
import { SearchBox } from '@/components/navigation/SearchBox';
import { ThemeToggle } from '@/components/navigation/ThemeToggle';
import { GitHubLink } from '@/components/navigation/GitHubLink';
import { ActiveTimers } from '@/components/time/ActiveTimers';

interface HeaderProps {
  route: Route;
  onOpenMenu: () => void;
}

export function Header({ route, onOpenMenu }: HeaderProps) {
  const title = routeTitle(route);

  return (
    <header className="sticky top-0 z-30 bg-page">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 px-4 py-3.5 sm:px-6 md:h-16 md:flex-nowrap md:py-0 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="-ml-1.5 rounded-md p-1.5 text-zinc-600 hover:bg-surface hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-primary-500 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          {route.name === 'tool' && (
            <>
              <a href={hrefs.tools} className="hidden shrink-0 text-sm text-zinc-500 hover:text-zinc-900 sm:inline">
                All Tools
              </a>
              <ChevronRight className="hidden size-3.5 shrink-0 text-zinc-300 sm:block" aria-hidden="true" />
            </>
          )}
          <h1 className="truncate text-[15px] font-semibold tracking-tight text-zinc-900">{title}</h1>
        </div>

        <span
          className="hidden h-8 shrink-0 items-center rounded-md bg-emerald-50 px-3 text-[13px] text-emerald-700 lg:inline-flex"
          title="Everything runs locally in your browser. Nothing is uploaded."
        >
          <span>
            <span className="font-semibold">100% local</span>
            <span className="hidden 2xl:inline"> · nothing is uploaded</span>
          </span>
        </span>

        <div className="order-last w-full md:order-none md:w-72 lg:w-80">
          <SearchBox />
        </div>
        <ActiveTimers route={route} />
        <div className="flex shrink-0 items-center">
          <GitHubLink />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
