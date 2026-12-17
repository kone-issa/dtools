import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { readStorage, storageKey, writeStorage } from '@/lib/storage';

/**
 * useState backed by localStorage. `sanitize` turns whatever is stored (possibly
 * corrupted or from an older version) into a valid value. It must be a stable
 * function reference (e.g. module-level). Changes made in other tabs are synced.
 */
export function usePersistentState<T>(key: string, sanitize: (raw: unknown) => T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => sanitize(readStorage(key)));

  useEffect(() => {
    writeStorage(key, value);
  }, [key, value]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey(key)) setValue(sanitize(readStorage(key)));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, sanitize]);

  return [value, setValue];
}
