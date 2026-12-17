import { Search } from 'lucide-react';
import { openSearch } from '@/lib/ui-events';
import { Kbd, modKeyLabel } from '@/components/common/Kbd';

/** Header search field: opens the command palette (also Ctrl/⌘ K or /). */
export function SearchBox() {
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-haspopup="dialog"
      aria-label="Search tools, pages and actions"
      className="group flex h-9 w-full items-center gap-2.5 rounded-md bg-surface pr-2.5 pl-3 text-left text-sm text-zinc-400 transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary-500"
    >
      <Search className="size-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">Search tools…</span>
      <span className="hidden items-center gap-0.5 [--field:var(--color-page)] sm:flex" aria-hidden="true">
        <Kbd>{modKeyLabel}</Kbd>
        <Kbd>K</Kbd>
      </span>
    </button>
  );
}
