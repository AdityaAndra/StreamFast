import React, { useMemo, useState } from 'react';
import type { SearchResult } from '../types';
import ErrorState from '../components/ErrorState';
import { BellIcon, ChevronLeftIcon, ChevronRightIcon } from '../components/Icons';
import { useAppContext } from '../contexts/AppContext';
import { getRegion, regionName } from '../utils/brands';
import { CalItem, loadCalendar } from '../utils/calendar';
import { getTitle, tmdbImage, titlePath } from '../utils/media';
import { toggleReminder, useReminders } from '../utils/reminders';
import { todayIso } from '../utils/release';
import { Link, useQueryParam } from '../utils/router';
import { useCachedData } from '../utils/useCachedData';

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

const dt = (iso: string) => new Date(`${iso}T00:00:00`);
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
        <div className="relative aspect-video bg-[#2a2a2a]">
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
        className={`absolute bottom-2.5 right-3 flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-150 ${on ? 'bg-white text-black' : 'bg-[#2f2f2f] text-white hover:bg-[#3d3d3d]'}`}
      >
        <BellIcon className="h-[16px] w-[16px]" />
      </button>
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
  const region = getRegion();
  const today = todayIso();

  const mineList = useMemo(() => {
    const map = new Map<string, SearchResult>();
    for (const x of [...continueWatchingList, ...myList]) map.set(`${x.media.media_type}-${x.media.id}`, x.media);
    return [...map.values()].slice(0, 24);
  }, [continueWatchingList, myList]);
  const mine = useMemo(() => new Set(mineList.map((m) => `${m.media_type}-${m.id}`)), [mineList]);
  const mineKey = mineList.map((m) => `${m.media_type}${m.id}`).join(',');

  const cal = useCachedData(`calendar:${region}:${today}:${mineKey}`, () => loadCalendar(region, mineList));

  const items = useMemo(
    () =>
      (cal.data?.items || []).filter((i) =>
        filter === 'mine' ? mine.has(`${i.media.media_type}-${i.media.id}`) : filter === 'all' || i.media.media_type === filter
      ),
    [cal.data, filter, mine]
  );
  const byDay = useMemo(() => {
    const g = new Map<string, CalItem[]>();
    for (const i of items) g.set(i.date, [...(g.get(i.date) || []), i]);
    return g;
  }, [items]);

  const [month, setMonth] = useState(() => today.slice(0, 7));
  const [selected, setSelected] = useState(today);
  const lastMonth = (cal.data?.to || today).slice(0, 7);
  const shiftMonth = (by: number) => {
    const [y, m] = month.split('-').map(Number);
    const next = isoOf(new Date(y, m - 1 + by, 1)).slice(0, 7);
    if (next < today.slice(0, 7) || next > lastMonth) return;
    setMonth(next);
    setSelected(next === today.slice(0, 7) ? today : `${next}-01`);
  };

  const empty = <p className="py-6 text-[15px] text-netflix-muted">{filter === 'mine' ? 'Nothing coming up from Continue Watching or My List yet.' : 'Nothing coming up for this filter.'}</p>;

  const agenda = () => {
    const days = [...byDay.keys()].filter((d) => d >= today);
    if (!days.length) return empty;
    return days.map((d) => {
      const date = dt(d);
      const isToday = d === today;
      return (
        <section key={d} className="grid grid-cols-[54px_1fr] gap-3 border-t border-white/[0.08] py-4 sm:grid-cols-[76px_1fr] sm:gap-4">
          <div className="self-start text-center sm:sticky sm:top-[5.5rem]">
            <p className="text-[12px] uppercase tracking-[0.06em] text-netflix-muted">{WD[date.getDay()]}</p>
            <p className={`text-[30px] font-bold leading-tight sm:text-[40px] ${isToday ? 'text-netflix-red' : 'text-white'}`}>{date.getDate()}</p>
            <p className="text-[12px] text-netflix-muted">{MO[date.getMonth()]}</p>
            {isToday && <span className="mt-1 inline-block rounded-[3px] bg-netflix-red px-1.5 py-0.5 text-[10.5px] font-bold text-white">TODAY</span>}
          </div>
          <Cards items={byDay.get(d) || []} mine={mine} />
        </section>
      );
    });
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
          <button type="button" onClick={() => shiftMonth(1)} disabled={month >= lastMonth} aria-label="Next month" className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/10 disabled:opacity-30">
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <div className="grid min-w-[700px] grid-cols-7 gap-1">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => (
              <p key={w} className="px-1.5 pb-1.5 text-[12px] uppercase tracking-[0.06em] text-netflix-muted">{w}</p>
            ))}
            {cells.map((k) => {
              const its = byDay.get(k) || [];
              const out = k.slice(0, 7) !== month;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelected(k)}
                  aria-pressed={k === selected}
                  aria-label={`${dt(k).getDate()} ${MO[dt(k).getMonth()]}, ${its.length} release${its.length === 1 ? '' : 's'}`}
                  className={`flex min-h-[118px] flex-col items-start justify-start rounded p-1.5 text-left transition-colors ${out ? 'opacity-35' : ''} ${k === selected ? 'bg-[#262626]' : 'bg-[#1a1a1a] hover:bg-[#202020]'} ${k === today ? 'ring-1 ring-netflix-red' : ''}`}
                >
                  <span className={`mb-1.5 block text-[13px] font-semibold ${k === today ? 'text-netflix-red' : 'text-white'}`}>{dt(k).getDate()}</span>
                  <span className="flex flex-wrap gap-[3px]">
                    {its.slice(0, 4).map((x) => (
                      <img key={x.key} src={tmdbImage(x.media.poster_path || x.img, 'w92') || ''} alt="" loading="lazy" className="h-[45px] w-[30px] rounded-sm bg-[#2a2a2a] object-cover" />
                    ))}
                    {its.length > 4 && <span className="self-center pl-0.5 text-[11px] text-netflix-muted">+{its.length - 4}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-5">
          <h2 className="mb-3 text-[18px] font-medium text-white">
            {WD[sd.getDay()]} {sd.getDate()} {MO[sd.getMonth()]}
            {selected === today ? ' · Today' : ''}
          </h2>
          {sel.length ? <Cards items={sel} mine={mine} /> : <p className="text-[15px] text-netflix-muted">Nothing on this day. Pick another date.</p>}
        </div>
      </>
    );
  };

  return (
    <div className="px-[4%] pb-10 sf-page-top">
      <h1 className="nf-row-title">Calendar</h1>
      <p className="mb-4 mt-1 text-[14px] text-netflix-muted">Movies coming to cinemas in {regionName(region)} and new episodes of shows. Click a title to open it.</p>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="mr-2 flex rounded-full bg-[#262626] p-[3px]" role="group" aria-label="Calendar view">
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
          <button key={f.id} type="button" onClick={() => setFilter(f.id)} aria-pressed={filter === f.id} className={chip(filter === f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      {cal.error ? (
        <ErrorState message="We couldn't load the calendar right now." onRetry={cal.reload} />
      ) : !cal.data ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="aspect-video animate-pulse rounded-md bg-[#232323]" />
          ))}
        </div>
      ) : view === 'month' ? (
        monthGrid()
      ) : (
        agenda()
      )}
    </div>
  );
};

export default CalendarPage;
