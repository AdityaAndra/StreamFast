import { useCachedData } from './useCachedData';
import { notifyLocalDataChange } from '../services/storage';

export interface Brand {
  key: string;
  name: string;
  /** TMDB company ids, pipe = OR (e.g. all DC labels) */
  ids: string;
  /** company whose logo represents the brand */
  logoId: number;
  /** Plain black/near-black logo art (checked per-logo against real pixels) — safe to CSS-invert to
   *  white on our dark card. Omitted for logos that already carry real color (e.g. Warner Bros.' blue
   *  shield, DreamWorks' navy moon), which must never be inverted or they come out wrong-colored. */
  invert?: boolean;
  /** Pre-recolored local asset overriding the live TMDB logo, for logos that mix a black element with
   *  real brand color (e.g. Marvel's red "MARVEL" + black "STUDIOS") — a blanket CSS invert would also
   *  flip the real color, so these ship as a static asset with just the black part turned white. */
  logoOverride?: string;
}

/** Franchise studios (Marvel, DC, Pixar…) */
export const STUDIOS: Brand[] = [
  { key: 'marvel', name: 'Marvel Studios', ids: '420|7505|38679', logoId: 420, logoOverride: '/logos/marvel-studios.png' },
  { key: 'dc', name: 'DC', ids: '429|9993|128064', logoId: 429 },
  { key: 'pixar', name: 'Pixar', ids: '3', logoId: 3, invert: true },
  { key: 'disney-animation', name: 'Walt Disney Animation Studios', ids: '6125', logoId: 6125, logoOverride: '/logos/disney-animation.png' },
  { key: 'lucasfilm', name: 'Lucasfilm', ids: '1', logoId: 1, invert: true },
  { key: 'dreamworks', name: 'DreamWorks Animation', ids: '521', logoId: 521 },
  { key: 'illumination', name: 'Illumination', ids: '6704', logoId: 6704, invert: true },
  { key: 'ghibli', name: 'Studio Ghibli', ids: '10342', logoId: 10342, invert: true },
  { key: 'sony-animation', name: 'Sony Pictures Animation', ids: '2251', logoId: 2251 },
  { key: 'laika', name: 'Laika', ids: '11537', logoId: 11537, invert: true },
  { key: 'blue-sky', name: 'Blue Sky Studios', ids: '9383', logoId: 9383, logoOverride: '/logos/blue-sky-studios.png' },
  { key: 'aardman', name: 'Aardman', ids: '297', logoId: 297 },
  { key: 'toho', name: 'Toho', ids: '882', logoId: 882, invert: true },
];

/** Big production companies */
export const PRODUCTION_HOUSES: Brand[] = [
  { key: 'warner-bros', name: 'Warner Bros. Pictures', ids: '174', logoId: 174 },
  { key: 'universal', name: 'Universal Pictures', ids: '33', logoId: 33 },
  { key: 'paramount', name: 'Paramount Pictures', ids: '4', logoId: 4, invert: true },
  { key: 'disney', name: 'Walt Disney Pictures', ids: '2', logoId: 2, invert: true },
  { key: 'columbia', name: 'Columbia Pictures', ids: '5', logoId: 5, invert: true },
  { key: '20th-century', name: '20th Century Studios', ids: '25|127928', logoId: 25, invert: true },
  { key: 'lionsgate', name: 'Lionsgate', ids: '1632', logoId: 1632, invert: true },
  { key: 'a24', name: 'A24', ids: '41077', logoId: 41077, invert: true },
  { key: 'legendary', name: 'Legendary Pictures', ids: '923', logoId: 923, invert: true },
  { key: 'blumhouse', name: 'Blumhouse Productions', ids: '3172', logoId: 3172, invert: true },
  { key: 'amblin', name: 'Amblin Entertainment', ids: '56', logoId: 56 },
  { key: 'new-line', name: 'New Line Cinema', ids: '12', logoId: 12, invert: true },
  { key: 'mgm', name: 'Metro-Goldwyn-Mayer', ids: '21', logoId: 21 },
  { key: 'skydance', name: 'Skydance', ids: '82819', logoId: 82819, invert: true },
  { key: 'bad-robot', name: 'Bad Robot', ids: '11461', logoId: 11461, invert: true },
  { key: 'plan-b', name: 'Plan B Entertainment', ids: '81', logoId: 81, invert: true },
  { key: 'working-title', name: 'Working Title Films', ids: '10163', logoId: 10163 },
  { key: 'focus', name: 'Focus Features', ids: '10146', logoId: 10146, invert: true },
  { key: 'miramax', name: 'Miramax', ids: '14', logoId: 14, invert: true },
];

export const FRANCHISE_IDS = [
  86311, 1241, 10, 645, 9485, 119, 87359, 328, 404609, 263, 131635, 295, 2344, 10194, 8650, 531241, 748, 87096, 726871, 448150,
  2150, 86066, 84, 264, 8091, 528, 313086, 535313, 77816, 386382, 284433, 121938,
];

/** Official title logos for the Popular Franchises (TMDB has no logos for collections, so each one uses the
 *  logo of the film that carries the franchise name). Checked by eye; franchises not listed fall back to text. */
export const FRANCHISE_LOGOS: Record<number, string> = {
  86311: '/2VLCNzMOGayRGdiSGyaOD0MzA3Y.png', // The Avengers (from The Avengers)
  1241: '/n7Pj4doQ1yfElCiGTGFTvzoQkpf.png', // Harry Potter (from Harry Potter and the Philosopher's Stone)
  10: '/vswPivs3yuUsk5aW6DbnyeNQ4GX.png', // Star Wars (from Star Wars)
  645: '/kqKmAtdICZFz7dURG0AGoH7Mbbb.png', // James Bond (gold 007 from No Time to Die)
  9485: '/jCbjdbiG1BtiX4aqhvgf6YdXuIq.png', // The Fast and the Furious (from The Fast and the Furious)
  119: '/87sl6r7n7Qx0fALtLZFxM3mU3KM.png', // The Lord of the Rings (from The Lord of the Rings: The Fellowship of the Ring)
  87359: '/d4Nk4FAlEoHLNEny88SQ7Jk9ZsZ.png', // Mission: Impossible (from Mission: Impossible)
  328: '/djIhZiHr974aA5Cyprgal4YAJDl.png', // Jurassic Park (from Jurassic Park)
  404609: '/eVXvH6j4qM8ZEqZfw5bZ6JGQxqZ.png', // John Wick (from John Wick)
  263: '/nO5Uix3Qr4WjOyU1BMPv0okyNWm.png', // The Dark Knight (from The Dark Knight)
  131635: '/hJA3edSToEmAXHKSiDjTb4ZtM7H.png', // The Hunger Games (from The Hunger Games)
  295: '/o0s0xqUcaWWv0Kh3QYmfxSQjmPD.png', // Pirates of the Caribbean (from Pirates of the Caribbean: The Curse of the Black Pearl)
  2344: '/xslT5YyQOaqcVKAZxcoq2YbcbEf.png', // The Matrix (from The Matrix)
  10194: '/eX8LcW1zdjxvWNB5ZsZuhPO7NtP.png', // Toy Story (from Toy Story)
  8650: '/ozzvPYVLxYwXgspOrF5CyDP2A8S.png', // Transformers (from Transformers)
  531241: '/dBuI6v9X484QeG3fb4oH8RJ7021.png', // Spider-Man (MCU) (from Spider-Man: Homecoming)
  748: '/bfUbOGdmttSCvar958KkUJlEOiQ.png', // X-Men (from X-Men)
  87096: '/bET8bJdM8diTCpUVilWqqu0M3EJ.png', // Avatar (from Avatar)
  726871: '/hlnyMaUxeFJTb3QL1hKpHwhWowC.png', // Dune (from Dune)
  448150: '/piuamNKC09lepRcjrWx9GfEa8hN.png', // Deadpool (from Deadpool)
  2150: '/mEtAnquVJzgMwmBeZNw4fhccj2s.png', // Shrek (from Shrek)
  86066: '/hrAeReyKsy89ue9bMWKuTJ57GGz.png', // Despicable Me (from Despicable Me)
  84: '/tPI0BNiiGbVAPIrO8kcBWajM6He.png', // Indiana Jones (from Raiders of the Lost Ark)
  264: '/7hXsyx9em5FhNdeEf0tehFmG06r.png', // Back to the Future (from Back to the Future)
  8091: '/riI33EA1vYQ1szTtMe0NR7TwV1p.png', // Alien (from Alien)
  528: '/6hBVMofGYDOC20yYiQeOnuHmK9d.png', // The Terminator (from The Terminator)
  313086: '/oFieLsWzLyaSh3fywpuSIq3gEit.png', // The Conjuring (from The Conjuring)
  535313: '/z5pLdgfhfLy9vRRyAMgXLy2TFir.png', // Godzilla (from Godzilla)
  77816: '/gkpcd4k3IrkqIAqRBNLLjBHGYyr.png', // Kung Fu Panda (from Kung Fu Panda)
  386382: '/r05nI8WQvBbdvuwVXtXuvOi0cJ9.png', // Frozen (from Frozen)
  284433: '/tikZxXefORICSFaRxEJ01YEfOu1.png', // Guardians of the Galaxy (from Guardians of the Galaxy)
  121938: '/h5DwmLJAw9xr9Sx33G0ckg7yjTB.png', // The Hobbit (from The Hobbit: An Unexpected Journey)
};
export const franchiseLogo = (id: number, size: 'w300' | 'w500' = 'w500') => {
  const p = FRANCHISE_LOGOS[id];
  return p ? `https://image.tmdb.org/t/p/${size}${p}` : null;
};

export const findBrand = (key: string) => [...STUDIOS, ...PRODUCTION_HOUSES].find((b) => b.key === key);

/** TMDB's watch-provider API only ever returns a square, fully opaque app icon (confirmed by pixel scan:
 *  zero transparent pixels on every provider checked) — there's no transparent-wordmark version to switch
 *  to from that same source, unlike Studios/Production which pull transparent cutout logos straight from
 *  TMDB's company-logo endpoint. So matching the Studio/Production treatment here means sourcing separate
 *  transparent wordmark assets per provider (verified-legitimate, public-domain textlogos from Wikimedia
 *  Commons, each checked live for true transparency and correct brand color before use) and overriding
 *  TMDB's icon with them by provider id. `invert` marks a logo that's a plain monochrome wordmark on its
 *  own (safe to flip color on our dark card), same convention as Brand.invert for Studios/Production. */
export interface ProviderLogoOverride { logo: string; invert?: boolean }
// Re-checked against the real dark-card gradient (#3a3a3a→#242424, ported from main) — Apple TV and Tubi are
// plain black wordmarks that disappear on it, same as Studio/Production's own invert case; recolored
// Prime Video's "video", Disney+'s wordmark, Crunchyroll's wordmark and Sky Go's "sky"/"go" text (their
// own dark/navy/gray fills were also too low-contrast) directly in each asset instead of a blanket invert,
// since those logos carry real brand color elsewhere that a filter:invert would distort.
export const PROVIDER_LOGO_OVERRIDES: Record<number, ProviderLogoOverride> = {
  8: { logo: '/logos/netflix.svg' }, // Netflix
  9: { logo: '/logos/prime-video.svg' }, // Amazon Prime Video
  119: { logo: '/logos/prime-video.svg' }, // Amazon Prime Video -- same service as id 9, TMDB just uses a second id for some regions
  350: { logo: '/logos/apple-tv.svg', invert: true }, // Apple TV (plain black wordmark)
  337: { logo: '/logos/disney-plus.svg' }, // Disney Plus
  283: { logo: '/logos/crunchyroll.svg' }, // Crunchyroll
  531: { logo: '/logos/paramount-plus.svg' }, // Paramount Plus
  73: { logo: '/logos/tubi.svg', invert: true }, // Tubi TV (plain black wordmark)
  29: { logo: '/logos/sky-go.svg' }, // Sky Go
  38: { logo: '/logos/bbc-iplayer.svg' }, // BBC iPlayer (real pink brand color)
  11: { logo: '/logos/mubi.svg', invert: true }, // MUBI (plain black wordmark)
  224: { logo: '/logos/bfi-player.svg', invert: true }, // BFI Player (plain black wordmark)
  41: { logo: '/logos/itvx.svg' }, // ITVX (real yellow-green brand color)
  99: { logo: '/logos/shudder.svg' }, // Shudder (real red brand color)
  188: { logo: '/logos/youtube-premium.svg' }, // YouTube Premium (red play icon kept, black "Premium" text recolored white)
  223: { logo: '/logos/hayu.svg' }, // Hayu (real coral brand color)
  333: { logo: '/logos/channel-5.svg', invert: true }, // "5" / Channel 5 (plain black wordmark)
  593: { logo: '/logos/stv-player.svg' }, // STV Player (real red brand color)
  190: { logo: '/logos/curiosity-stream.svg' }, // Curiosity Stream (already white/orange, made for dark backgrounds)
  130: { logo: '/logos/sky-store.png' }, // Sky Store (real logo: white "sky" + blue "store" pill)
  189: { logo: '/logos/curzon-home-cinema.svg', invert: true }, // Curzon Home Cinema (plain black wordmark)
  137: { logo: '/logos/uktv-play.svg' }, // UKTV Play -- rebranded "U" in July 2024 (TMDB's id/name are stale); real coral brand color
  100: { logo: '/logos/guidedoc.png' }, // GuideDoc (real logo: "GUIDE" already white, "DOC" + icon already blue)
  432: { logo: '/logos/flix-premiere.png' }, // Flix Premiere (their own white logo variant, made for dark backgrounds)
  473: { logo: '/logos/revry.png' }, // Revry (real lime-green brand color)
  1773: { logo: '/logos/sky-showtime.svg', invert: true }, // SkyShowtime (plain black wordmark)
  1899: { logo: '/logos/hbo-max.svg', invert: true }, // HBO Max (2025 logo, confirmed public domain "Black monochrome")
  212: { logo: '/logos/hoopla.svg', invert: true }, // Hoopla (plain black wordmark)
  76: { logo: '/logos/viaplay.png' }, // Viaplay (pink/red icon kept real color, black wordmark recolored white)
  1715: { logo: '/logos/shahid-vip.png' }, // Shahid VIP (colored dots kept real color, near-black wordmark recolored white)
  167: { logo: '/logos/claro-video.png' }, // Claro video ("Claro" kept real red, black "video" text recolored white)
  87: { logo: '/logos/acorn-tv.svg' }, // Acorn TV (2024 logo: teal + off-white, already made for dark backgrounds)
  15: { logo: '/logos/hulu.svg' }, // Hulu (real brand green, no black)
  158: { logo: '/logos/viu.svg' }, // Viu (real brand gold, no black)
  423: { logo: '/logos/blockbuster.svg' }, // Blockbuster (real blue ticket + yellow text, no black)
  39: { logo: '/logos/now-tv.svg' }, // Now TV (real teal gradient, no flat black)
  315: { logo: '/logos/hoichoi.png' }, // Hoichoi (real red brand color, already transparent)
  554: { logo: '/logos/broadwayhd.png' }, // BroadwayHD (real teal/white, already transparent)
};

export interface CompanyInfo { name: string; logo: string | null }
export interface CollectionInfo { name: string; overview: string; poster: string | null; backdrop: string | null; count: number }
export interface ProviderInfo { id: number; name: string; logo: string | null }

const getJSON = async <T,>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Failed to load');
  return r.json();
};

export const useCompanies = (ids: number[]) =>
  useCachedData<Record<string, CompanyInfo | null>>(ids.length ? `brands:c:${ids.join(',')}` : null, () =>
    getJSON(`/api/brands?kind=companies&ids=${ids.join(',')}`)
  );

export const useCollections = (ids: number[]) =>
  useCachedData<Record<string, CollectionInfo | null>>(ids.length ? `brands:f:${ids.join(',')}` : null, () =>
    getJSON(`/api/brands?kind=collections&ids=${ids.join(',')}`)
  );

export const useProviders = (region: string | null) =>
  useCachedData<{ region: string; providers: ProviderInfo[] }>(region ? `brands:p:${region}` : null, () => getJSON(`/api/brands?kind=providers&region=${region}`));

/* ---------- Watch region (for "Streaming on…" availability) ---------- */

export const REGIONS: [string, string][] = [
  ['US', 'United States'], ['GB', 'United Kingdom'], ['CA', 'Canada'], ['AU', 'Australia'], ['IN', 'India'], ['IE', 'Ireland'],
  ['NZ', 'New Zealand'], ['DE', 'Germany'], ['FR', 'France'], ['ES', 'Spain'], ['IT', 'Italy'], ['NL', 'Netherlands'],
  ['SE', 'Sweden'], ['NO', 'Norway'], ['DK', 'Denmark'], ['PL', 'Poland'], ['BR', 'Brazil'], ['MX', 'Mexico'],
  ['AR', 'Argentina'], ['JP', 'Japan'], ['KR', 'South Korea'], ['SG', 'Singapore'], ['PH', 'Philippines'],
  ['AE', 'United Arab Emirates'], ['ZA', 'South Africa'], ['TR', 'Turkey'],
];

const REGION_KEY = 'sf_region';

export const getRegion = (): string => {
  try {
    const saved = localStorage.getItem(REGION_KEY);
    if (saved && REGIONS.some((r) => r[0] === saved)) return saved;
  } catch {
    /* ignore */
  }
  const m = (navigator.language || '').match(/-([a-z]{2})$/i);
  const guess = m ? m[1].toUpperCase() : 'US';
  return REGIONS.some((r) => r[0] === guess) ? guess : 'US';
};

export const saveRegion = (region: string) => {
  try {
    localStorage.setItem(REGION_KEY, region);
    notifyLocalDataChange('region');
  } catch {
    /* ignore */
  }
};

/** First visit (no country saved yet): ask Cloudflare where the visitor is and save it for the whole site.
 *  Its /cdn-cgi/trace page gives the country of the visitor's IP address ("loc=IN") without running any of
 *  our functions. The browser's language is only the fallback: a Spanish browser could be in Spain, Mexico,
 *  the US or anywhere. A country picked later (Calendar, Streaming on) replaces this one. */
export const detectRegion = async (): Promise<void> => {
  try {
    if (localStorage.getItem(REGION_KEY)) return;
    const res = await fetch('/cdn-cgi/trace', { signal: AbortSignal.timeout(1500) });
    const loc = (await res.text()).match(/^loc=([A-Z]{2})$/m)?.[1];
    if (loc && REGIONS.some((r) => r[0] === loc)) saveRegion(loc);
  } catch {
    /* offline, too slow, or not served by Cloudflare (local dev): keep the browser-language guess */
  }
};

export const regionName = (region: string) => REGIONS.find((r) => r[0] === region)?.[1] || region;
