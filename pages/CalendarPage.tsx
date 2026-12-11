import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { SearchResult } from '../types';
import ErrorState from '../components/ErrorState';
import { BellIcon, ChevronLeftIcon, ChevronRightIcon } from '../components/Icons';
import { useAppContext } from '../contexts/AppContext';
import { getRegion, regionName, REGIONS, saveRegion } from '../utils/brands';
import { CalData, CalItem, loadCalendar } from '../utils/calendar';
import { getTitle, tmdbImage, titlePath } from '../utils/media';
import { toggleReminder, useReminders } from '../utils/reminders';
import { todayIso } from '../utils/release';
import { Link, useQueryParam } from '../utils/router';
import { scrollToY } from '../utils/smoothScroll';

/** Calendar: movie releases in your region and new episodes, as an agenda (default) or a month grid. */

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'TV Shows' },
  { id: 'mine', label: 'My shows' },
];

/** Space for the fixed header when scrolling something to the top of the screen. */
const HEADER_SPACE = 96;

const dt = (iso: string) => new Date(`${iso}T00:00:00`);
/** "Friday 11 December", for screen readers. */
const longDate = (iso: string) => dt(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const chip = (on: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-150 ${on ? 'border-white bg-white text-black' : 'border-white/25 text-netflix-text hover:border-white'}`;

const Card: React.FC<{ item: CalItem; mine: boolean }> = ({ item, mine }) => {
  const { setFeedback } = useAppContext();
  const reminders = useReminders();
  const on = reminders.some((r) => r.key === item.key);
  const name = getTitle(item.media);
  const tv = item.media.media_type === 'tv';
  const remind = () => {
    toggleReminder({ key: item.key, title: name, sub: tv ? item.sub : item.label, date: item.date, img: item.img, to: titlePath(item.media), tv });
    setFeedback(on ? `Reminder for '${name}' removed.` : `We'll remind you about '${name}' in the bell.`);
  };
  return (
    <div className="relative overflow-hidden rounded-md bg-netflix-card transition-transform duration-200 ease-out hover:scale-[1.02]">
      <Link to={titlePath(item.media)} className="block" aria-label={`${name}, ${item.label}${item.badge ? `, ${item.badge}` : ''}`}>
        <div className="relative aspect-video bg-netflix-grey-850">
          {item.img && <img src={tmdbImage(item.img, 'w500') || ''} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />}
          <span className="absolute left-0 top-0 flex flex-wrap">
            <span className={`px-[7px] py-[3px] text-[11px] font-bold ${tv ? 'bg-white text-black' : 'bg-netflix-red text-white'}`}>{item.label}</span>
            {item.badge && <span className="bg-black/80 px-[7px] py-[3px] text-[11px] font-bold text-white">{item.badge}</span>}
          </span>
          {mine && <span className="absolute right-2 top-2 rounded-[3px] bg-black/70 px-[7px] py-[2px] text-[11px] text-white">In your list</span>}
        </div>
        <div className="py-2.5 pl-3 pr-14">
          <p className="truncate text-[15px] font-medium text-white">{name}</p>
          <p className="mt-0.5 truncate text-[12.5px] text-netflix-muted">{item.sub}</p>
        </div>
      </Link>
      <button
        type="button"
        onClick={remind}
        aria-pressed={on}
        aria-label={on ? `Remove reminder for ${name}` : `Remind me about ${name}`}
        title={on ? 'Reminder set' : 'Remind me'}
        className={`absolute bottom-2.5 right-3 flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-150 ${on ? 'bg-white text-black' : 'bg-netflix-grey-800 text-white hover:bg-netflix-grey-700'}`}
      >
        <BellIcon className="h-[16px] w-[16px]" />
      </button>
    </div>
  );
};

/** Month view: hovering a day shows every title on it (mouse only; a tap just opens the day's list). */
const PEEK_W = 280;
const PEEK_MAX = 8;
const Peek: React.FC<{ k: string; rect: DOMRect; items: CalItem[] }> = ({ k, rect, items }) => {
  const d = dt(k);
  // Open below the day if it all fits there, else on the side with more room (under the fixed header),
  // listing only as many titles as fit; the rest go into "+N more".
  const need = 64 + Math.min(items.length, PEEK_MAX) * 42;
  const spaceBelow = window.innerHeight - rect.bottom - 16;
  const spaceAbove = rect.top - HEADER_SPACE - 8;
  const below = need <= spaceBelow || spaceBelow >= spaceAbove;
  const fit = Math.max(1, Math.floor(((below ? spaceBelow : spaceAbove) - 64) / 42));
  const shown = items.slice(0, Math.min(PEEK_MAX, fit));
  const left = Math.min(Math.max(8, rect.left + rect.width / 2 - PEEK_W / 2), window.innerWidth - PEEK_W - 8);
  return (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-[60] rounded-lg bg-netflix-card/[0.98] p-3 shadow-menu ring-1 ring-white/10 animate-fade-in-fast"
      style={{ width: PEEK_W, left, ...(below ? { top: rect.bottom + 8 } : { bottom: window.innerHeight - rect.top + 8 }) }}
    >
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.1em] text-netflix-grey-400">
        {WD[d.getDay()]} {d.getDate()} {MO[d.getMonth()]} · {items.length} release{items.length === 1 ? '' : 's'}
      </p>
      <ul className="space-y-1.5">
        {shown.map((x) => (
          <li key={x.key} className="flex items-start gap-2">
            <span className={`mt-[6px] h-2 w-2 flex-shrink-0 rounded-full ${x.media.media_type === 'tv' ? 'bg-white' : 'bg-netflix-red'}`} />
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-medium text-white">{getTitle(x.media)}</span>
              <span className="block truncate text-[12px] text-netflix-muted">
                {x.badge ? `${x.badge} · ` : ''}
                {x.media.media_type === 'tv' ? x.sub : x.label}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {items.length > shown.length && <p className="mt-2 text-[12px] text-netflix-muted">+{items.length - shown.length} more · click the day to see all</p>}
    </div>
  );
};

const Cards: React.FC<{ items: CalItem[]; mine: Set<string> }> = ({ items, mine }) => (
  <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
    {items.map((i) => (
      <Card key={i.key} item={i} mine={mine.has(`${i.media.media_type}-${i.media.id}`)} />
    ))}
  </div>
);

const CalendarPage: React.FC = () => {
  const { continueWatchingList, myList } = useAppContext();
  const [view, setView] = useQueryParam('view', 'agenda');
  const [filter, setFilter] = useQueryParam('show', 'all');
  // The country is the site-wide one (same as "Streaming on"); changing it here saves it for the whole site.
  const [region, setRegion] = useState(getRegion);
  const changeRegion = (r: string) => {
    saveRegion(r);
    setRegion(r);
  };
  const today = todayIso();

  const mineList = useMemo(() => {
    const map = new Map<string, SearchResult>();
    for (const x of [...continueWatchingList, ...myList]) map.set(`${x.media.media_type}-${x.media.id}`, x.media);
    return [...map.values()].slice(0, 24);
  }, [continueWatchingList, myList]);
  const mine = useMemo(() => new Set(mineList.map((m) => `${m.media_type}-${m.id}`)), [mineList]);
  const mineKey = mineList.map((m) => `${m.media_type}${m.id}`).join(',');

  // Loaded two months at a time (see utils/calendar.ts): "Show more" and later months ask for one more part.
  const loadKey = `${region}|${today}|${mineKey}`;
  const [loaded, setLoaded] = useState<{ key: string; parts: CalData[] }>({ key: loadKey, parts: [] });
  const parts = loaded.key === loadKey ? loaded.parts : [];
  const [want, setWant] = useState(1);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (failed || parts.length >= want) return;
    let alive = true;
    const part = parts.length;
    loadCalendar(region, mineList, part).then(
      (data) =>
        alive &&
        setLoaded((prev) => {
          const cur = prev.key === loadKey ? prev.parts : [];
          return cur.length === part ? { key: loadKey, parts: [...cur, data] } : prev;
        }),
      () => alive && setFailed(true)
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadKey, parts.length, want, failed]);
  const loadingMore = !failed && parts.length > 0 && parts.length < want;
  const loadedTo = parts.length ? parts[parts.length - 1].to : today;

  const allItems = useMemo(() => {
    const seen = new Set<string>();
    return parts.flatMap((p) => p.items).filter((i) => !seen.has(i.key) && seen.add(i.key));
  }, [parts]);

  const items = useMemo(
    () =>
      allItems.filter((i) =>
        filter === 'mine' ? mine.has(`${i.media.media_type}-${i.media.id}`) : filter === 'all' || i.media.media_type === filter
      ),
    [allItems, filter, mine]
  );
  const byDay = useMemo(() => {
    const g = new Map<string, CalItem[]>();
    for (const i of items) g.set(i.date, [...(g.get(i.date) || []), i]);
    return g;
  }, [items]);

  const [month, setMonth] = useState(() => today.slice(0, 7));
  const [selected, setSelected] = useState(today);
  const shiftMonth = (by: number) => {
    const [y, m] = month.split('-').map(Number);
    const next = isoOf(new Date(y, m - 1 + by, 1)).slice(0, 7);
    if (next < today.slice(0, 7)) return;
    setMonth(next);
    setSelected(next === today.slice(0, 7) ? today : `${next}-01`);
  };

  // Month view: a month past what's loaded asks for the next two months.
  const [my, mm] = month.split('-').map(Number);
  const monthEnd = isoOf(new Date(my, mm, 0));
  const monthLoaded = monthEnd <= loadedTo;
  useEffect(() => {
    if (view === 'month' && parts.length && !monthLoaded && want <= parts.length) setWant(parts.length + 1);
  }, [view, monthLoaded, parts.length, want]);

  // Month view: picking a day glides down to that day's list.
  const detailRef = useRef<HTMLDivElement>(null);
  const [peek, setPeek] = useState<{ k: string; rect: DOMRect } | null>(null);
  useEffect(() => {
    if (!peek) return;
    const off = () => setPeek(null);
    window.addEventListener('scroll', off, { passive: true });
    return () => window.removeEventListener('scroll', off);
  }, [peek]);
  // Hovering a day for 3 seconds opens its list, as if it was clicked.
  const HOVER_OPEN_MS = 3000;
  const hoverTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);
  const pickDay = (k: string) => {
    window.clearTimeout(hoverTimer.current);
    setPeek(null);
    setSelected(k);
    requestAnimationFrame(() => {
      const el = detailRef.current;
      if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - HEADER_SPACE, true);
    });
  };

  // Agenda: "Show more" loads the next two months, then glides to the first new day.
  const scrollAfter = useRef<string | null>(null);
  const showMore = () => {
    scrollAfter.current = loadedTo;
    setFailed(false);
    setWant(parts.length + 1);
  };
  useEffect(() => {
    const after = scrollAfter.current;
    if (!after || loadingMore) return;
    scrollAfter.current = null;
    const next = [...document.querySelectorAll<HTMLElement>('[data-cal-day]')].find((el) => (el.dataset.calDay || '') > after);
    if (next) scrollToY(next.getBoundingClientRect().top + window.scrollY - HEADER_SPACE, true);
  }, [parts.length, loadingMore]);

  const moreButton = (
    <div className="flex justify-center border-t border-white/[0.08] pt-6">
      <button type="button" onClick={showMore} disabled={loadingMore} className="rounded-full border border-white/25 px-6 py-2 text-[14px] font-medium text-white transition-colors hover:border-white disabled:opacity-60">
        {loadingMore ? 'Loading…' : 'Show more'}
      </button>
    </div>
  );

  const empty = <p className="py-6 text-[15px] text-netflix-muted">{filter === 'mine' ? 'Nothing coming up from Continue Watching or My List yet.' : 'Nothing coming up for this filter.'}</p>;

  const agenda = () => {
    const days = [...byDay.keys()].filter((d) => d >= today);
    const list = days.map((d) => {
      const date = dt(d);
      const isToday = d === today;
      return (
        <section key={d} data-cal-day={d} className="grid grid-cols-[54px_1fr] gap-3 border-t border-white/[0.08] py-4 sm:grid-cols-[76px_1fr] sm:gap-4">
          <h2 className="sr-only">
            {longDate(d)}
            {isToday ? ', today' : ''}
          </h2>
          <div aria-hidden="true" className="self-start text-center sm:sticky sm:top-[5.5rem]">
            <p className="text-[12px] uppercase tracking-[0.06em] text-netflix-muted">{WD[date.getDay()]}</p>
            <p className={`text-[30px] font-bold leading-tight sm:text-[40px] ${isToday ? 'text-netflix-red' : 'text-white'}`}>{date.getDate()}</p>
            <p className="text-[12px] text-netflix-muted">{MO[date.getMonth()]}</p>
            {isToday && <span className="mt-1 inline-block rounded-[3px] bg-netflix-red px-1.5 py-0.5 text-[10.5px] font-bold text-white">TODAY</span>}
          </div>
          <Cards items={byDay.get(d) || []} mine={mine} />
        </section>
      );
    });
    return (
      <>
        {days.length ? list : empty}
        {moreButton}
      </>
    );
  };

  const monthGrid = () => {
    const [y, m] = month.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const start = new Date(y, m - 1, 1 - ((first.getDay() + 6) % 7)); // weeks start on Monday
    const weeks = Math.ceil(((first.getDay() + 6) % 7 + new Date(y, m, 0).getDate()) / 7);
    const cells = Array.from({ length: weeks * 7 }, (_, i) => isoOf(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)));
    const sel = byDay.get(selected) || [];
    const sd = dt(selected);
    return (
      <>
        <div className="mb-3 flex items-center gap-2">
          <button type="button" onClick={() => shiftMonth(-1)} disabled={month <= today.slice(0, 7)} aria-label="Previous month" className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10 disabled:opacity-30">
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <h2 className="min-w-[10rem] text-center text-[18px] font-medium text-white">{MONTHS[m - 1]} {y}</h2>
          <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month" className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10 disabled:opacity-30">
            <ChevronRightIcon className="h-5 w-5" />
          </button>
          {!monthLoaded && <span className="text-[13px] text-netflix-muted">Loading…</span>}
        </div>
        <div className="sm:overflow-x-auto">
          <div className="grid grid-cols-7 gap-1 sm:min-w-[700px]">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => (
              <p key={w} className="px-1 pb-1.5 text-[11px] uppercase tracking-[0.06em] text-netflix-muted sm:px-1.5 sm:text-[12px]">{w}</p>
            ))}
            {cells.map((k) => {
              const its = byDay.get(k) || [];
              const out = k.slice(0, 7) !== month;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => pickDay(k)}
                  onMouseEnter={(e) => {
                    if (!its.length || !window.matchMedia('(hover: hover)').matches) return;
                    setPeek({ k, rect: e.currentTarget.getBoundingClientRect() });
                    window.clearTimeout(hoverTimer.current);
                    hoverTimer.current = window.setTimeout(() => pickDay(k), HOVER_OPEN_MS);
                  }}
                  onMouseLeave={() => {
                    window.clearTimeout(hoverTimer.current);
                    setPeek((p) => (p?.k === k ? null : p));
                  }}
                  aria-pressed={k === selected}
                  aria-label={`${longDate(k)}${k === today ? ', today' : ''}, ${its.length} release${its.length === 1 ? '' : 's'}`}
                  className={`flex min-h-[60px] flex-col items-start justify-start rounded p-1.5 text-left transition-colors sm:min-h-[118px] ${out ? 'opacity-35' : ''} ${k === selected ? 'bg-netflix-grey-880' : 'bg-netflix-grey-920 hover:bg-netflix-elevated'} ${k === today ? 'ring-1 ring-netflix-red' : ''}`}
                >
                  <span className={`mb-1.5 block text-[13px] font-semibold ${k === today ? 'text-netflix-red' : 'text-white'}`}>{dt(k).getDate()}</span>
                  {/* Phones: a dot per title (red = movie, white = show), as posters don't fit 7 across. */}
                  <span className="flex flex-wrap items-center gap-[3px] sm:hidden">
                    {its.slice(0, 3).map((x) => (
                      <span key={x.key} className={`h-1.5 w-1.5 rounded-full ${x.media.media_type === 'tv' ? 'bg-white' : 'bg-netflix-red'}`} />
                    ))}
                    {its.length > 3 && <span className="text-[10px] leading-none text-netflix-muted">+{its.length - 3}</span>}
                  </span>
                  <span className="hidden flex-wrap gap-[3px] sm:flex">
                    {its.slice(0, 4).map((x) => (
                      <img key={x.key} src={tmdbImage(x.media.poster_path || x.img, 'w92') || ''} alt="" loading="lazy" className="h-[45px] w-[30px] rounded-sm bg-netflix-grey-850 object-cover" />
                    ))}
                    {its.length > 4 && <span className="self-center pl-0.5 text-[11px] text-netflix-muted">+{its.length - 4}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div ref={detailRef} className="mt-5">
          <h2 className="mb-3 text-[18px] font-medium text-white">
            {WD[sd.getDay()]} {sd.getDate()} {MO[sd.getMonth()]}
            {selected === today ? ' · Today' : ''}
          </h2>
          {sel.length ? <Cards items={sel} mine={mine} /> : <p className="text-[15px] text-netflix-muted">Nothing on this day. Pick another date.</p>}
        </div>
        {peek && (byDay.get(peek.k) || []).length > 0 && createPortal(<Peek k={peek.k} rect={peek.rect} items={byDay.get(peek.k) || []} />, document.body)}
      </>
    );
  };

  return (
    <div className="px-[4%] pb-10 sf-page-top">
      <h1 className="nf-row-title">Calendar</h1>
      <p className="mb-4 mt-1 text-[14px] text-netflix-muted">Movies coming to cinemas in {regionName(region)} and new episodes of shows. Click a title to open it.</p>
      <div className="mb-5 flex flex-wrap items-center gap-2 max-sm:block">
        {/* Phones: view switch and filters on one line you can swipe, like the genre chips. */}
        <div className="flex items-center gap-2 max-sm:-mx-[4vw] max-sm:overflow-x-auto max-sm:px-[4vw] max-sm:pb-1 scrollbar-hide">
          <div className="mr-2 flex flex-shrink-0 rounded-full bg-netflix-grey-880 p-[3px]" role="group" aria-label="Calendar view">
            {[
              ['agenda', 'Agenda'],
              ['month', 'Month'],
            ].map(([id, label]) => (
              <button key={id} type="button" onClick={() => setView(id)} aria-pressed={view === id} className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${view === id ? 'bg-white text-black' : 'text-netflix-muted hover:text-white'}`}>
                {label}
              </button>
            ))}
          </div>
          {FILTERS.map((f) => (
            <button key={f.id} type="button" onClick={() => setFilter(f.id)} aria-pressed={filter === f.id} className={`flex-shrink-0 ${chip(filter === f.id)}`}>
              {f.label}
            </button>
          ))}
        </div>
        <label className="ml-auto flex items-center gap-2 text-[13px] text-netflix-muted max-sm:mt-3 max-sm:justify-end">
          Country
          <select aria-label="Country" value={region} onChange={(e) => changeRegion(e.target.value)} className="nf-select is-active !text-[14px] !font-semibold">
            {REGIONS.map(([c, n]) => (
              <option key={c} value={c}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      {failed && !parts.length ? (
        <ErrorState message="We couldn't load the calendar right now." onRetry={() => setFailed(false)} />
      ) : !parts.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="aspect-video animate-pulse rounded-md bg-netflix-elevated" />
          ))}
        </div>
      ) : view === 'month' ? (
        monthGrid()
      ) : (
        agenda()
      )}
      {failed && parts.length > 0 && (
        <p className="mt-4 text-center text-[14px] text-netflix-muted">
          We couldn't load more right now.{' '}
          <button type="button" onClick={() => setFailed(false)} className="font-medium text-white underline">
            Try again
          </button>
        </p>
      )}
    </div>
  );
};

export default CalendarPage;
