import type { AppData } from '../types';
import {
  STORAGE_KEY,
  STORAGE_RECOVERY_KEY,
} from '../utils/appConstants';
import { parseAppDataJson } from './dataValidation';
import { createDefaultData } from './seedData';

/**
 * The only file that talks directly to LocalStorage.
 *
 * UI components never read or write storage themselves; they update React
 * state through the AppContext, and the context saves the whole AppData object
 * with a short debounce.
 */

export interface LoadResult {
  data: AppData;
  /** A friendly message when saved data could not be restored. */
  warning: string | null;
}

/**
 * Reads and validates saved data. If anything goes wrong we return a fresh
 * workspace instead of crashing. The unreadable raw value is copied to a
 * recovery key so it can still be inspected manually.
 */
export function loadAppData(): LoadResult {
  let raw: string | null = null;

  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return {
      data: createDefaultData(),
      warning:
        'Local storage could not be read. DevTrack is running without saving for now.',
    };
  }

  if (raw === null) {
    return { data: createDefaultData(), warning: null };
  }

  const result = parseAppDataJson(raw);

  if (result.data === null) {
    try {
      localStorage.setItem(STORAGE_RECOVERY_KEY, raw);
    } catch {
      // Recovery is best-effort; ignore quota or privacy-mode errors.
    }
    return {
      data: createDefaultData(),
      warning: `Saved data could not be restored (${result.error ?? 'unknown error'}), so a fresh workspace was created.`,
    };
  }

  const warning =
    result.skipped > 0
      ? `${result.skipped} saved ${result.skipped === 1 ? 'entry was' : 'entries were'} unreadable and skipped.`
      : null;

  return { data: result.data, warning };
}

/** Returns false when the browser refuses the write (for example, quota full). */
export function saveAppData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_RECOVERY_KEY);
  } catch {
    // Nothing else we can do if storage is blocked.
  }
}

/** Rough size of the saved JSON, used on the Settings page. */
export function getStoredDataSizeBytes(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw === null ? 0 : new Blob([raw]).size;
  } catch {
    return 0;
  }
}
