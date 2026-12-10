import React, { useMemo, useState } from 'react';
import type { WatchProgressItem } from '../types';
import ContinueWatchingCard from './ContinueWatchingCard';
import { RowShell } from './ContentCarousel';
import { ChevronDownIcon } from './Icons';
import { useAppContext } from '../contexts/AppContext';
import { usePlayer } from '../contexts/PlayerContext';
import { readEntryState, saveEntryState } from '../utils/router';

const FILTERS: { id: 'all' | 'movie' | 'tv'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'TV' },
];

const ContinueWatchingGrid: React.FC<{ onSelect?: (item: WatchProgressItem) => void }> = ({ onSelect }) => {
  const { continueWatchingList: items } = useAppContext();
  const { openPlayer } = usePlayer();
  // Kept on this page's history step: coming Back to Home / My Content shows the same filter and order.
  const [filter, setFilterState] = useState<'all' | 'movie' | 'tv'>(() => {
    const v = readEntryState<string>('cwFilter');
    return v === 'movie' || v === 'tv' ? v : 'all';
  });
  const [sort, setSortState] = useState<'recent' | 'az'>(() => (readEntryState<string>('cwSort') === 'az' ? 'az' : 'recent'));
  const setFilter = (v: 'all' | 'movie' | 'tv') => {
    setFilterState(v);
    saveEntryState({ cwFilter: v });
  };
  const setSort = (v: 'recent' | 'az') => {
    setSortState(v);
    saveEntryState({ cwSort: v });
  };

  const displayedItems = useMemo(() => {
    const filtered = filter === 'all' ? items : items.filter((item) => item.media.media_type === filter);
    if (sort !== 'az') return filtered;
    return [...filtered].sort((a, b) => {
      const ta = a.media.media_type === 'movie' ? a.media.title : a.media.name;
      const tb = b.media.media_type === 'movie' ? b.media.title : b.media.name;
      // Imported or old saved items can lack a title: sort those last instead of crashing.
      return (ta || '\uffff').localeCompare(tb || '\uffff');
    });
  }, [items, filter, sort]);

  if (items.length === 0) return null;

  const resume = (cw: WatchProgressItem) => (onSelect ? onSelect(cw) : openPlayer(cw.media, { progress: cw.progress, tab: 'watch' }));

  const actions = (
    <div className="flex items-center gap-1.5 max-sm:gap-2">
      {FILTERS.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => setFilter(f.id)}
          aria-pressed={filter === f.id}
          className={`sf-tap rounded-full border px-2.5 py-0.5 text-xs font-medium max-sm:py-1.5 transition-colors duration-150 ${
            filter === f.id ? 'border-white bg-white text-black' : 'border-white/30 text-netflix-muted hover:border-white hover:text-white'
          }`}
        >
          {f.label}
        </button>
      ))}
      {/* The pill you see; the real select sits invisibly over it and reaches 8px further up and down, so on
          phones it's a 44px tap target without looking bigger. It still opens the device's own picker. */}
      <span className="relative ml-1 inline-flex items-center gap-0.5 rounded-full border border-white/30 py-0.5 pl-2 pr-1.5 text-xs text-netflix-muted transition-colors duration-150 hover:border-white hover:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white max-sm:py-1.5">
        {sort === 'az' ? 'A–Z' : 'Recent'}
        <ChevronDownIcon className="h-3 w-3" />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as 'recent' | 'az')}
          aria-label="Sort Continue Watching"
          className="absolute inset-x-0 -inset-y-2 cursor-pointer appearance-none opacity-0"
        >
          <option value="recent" className="bg-netflix-card">Recent</option>
          <option value="az" className="bg-netflix-card">A–Z</option>
        </select>
      </span>
    </div>
  );

  return (
    <RowShell title="Continue Watching" itemCount={displayedItems.length} actions={actions}>
      {displayedItems.length > 0 ? (
        displayedItems.map((item) => (
          <div key={`${item.media.media_type}-${item.media.id}`} className="nf-item">
            <ContinueWatchingCard item={item} onSelect={resume} />
          </div>
        ))
      ) : (
        <p className="px-1 py-8 text-sm text-netflix-muted">Nothing here for this filter.</p>
      )}
    </RowShell>
  );
};

export default ContinueWatchingGrid;
