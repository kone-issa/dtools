import { useMemo, useSyncExternalStore } from 'react';
import { parseHash } from '@/lib/routes';
import type { Route } from '@/types';

function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function getSnapshot() {
  return window.location.hash;
}

/** Minimal hash router: survives refreshes and works on any static host. */
export function useHashRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getSnapshot, () => '');
  return useMemo(() => parseHash(hash), [hash]);
}
