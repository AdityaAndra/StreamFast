import React, { useEffect, useMemo, useState } from 'react';
import type { SearchResult } from '../types';
import ResultsGrid from '../components/ResultsGrid';
import SkeletonGrid from '../components/SkeletonGrid';
import ErrorState from '../components/ErrorState';
import { searchMulti } from '../services/tmdb';
import { useCachedData } from '../utils/useCachedData';
import { Link, useQueryParam } from '../utils/router';
import { rankSearch, fetchSearchRelated, personExplore, SearchRelated, ExploreLink } from '../utils/searchRelated';
import { saveRecentSearch } from '../utils/recentSearches';
import { searchPeople, PersonSummary, PersonDetails, deptLabel, getPerson, knownFor } from '../utils/person';
import PeopleRow, { PeopleGrid, PersonTileData } from '../components/PeopleRow';

type Filter = 'all' | 'movie' | 'tv' | 'person';

const useDebounced = <T,>(value: T, ms: number) => {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
};

const SearchResultsPage: React.FC<{ query: string }> = ({ query }) => {
  const q = useDebounced(query.trim(), 250);
  // The tab is in the address (&type=person), so coming Back from a title or person keeps it.
  // Typing a new search starts again on All (the header writes a fresh address).
  const [typeParam, setTypeParam] = useQueryParam('type');
  const filter: Filter = typeParam === 'movie' || typeParam === 'tv' || typeParam === 'person' ? typeParam : 'all';
  const setFilter = (f: Filter) => setTypeParam(f === 'all' ? '' : f);
  const { data, error, loading, reload } = useCachedData<SearchResult[]>(q ? `search:${q.toLowerCase()}` : null, () => searchMulti(q));
  // The previous query's results stay on screen while the new ones load, ranked against THEIR query.
  const [last, setLast] = useState<{ q: string; items: SearchResult[] }>({ q: '', items: [] });
  const peopleRes = useCachedData<PersonSummary[]>(q ? `people:${q.toLowerCase()}` : null, () => searchPeople(q));
  const people: PersonTileData[] = useMemo(
    () =>
      (peopleRes.data || []).slice(0, 40).map((p) => ({
        id: p.id,
        name: p.name,
        profile_path: p.profile_path,
        // Just what they do ("Actor", "Actress", "Director"): naming one film made it look like their only work.
        sub: p.known_for_department ? deptLabel(p.known_for_department, p.gender) : '',
      })),
    [peopleRes.data]
  );

  useEffect(() => {
    if (data) setLast({ q, items: data });
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const raw = data || last.items;
  const rankQ = data ? q : last.q;
  // Best matches first, then titles related to the top match, then obscure matches.
  const ranked = useMemo(() => rankSearch(raw, rankQ), [raw, rankQ]);
  const top = ranked.strong[0];
  const topPerson = peopleRes.data?.[0];
  // Choose between person and title mode only once the people search has answered, and only for this
  // query's own results: otherwise we'd start fetching titles related to the top title, then flip to
  // the person (wasted TMDB calls and a layout jump), or fetch them for the previous query's top title.
  const peopleSettled = peopleRes.data !== undefined || !!peopleRes.error;
  const freshResults = data !== undefined;
  // A person search ("hans zimmer") explores the person instead of a weak title match.
  const personFirst = !!topPerson && (!top || (topPerson.popularity || 0) > (top.popularity || 0) * 2);
  // Searching a person ("mahesh babu"): show their own movies and shows, not just their photo.
  const personData = useCachedData<PersonDetails>(personFirst && topPerson && peopleSettled ? `person:${topPerson.id}` : null, () => getPerson(topPerson!.id));
  const personTitles = useMemo(() => (personFirst && personData.data ? knownFor(personData.data, 'all', 40) : []), [personFirst, personData.data]);
  const rel = useCachedData<SearchRelated>(
    top && freshResults && peopleSettled && !personFirst ? `searchrel:${top.media_type}:${top.id}` : null,
    () => fetchSearchRelated(top!)
  );
  const results = useMemo(() => {
    const seen = new Set<string>();
    const out: SearchResult[] = [];
    const push = (list: SearchResult[]) =>
      list.forEach((r) => {
        const k = `${r.media_type}:${r.id}`;
        if (!seen.has(k)) {
          seen.add(k);
          out.push(r);
        }
      });
    if (personFirst) push(personTitles);
    push(ranked.strong);
    if (!personFirst && rel.data) push(rel.data.titles);
    push(ranked.medium);
    push(ranked.weak);
    return out;
  }, [ranked, rel.data, personFirst, personTitles]);
  const explore: ExploreLink[] = useMemo(
    () => (personFirst && topPerson ? personExplore(topPerson) : rel.data?.explore || []),
    [personFirst, topPerson, rel.data]
  );
  const counts = useMemo(
    () => ({ all: results.length, movie: results.filter((r) => r.media_type === 'movie').length, tv: results.filter((r) => r.media_type === 'tv').length, person: people.length }),
    [results, people]
  );
  const filtered = useMemo(() => (filter === 'all' ? results : results.filter((r) => r.media_type === filter)), [results, filter]);
  // The People row above the titles only shows people with a photo: a search for "breaking" used to put
  // unknown names ("breaking images") above Breaking Bad. Everyone is still on the People tab.
  const rowPeople = useMemo(() => people.filter((p) => p.profile_path), [people]);
  const shownQ = query.trim();
  const stale = loading || q !== query.trim();

  const tabs: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'movie', label: 'Movies' },
    { id: 'tv', label: 'TV Shows' },
    { id: 'person', label: 'People' },
  ];

  return (
    <div className="px-[4%] sf-page-top" onClickCapture={() => q && saveRecentSearch(q)}>
      <h1 className="sr-only">{shownQ ? `Search results for "${shownQ}"` : 'Search'}</h1>
      {/* Tells screen readers how many results there are once a search settles (results change as you type). */}
      <p className="sr-only" role="status">
        {shownQ && !stale && !error
          ? filter === 'person'
            ? `${people.length} ${people.length === 1 ? 'person' : 'people'} found`
            : `${filtered.length} title${filtered.length === 1 ? '' : 's'}${
                filter === 'all' && rowPeople.length ? ` and ${rowPeople.length} ${rowPeople.length === 1 ? 'person' : 'people'}` : ''
              } found`
          : ''}
      </p>
      {explore.length > 0 && !error && (
        // Phones: one line you can swipe, so the results start higher up the screen.
        <p className="mb-[1.5vw] flex flex-wrap items-center gap-x-1 gap-y-1 text-[max(14px,1.05vw)] text-netflix-gray max-sm:-mx-[4vw] max-sm:mb-3 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:whitespace-nowrap max-sm:px-[4vw] max-sm:pb-1 scrollbar-hide">
          <span className="mr-1">Explore titles related to:</span>
          {explore.map((t, i) => (
            <React.Fragment key={`${t.to}-${i}`}>
              {i > 0 && <span aria-hidden="true" className="text-netflix-grey-600">|</span>}
              <Link to={t.to} className="px-1 text-netflix-text transition-colors hover:text-white hover:underline">
                {t.label}
              </Link>
            </React.Fragment>
          ))}
        </p>
      )}

      <div className="mb-[2vw] flex flex-wrap items-center gap-2 max-sm:-mx-[4vw] max-sm:mb-4 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-[4vw] max-sm:pb-1 scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            aria-pressed={filter === tab.id}
            aria-label={results.length > 0 ? `${tab.label}, ${counts[tab.id]} ${tab.id === 'person' ? (counts[tab.id] === 1 ? 'person' : 'people') : counts[tab.id] === 1 ? 'result' : 'results'}` : undefined}
            className={`flex-shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
              filter === tab.id ? 'border-white bg-white text-black' : 'border-white/30 text-netflix-text hover:border-white'
            }`}
          >
            {tab.label}
            {results.length > 0 && <span className={`ml-1.5 text-xs ${filter === tab.id ? 'text-black/60' : 'text-netflix-gray'}`}>{counts[tab.id]}</span>}
          </button>
        ))}
      </div>

      {filter === 'person' ? (
        people.length ? <PeopleGrid people={people} /> : <p className="py-16 text-center text-netflix-muted">No people match "{query.trim()}".</p>
      ) : (
        <>
          {filter === 'all' && rowPeople.length > 0 && (
            <div className="-mx-[4.3478%] mb-[2vw]">{/* full page width (4 / 92), so the row lines up with the 4% page edge */}
              <PeopleRow title="People" people={rowPeople.slice(0, 20)} />
            </div>
          )}
          {error ? (
            <ErrorState title="Search failed" message={error} onRetry={reload} />
          ) : results.length === 0 && stale ? (
            <SkeletonGrid />
          ) : filtered.length > 0 ? (
            <div className={`transition-opacity duration-200 ${stale ? 'opacity-60' : 'opacity-100'}`}>
              <ResultsGrid results={filtered} />
            </div>
          ) : rowPeople.length > 0 ? null : (
            <div className="py-16 text-center animate-fade-in">
              <p className="mb-2 text-lg text-white">Your search for "{query.trim()}" did not have any matches.</p>
              <p className="text-netflix-muted">Suggestions:</p>
              <ul className="mt-1 inline-block list-disc pl-5 text-left text-netflix-muted">
                <li>Try different keywords</li>
                <li>Looking for a movie or TV show?</li>
                <li>Try using a movie or TV show title</li>
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SearchResultsPage;
