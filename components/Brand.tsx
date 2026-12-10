import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { SearchResult, WatchProgress } from '../types';
import { getNowPlayingMovies, getAiringTodayTv, tmdbGet } from '../services/tmdb';
import { useCachedData } from '../utils/useCachedData';
import { getTitle, tmdbImage, titlePath } from '../utils/media';
import { Link, navigate } from '../utils/router';
import { useAppContext } from '../contexts/AppContext';
import { notifyLocalDataChange, onRemoteDataApplied } from '../services/storage';
import { BellIcon } from './Icons';
import colors from '../tailwind.colors.js';
import { useReminders, Reminder } from '../utils/reminders';

/** StreamFast wordmark (option D5 "Lean"): bold lowercase "stream" in off-white, then "fast" in
 *  StreamFast red, in italic and leaning forward. Letters are Plus Jakarta Sans ExtraBold /
 *  ExtraBold Italic converted to vector paths, so it looks identical everywhere with no font to load. */
export const StreamFastLogo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 -31.3 199.4 32.3" className={`sf-logo ${className}`} role="img" aria-label="StreamFast">
    <path className="fill-netflix-logo-white" d="M10.76 0.48Q7.16 0.48 4.5 -1.22Q1.84 -2.92 0.88 -5.8L5.28 -7.88Q6.12 -6.12 7.56 -5.12Q9 -4.12 10.76 -4.12Q13.4 -4.12 13.4 -6.08Q13.4 -7.4 11.24 -8L7.52 -9.04Q4.84 -9.8 3.4 -11.5Q1.96 -13.2 1.96 -15.52Q1.96 -17.56 3 -19.08Q4.04 -20.6 5.92 -21.46Q7.8 -22.32 10.24 -22.32Q13.44 -22.32 15.86 -20.82Q18.28 -19.32 19.28 -16.6L14.84 -14.52Q14.36 -15.88 13.1 -16.7Q11.84 -17.52 10.24 -17.52Q9.08 -17.52 8.42 -17.04Q7.76 -16.56 7.76 -15.72Q7.76 -14.44 10.12 -13.76L13.6 -12.72Q16.32 -11.92 17.76 -10.3Q19.2 -8.68 19.2 -6.32Q19.2 -3.28 16.88 -1.4Q14.56 0.48 10.76 0.48ZM31.32 0.24Q27.36 0.24 25.18 -1.9Q23 -4.04 23 -7.88V-16.64H19.32V-21.84H19.52Q23 -21.84 23 -25.2V-26.8H29V-21.84H34.12V-16.64H29V-8.28Q29 -4.96 32.72 -4.96Q33.28 -4.96 34.12 -5.08V0Q33.52 0.08 32.76 0.16Q32 0.24 31.32 0.24ZM35.64 0V-21.84H41.24V-18.56Q42.08 -20.6 43.62 -21.34Q45.16 -22.08 47.16 -22.08H48.44V-16.88H46.56Q44.36 -16.88 43 -15.54Q41.64 -14.2 41.64 -11.76V0ZM59.6 0.48Q56.12 0.48 53.56 -1.06Q51 -2.6 49.6 -5.2Q48.2 -7.8 48.2 -10.96Q48.2 -14.24 49.66 -16.8Q51.12 -19.36 53.6 -20.84Q56.08 -22.32 59.2 -22.32Q62.68 -22.32 65.08 -20.88Q67.48 -19.44 68.74 -17.02Q70 -14.6 70 -11.56Q70 -10.92 69.94 -10.3Q69.88 -9.68 69.72 -9.24H54.44Q54.68 -7.2 56.08 -5.96Q57.48 -4.72 59.68 -4.72Q61.28 -4.72 62.42 -5.36Q63.56 -6 64.2 -7.12L69 -4.84Q68 -2.44 65.48 -0.98Q62.96 0.48 59.6 0.48ZM59.2 -17.52Q57.44 -17.52 56.22 -16.52Q55 -15.52 54.56 -13.64H63.64Q63.44 -15.36 62.24 -16.44Q61.04 -17.52 59.2 -17.52ZM78.28 0.48Q74.76 0.48 72.7 -1.2Q70.64 -2.88 70.64 -5.84Q70.64 -8.6 72.56 -10.4Q74.48 -12.2 78.4 -12.84L84.44 -13.8V-14.4Q84.44 -15.64 83.46 -16.48Q82.48 -17.32 80.8 -17.32Q79.2 -17.32 77.98 -16.44Q76.76 -15.56 76.2 -14.12L71.4 -16.4Q72.36 -19.12 74.98 -20.72Q77.6 -22.32 81.08 -22.32Q83.84 -22.32 85.96 -21.32Q88.08 -20.32 89.26 -18.54Q90.44 -16.76 90.44 -14.4V0H84.84V-2.04Q82.36 0.48 78.28 0.48ZM76.84 -6.04Q76.84 -5.04 77.6 -4.48Q78.36 -3.92 79.48 -3.92Q81.72 -3.92 83.08 -5.32Q84.44 -6.72 84.44 -8.72V-9.4L79.48 -8.52Q78.2 -8.28 77.52 -7.7Q76.84 -7.12 76.84 -6.04ZM92.84 0V-21.84H98.44V-19.16Q99.28 -20.76 100.88 -21.54Q102.48 -22.32 104.56 -22.32Q106.72 -22.32 108.5 -21.42Q110.28 -20.52 111.2 -18.96Q112.36 -20.68 114.1 -21.5Q115.84 -22.32 117.96 -22.32Q120.32 -22.32 122.14 -21.28Q123.96 -20.24 125 -18.38Q126.04 -16.52 126.04 -14.04V0H120.04V-12.76Q120.04 -14.64 119.02 -15.78Q118 -16.92 116.24 -16.92Q114.48 -16.92 113.46 -15.78Q112.44 -14.64 112.44 -12.76V0H106.44V-12.76Q106.44 -14.64 105.42 -15.78Q104.4 -16.92 102.64 -16.92Q100.88 -16.92 99.86 -15.78Q98.84 -14.64 98.84 -12.76V0Z" />
    <path className="fill-netflix-red" d="M127.59 0 132.24 -16.64H128.6L130.06 -21.84H133.74L133.88 -22.32Q135.06 -26.16 137.75 -28.22Q140.44 -30.28 144.4 -30.28Q145.04 -30.28 145.63 -30.2Q146.22 -30.12 146.61 -30.04L145.5 -25Q145.11 -25.08 144.83 -25.08Q144.55 -25.08 144.35 -25.08Q142.55 -25.08 141.42 -24.42Q140.29 -23.76 139.82 -22.12L139.74 -21.84H144.42L142.96 -16.64H138.28L133.63 0ZM146.32 0.48Q143.04 0.48 141.25 -1.04Q139.47 -2.56 139.88 -5.48Q140.18 -7.64 141.49 -9.14Q142.8 -10.64 144.83 -11.56Q146.86 -12.48 149.31 -12.84L155.89 -13.84L156.05 -14.4Q156.44 -15.76 155.51 -16.54Q154.58 -17.32 153.14 -17.32Q151.42 -17.32 149.93 -16.38Q148.44 -15.44 147.55 -14L143.27 -16.52Q144.93 -19.24 147.87 -20.78Q150.8 -22.32 154.2 -22.32Q156.96 -22.32 158.96 -21.28Q160.95 -20.24 161.83 -18.4Q162.71 -16.56 162.01 -14.12L158.07 0H152.43L152.9 -1.68Q151.39 -0.56 149.77 -0.04Q148.16 0.48 146.32 0.48ZM146.13 -5.84Q145.99 -4.84 146.64 -4.38Q147.3 -3.92 148.42 -3.92Q150.62 -3.92 152.28 -5.38Q153.95 -6.84 154.51 -8.84L154.67 -9.4L149.54 -8.48Q148.26 -8.24 147.28 -7.62Q146.29 -7 146.13 -5.84ZM169.28 0.48Q166.92 0.48 165.05 -0.32Q163.18 -1.12 162.07 -2.56Q160.95 -4 160.78 -5.92L165.56 -7.76Q166 -6.04 167.16 -5.08Q168.33 -4.12 170.09 -4.12Q171.57 -4.12 172.39 -4.72Q173.21 -5.32 173.33 -6.16Q173.46 -7.04 172.87 -7.42Q172.28 -7.8 171.75 -7.96L168.25 -9Q165.95 -9.68 164.87 -11.26Q163.79 -12.84 164.1 -15.04Q164.4 -17.16 165.77 -18.8Q167.14 -20.44 169.27 -21.38Q171.4 -22.32 173.92 -22.32Q177.2 -22.32 179.28 -20.76Q181.36 -19.2 181.74 -16.48L176.88 -14.64Q176.79 -15.96 175.66 -16.74Q174.53 -17.52 173.05 -17.52Q171.81 -17.52 170.96 -17.02Q170.11 -16.52 169.98 -15.6Q169.86 -14.72 170.48 -14.32Q171.1 -13.92 171.79 -13.72L175.01 -12.68Q177.38 -11.92 178.47 -10.4Q179.55 -8.88 179.26 -6.76Q178.97 -4.72 177.6 -3.08Q176.23 -1.44 174.07 -0.48Q171.92 0.48 169.28 0.48ZM189.67 0.24Q185.63 0.24 183.98 -1.98Q182.34 -4.2 183.4 -8.04L185.8 -16.64H182.12L183.58 -21.84H183.66Q185.34 -21.84 186.57 -22.76Q187.79 -23.68 188.27 -25.36L188.67 -26.8H194.75L193.34 -21.84H198.38L196.92 -16.64H191.88L189.49 -8.12Q189.01 -6.44 189.59 -5.7Q190.16 -4.96 191.96 -4.96Q192.32 -4.96 192.67 -4.98Q193.01 -5 193.54 -5.08L192.39 0Q191.76 0.16 191.02 0.2Q190.27 0.24 189.67 0.24Z" />
  </svg>
);

/** Profile avatar (rounded square with a smile, in StreamFast red). */
export const Avatar: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="flex-shrink-0">
    <defs>
      <linearGradient id="sf-av" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={colors['netflix-red-light']} />
        <stop offset="1" stopColor={colors['netflix-red-deep']} />
      </linearGradient>
    </defs>
    <rect width="32" height="32" rx="6" fill="url(#sf-av)" />
    <rect width="32" height="16" rx="6" className="fill-white/[0.08]" />
    <circle cx="11" cy="12.5" r="2.2" className="fill-white" />
    <circle cx="21" cy="12.5" r="2.2" className="fill-white" />
    <path d="M9.4 19.2c3.6 3.9 9.6 3.9 13.2 0" className="stroke-white" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  </svg>
);

/* ===================== Notifications =====================
   Real notifications, built from TMDB's actual air / release dates:
   - For you: new episodes / seasons of shows in your Continue Watching and My List (only ones you
     haven't watched yet), upcoming episodes in the next 2 weeks, and My List movies that just came out
     or are coming soon.
   - New on StreamFast: movies now in cinemas and shows with a new episode airing today.
   Desktop alerts (optional, browser permission) pop up for new "For you" items while the site is open. */

const SEEN_KEY = 'sf_bell_seen';
const NOTIFIED_KEY = 'sf_bell_notified';
const ALERTS_KEY = 'sf_bell_alerts';
const DAY = 86400000;
const REFRESH_MS = 30 * 60 * 1000;
const MAX_TRACKED = 24;

interface Note {
  id: string;
  label: string;
  title: string;
  sub: string;
  when: number;
  upcoming: boolean;
  img: string | null;
  to: string;
  personal: boolean;
}

const readSet = (key: string): Set<string> => {
  try {
    const v = localStorage.getItem(key) || '';
    return new Set(v.startsWith('[') ? (JSON.parse(v) as string[]) : []);
  } catch {
    return new Set();
  }
};
const writeSet = (key: string, s: Set<string>) => {
  try {
    localStorage.setItem(key, JSON.stringify([...s].slice(-400)));
    notifyLocalDataChange('notifications');
  } catch {
    /* ignore */
  }
};

/** "2026-11-24" -> local midnight timestamp. */
const day = (d?: string | null) => (d ? new Date(`${d}T00:00:00`).getTime() : NaN);
const startOfToday = () => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
};

const relDay = (ts: number) => {
  const diff = Math.round((ts - startOfToday()) / DAY);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff > 1 && diff < 7) return new Date(ts).toLocaleDateString(undefined, { weekday: 'long' });
  if (diff > 0) return new Date(ts).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const d = -diff;
  if (d < 7) return `${d} days ago`;
  if (d < 30) return `${Math.round(d / 7)} week${d >= 14 ? 's' : ''} ago`;
  return `${Math.round(d / 30)} month${d >= 60 ? 's' : ''} ago`;
};

const img = (path?: string | null) => tmdbImage(path, 'w300');

interface Tracked {
  media: SearchResult;
  progress?: WatchProgress;
}

/** True when your saved progress is already at or past this episode. */
const watchedPast = (p: WatchProgress | undefined, s: number, e: number) =>
  !!p?.season && (p.season > s || (p.season === s && (p.episode || 0) >= e));

const buildPersonal = async (tracked: Tracked[]): Promise<Note[]> => {
  const today = startOfToday();
  const results = await Promise.all(
    tracked.map(async ({ media, progress }): Promise<Note[]> => {
      try {
        const name = getTitle(media);
        const to = titlePath(media);
        if (media.media_type === 'tv') {
          const d: any = await tmdbGet(`/tv/${media.id}`);
          const out: Note[] = [];
          const last = d.last_episode_to_air;
          const nxt = d.next_episode_to_air;
          if (last?.air_date) {
            const t = day(last.air_date);
            if (t <= today && today - t <= 30 * DAY && !watchedPast(progress, last.season_number, last.episode_number)) {
              const premiere = last.episode_number === 1 && last.season_number > 1;
              out.push({
                id: `tv-${media.id}-s${last.season_number}e${last.episode_number}`,
                label: premiere ? 'New Season' : 'New Episode',
                title: name,
                sub: premiere ? `Season ${last.season_number} is now available` : `S${last.season_number}:E${last.episode_number}${last.name ? ` · ${last.name}` : ''}`,
                when: t,
                upcoming: false,
                img: img(last.still_path) || img(d.backdrop_path || media.backdrop_path),
                to,
                personal: true,
              });
            }
          }
          if (nxt?.air_date) {
            const t = day(nxt.air_date);
            if (t > today && t - today <= 14 * DAY) {
              const premiere = nxt.episode_number === 1;
              out.push({
                id: `tv-${media.id}-next-s${nxt.season_number}e${nxt.episode_number}`,
                label: premiere ? 'Season Premiere' : 'Coming Soon',
                title: name,
                sub: `${premiere ? `Season ${nxt.season_number}` : `S${nxt.season_number}:E${nxt.episode_number}`} · ${relDay(t)}`,
                when: t,
                upcoming: true,
                img: img(d.backdrop_path || media.backdrop_path),
                to,
                personal: true,
              });
            }
          }
          return out;
        }
        const m: any = await tmdbGet(`/movie/${media.id}`);
        const t = day(m.release_date);
        if (Number.isNaN(t)) return [];
        if (t <= today && today - t <= 30 * DAY) {
          return [{ id: `movie-${media.id}-out`, label: 'Now Available', title: name, sub: `Released ${relDay(t).toLowerCase()}`, when: t, upcoming: false, img: img(m.backdrop_path || media.backdrop_path), to, personal: true }];
        }
        if (t > today && t - today <= 30 * DAY) {
          return [{ id: `movie-${media.id}-soon`, label: 'Coming Soon', title: name, sub: `Out ${relDay(t)}`, when: t, upcoming: true, img: img(m.backdrop_path || media.backdrop_path), to, personal: true }];
        }
        return [];
      } catch {
        return [];
      }
    })
  );
  return results.flat();
};

const buildArrivals = async (): Promise<Note[]> => {
  const today = startOfToday();
  const [movies, shows] = await Promise.all([getNowPlayingMovies().catch(() => []), getAiringTodayTv().catch(() => [])]);
  const m: Note[] = movies
    .filter((x) => x.backdrop_path && x.release_date && day(x.release_date) <= today && today - day(x.release_date) <= 45 * DAY)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 5)
    .map((x) => ({ id: `new-movie-${x.id}`, label: 'New Arrival', title: getTitle(x), sub: `In cinemas · ${relDay(day(x.release_date))}`, when: day(x.release_date), upcoming: false, img: img(x.backdrop_path), to: titlePath(x), personal: false }));
  const stamp = new Date(today).toISOString().slice(0, 10);
  const s: Note[] = shows
    .filter((x) => x.backdrop_path)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 5)
    .map((x) => ({ id: `air-tv-${x.id}-${stamp}`, label: 'New Episode', title: getTitle(x), sub: 'Airing today', when: today, upcoming: false, img: img(x.backdrop_path), to: titlePath(x), personal: false }));
  const out: Note[] = [];
  for (let i = 0; i < Math.max(m.length, s.length); i++) {
    if (s[i]) out.push(s[i]);
    if (m[i]) out.push(m[i]);
  }
  return out;
};

/** Calendar "Remind me" dates: a reminder before the day, then "Out now" / "New Episode" on it (for a week). */
const fromReminders = (list: Reminder[]): Note[] => {
  const today = startOfToday();
  return list.flatMap((r): Note[] => {
    const t = day(r.date);
    if (Number.isNaN(t) || today - t > 7 * DAY) return [];
    const out = t <= today;
    return [{
      id: `rem-${r.key}-${out ? 'out' : 'soon'}`,
      label: out ? (r.tv ? 'New Episode' : 'Out Now') : 'Reminder',
      title: r.title,
      sub: out ? r.sub : `${r.sub} · ${relDay(t)}`,
      when: t,
      upcoming: !out,
      img: img(r.img),
      to: r.to,
      personal: true,
    }];
  });
};

const canAlert = () => typeof window !== 'undefined' && 'Notification' in window;

const readAlerts = (): boolean => {
  try {
    return localStorage.getItem(ALERTS_KEY) === '1' && canAlert() && Notification.permission === 'granted';
  } catch {
    return false;
  }
};

const showAlert = (n: Note) => {
  try {
    const a = new Notification(`${n.label}: ${n.title}`, { body: n.sub, icon: n.img || '/favicon.svg', tag: n.id });
    a.onclick = () => {
      window.focus();
      navigate(n.to);
      a.close();
    };
  } catch {
    /* some browsers only allow notifications from a service worker */
  }
};

/** Netflix-style bell with real, personal notifications. */
export const NotificationsBell: React.FC = () => {
  const { continueWatchingList, myList } = useAppContext();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<Set<string>>(() => readSet(SEEN_KEY));
  const [alerts, setAlerts] = useState(readAlerts);
  const [blocked, setBlocked] = useState(() => canAlert() && Notification.permission === 'denied');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 1500);
    return () => window.clearTimeout(t);
  }, []);

  // Signed in on another device: cloud sync brought newer read marks / the alerts setting.
  useEffect(
    () =>
      onRemoteDataApplied((keys) => {
        if (!keys.includes('notifications')) return;
        setSeen(readSet(SEEN_KEY));
        setAlerts(readAlerts());
      }),
    []
  );

  // Shows / movies you follow: Continue Watching (with your progress) + My List, newest first.
  const tracked = useMemo(() => {
    const map = new Map<string, Tracked & { at: number }>();
    for (const cw of continueWatchingList) map.set(`${cw.media.media_type}-${cw.media.id}`, { media: cw.media, progress: cw.progress, at: cw.savedAt });
    for (const ml of myList) {
      const k = `${ml.media.media_type}-${ml.media.id}`;
      if (!map.has(k)) map.set(k, { media: ml.media, at: ml.savedAt });
    }
    return [...map.values()].sort((a, b) => b.at - a.at).slice(0, MAX_TRACKED);
  }, [continueWatchingList, myList]);
  const trackedKey = tracked.map((x) => `${x.media.media_type}${x.media.id}:${x.progress?.season || ''}.${x.progress?.episode || ''}`).join(',');

  // Refresh every 30 minutes while the site is open.
  const [tick, setTick] = useState(() => Math.floor(Date.now() / REFRESH_MS));
  useEffect(() => {
    const t = window.setInterval(() => setTick(Math.floor(Date.now() / REFRESH_MS)), 60000);
    return () => window.clearInterval(t);
  }, []);

  const personal = useCachedData<Note[]>(ready ? `bell:me:${tick}:${trackedKey}` : null, () => buildPersonal(tracked));
  const reminders = useReminders();
  // tick: "Reminder" turns into "Out Now" on the day while the site stays open.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reminderNotes = useMemo(() => fromReminders(reminders), [reminders, tick]);
  const arrivals = useCachedData<Note[]>(ready ? `bell:new:${tick}` : null, buildArrivals);

  const forYou = useMemo(() => {
    const mine = personal.data || [];
    // A title the bell already follows (Continue Watching / My List) isn't listed twice.
    const have = new Set(mine.map((n) => n.to));
    const list = [...mine, ...reminderNotes.filter((n) => !have.has(n.to))];
    const avail = list.filter((n) => !n.upcoming).sort((a, b) => b.when - a.when);
    const soon = list.filter((n) => n.upcoming).sort((a, b) => a.when - b.when);
    return [...avail, ...soon];
  }, [personal.data, reminderNotes]);
  const newOn = useMemo(() => {
    const mine = new Set(forYou.map((n) => n.to));
    return (arrivals.data || []).filter((n) => !mine.has(n.to)).slice(0, 8);
  }, [arrivals.data, forYou]);
  const all = useMemo(() => [...forYou, ...newOn], [forYou, newOn]);
  const unread = all.filter((n) => !seen.has(n.id)).length;
  const loading = !personal.data && !arrivals.data;

  // Desktop alerts for new "For you" items that are out now (each one only once).
  useEffect(() => {
    if (!alerts || !personal.data || !canAlert() || Notification.permission !== 'granted') return;
    const done = readSet(NOTIFIED_KEY);
    const fresh = forYou.filter((n) => !n.upcoming && !done.has(n.id) && !seen.has(n.id));
    fresh.slice(0, 3).forEach(showAlert);
    if (fresh.length) {
      fresh.forEach((n) => done.add(n.id));
      writeSet(NOTIFIED_KEY, done);
    }
  }, [alerts, personal.data, forYou, seen]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // What you saw in the panel is marked as read when it CLOSES, so the red "new" dots stay
  // visible while you're looking at them.
  const shownRef = useRef<string[]>([]);
  useEffect(() => {
    if (open) {
      shownRef.current = all.map((n) => n.id);
      return;
    }
    const shown = shownRef.current;
    if (!shown.length) return;
    shownRef.current = [];
    setSeen((prev) => {
      if (shown.every((id) => prev.has(id))) return prev;
      const next = new Set(prev);
      shown.forEach((id) => next.add(id));
      writeSet(SEEN_KEY, next);
      return next;
    });
  }, [open, all]);

  const toggleAlerts = async () => {
    if (!canAlert()) return;
    if (alerts) {
      setAlerts(false);
      try {
        localStorage.setItem(ALERTS_KEY, '0');
        notifyLocalDataChange('notifications');
      } catch {
        /* ignore */
      }
      return;
    }
    const perm = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
    setBlocked(perm === 'denied');
    if (perm !== 'granted') return;
    // Everything already in the panel counts as known; only new ones pop up from now on.
    const done = readSet(NOTIFIED_KEY);
    all.forEach((n) => done.add(n.id));
    writeSet(NOTIFIED_KEY, done);
    try {
      localStorage.setItem(ALERTS_KEY, '1');
      notifyLocalDataChange('notifications');
    } catch {
      /* ignore */
    }
    setAlerts(true);
    try {
      new Notification('StreamFast alerts are on', { body: "We'll let you know when new episodes of your shows come out.", icon: '/favicon.svg', tag: 'sf-alerts-on' });
    } catch {
      /* ignore */
    }
  };

  const row = (n: Note) => (
    <Link
      key={n.id}
      to={n.to}
      role="menuitem"
      onClick={() => setOpen(false)}
      className="flex items-center gap-3.5 px-4 py-2.5 transition-colors duration-150 hover:bg-white/[0.06]"
    >
      <span className="relative flex-shrink-0">
        {n.img ? (
          <img src={n.img} alt="" loading="lazy" decoding="async" className="aspect-video w-[7.2rem] rounded-md object-cover" />
        ) : (
          <span className="block aspect-video w-[7.2rem] rounded-md bg-netflix-grey-850" />
        )}
        {!seen.has(n.id) && <span className="absolute -left-1.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-netflix-red" role="img" aria-label="New" />}
      </span>
      <span className="min-w-0">
        <span className={`block text-[13px] font-semibold ${n.upcoming ? 'text-netflix-muted' : 'text-white'}`}>{n.label}</span>
        <span className="block truncate text-[14px] text-netflix-text">{n.title}</span>
        <span className="block truncate text-[12px] text-netflix-grey-400">
          {n.sub}
          {!n.upcoming && n.personal ? ` · ${relDay(n.when)}` : ''}
        </span>
      </span>
    </Link>
  );

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label={`Notifications${unread ? ` (${unread} new)` : ''}`} aria-haspopup="menu" aria-expanded={open} className="relative flex h-9 w-9 items-center justify-center text-white transition-transform duration-200 hover:scale-105">
        <BellIcon className="h-[22px] w-[22px]" />
        {unread > 0 && (
          <span className="absolute right-[3px] top-[2px] flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-netflix-red px-[4px] text-[10px] font-bold leading-none text-white ring-2 ring-netflix-bg">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div
          role="menu"
          data-lenis-prevent
          className="absolute right-[-3.5rem] top-[calc(100%+0.8rem)] z-50 max-h-[min(72vh,560px)] w-[min(92vw,25rem)] overflow-y-auto overscroll-contain rounded-xl bg-netflix-card/[0.98] py-2 shadow-menu ring-1 ring-white/10 animate-dropdown-in sm:right-0"
        >
          <p className="px-4 pb-2 pt-1 text-[13px] font-semibold uppercase tracking-[0.14em] text-netflix-grey-400">For you</p>
          {forYou.map(row)}
          {personal.data && !forYou.length && (
            <p className="px-4 pb-3 text-[13px] leading-snug text-netflix-muted">
              {tracked.length ? "You're all caught up. New episodes of your shows will show up here." : 'Add shows to My List or start watching, and new episodes will show up here.'}
            </p>
          )}
          {!personal.data && tracked.length > 0 && <p className="px-4 pb-3 text-[13px] text-netflix-muted">Checking your shows…</p>}

          {newOn.length > 0 && (
            <>
              <p className="mt-1 border-t border-white/10 px-4 pb-2 pt-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-netflix-grey-400">New on StreamFast</p>
              {newOn.map(row)}
            </>
          )}
          {loading && <p className="px-4 py-6 text-center text-sm text-netflix-muted">Loading…</p>}

          {canAlert() && (
            <div className="mt-1 flex items-center justify-between gap-3 border-t border-white/10 px-4 pb-1 pt-3">
              <span className="min-w-0 text-[12px] leading-snug text-netflix-grey-300">
                {blocked ? 'Desktop alerts are blocked in your browser settings.' : 'Desktop alerts for new episodes of your shows'}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={alerts}
                aria-label="Desktop alerts"
                disabled={blocked}
                onClick={toggleAlerts}
                className={`relative h-[22px] w-[40px] flex-shrink-0 rounded-full transition-colors duration-200 disabled:opacity-40 ${alerts ? 'bg-netflix-red' : 'bg-netflix-grey-600'}`}
              >
                <span className={`absolute left-0 top-[3px] h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${alerts ? 'translate-x-[21px]' : 'translate-x-[3px]'}`} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
