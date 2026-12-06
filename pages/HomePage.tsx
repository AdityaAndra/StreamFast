import React, { useEffect } from 'react';
import type { SearchResult } from '../types';
import { useAppContext } from '../contexts/AppContext';
import ContinueWatchingGrid from '../components/ContinueWatchingGrid';
import ContentCarousel from '../components/ContentCarousel';
import { RowList } from '../components/BrandRow';
import HeroBanner, { HeroSkeleton } from '../components/HeroBanner';
import ErrorState from '../components/ErrorState';
import { setNewEpisode } from '../utils/artwork';
import { useCachedData } from '../utils/useCachedData';
import { HOME_HERO, HOME_ROWS, shuffleRows } from '../utils/rows';
import { getAiringTodayTv, getRecommendationsFor } from '../services/tmdb';

/** Rows rise into the bottom of the billboard, like Netflix. */
export const ROWS_OVERLAP = 'relative z-[1] mt-[max(22px,2.6vw)]';

const HomePage: React.FC = () => {
  const { continueWatchingList, myList, toggleMyListItem } = useAppContext();
  const hero = useCachedData<SearchResult[]>('hero:home', HOME_HERO);

  // "New Episode" badge: TMDB's own airing-today list, fetched once here (same source already
  // used by the "Airing Today" rows) so any TV card anywhere can check isNewEpisode() for free.
  const newEpisodes = useCachedData<SearchResult[]>('badge:newep', () => getAiringTodayTv());
  useEffect(() => {
    if (newEpisodes.data) setNewEpisode(newEpisodes.data);
  }, [newEpisodes.data]);

  // "Recommended for You": seeded from up to 3 of your most recent Continue Watching / My List
  // titles (deduped, newest first). Nothing to seed from yet -> recKey is null, the row stays hidden
  // rather than showing a generic/global list that isn't actually personalized.
  const history = [...continueWatchingList, ...myList].sort((a, b) => b.savedAt - a.savedAt);
  const seedKeys = new Set<string>();
  const seeds: { id: number; media_type: 'movie' | 'tv' }[] = [];
  for (const h of history) {
    const key = `${h.media.media_type}:${h.media.id}`;
    if (seedKeys.has(key)) continue;
    seedKeys.add(key);
    seeds.push({ id: h.media.id, media_type: h.media.media_type });
    if (seeds.length >= 3) break;
  }
  const exclude = new Set(history.map((h) => `${h.media.media_type}:${h.media.id}`));
  const recKey = seeds.length ? `rec:${seeds.map((s) => `${s.media_type}:${s.id}`).join(',')}` : null;
  const recommended = useCachedData<SearchResult[]>(recKey, () => getRecommendationsFor(seeds, exclude));

  // Rows reshuffle each time this page mounts (fresh on every refresh/visit), like Netflix.
  const rows = React.useMemo(() => shuffleRows(HOME_ROWS), []);

  // If only the banner fails, show the error in its place and keep Continue Watching, My List and the rows.
  return (
    <div>
      {hero.error ? (
        <div className="px-[4%] pb-4 pt-28">
          <ErrorState message="We couldn't load the featured titles. Check your connection and try again." onRetry={hero.reload} />
        </div>
      ) : hero.data ? (
        <HeroBanner items={hero.data} />
      ) : (
        <HeroSkeleton />
      )}
      <div className={hero.error ? 'relative z-[1]' : ROWS_OVERLAP}>
        <ContinueWatchingGrid />
        {myList.length > 0 && <ContentCarousel title="My List" items={myList.map((i) => i.media)} onRemoveItem={toggleMyListItem} viewAll="/my-list" />}
        {recommended.data && recommended.data.length > 0 && <ContentCarousel title="Recommended for You" items={recommended.data} />}
        <RowList rows={rows.slice(0, 2)} />
        <RowList rows={rows.slice(2)} eagerCount={0} />
      </div>
    </div>
  );
};

export default HomePage;
