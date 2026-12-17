import { useEffect } from 'react';
import { AppStateProvider, useAppState } from '@/context/AppStateContext';
import { TimersProvider } from '@/context/TimersContext';
import { ToastProvider } from '@/context/ToastContext';
import { useHashRoute } from '@/hooks/useHashRoute';
import { routeTitle } from '@/lib/routes';
import { applyTheme, watchSystemTheme } from '@/lib/theme';
import { setPageTitle } from '@/lib/title';
import type { Route } from '@/types';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AppShell } from '@/components/layout/AppShell';
import { AllToolsPage } from '@/pages/AllTools/AllToolsPage';
import { DashboardPage } from '@/pages/Dashboard/DashboardPage';
import { FavoritesPage } from '@/pages/Favorites/FavoritesPage';
import { NotFoundPage } from '@/pages/NotFound/NotFoundPage';
import { RecentPage } from '@/pages/Recent/RecentPage';
import { SettingsPage } from '@/pages/Settings/SettingsPage';
import { ToolPage } from '@/pages/Tool/ToolPage';

/** Keeps <html class="dark"> in sync with the saved theme (and the OS, for "System"). */
function ThemeSync() {
  const { preferences } = useAppState();
  const theme = preferences.theme;
  useEffect(() => {
    applyTheme(theme);
    if (theme !== 'system') return;
    return watchSystemTheme(() => applyTheme('system'));
  }, [theme]);
  return null;
}

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case 'dashboard':
      return <DashboardPage />;
    case 'tools':
      return <AllToolsPage />;
    case 'favorites':
      return <FavoritesPage />;
    case 'recent':
      return <RecentPage />;
    case 'settings':
      return <SettingsPage />;
    case 'tool':
      return <ToolPage id={route.id} />;
    case 'not-found':
      return <NotFoundPage />;
  }
}

export default function App() {
  const route = useHashRoute();
  const routeKey = route.name === 'tool' ? `tool:${route.id}` : route.name;

  useEffect(() => {
    setPageTitle(route.name === 'dashboard' ? 'Dtools · Everyday tools for developers' : `${routeTitle(route)} · Dtools`);
    window.scrollTo(0, 0);
  }, [routeKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ToastProvider>
      <AppStateProvider>
        <TimersProvider>
          <ThemeSync />
          <AppShell route={route}>
            <ErrorBoundary key={routeKey}>
              <Page route={route} />
            </ErrorBoundary>
          </AppShell>
        </TimersProvider>
      </AppStateProvider>
    </ToastProvider>
  );
}
