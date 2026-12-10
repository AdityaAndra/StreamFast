import { useSyncExternalStore } from 'react';

/**
 * Calendar "Remind me": titles you asked to be reminded about, with the date they come out.
 * The bell (components/Brand.tsx) shows them as "Reminder" before the day and "Out Now" /
 * "New Episode" on it. Kept in this browser only (not part of cloud sync yet).
 */
export interface Reminder {
  /** movie-<id> or tv-<id>-s<season>e<episode> */
  key: string;
  title: string;
  /** "In cinemas", "S2:E5 · Season Finale", … */
  sub: string;
  /** YYYY-MM-DD */
  date: string;
  img: string | null;
  to: string;
  tv: boolean;
}

const KEY = 'sf_reminders';
const listeners = new Set<() => void>();

/** Reminders whose day is over two weeks gone are dropped. */
const read = (): Reminder[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(v)) return [];
    const cutoff = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
    return v.filter((r) => r && typeof r.key === 'string' && typeof r.date === 'string' && r.date >= cutoff);
  } catch {
    return [];
  }
};

// One array per change, so useSyncExternalStore sees a stable value between changes.
let current = read();

export const toggleReminder = (r: Reminder) => {
  current = current.some((x) => x.key === r.key) ? current.filter((x) => x.key !== r.key) : [...current, r];
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useReminders = (): Reminder[] => useSyncExternalStore(subscribe, () => current);
