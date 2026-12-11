

import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { SearchResult, TVDetails, WatchProgress, SeasonDetails } from '../types';
import { getTvDetails, getSeasonDetails, getImages } from '../services/tmdb';
import { VIDFAST_MOVIE_URL, VIDFAST_TV_URL, TMDB_IMAGE_BASE_URL } from '../constants';
import { CloseIcon, CopyIcon, ExternalLinkIcon, TrashIcon, BookmarkIcon, SpinnerIcon, PlusIcon, CheckStaticIcon, PlayIcon } from './Icons';
import { useAppContext } from '../contexts/AppContext';
import InAppPlayer from './InAppPlayer';
import { useCloseOnBack } from '../utils/router';

interface EmbedLinkModalProps {
  item: SearchResult;
  onClose: () => void;
  initialProgress?: WatchProgress;
  initialTab?: 'episodes' | 'watch' | 'actions';
}

/** Dark box shown when TMDB has no poster or still (instead of a random stock photo). */
const PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2 3'><rect width='2' height='3' fill='%23232323'/></svg>";

const EmbedLinkModal: React.FC<EmbedLinkModalProps> = ({ item, onClose, initialProgress, initialTab }) => {
  const { saveItem, removeItem, playerTheme, continueWatchingList, myList, toggleMyListItem } = useAppContext();

  const [tvDetails, setTvDetails] = useState<TVDetails | null>(null);
  const [seasonDetails, setSeasonDetails] = useState<SeasonDetails | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isLoadingSeason, setIsLoadingSeason] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seasonError, setSeasonError] = useState<string | null>(null);
  const [cleanPosterPath, setCleanPosterPath] = useState<string | null>(null);

  const [selectedSeason, setSelectedSeason] = useState<number>(initialProgress?.season || 1);
  const [selectedEpisode, setSelectedEpisode] = useState<number>(initialProgress?.episode || 1);
  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'episodes' | 'watch' | 'actions'>(initialTab || (item.media_type === 'tv' ? 'episodes' : 'actions'));
  
  const episodeListRef = useRef<HTMLDivElement>(null);
  const episodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  const isSaved = useMemo(() => {
    return continueWatchingList.some(i => i.media.id === item.id && i.media.media_type === item.media_type)
  }, [continueWatchingList, item]);

  const isInMyList = useMemo(() => {
    return myList.some(i => i.media.id === item.id && i.media.media_type === item.media_type)
  }, [myList, item]);

  const isMovie = item.media_type === 'movie';
  const title = isMovie ? item.title : item.name;
  const posterUrl = item.poster_path ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}` : PLACEHOLDER;

  // A real dialog: Escape closes it, focus moves into it on open and back where it was on close.
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useCloseOnBack(true, onClose);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, []);

  const availableSeasons = useMemo(() => {
    if (!tvDetails) return [];
    return tvDetails.seasons.filter(s => s.season_number > 0 && s.episode_count > 0);
  }, [tvDetails]);

  // Fetch clean poster
  useEffect(() => {
    const controller = new AbortController();
    getImages(item.id, item.media_type, controller.signal)
      .then(images => {
        if (!images.posters || images.posters.length === 0) {
          setCleanPosterPath(item.poster_path); // fallback to original
          return;
        }
        // Heuristic: prefer posters with no language ('null'), as they are often textless.
        const textlessPoster = images.posters.find(p => p.iso_639_1 === null);
        setCleanPosterPath(textlessPoster?.file_path || images.posters[0]?.file_path || item.poster_path);
      })
      .catch(err => {
        if (!controller.signal.aborted) {
            console.error("Failed to fetch images, falling back to default poster.", err);
            setCleanPosterPath(item.poster_path);
        }
      });
    
    return () => controller.abort();
  }, [item.id, item.media_type, item.poster_path]);

  // Fetch base TV show details (for season list)
  useEffect(() => {
    if (item.media_type === 'tv') {
      setIsLoadingDetails(true);
      setError(null);
      const controller = new AbortController();
      getTvDetails(item.id, controller.signal)
        .then(details => {
            setTvDetails(details);
            const seasonToSelect = initialProgress?.season || (details.seasons.find(s => s.season_number > 0) || details.seasons[0])?.season_number;
            if(seasonToSelect) {
                setSelectedSeason(seasonToSelect);
            }
        })
        .catch(err => {
            if (!controller.signal.aborted) setError('Could not load TV show details.')
        })
        .finally(() => {
            if (!controller.signal.aborted) setIsLoadingDetails(false)
        });
      return () => controller.abort();
    }
  }, [item.id, item.media_type, initialProgress?.season]);

  // Fetch details of selected season (for episode list)
  useEffect(() => {
      if (item.media_type === 'tv' && tvDetails && selectedSeason > 0) {
        setIsLoadingSeason(true);
        setSeasonError(null);
        setSeasonDetails(null);
        const controller = new AbortController();
        getSeasonDetails(item.id, selectedSeason, controller.signal)
            .then(details => setSeasonDetails(details))
            .catch(err => {
                if (!controller.signal.aborted) setSeasonError('Could not load episode list.')
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoadingSeason(false)
            });
        return () => controller.abort();
      }
  }, [item.id, selectedSeason, tvDetails, item.media_type]);

  // Scroll to selected episode
  useEffect(() => {
    if (seasonDetails && episodeRefs.current[selectedEpisode - 1]) {
        episodeRefs.current[selectedEpisode - 1]?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
        });
    }
  }, [selectedEpisode, seasonDetails]);


  const embedLink = useMemo(() => {
    // No autoPlay param: VidFast's player currently stalls when it is set (tested Nov 2026).
    const themeParam = `theme=${playerTheme.hex.replace('#', '')}`;
    if (item.media_type === 'movie') {
      return `${VIDFAST_MOVIE_URL}${item.id}?${themeParam}`;
    }
    if (item.media_type === 'tv' && tvDetails) {
      return `${VIDFAST_TV_URL}${item.id}/${selectedSeason}/${selectedEpisode}?nextButton=true&autoNext=true&${themeParam}`;
    }
    return '';
  }, [item, tvDetails, selectedSeason, selectedEpisode, playerTheme]);

  const handleCopy = () => {
    if (!embedLink) return;
    navigator.clipboard.writeText(embedLink).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const handleOpenAndSave = () => {
    const progress: WatchProgress = item.media_type === 'tv' ? { season: selectedSeason, episode: selectedEpisode } : {};
    // The clean (textless) TV poster may still be loading: fall back to the normal poster then.
    const posterToSave = item.media_type === 'tv' ? cleanPosterPath || item.poster_path : item.poster_path;
    saveItem(item, progress, posterToSave);
  };

  const handleRemove = () => {
    removeItem(item.id, item.media_type);
    onClose();
  };
  
  const handleSeasonChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSeason(Number(e.target.value));
    setSelectedEpisode(1);
    if(episodeListRef.current) {
        episodeListRef.current.scrollTop = 0;
    }
  };

  const handleEpisodeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEpisode(Number(e.target.value));
  };

  const handleToggleMyList = () => {
    toggleMyListItem(item);
  };


  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-start md:items-center justify-center p-0 md:p-4 z-50 animate-fade-in-fast overflow-y-auto" onClick={onClose}>
      <div 
        className={`bg-netflix-card md:rounded-xl shadow-2xl w-full text-white animate-zoom-in flex flex-col md:flex-row relative ${isMovie ? 'md:max-w-4xl' : 'md:max-w-6xl md:h-[90vh] md:max-h-[800px]'}`} 
        onClick={e => e.stopPropagation()}
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {isMovie ? (
          <>
            {/* MOVIE LAYOUT */}
            <div className="w-full h-64 md:h-auto md:w-1/3 flex-shrink-0 bg-black">
              <img src={posterUrl} alt={`Poster for ${title}`} className="w-full h-full object-cover md:rounded-l-xl"/>
            </div>
            <div className="w-full md:w-2/3 p-6 flex flex-col overflow-y-auto">
              <button type="button" onClick={onClose} aria-label="Close" className="absolute top-3 right-3 z-10 text-netflix-grey-400 hover:text-white transition-colors bg-black/30 rounded-full p-1">
                <CloseIcon className="w-6 h-6" />
              </button>
              {/* Details Section */}
              <div className="flex-grow mb-6 flex flex-col min-h-0">
                <div className="flex justify-between items-start flex-shrink-0">
                  <h2 className="text-2xl sm:text-3xl font-bold mb-2 pr-8">{title}</h2>
                </div>
                {item.release_date && (
                  <p className="text-md text-netflix-grey-300 mb-4 flex-shrink-0">
                    Aired: {new Date(item.release_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                )}
                <div className="overflow-y-auto pr-2 flex-grow">
                  <p className="text-sm text-netflix-grey-150">{item.overview || 'No description available.'}</p>
                </div>
              </div>
              
              {/* Actions Section / Tabs */}
              <div className="flex-shrink-0 flex flex-col">
                <div className="flex border-b border-netflix-grey-880 mb-4 overflow-x-auto no-scrollbar">
                  <button type="button" 
                    onClick={() => setActiveTab('actions')} 
                    className={`px-4 py-2 font-medium text-sm transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'actions' ? 'text-white border-b-2 border-netflix-red' : 'text-netflix-grey-300 hover:text-white'}`}
                  ><ExternalLinkIcon className="w-4 h-4" /> Quick Actions</button>
                  <button type="button" 
                    onClick={() => setActiveTab('watch')} 
                    className={`px-4 py-2 font-medium text-sm transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'watch' ? 'text-white border-b-2 border-netflix-red' : 'text-netflix-grey-300 hover:text-white'}`}
                  ><PlayIcon className="w-4 h-4" /> Watch Now</button>
                </div>

                {embedLink ? (
                  <div className="flex flex-col min-h-[300px]">
                    {activeTab === 'actions' && (
                      <div className="flex-grow">
                        <label htmlFor="player-link" className="block text-sm font-medium text-netflix-grey-300 mb-2">Player link</label>
                        <div className="flex items-center space-x-2">
                          <input id="player-link" type="text" readOnly value={embedLink} className="flex-grow bg-black/50 text-netflix-grey-150 border border-netflix-line rounded-md py-2 px-3 text-sm" />
                          <button type="button" onClick={handleCopy} className={`p-2 rounded-md transition-colors ${isCopied ? 'bg-green-600' : 'bg-netflix-line hover:bg-netflix-grey-550'}`} aria-label={isCopied ? 'Copied' : 'Copy link'}>
                            <CopyIcon className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="flex flex-col mt-6 space-y-3">
                          <a href={embedLink} target="_blank" rel="noopener noreferrer" onClick={handleOpenAndSave} className="w-full flex items-center justify-center bg-netflix-red hover:bg-netflix-red-dark text-white font-bold py-3 px-4 rounded-md transition-colors text-center text-sm">
                            <BookmarkIcon className="w-5 h-5 mr-2 flex-shrink-0" />
                            Open player in a new tab & save to Continue Watching
                          </a>
                          <button type="button" onClick={handleToggleMyList} className={`w-full flex items-center justify-center font-bold py-3 px-4 rounded-md transition-colors text-center text-sm ${isInMyList ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-netflix-line hover:bg-netflix-grey-550 text-white'}`}>
                              {isInMyList ? <CheckStaticIcon className="w-5 h-5 mr-2 flex-shrink-0" /> : <PlusIcon className="w-5 h-5 mr-2 flex-shrink-0" />}
                              {isInMyList ? 'Added to My List' : 'Add to My List'}
                          </button>
                          <a href={embedLink} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center bg-netflix-line hover:bg-netflix-grey-550 text-white font-bold py-3 px-4 rounded-md transition-colors text-center text-sm">
                            <ExternalLinkIcon className="w-5 h-5 mr-2 flex-shrink-0" />
                            Open player in a new tab (without saving)
                          </a>
                          {isSaved && (
                            <button type="button" onClick={handleRemove} className="w-full flex items-center justify-center bg-transparent border border-netflix-line hover:bg-netflix-grey-880 text-netflix-grey-300 hover:text-white font-bold py-2 px-3 rounded-md transition-colors text-sm">
                              <TrashIcon className="w-5 h-5 mr-2" />
                              Remove from List
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                    {activeTab === 'watch' && (
                       <div className="flex-grow flex flex-col justify-center animate-fade-in-fast">
                           <InAppPlayer embedLink={embedLink} item={item} cleanPosterPath={cleanPosterPath} />
                       </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center p-4">Generating link...</div>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* TV SHOW LAYOUT - REDESIGNED */}
            <button type="button" onClick={onClose} aria-label="Close" className="absolute top-3 right-3 z-30 text-netflix-grey-400 hover:text-white transition-colors bg-black/30 rounded-full p-1">
              <CloseIcon className="w-6 h-6" />
            </button>
            {/* Left Pane: Show Info */}
            <div className="w-full md:w-1/3 flex-shrink-0 bg-black/30 flex flex-col">
              <div className="relative h-64 sm:h-80 md:h-2/3 flex-shrink-0">
                <img src={cleanPosterPath ? `${TMDB_IMAGE_BASE_URL}${cleanPosterPath}` : posterUrl} alt={`Poster for ${title}`} className="w-full h-full object-cover"/>
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent"></div>
              </div>
              <div className="p-5 flex-grow flex flex-col min-h-0">
                <h2 className="text-2xl sm:text-3xl font-bold mb-2">{title}</h2>
                {item.first_air_date && (
                  <p className="text-sm text-netflix-grey-300 mb-3 flex-shrink-0">
                    First Aired: {new Date(item.first_air_date).getFullYear()}
                  </p>
                )}
                <div className="overflow-y-auto text-sm text-netflix-grey-150 pr-2">
                  {item.overview || 'No description available.'}
                </div>
              </div>
            </div>

            {/* Right Pane: Episodes & Actions */}
            <div className="w-full md:w-2/3 flex flex-col bg-netflix-grey-950/50 md:overflow-hidden">
               {/* Top: Season & Episode Selectors */}
              <div className="p-3 sm:p-4 flex-shrink-0 border-b border-netflix-grey-880/70">
                {isLoadingDetails && <div className="text-center p-2">Loading...</div>}
                {error && <div className="text-center p-2 text-red-400">{error}</div>}
                {tvDetails && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pr-10">
                    {availableSeasons.length > 0 ? (
                      <>
                        <div className="flex items-center gap-2 w-full sm:w-auto flex-1 min-w-0">
                          <label htmlFor="season" className="text-base sm:text-lg font-bold text-netflix-grey-150 flex-shrink-0">Season</label>
                          <select
                            id="season"
                            value={selectedSeason}
                            onChange={handleSeasonChange}
                            className="bg-netflix-grey-880 border border-netflix-line rounded-md py-2 px-3 focus:ring-netflix-red focus:border-netflix-red w-full"
                          >
                            {availableSeasons.map(season => (
                              <option key={season.id} value={season.season_number}>
                                {season.name}
                              </option>
                            ))}
                          </select>
                        </div>
                         <div className="flex items-center gap-2 w-full sm:w-auto flex-1 min-w-0">
                          <label htmlFor="episode" className="text-base sm:text-lg font-bold text-netflix-grey-150 flex-shrink-0">Episode</label>
                          <select
                            id="episode"
                            value={selectedEpisode}
                            onChange={handleEpisodeChange}
                            className="bg-netflix-grey-880 border border-netflix-line rounded-md py-2 px-3 focus:ring-netflix-red focus:border-netflix-red w-full truncate"
                            disabled={isLoadingSeason || !seasonDetails?.episodes.length}
                          >
                            {!isLoadingSeason && seasonDetails?.episodes.map(episode => (
                                <option key={episode.id} value={episode.episode_number}>
                                    {episode.episode_number}. {episode.name}
                                </option>
                            ))}
                          </select>
                        </div>
                      </>
                    ) : (
                      <p className="text-netflix-grey-300 w-full">No seasons available for this show.</p>
                    )}
                  </div>
                )}
              </div>
              
              {/* Tabs */}
              <div className="flex border-b border-netflix-grey-880 bg-netflix-grey-950 overflow-x-auto no-scrollbar flex-shrink-0">
                  <button type="button" 
                    onClick={() => setActiveTab('episodes')} 
                    className={`px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'episodes' ? 'text-white border-b-2 border-netflix-red bg-netflix-grey-880/50' : 'text-netflix-grey-300 hover:text-white hover:bg-netflix-grey-880/30'}`}
                  ><BookmarkIcon className="w-4 h-4" /> Episodes</button>
                  <button type="button" 
                    onClick={() => setActiveTab('watch')} 
                    className={`px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap flex items-center gap-2 ${activeTab === 'watch' ? 'text-white border-b-2 border-netflix-red bg-netflix-grey-880/50' : 'text-netflix-grey-300 hover:text-white hover:bg-netflix-grey-880/30'}`}
                  ><PlayIcon className="w-4 h-4" /> Watch Now</button>
              </div>

              {/* Middle: Content */}
              <div ref={episodeListRef} className="flex-grow overflow-y-auto p-2 sm:p-4 bg-netflix-grey-950/50 relative">
                  {activeTab === 'episodes' && (
                    <div className="space-y-2 sm:space-y-3 animate-fade-in-fast">
                      {isLoadingSeason && <div className="flex items-center justify-center h-full py-10"><SpinnerIcon className="w-8 h-8 text-netflix-red" /></div>}
                      {seasonError && <div className="text-center p-4 text-red-400">{seasonError}</div>}
                      {seasonDetails && !isLoadingSeason && !seasonDetails.episodes.length && (
                          <div className="text-center text-netflix-grey-400 py-10">
                            No episodes listed for this season.
                          </div>
                      )}
                      {seasonDetails?.episodes.map(episode => {
                          const stillUrl = episode.still_path ? `${TMDB_IMAGE_BASE_URL.replace('w500', 'w300')}${episode.still_path}` : PLACEHOLDER;
                          const isSelected = selectedEpisode === episode.episode_number;
                          return (
                              <div 
                                  key={episode.id}
                                  ref={el => { episodeRefs.current[episode.episode_number - 1] = el; }}
                                  onClick={() => setSelectedEpisode(episode.episode_number)}
                                  role="button"
                                  tabIndex={0}
                                  aria-pressed={isSelected}
                                  aria-label={`Episode ${episode.episode_number}: ${episode.name}`}
                                  onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault();
                                          setSelectedEpisode(episode.episode_number);
                                      }
                                  }}
                                  className={`flex items-start p-2 rounded-lg cursor-pointer transition-all duration-200 border-2 ${isSelected ? 'bg-netflix-red/20 border-netflix-red' : 'bg-netflix-grey-880/80 border-transparent hover:bg-netflix-line/80'}`}
                              >
                                  <div className="w-10 text-center flex-shrink-0 mr-3">
                                      <span className={`font-bold text-xl ${isSelected ? 'text-white' : 'text-netflix-grey-400'}`}>{episode.episode_number}</span>
                                  </div>
                                  <img src={stillUrl} alt={`Still from ${episode.name}`} className="w-32 flex-shrink-0 rounded-md mr-4 aspect-video object-cover bg-black" loading="lazy" />
                                  <div className="flex-grow min-w-0">
                                      <div className="flex justify-between items-baseline pr-4">
                                        <h4 className="font-bold text-white truncate flex-1">{episode.name}</h4>
                                        {episode.air_date && (
                                            <p className="text-xs text-netflix-grey-400 flex-shrink-0 ml-2">
                                                {new Date(episode.air_date).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </p>
                                        )}
                                      </div>
                                      <p className="text-xs text-netflix-grey-300 line-clamp-2 mt-1 pr-4">
                                          {episode.overview || 'No description available.'}
                                      </p>
                                  </div>
                              </div>
                          );
                      })}
                    </div>
                  )}
                  
                  {activeTab === 'watch' && embedLink && (
                    <div className="flex-grow flex flex-col justify-center animate-fade-in-fast h-full min-h-[300px]">
                        <InAppPlayer embedLink={embedLink} item={item} cleanPosterPath={cleanPosterPath} />
                    </div>
                  )}
                  
                  {!embedLink && activeTab !== 'episodes' && (
                    <div className="text-center p-8 text-netflix-grey-400">Select an episode to view {activeTab} options.</div>
                  )}
              </div>

              {/* Quick Actions Footer for TV Shows */}
              {embedLink && (
                <div className="flex-shrink-0 p-4 border-t border-netflix-grey-880/70 bg-netflix-grey-950 animate-fade-in-fast">
                  <h3 className="text-sm font-bold text-netflix-grey-300 mb-3 uppercase tracking-wider">Quick Actions</h3>
                  <div className="flex items-center space-x-2 mb-3">
                    <input
                      type="text"
                      readOnly
                      value={embedLink}
                      aria-label="Player link"
                      className="flex-grow bg-black/50 text-netflix-grey-150 border border-netflix-line rounded-md py-2 px-3 text-sm"
                    />
                    <button type="button"
                      onClick={handleCopy}
                      className={`p-2 rounded-md transition-colors ${isCopied ? 'bg-green-600' : 'bg-netflix-line hover:bg-netflix-grey-550'}`}
                      aria-label={isCopied ? 'Copied' : 'Copy link'}
                    >
                      <CopyIcon className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <a
                        href={embedLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleOpenAndSave}
                        className="w-full flex items-center justify-center bg-netflix-red hover:bg-netflix-red-dark text-white font-bold py-2 px-4 rounded-md transition-colors text-center text-sm"
                      >
                        <BookmarkIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                        Open & Save
                      </a>
                      <button type="button" onClick={handleToggleMyList} className={`w-full flex items-center justify-center font-bold py-2 px-4 rounded-md transition-colors text-center text-sm ${isInMyList ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-netflix-line hover:bg-netflix-grey-550 text-white'}`}>
                          {isInMyList ? <CheckStaticIcon className="w-4 h-4 mr-2 flex-shrink-0" /> : <PlusIcon className="w-4 h-4 mr-2 flex-shrink-0" />}
                          {isInMyList ? 'In My List' : 'Add to List'}
                      </button>
                      <a
                        href={embedLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center bg-netflix-line hover:bg-netflix-grey-550 text-white font-bold py-2 px-4 rounded-md transition-colors text-center text-sm"
                      >
                        <ExternalLinkIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                        Open (No Save)
                      </a>
                      {isSaved && (
                        <button type="button"
                            onClick={handleRemove}
                            className="w-full flex items-center justify-center bg-transparent border border-netflix-line hover:bg-netflix-grey-880 text-netflix-grey-300 hover:text-white font-bold py-2 px-3 rounded-md transition-colors text-sm"
                           
                        >
                            <TrashIcon className="w-4 h-4 mr-2" />
                            Remove
                        </button>
                      )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EmbedLinkModal;
