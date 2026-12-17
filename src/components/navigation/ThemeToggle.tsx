import { Moon, Sun } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { resolveTheme } from '@/lib/theme';

/** One-click light/dark switch in the header. The full choice (incl. System) lives in Settings. */
export function ThemeToggle() {
  const { preferences, updatePreferences } = useAppState();
  const isDark = resolveTheme(preferences.theme) === 'dark';
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      onClick={() => updatePreferences({ theme: isDark ? 'light' : 'dark' })}
      aria-label={label}
      title={label}
      className="flex size-9 shrink-0 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-surface hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-primary-500"
    >
      {isDark ? <Sun className="size-4.5" aria-hidden="true" /> : <Moon className="size-4.5" aria-hidden="true" />}
    </button>
  );
}
