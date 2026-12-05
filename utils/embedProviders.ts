/**
 * Multi-source embed player configuration.
 *
 * StreamFast tries each provider in order and switches to the next one if the current
 * provider hasn't reported real playback (a valid "ready" signal from the embed) within
 * PROVIDER_TIMEOUT_MS: VidFast first (our own fully custom-built player chrome, "Direct"),
 * then seven third-party iframe embeds in a row as fail-safes, each on its own backend so
 * one outage never takes down more than one of them. Crossing from VidFast into any of the
 * other seven is also what flips the on-screen "Direct"/"Embed" look (see WatchPage) — it's
 * purely a function of which provider is currently active, auto-picked or manually chosen.
 *
 * Every provider is free: all are plain iframes served from someone else's domain, same
 * cost (zero) as the original single-source VidFast setup. No server of our own is involved.
 *
 * The seven Embed providers are deliberately left with nothing beyond the URL options their own
 * docs describe for starting playback (autoplay, start position, their own branding color) and,
 * on the few where a real embedder-facing parameter exists for it (checked in each provider's own
 * bundle below, not guessed), making sure they actually auto-advance to the next TV episode —
 * no hide=/fs=/ui=channel style flags that would strip or replace their native chrome. Embed
 * means their own player, exactly as they built it: their own controls, their own pause
 * screen, nothing of ours drawn on top.
 */

export const PROVIDER_TIMEOUT_MS = 10000;

// What one provider's embed can tell us via postMessage. Trimmed to exactly what WatchPage reads:
// playback state for the pause screen / stuck-hint, progress for Continue Watching, and a readiness
// signal for the fallback cascade. (Earlier revisions carried volume/subtitle/audio/quality fields
// and a `commands` channel for a since-removed custom control bar — removed here since nothing
// reads them anymore; add them back only alongside the UI that would actually use them.)
export type ProviderMessage = {
  playing?: boolean;
  ended?: boolean;
  currentTime?: number;
  duration?: number;
  ready?: boolean;
  /** A command we sent was refused (e.g. sent before the stream was ready). Not fatal; surfaced for logging. */
  commandError?: { command: string; field?: string; reason: string };
};

export interface EmbedProvider {
  id: string;
  name: string;
  origins: string[];
  // Required by every provider, including VidFast — but WatchPage builds VidFast's URL itself
  // (it needs VidFast-only options like its internal server list, which ProviderUrlOpts has no
  // room for) and never calls VidFast.movieUrl/tvUrl. They stay here only to satisfy this shared
  // interface; if you're looking for where VidFast's embed URL is actually built, see WatchPage's
  // `src` useMemo instead.
  movieUrl: (tmdbId: number, opts: ProviderUrlOpts) => string;
  tvUrl: (tmdbId: number, season: number, episode: number, opts: ProviderUrlOpts) => string;
  parseMessage: (data: any) => ProviderMessage | null;
}

export interface ProviderUrlOpts {
  autoplay?: boolean;
  startAt?: number;
  theme?: string;
}

const qs = (params: Record<string, string | number | boolean | undefined>) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');

// Direct: our own fully custom-built player chrome (pause screen, title, episodes panel, bottom
// bar, mouse-sync-cover) sits on top of VidFast's embed, driven by its minimal status-query API.
const VidFast: EmbedProvider = {
  id: 'vidfast',
  name: 'VidFast',
  origins: [
    'https://vidfast.pro', 'https://vidfast.in', 'https://vidfast.io', 'https://vidfast.me',
    'https://vidfast.net', 'https://vidfast.pm', 'https://vidfast.xyz', 'https://vidfast.vc', 'https://vidfast.bz',
  ],
  movieUrl: (id, o) => `https://vidfast.vc/movie/${id}?${qs({ theme: o.theme, autoPlay: o.autoplay, startAt: o.startAt, title: false, hideServer: true })}`,
  tvUrl: (id, s, e, o) => `https://vidfast.vc/tv/${id}/${s}/${e}?${qs({ theme: o.theme, autoPlay: o.autoplay, startAt: o.startAt, title: false, hideServer: true, nextButton: true, autoNext: true })}`,
  parseMessage: (d) => {
    if (!d || typeof d !== 'object') return null;
    if (d.type === 'PLAYER_EVENT') {
      const p = d.data || {};
      return { ready: typeof p.duration === 'number' && p.duration > 0, playing: p.playing, currentTime: p.currentTime, duration: p.duration, ended: p.event === 'ended' };
    }
    if (d.type === 'MEDIA_DATA') return { ready: true };
    return null;
  },
};

// Everything below is Embed: plain iframes, their own native player end to end. No hide=, no
// fs=parent, no ui=channel — only the URL options each provider's own docs list for starting
// playback (autoplay, start position, their own brand-color option where they offer one).

// VidGold uses the same PLAYER_EVENT shape as VidFast/Cinezo (its own "listen.js" example in its
// docs): { type: 'PLAYER_EVENT', data: { event, currentTime, duration, tmdbId, mediaType, season,
// episode } }, event one of 'play'/'pause'/'seeked'/'timeupdate'/'ended'. `primarycolor` is piped
// from our own playerTheme like every other provider's colour option; `autonext` is pinned
// explicitly (its own default is false), matching VidRift/VidZee/VidRock. No start-position
// ("resume") option is documented for VidGold, so none is passed (unlike the providers that do
// support `t`).
const VidGold: EmbedProvider = {
  id: 'vidgold',
  name: 'VidGold',
  origins: ['https://player.vidgold.net'],
  movieUrl: (id, o) => `https://player.vidgold.net/embed/movie/${id}?${qs({ primarycolor: o.theme, autoplay: o.autoplay })}`,
  tvUrl: (id, s, e, o) => `https://player.vidgold.net/embed/tv/${id}/${s}/${e}?${qs({ primarycolor: o.theme, autoplay: o.autoplay, autonext: true })}`,
  parseMessage: (d) => {
    if (!d || typeof d !== 'object') return null;
    if (d.type === 'PLAYER_EVENT') {
      const p = d.data || {};
      return { ready: typeof p.duration === 'number' && p.duration > 0, currentTime: p.currentTime, duration: p.duration, ended: p.event === 'ended', playing: p.event === 'play' ? true : p.event === 'pause' ? false : undefined };
    }
    return null;
  },
};

const CineLite: EmbedProvider = {
  id: 'cinelite',
  name: 'CineLite',
  origins: ['https://embed.cinelite.xyz'],
  movieUrl: (id, o) => `https://embed.cinelite.xyz/${id}?${qs({ t: o.startAt, color: o.theme })}`,
  tvUrl: (id, s, e, o) => `https://embed.cinelite.xyz/${id}/${s}/${e}?${qs({ t: o.startAt, color: o.theme })}`,
  parseMessage: (d) => {
    if (!d || typeof d !== 'object') return null;
    if (d.type === 'CINELITE_PLAYBACK_PROGRESS') {
      const p = d.payload || {};
      return { ready: true, currentTime: p.currentTime, duration: p.duration, ended: !!p.completed };
    }
    if (d.type === 'CINELITE_PLAYER_STATE') return { ready: true, playing: !!d.payload?.playing };
    return null;
  },
};

const Cinezo: EmbedProvider = {
  id: 'cinezo',
  name: 'Cinezo',
  origins: ['https://player.cinezo.live'],
  movieUrl: (id, o) => `https://player.cinezo.live/embed/movie/${id}?${qs({ autoplay: o.autoplay, primarycolor: o.theme, t: o.startAt })}`,
  tvUrl: (id, s, e, o) => `https://player.cinezo.live/embed/tv/${id}/${s}/${e}?${qs({ autoplay: o.autoplay, primarycolor: o.theme, t: o.startAt })}`,
  parseMessage: (d) => {
    if (!d || typeof d !== 'object') return null;
    if (d.type === 'PLAYER_EVENT') {
      const p = d.data || {};
      return { ready: typeof p.duration === 'number' && p.duration > 0, currentTime: p.currentTime, duration: p.duration, ended: p.event === 'ended', playing: p.event === 'play' ? true : p.event === 'pause' ? false : undefined };
    }
    if (d.type === 'MEDIA_DATA') return { ready: true };
    return null;
  },
};

const Vidora: EmbedProvider = {
  id: 'vidora',
  name: 'Vidora',
  origins: ['https://vidora.ac'],
  movieUrl: (id, o) => `https://vidora.ac/movie/${id}?${qs({ autoplay: o.autoplay, t: o.startAt, primaryColor: o.theme })}`,
  // Checked in Vidora's own player bundle: nextButton:Nf(h.get("nextbutton"),!1) — the next-episode
  // button/advance defaults to hidden unless we explicitly ask for it.
  tvUrl: (id, s, e, o) => `https://vidora.ac/tv/${id}/${s}/${e}?${qs({ autoplay: o.autoplay, t: o.startAt, primaryColor: o.theme, nextbutton: true })}`,
  parseMessage: () => null,
};

// VidRift's own message is `vidrift:state` (resent whenever anything in it changes) and
// `vidrift:command-error`. We only ever read this quietly for Continue Watching — no fs=parent,
// no hide=, so VidRift owns fullscreen and every control itself, exactly as it ships.
const VidRift: EmbedProvider = {
  id: 'vidrift',
  name: 'VidRift',
  origins: ['https://embed.vidrift.net'],
  movieUrl: (id, o) => `https://embed.vidrift.net/embed/movie/${id}?${qs({ autoplay: o.autoplay ? 1 : undefined, t: o.startAt, brandColor: o.theme })}`,
  // Checked in VidRift's own bundle: `autonext=embedPrefs.get('autonext')!=='0'`, falling back to
  // `localStorage.getItem('vidrift:auto-next')` (shared across every site that embeds VidRift) only
  // when we don't send it — its own comment there says "explicit embedder preferences win", so we
  // pin autonext=1 rather than inherit whatever a viewer last set on some other site.
  tvUrl: (id, s, e, o) => `https://embed.vidrift.net/embed/tv/${id}/${s}/${e}?${qs({ autoplay: o.autoplay ? 1 : undefined, t: o.startAt, brandColor: o.theme, autonext: 1 })}`,
  parseMessage: (d) => {
    if (!d || typeof d !== 'object' || typeof d.type !== 'string' || !d.type.startsWith('vidrift:')) return null;
    if (d.type === 'vidrift:state') {
      return {
        ready: true,
        playing: typeof d.paused === 'boolean' ? !d.paused : undefined,
        currentTime: d.currentTime,
        duration: d.duration,
        ended: typeof d.currentTime === 'number' && typeof d.duration === 'number' && d.duration > 0 && d.currentTime >= d.duration - 0.5,
      };
    }
    if  (d.type === 'vidrift:command-error') return { commandError: { command: d.command, field: d.field, reason: d.reason } };
    return null;
  },
};

const VidZee: EmbedProvider = {
  id: 'vidzee',
  name: 'VidZee',
  origins: ['https://player.vidzee.wtf'],
  movieUrl: (id, o) => `https://player.vidzee.wtf/embed/movie/${id}?${qs({ autoplay: o.autoplay, t: o.startAt })}`,
  // Checked in VidZee's own player bundle: an unset autonext falls back to a locally-stored toggle
  // (shared across every site using player.vidzee.wtf) that defaults true but can have been turned
  // off elsewhere — passing autonext=true pins the behaviour instead of inheriting that.
  tvUrl: (id, s, e, o) => `https://player.vidzee.wtf/embed/tv/${id}/${s}/${e}?${qs({ autoplay: o.autoplay, t: o.startAt, autonext: true })}`,
  parseMessage: (d) => (d && d.type === 'MEDIA_DATA' ? { ready: true } : null),
};

const VidRock: EmbedProvider = {
  id: 'vidrock',
  name: 'VidRock',
  origins: ['https://vidrock.net'],
  movieUrl: (id, o) => `https://vidrock.net/movie/${id}?${qs({ autoplay: o.autoplay, theme: o.theme })}`,
  // VidRock's own embed-docs page (rendered in its bundle) lists autonext: boolean, defalt "false",
  // "Plays next TV episode automatically" — off unless we ask for it.
  tvUrl: (id, s, e, o) => `https://vidrock.net/tv/${id}/${s}/${e}?${qs({ autoplay: o.autoplay, theme: o.theme, autonext: true })}`,
  parseMessage: (d) => {
    if (!d || typeof d !== 'object') return null;
    if (d.type === 'PLAYER_EVENT') {
      const p = d.data || {};
      return { ready: typeof p.duration === 'number' && p.duration > 0, currentTime: p.currentTime, duration: p.duration };
    }
    if (d.type === 'MEDIA_DATA') return { ready: true };
    return null;
  },
};

// One continuous fallback chain: VidFast (Direct) first, then the seven Embed providers in a row.
// If the active one doesn't prove it's really playing within PROVIDER_TIMEOUT_MS, we move to the
// next — all the way through the list, not just within one group. Whichever provider ends up
// active also decides the on-screen look: VidFast is Direct-style (our full chrome), anything
// else is Embed-style (their own player, "Servers & Mode" floats top-center, nothing else of ours).
export const PROVIDERS: EmbedProvider[] = [VidFast, VidGold, CineLite, Cinezo, Vidora, VidRift, VidZee, VidRock];

export const DIRECT_PROVIDER_ID = 'vidfast';

export const findProvider = (id: string) => PROVIDERS.find((p) => p.id === id);
