import { History, House, LayoutGrid, Settings, Star } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { TOOLS } from '@/data/tools';

/** Time Tools get their own sidebar section; every other tool is listed under "Tools". */
const TOOL_SECTIONS = [
  { title: 'Tools', tools: TOOLS.filter((tool) => tool.category !== 'Time Tools') },
  { title: 'Time Tools', tools: TOOLS.filter((tool) => tool.category === 'Time Tools') },
];
import { hrefs } from '@/lib/routes';
import type { Route } from '@/types';
import { Logo } from '@/components/navigation/Logo';
import { NavItem, NavSection } from '@/components/navigation/NavItem';

interface SidebarContentProps {
  route: Route;
  /** Called after a navigation link is clicked (used to close the mobile drawer). */
  onNavigate?: () => void;
}

export function SidebarContent({ route, onNavigate }: SidebarContentProps) {
  const { favorites, recent } = useAppState();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Logo onNavigate={onNavigate} />
      </div>

      <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <NavSection>
          <NavItem href={hrefs.dashboard} label="Dashboard" icon={House} active={route.name === 'dashboard'} onNavigate={onNavigate} />
          <NavItem href={hrefs.tools} label="All Tools" icon={LayoutGrid} active={route.name === 'tools'} count={TOOLS.length} onNavigate={onNavigate} />
          <NavItem href={hrefs.favorites} label="Favorites" icon={Star} active={route.name === 'favorites'} count={favorites.length} onNavigate={onNavigate} />
          <NavItem href={hrefs.recent} label="Recently Used" icon={History} active={route.name === 'recent'} count={recent.length} onNavigate={onNavigate} />
        </NavSection>

        {TOOL_SECTIONS.map((section) => (
        <NavSection key={section.title} title={section.title}>
          {section.tools.map((tool) => (
            <NavItem
              key={tool.id}
              href={hrefs.tool(tool.id)}
              label={tool.name}
              icon={tool.icon}
              active={route.name === 'tool' && route.id === tool.id}
              onNavigate={onNavigate}
              trailing={
                favorites.includes(tool.id) ? (
                  <Star className="size-3 shrink-0 fill-amber-400 text-amber-500" aria-label="Favorite" />
                ) : undefined
              }
            />
          ))}
        </NavSection>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 px-3 py-3">
        <NavItem href={hrefs.settings} label="Settings" icon={Settings} active={route.name === 'settings'} onNavigate={onNavigate} />
        <p className="px-2.5 pb-1 text-xs leading-relaxed text-zinc-400">
          Everything runs locally in your browser. Nothing is uploaded.
        </p>
      </div>
    </div>
  );
}
