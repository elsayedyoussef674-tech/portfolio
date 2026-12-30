import type { ActivityEntry } from '../data/portfolioData';

export const ACTIVITY_STORAGE_KEY = 'ye_admin_activity_log';
export const MAX_ACTIVITY_ENTRIES = 8;

function isValidActivityEntry(value: unknown): value is ActivityEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Record<string, unknown>;
  if (
    typeof entry.id !== 'string' ||
    typeof entry.target !== 'string' ||
    typeof entry.time !== 'string'
  ) {
    return false;
  }
  const action = entry.action;
  if (!action || typeof action !== 'object') return false;
  const localized = action as Record<string, unknown>;
  return typeof localized.en === 'string' && typeof localized.ar === 'string';
}

export function parseStoredActivity(raw: string | null): ActivityEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidActivityEntry).slice(0, MAX_ACTIVITY_ENTRIES);
  } catch {
    return [];
  }
}

export function readStoredActivity(): ActivityEntry[] {
  try {
    return parseStoredActivity(window.localStorage.getItem(ACTIVITY_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function writeStoredActivity(entries: ActivityEntry[]): void {
  try {
    window.localStorage.setItem(
      ACTIVITY_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_ACTIVITY_ENTRIES))
    );
  } catch {
    // Ignore restricted storage errors (e.g. private browsing / quota exceeded)
  }
}
