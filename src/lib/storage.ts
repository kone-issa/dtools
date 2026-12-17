const PREFIX = 'dtools:';

export const STORAGE_KEYS = {
  favorites: 'favorites',
  recent: 'recent',
  preferences: 'preferences',
  timers: 'timers',
  timerSettings: 'timer-settings',
  timerAlert: 'timer-alert',
} as const;

export function storageKey(key: string): string {
  return PREFIX + key;
}

/** Reads and parses a JSON value. Returns `undefined` when missing, unreadable or unavailable. */
export function readStorage(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(storageKey(key));
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function writeStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(storageKey(key), JSON.stringify(value));
  } catch {
    // Storage may be full or disabled (e.g. private mode); the app keeps working in memory.
  }
}
