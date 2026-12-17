import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { CornerDownLeft, History, House, Keyboard, LayoutGrid, Moon, Search, SearchX, Settings, Star, Sun, type LucideIcon } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { TOOL_MAP, TOOLS } from '@/data/tools';
import { cn } from '@/lib/cn';
import { hrefs, navigate } from '@/lib/routes';
import { searchTools } from '@/lib/search';
import { resolveTheme } from '@/lib/theme';
import { isTypingTarget, OPEN_PALETTE_EVENT, openShortcuts } from '@/lib/ui-events';
import { Dialog } from '@/components/common/Dialog';
import { Kbd } from '@/components/common/Kbd';
import { ToolIcon } from '@/components/tools/ToolIcon';
import type { ToolDefinition } from '@/types';
import { Highlight } from './Highlight';

type Group = 'Recent' | 'Tools' | 'Pages' | 'Actions';

interface CommandItem {
  key: string;
  group: Group;
  label: string;
  description: string;
  icon?: LucideIcon;
  tool?: ToolDefinition;
  keywords: string[];
  run: () => void;
}

const GROUP_ORDER: Group[] = ['Recent', 'Tools', 'Pages', 'Actions'];

function matchesAll(item: CommandItem, terms: string[]): boolean {
  const haystack = [item.label, ...item.keywords].join(' ').toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

/**
 * Global command palette (Ctrl/⌘ K or /): jump to any tool or page, or run an
 * app action. Results are filtered as you type, with matches highlighted.
 */
export function CommandPalette() {
  const { recent, preferences, updatePreferences } = useAppState();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const openRef = useRef(false);
  const listId = useId();
  const optionId = (index: number) => `${listId}-option-${index}`;

  const show = useCallback(() => {
    setQuery('');
    setActiveIndex(0);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      const isModK = event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey;
      // On Windows, AltGr is reported as Ctrl+Alt: layouts that type "/" with AltGr must still work.
      const altGr = event.getModifierState('AltGraph') || (event.ctrlKey && event.altKey);
      const isSlash =
        (event.key === '/' || event.code === 'NumpadDivide') && !event.metaKey && (!event.ctrlKey || altGr) && !isTypingTarget(event.target);
      if (isModK) {
        event.preventDefault();
        if (openRef.current) close();
        else show();
      } else if (isSlash) {
        event.preventDefault();
        show();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(OPEN_PALETTE_EVENT, show);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(OPEN_PALETTE_EVENT, show);
    };
  }, [show, close]);

  const terms = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query]);

  const items = useMemo<CommandItem[]>(() => {
    const toolItem = (tool: ToolDefinition, group: Group): CommandItem => ({
      key: `${group}:${tool.id}`,
      group,
      label: tool.name,
      description: tool.description,
      tool,
      keywords: tool.keywords,
      run: () => navigate(hrefs.tool(tool.id)),
    });
    const isDark = resolveTheme(preferences.theme) === 'dark';
    const pages: CommandItem[] = [
      { key: 'page:dashboard', group: 'Pages', label: 'Dashboard', description: 'Home: featured, recent and favorite tools', icon: House, keywords: ['home', 'start'], run: () => navigate(hrefs.dashboard) },
      { key: 'page:tools', group: 'Pages', label: 'All Tools', description: 'Browse every tool by category', icon: LayoutGrid, keywords: ['browse', 'categories', 'list'], run: () => navigate(hrefs.tools) },
      { key: 'page:favorites', group: 'Pages', label: 'Favorites', description: 'Tools you starred', icon: Star, keywords: ['starred', 'pinned'], run: () => navigate(hrefs.favorites) },
      { key: 'page:recent', group: 'Pages', label: 'Recently Used', description: 'Your tool history', icon: History, keywords: ['history', 'recent'], run: () => navigate(hrefs.recent) },
      { key: 'page:settings', group: 'Pages', label: 'Settings', description: 'Theme, tool defaults and stored data', icon: Settings, keywords: ['preferences', 'options', 'config'], run: () => navigate(hrefs.settings) },
    ];
    const actions: CommandItem[] = [
      {
        key: 'action:theme',
        group: 'Actions',
        label: isDark ? 'Switch to light theme' : 'Switch to dark theme',
        description: 'Change the appearance of Dtools',
        icon: isDark ? Sun : Moon,
        keywords: ['theme', 'dark', 'light', 'mode', 'appearance', 'color scheme'],
        run: () => updatePreferences({ theme: isDark ? 'light' : 'dark' }),
      },
      {
        key: 'action:shortcuts',
        group: 'Actions',
        label: 'Keyboard shortcuts',
        description: 'See every shortcut available in Dtools',
        icon: Keyboard,
        keywords: ['keys', 'hotkeys', 'help', 'shortcut'],
        run: openShortcuts,
      },
    ];

    if (terms.length === 0) {
      const recentTools = recent.slice(0, 4).map((entry) => toolItem(TOOL_MAP[entry.id], 'Recent'));
      return [...recentTools, ...TOOLS.map((tool) => toolItem(tool, 'Tools')), ...pages, ...actions];
    }
    return [
      ...searchTools(TOOLS, query).map((tool) => toolItem(tool, 'Tools')),
      ...pages.filter((item) => matchesAll(item, terms)),
      ...actions.filter((item) => matchesAll(item, terms)),
    ];
  }, [terms, query, recent, preferences.theme, updatePreferences]);

  const safeIndex = items.length ? Math.min(activeIndex, items.length - 1) : -1;

  useEffect(() => {
    if (!open || safeIndex < 0) return;
    document.getElementById(optionId(safeIndex))?.scrollIntoView({ block: 'nearest' });
  }, [open, safeIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  const runItem = (item: CommandItem) => {
    setOpen(false);
    // Run after the dialog has closed so focus restoration does not fight the action.
    window.setTimeout(item.run, 0);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (items.length === 0) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((safeIndex + 1) % items.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((safeIndex - 1 + items.length) % items.length);
        break;
      case 'Home':
        event.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        event.preventDefault();
        setActiveIndex(items.length - 1);
        break;
      case 'Enter':
        event.preventDefault();
        if (safeIndex >= 0) runItem(items[safeIndex]);
        break;
    }
  };

  const grouped = GROUP_ORDER.map((group) => ({
    group,
    entries: items.map((item, index) => ({ item, index })).filter(({ item }) => item.group === group),
  })).filter(({ entries }) => entries.length > 0);

  return (
    <Dialog open={open} onClose={close} label="Command palette" initialFocusRef={inputRef}>
      <div className="flex items-center gap-3 px-4">
        <Search className="size-4.5 shrink-0 text-zinc-400" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={safeIndex >= 0 ? optionId(safeIndex) : undefined}
          aria-autocomplete="list"
          aria-label="Search tools, pages and actions"
          placeholder="Search tools, pages and actions…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoComplete="off"
          className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-zinc-900 outline-none placeholder:text-zinc-400"
        />
        <Kbd>Esc</Kbd>
      </div>

      <div className="surface mx-2 mb-2 rounded-md">
        {items.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <SearchX className="size-6 text-zinc-400" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-zinc-900">No results for “{query.trim()}”</p>
            <p className="mt-1 text-xs text-zinc-500">Try a tool name or a keyword such as “json”, “token”, “cron” or “theme”.</p>
          </div>
        ) : (
          <ul id={listId} role="listbox" aria-label="Results" className="max-h-[min(420px,55vh)] overflow-y-auto p-1.5">
            {grouped.map(({ group, entries }) => (
              <li key={group} role="presentation">
                <p className="px-2.5 pt-2.5 pb-1 text-[11px] font-medium tracking-wider text-zinc-500 uppercase" aria-hidden="true">
                  {group}
                </p>
                <ul role="group" aria-label={group}>
                  {entries.map(({ item, index }) => {
                    const active = index === safeIndex;
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.key}
                        id={optionId(index)}
                        role="option"
                        aria-selected={active}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseMove={() => activeIndex !== index && setActiveIndex(index)}
                        onClick={() => runItem(item)}
                        className={cn('flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2', active && 'bg-field')}
                      >
                        {item.tool ? (
                          <ToolIcon tool={item.tool} size="sm" />
                        ) : (
                          Icon && <Icon className="size-5 shrink-0 text-zinc-700" strokeWidth={1.75} aria-hidden="true" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-900">
                            <Highlight text={item.label} terms={terms} />
                          </p>
                          <p className="truncate text-xs text-zinc-500">{item.description}</p>
                        </div>
                        {item.tool && <span className="hidden text-[11px] text-zinc-400 sm:inline">{item.tool.category}</span>}
                        {active && <CornerDownLeft className="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" />}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="hidden items-center gap-4 px-4 pb-3 text-[11px] text-zinc-500 sm:flex">
        <span className="flex items-center gap-1">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd> navigate
        </span>
        <span className="flex items-center gap-1">
          <Kbd>↵</Kbd> open
        </span>
        <span className="flex items-center gap-1">
          <Kbd>Esc</Kbd> close
        </span>
        <span className="ml-auto flex items-center gap-1">
          <Kbd>?</Kbd> all shortcuts
        </span>
      </div>
    </Dialog>
  );
}
