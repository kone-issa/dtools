import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { isToolId } from '@/data/tools';
import { usePersistentState } from '@/hooks/usePersistentState';
import { STORAGE_KEYS } from '@/lib/storage';
import type { JsonIndent, Preferences, RecentEntry, ThemePreference, TimestampUnit, ToolId } from '@/types';

export const MAX_RECENT = 10;
export const MAX_UUID_QUANTITY = 1000;

export const DEFAULT_PREFERENCES: Preferences = {
  jsonIndent: '2',
  uuidQuantity: 5,
  uuidUppercase: false,
  uuidHyphens: true,
  timestampUnit: 'auto',
  hashUppercase: false,
  trackRecent: true,
  theme: 'light',
};

function sanitizeFavorites(raw: unknown): ToolId[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(isToolId))];
}

function sanitizeRecent(raw: unknown): RecentEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<ToolId>();
  const entries: RecentEntry[] = [];
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) continue;
    const { id, usedAt } = item as Record<string, unknown>;
    if (!isToolId(id) || typeof usedAt !== 'number' || !Number.isFinite(usedAt) || seen.has(id)) continue;
    seen.add(id);
    entries.push({ id, usedAt });
  }
  return entries.slice(0, MAX_RECENT);
}

function sanitizePreferences(raw: unknown): Preferences {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const pick = <T,>(value: unknown, valid: (v: unknown) => v is T, fallback: T): T => (valid(value) ? value : fallback);
  const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
  const isIndent = (v: unknown): v is JsonIndent => v === '2' || v === '4' || v === 'tab';
  const isUnit = (v: unknown): v is TimestampUnit => v === 'auto' || v === 's' || v === 'ms';
  const isTheme = (v: unknown): v is ThemePreference => v === 'light' || v === 'dark' || v === 'system';
  const isQuantity = (v: unknown): v is number =>
    typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= MAX_UUID_QUANTITY;

  return {
    jsonIndent: pick(source.jsonIndent, isIndent, DEFAULT_PREFERENCES.jsonIndent),
    uuidQuantity: pick(source.uuidQuantity, isQuantity, DEFAULT_PREFERENCES.uuidQuantity),
    uuidUppercase: pick(source.uuidUppercase, isBool, DEFAULT_PREFERENCES.uuidUppercase),
    uuidHyphens: pick(source.uuidHyphens, isBool, DEFAULT_PREFERENCES.uuidHyphens),
    timestampUnit: pick(source.timestampUnit, isUnit, DEFAULT_PREFERENCES.timestampUnit),
    hashUppercase: pick(source.hashUppercase, isBool, DEFAULT_PREFERENCES.hashUppercase),
    trackRecent: pick(source.trackRecent, isBool, DEFAULT_PREFERENCES.trackRecent),
    theme: pick(source.theme, isTheme, DEFAULT_PREFERENCES.theme),
  };
}

interface AppStateValue {
  favorites: ToolId[];
  isFavorite: (id: ToolId) => boolean;
  /** Toggles a favorite and returns whether the tool is now a favorite. */
  toggleFavorite: (id: ToolId) => boolean;
  clearFavorites: () => void;
  recent: RecentEntry[];
  recordRecent: (id: ToolId) => void;
  removeRecent: (id: ToolId) => void;
  clearRecent: () => void;
  preferences: Preferences;
  updatePreferences: (patch: Partial<Preferences>) => void;
  resetPreferences: () => void;
}

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = usePersistentState(STORAGE_KEYS.favorites, sanitizeFavorites);
  const [recent, setRecent] = usePersistentState(STORAGE_KEYS.recent, sanitizeRecent);
  const [preferences, setPreferences] = usePersistentState(STORAGE_KEYS.preferences, sanitizePreferences);

  const isFavorite = useCallback((id: ToolId) => favorites.includes(id), [favorites]);

  const toggleFavorite = useCallback(
    (id: ToolId) => {
      const willBeFavorite = !favorites.includes(id);
      setFavorites((current) => (current.includes(id) ? current.filter((fav) => fav !== id) : [...current, id]));
      return willBeFavorite;
    },
    [favorites, setFavorites],
  );

  const clearFavorites = useCallback(() => setFavorites([]), [setFavorites]);

  const trackRecent = preferences.trackRecent;
  const recordRecent = useCallback(
    (id: ToolId) => {
      if (!trackRecent) return;
      setRecent((current) => [{ id, usedAt: Date.now() }, ...current.filter((entry) => entry.id !== id)].slice(0, MAX_RECENT));
    },
    [trackRecent, setRecent],
  );

  const removeRecent = useCallback(
    (id: ToolId) => setRecent((current) => current.filter((entry) => entry.id !== id)),
    [setRecent],
  );

  const clearRecent = useCallback(() => setRecent([]), [setRecent]);

  const updatePreferences = useCallback(
    (patch: Partial<Preferences>) => setPreferences((current) => sanitizePreferences({ ...current, ...patch })),
    [setPreferences],
  );

  const resetPreferences = useCallback(() => setPreferences(DEFAULT_PREFERENCES), [setPreferences]);

  const value = useMemo<AppStateValue>(
    () => ({
      favorites,
      isFavorite,
      toggleFavorite,
      clearFavorites,
      recent,
      recordRecent,
      removeRecent,
      clearRecent,
      preferences,
      updatePreferences,
      resetPreferences,
    }),
    [favorites, isFavorite, toggleFavorite, clearFavorites, recent, recordRecent, removeRecent, clearRecent, preferences, updatePreferences, resetPreferences],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('useAppState must be used within an AppStateProvider');
  return context;
}
