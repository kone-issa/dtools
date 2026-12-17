import { isToolId, TOOL_MAP } from '@/data/tools';
import type { Route, ToolId } from '@/types';

export const hrefs = {
  dashboard: '#/',
  tools: '#/tools',
  favorites: '#/favorites',
  recent: '#/recent',
  settings: '#/settings',
  tool: (id: ToolId) => `#/tools/${id}`,
} as const;

export function parseHash(hash: string): Route {
  const segments = hash.replace(/^#/, '').split('/').filter(Boolean);
  if (segments.length === 0) return { name: 'dashboard' };

  const [first, second, ...rest] = segments;
  if (rest.length > 0) return { name: 'not-found' };

  switch (first) {
    case 'tools':
      if (second === undefined) return { name: 'tools' };
      return isToolId(second) ? { name: 'tool', id: second } : { name: 'not-found' };
    case 'favorites':
    case 'recent':
    case 'settings':
      return second === undefined ? { name: first } : { name: 'not-found' };
    default:
      return { name: 'not-found' };
  }
}

export function routeTitle(route: Route): string {
  switch (route.name) {
    case 'dashboard':
      return 'Dashboard';
    case 'tools':
      return 'All Tools';
    case 'favorites':
      return 'Favorites';
    case 'recent':
      return 'Recently Used';
    case 'settings':
      return 'Settings';
    case 'tool':
      return TOOL_MAP[route.id].name;
    case 'not-found':
      return 'Page not found';
  }
}

export function navigate(href: string): void {
  window.location.hash = href.replace(/^#/, '');
}
