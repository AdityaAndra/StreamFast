import React from 'react';
import type { SearchResult } from '../types';
import HeroBanner, { HeroSkeleton } from '../components/HeroBanner';
import { RowList } from '../components/BrandRow';
import GenresMenu from '../components/GenresMenu';
import ErrorState from '../components/ErrorState';
import { useCachedData } from '../utils/useCachedData';
import type { RowDef } from '../utils/rows';
import { shuffleRows } from '../utils/rows';
import { ROWS_OVERLAP } from './HomePage';

interface CategoryPageProps {
  id: string;
  heading: string;
  loadHero?: () => Promise<SearchResult[]>;
  rows: RowDef[];
  mediaType?: 'movie' | 'tv';
  /** Netflix's /latest has no visible page title â hide ours to match. */
  hideTitle?: boolean;
}

/** Netflix category layout (TV Shows / Movies / New & Popular). */
const CategoryPage: React.FC<CategoryPageProps> = ({ id, heading, loadHero, rows, mediaType, hideTitle }) => {
  const hero = useCachedData<SearchResult[]>(loadHero ? `hero:${id}` : null, loadHero || (async () => []));

  // Rows reshuffle each time this page mounts (fresh on every refresh/visit), like Netflix.
  const shuffled = React.useMemo(() => shuffleRows(rows), [rows]);

  const titleRow = (
    <div className="relative flex flex-wrap items-center gap-[max(14px,1.4vw)]">
      <h1 className="nf-row-title">{heading}</h1>
      {mediaType && <GenresMenu mediaType={mediaType} />}
    </div>
  );
  // New & Popular shows no title (like Netflix), but keeps it for screen readers as the page's main heading.
  const title = loadHero ? null : hideTitle ? <h1 className="sr-only">{heading}</h1> : <div className="px-[4%] pb-[1.5vw] sf-page-top">{titleRow}</div>;

  // If only the banner fails, show the error in its place and keep the rows below it.
  return (
    <div className={`relative ${id === 'latest' ? 'nf-latest-page' : ''} ${hideTitle ? 'sf-page-top' : ''}`}>
      {title}
      {loadHero &&
        (hero.error ? (
          <div className="px-[4%] pb-4 sf-page-top">
            {titleRow}
            <ErrorState message={`We couldn't load the featured ${heading.toLowerCase()} right now.`} onRetry={hero.reload} />
          </div>
        ) : hero.data ? (
          <HeroBanner items={hero.data} top={titleRow} />
        ) : (
          <HeroSkeleton top={titleRow} />
        ))}
      <div className={loadHero && !hero.error ? ROWS_OVERLAP : ''}>
        <RowList rows={shuffled} />
      </div>
    </div>
  );
};

export default CategoryPage;
