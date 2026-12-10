import type { SearchResult } from '../types';
import { discover, tmdbGet } from '../services/tmdb';
import { loadReleases, nextRelease, todayIso } from './release';

/**
 * Data for the Calendar page: movies coming to cinemas in your region (TMDB's regional release
 * dates), plus the latest and next episode of your shows (Continue Watching / My List) and of a
 * short list of popular shows. Talk, news and soap shows are left out of the popular list.
 * The result is kept in this browser for a few hours, so the page costs few requests.
 */
export type CalBadge = 'Series Premiere' | 'Season Premiere' | 'Season Finale' | 'Midseason Finale';

export interface CalItem {
  key: string;
  date: string;
  media: SearchResult;
  /** "In cinemas", "Streaming" or "New episode" */
  label: string;
  /** "S2:E5 · Episode name" for episodes */
  sub: string;
  badge?: CalBadge;
  img: string | null;
}

export interface CalData {
  from: string;
  to: string;
  items: CalItem[];
}

const DAYS_AHEAD = 60;
const POPULAR_SHOWS = 12;
const CACHE_KEY = 'sf_calendar_cache';
const CACHE_VERSION = 2;
const CACHE_MS = 6 * 60 * 60 * 1000;
const HIDDEN_TV_GENRES = '10767,10763,10766'; // Talk, News, Soap

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const badgeOf = (ep: any): CalBadge | undefined => {
  if (ep.episode_number === 1) return ep.season_number === 1 ? 'Series Premiere' : 'Season Premiere';
  if (ep.episode_type === 'finale') return 'Season Finale';
  if (ep.episode_type === 'mid_season') return 'Midseason Finale';
  return undefined;
};

/** Only what the page and its links need (no overviews), to keep the saved copy small. */
const slim = (m: any, type: 'movie' | 'tv'): SearchResult =>
  type === 'movie'
    ? { media_type: 'movie', id: m.id, title: m.title, original_title: m.original_title || m.title, release_date: m.release_date || '', poster_path: m.poster_path || null, backdrop_path: m.backdrop_path || null, overview: '', popularity: m.popularity || 0 }
    : { media_type: 'tv', id: m.id, name: m.name, original_name: m.original_name || m.name, first_air_date: m.first_air_date || '', poster_path: m.poster_path || null, backdrop_path: m.backdrop_path || null, overview: '', popularity: m.popularity || 0 };

export const loadCalendar = async (region: string, mine: SearchResult[]): Promise<CalData> => {
  const mineKey = mine.map((m) => `${m.media_type}${m.id}`).join(',');
  const today = todayIso();
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (c && c.v === CACHE_VERSION && c.region === region && c.mineKey === mineKey && c.today === today && Date.now() - c.at < CACHE_MS) return c.data;
  } catch {
    /* ignore */
  }

  const now = new Date();
  const from = iso(new Date(now.getFullYear(), now.getMonth(), 1));
  const to = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + DAYS_AHEAD));
  const items: CalItem[] = [];

  // Movies: theatrical releases in your region (TMDB gives the regional date when region is set).
  const movieParams = { region, 'release_date.gte': from, 'release_date.lte': to, with_release_type: '2|3', 'vote_count.gte': '0' };
  // Page 1 has to load (otherwise the page shows an error with Try again, and nothing is saved); page 2 is a bonus.
  const pages = await Promise.all([discover('movie', { ...movieParams, page: '1' }), discover('movie', { ...movieParams, page: '2' }).catch(() => [] as SearchResult[])]);
  const seenMovies = new Set<number>();
  for (const m of pages.flat()) {
    if (m.media_type !== 'movie' || seenMovies.has(m.id) || !m.release_date) continue;
    seenMovies.add(m.id);
    items.push({ key: `movie-${m.id}`, date: m.release_date, media: slim(m, 'movie'), label: 'In cinemas', sub: 'Movie', img: m.backdrop_path || m.poster_path });
  }

  // Your movies that weren't in that list: their next date anywhere (cinemas or digital).
  const myMovies = mine.filter((m) => m.media_type === 'movie' && !seenMovies.has(m.id));
  await loadReleases(myMovies);
  for (const m of myMovies) {
    const n = nextRelease(m);
    if (!n || n.iso > to) continue;
    items.push({ key: `movie-${m.id}`, date: n.iso, media: slim(m, 'movie'), label: n.kind === 'digital' ? 'Streaming' : 'In cinemas', sub: 'Movie', img: m.backdrop_path || m.poster_path });
  }

  // Shows: yours, then popular shows with an episode coming up.
  const popular = await discover('tv', { 'air_date.gte': today, 'air_date.lte': to, 'vote_count.gte': '100', without_genres: HIDDEN_TV_GENRES });
  const shows = new Map<number, true>();
  for (const s of mine) if (s.media_type === 'tv') shows.set(s.id, true);
  for (const s of popular.slice(0, POPULAR_SHOWS)) shows.set(s.id, true);
  const details = await Promise.all([...shows.keys()].map((id) => tmdbGet(`/tv/${id}`).catch(() => null)));
  for (const d of details) {
    if (!d) continue;
    for (const ep of [d.last_episode_to_air, d.next_episode_to_air]) {
      if (!ep?.air_date || ep.air_date < from || ep.air_date > to) continue;
      items.push({
        key: `tv-${d.id}-s${ep.season_number}e${ep.episode_number}`,
        date: ep.air_date,
        media: slim(d, 'tv'),
        label: 'New episode',
        sub: `S${ep.season_number}:E${ep.episode_number}${ep.name && !/^episode \d+$/i.test(ep.name) ? ` · ${ep.name}` : ''}`,
        badge: badgeOf(ep),
        img: ep.still_path || d.backdrop_path || d.poster_path,
      });
    }
  }

  const seenKeys = new Set<string>();
  const data: CalData = {
    from,
    to,
    items: items.filter((i) => !seenKeys.has(i.key) && seenKeys.add(i.key)).sort((a, b) => a.date.localeCompare(b.date) || b.media.popularity - a.media.popularity),
  };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ v: CACHE_VERSION, region, mineKey, today, at: Date.now(), data }));
  } catch {
    /* ignore */
  }
  return data;
};
