import { useCallback, useState, type ReactNode } from 'react';
import type { Route } from '@/types';
import { CommandPalette } from '@/components/command/CommandPalette';
import { ShortcutsDialog } from '@/components/command/ShortcutsDialog';
import { AlarmBanner } from '@/components/time/AlarmBanner';
import { Header } from './Header';
import { MobileDrawer } from './MobileDrawer';
import { SidebarContent } from './Sidebar';

export function AppShell({ route, children }: { route: Route; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 bg-page lg:block">
        <SidebarContent route={route} />
      </aside>

      <MobileDrawer open={menuOpen} onClose={closeMenu}>
        <SidebarContent route={route} onNavigate={closeMenu} />
      </MobileDrawer>

      <div className="lg:pl-64">
        <Header route={route} onOpenMenu={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      <CommandPalette />
      <ShortcutsDialog />
      <AlarmBanner />
    </div>
  );
}
