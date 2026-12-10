import React, { useState } from 'react';
import FilterBar from '../components/FilterBar';
import { RowList } from '../components/BrandRow';
import { SearchIcon } from '../components/Icons';
import { navigate, Link } from '../utils/router';
import { parseBrowse, toQuery, MOVIE_GENRES, TV_GENRES } from '../utils/browse';
import { EXPLORE_ROWS, shuffleRows } from '../utils/rows';

const DEFAULTS = parseBrowse('');

const GENRE_CHIPS: { label: string; to: string }[] = [
  ...MOVIE_GENRES.filter(([id]) => id !== 10770).map(([id, n]) => ({ label: `${n} Movies`, to: `/browse?type=movie&genre=${id}` })),
  ...TV_GENRES.filter(([id]) => [10759, 10765, 80, 18, 35, 10764, 99, 10762].includes(id)).map(([id, n]) => ({ label: `${n} TV`, to: `/browse?type=tv&genre=${id}` })),
];

/** Explore: search + every filter + Trending / New / Popular / Streaming / Studios / Production / Franchise rows. */
const ExplorePage: React.FC = () => {
  const [q, setQ] = useState('');

  // Rows reshuffle each time this page mounts (fresh on every refresh/visit), like Netflix.
  const rows = React.useMemo(() => shuffleRows(EXPLORE_ROWS), []);

  return (
    <div>
      <div className="px-[4%] sf-page-top">
        <h1 className="mb-[1.4vw] text-[clamp(1.8rem,3vw,3.2rem)] font-bold tracking-[-0.02em] text-white">Categories</h1>

        <form
          className="relative mb-[1.6vw] max-w-3xl"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-netflix-grey-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search movies, TV shows, franchises…"
            aria-label="Search titles"
            className="w-full rounded-[4px] border border-white/40 bg-black/60 py-[0.85em] pl-12 pr-28 text-[max(15px,1.1vw)] text-white placeholder:text-netflix-grey-400 transition-colors focus:border-white focus:outline-none"
          />
          <button type="submit" className="nf-btn nf-btn-white absolute right-1.5 top-1/2 -translate-y-1/2 !px-4 !py-2 !text-sm">
            Search
          </button>
        </form>

        <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-netflix-grey-400">Browse with filters</p>
        <FilterBar params={DEFAULTS} hideSearch onChange={(patch) => navigate(`/browse${toQuery({ ...DEFAULTS, ...patch })}`)} />

        {/* Phones: one line you swipe through, so the rows start on the first screen instead of under 26 chips. */}
        <div className="-mt-[0.8vw] mb-[3vw] flex flex-wrap gap-2 max-sm:-mx-[4vw] max-sm:mb-5 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-[4vw] max-sm:pb-1 scrollbar-hide">
          {GENRE_CHIPS.map((c) => (
            <Link
              key={c.to}
              to={c.to}
              className="flex-shrink-0 whitespace-nowrap rounded-full border border-white/25 px-3.5 py-1.5 text-[13px] font-medium text-netflix-text transition-colors duration-150 hover:border-white hover:bg-white hover:text-black"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </div>

      <RowList rows={rows} />
    </div>
  );
};

export default ExplorePage;
