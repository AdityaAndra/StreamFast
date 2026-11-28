/**
 * Multi-source embed player configuration.
 *
 * StreamFast tries each provider in order and switches to the next one if the current
 * provider hasn't reported real playback (a valid "ready" signal from the embed) within
 * PROVIDER_TIMEOUT_MS: VidFast first (our own fully custom-built player chrome, "Direct"),
 * then six third-party iframe embeds in a row as fail-safes, each on its own backend so
 * one outage never takes down more than one of them. Crossing from VidFast into any of the
 * other six is also what flips the on-screen "Direct"/"Embed" look (see WatchPage) — it's
 * purely a function of which provider is currently active, auto-picked or manually chosen.
 *
 * Every provider is free: all are plain iframes served from someone else's domain, same
 * cost (zero) as the original single-source VidFast setup. No server of our own is involved.
 *
 * The six Embed providers are deliberately left with nothing beyond the URL options their own
 * docs describe for starting playback (autoplay, start position, their own branding color) —
 * no hide=/fs=/ui=channel style flags that would strip or replace their native chrome. Embed
 * means their own player, exactly as they built it: their own controls, their own pause
 * screen, nothing of ours drawn on top.
 */

export const PROVIDER_TIMEOUT_MS = 10000;

/** One selectable option in a track/quality list a provider pushes to us (label is theirs). */
export interface TrackOption {
  value: string;
  label: string;
}

export type ProviderMessage = {
  playing?: boolean;
  ended?: boolean;
  currentTime?: number;
  duration?: number;
  ready?: boolean;
  // Pushed by the few providers whose embed actually reports these; we only ever use them to
  // save Continue Watching progress in the background — Embed providers get no volume/subtitle/
  // audio UI of ours, but we still listen quietly so resuming a title later works either way.
  volume?: number;
  muted?: boolean;
  subtitle?: string;
  subtitles?: TrackOption[];
  audio?: string;
  audios?: TrackOption[];
  quality?: string;
  /** A command we sent was refused (e.g. sent before the stream was ready). Not fatal; surfaced for logging. */
  commandError?: { command: string; field?: string; reason: string };
};

export interface EmbedProvider {
  id: string;
  name: string;
  origins: string[];
  movieUrl: (tmdbId: number, opts: ProviderUrlOpts) => string;
  tvUrl: (tmdbId: number, season: number, episode: number, opts: ProviderUrlOpts) => string;
  parseMessage: (data: any) => ProviderMessage | null;
  allowSandbox: boolean;
  /** Messages our page can POST to the embed. Only VidFast (Direct) ever actually sends these —
   *  Embed providers get no custom buttons to drive them, so these commands never fire for them. */
  commands?: {
    getState?: () => any;
    playPause?: (action: 'play' | 'pause' | 'toggle') => any;
    setState?: (patch: { volume?: number; muted?: boolean; subtitle?: string; audio?: string; quality?: string }) => any;
  };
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
  allowSandbox: true,
};

// Everything below is Embed: plain iframes, their own native player end to end. No hide=, no
// fs=parent, no ui=channel — only the URL options each provider's own docs list for starting
// playback (autoplay, start position, their own brand-color option where they offer one).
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
  allowSandbox: true,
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
  allowSandbox: true,
};

const Vidora: EmbedProvider = {
  id: 'vidora',
  name: 'Vidora',
  origins: ['https://vidora.ac'],
  movieUrl: (id, o) => `https://vidora.ac/movie/${id}?${qs({ autoplay: o.autoplay, t: o.startAt, primaryColor: o.theme })}`,
  tvUrl: (id, s, e, o) => `https://vidora.ac/tv/${id}/${s}/${e}?${qs({ autoplay: o.autoplay, t: o.startAt, primaryColor: o.theme })}`,
  parseMessage: () => null,
  allowSandbox: true,
};

// VidRift's own message is `vidrift:state` (resent whenever anything in it changes) and
// `vidrift:command-error`. We only ever read this quietly for Continue Watching — no fs=parent,
// no hide=, so VidRift owns fullscreen and every control itself, exactly as it ships.
const VidRift: EmbedProvider = {
  id: 'vidrift',
  name: 'VidRift',
  origins: ['https://embed.vidrift.net'],
  movieUrl: (id, o) => `https://embed.vidrift.net/embed/movie/${id}?${qs({ autoplay: o.autoplay ? 1 : undefined, t: o.startAt, brandColor: o.theme })}`,
  tvUrl: (id, s, e, o) => `https://embed.vidrift.net/embed/tv/${id}/${s}/${e}?${qs({ autoplay: o.autoplay ? 1 : undefined, t: o.startAt, brandColor: o.theme })}`,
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
    if (d.type === 'vidrift:command-error') return { commandError: { command: d.command, field: d.field, reason: d.reason } };
    return null;
  },
  allowSandbox: false,
};

const VidZee: EmbedProvider = {
  id: 'vidzee',
  name: 'VidZee',
  origins: ['https://player.vidzee.wtf'],
  movieUrl: (id, o) => `https://player.vidzee.wtf/embed/movie/${id}?${qs({ autoplay: o.autoplay, t: o.startAt })}`,
  tvUrl: (id, s, e, o) => `https://player.vidzee.wtf/embed/tv/${id}/${s}/${e}?${qs({ autoplay: o.autoplay, t: o.startAt })}`,
  parseMessage: (d) => (d && d.type === 'MEDIA_DATA' ? { ready: true } : null),
  allowSandbox: true,
};

const VidRock: EmbedProvider = {
  id: 'vidrock',
  name: 'VidRock',
  origins: ['https://vidrock.net'],
  movieUrl: (id, o) => `https://vidrock.net/movie/${id}?${qs({ autoplay: o.autoplay, theme: o.theme })}`,
  tvUrl: (id, s, e, o) => `https://vidrock.net/tv/${id}/${s}/${e}?${qs({ autoplay: o.autoplay, theme: o.theme })}`,
  parseMessage: (d) => {
    if (!d || typeof d !== 'object') return null;
    if (d.type === 'PLAYER_EVENT') {
      const p = d.data || {};
      return { ready: typeof p.duration === 'number' && p.duration > 0, currentTime: p.currentTime, duration: p.duration };
    }
    if (d.type === 'MEDIA_DATA') return { ready: true };
    return null;
  },
  allowSandbox: true,
};

// One continuous fallback chain: VidFast (Direct) first, then the six Embed providers in a row.
// If the active one doesn't prove it's really playing within PROVIDER_TIMEOUT_MS, we move to the
// next — all the way through the list, not just within one group. Whichever provider ends up
// active also decides the on-screen look: VidFast is Direct-style (our full chrome), anything
// else is Embed-style (their own player, "Servers & Mode" floats top-center, nothing else of ours).
export const PROVIDERS: EmbedProvider[] = [VidFast, CineLite, Cinezo, Vidora, VidRift, VidZee, VidRock];

export const DIRECT_PROVIDER_ID = 'vidfast';

export const findProvider = (id: string) => PROVIDERS.find((p) => p.id === id);
