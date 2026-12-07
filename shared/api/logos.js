// Shared logic: batch title metadata for Netflix-style cards (title logo + IMDb rating).
//   ids=movie:603,tv:1399 -> { "movie:603": { p, r, b, imdb, ir, iv }, ... }
// b = artwork with the title already printed on it (TMDB backdrops tagged English), used as card art.
//
// IMDb ratings come from IMDb's official daily dataset (title.ratings.tsv.gz),
// cached in memory on warm instances. Information courtesy of IMDb (https://www.imdb.com). Used with permission.
//
// Used by both Vercel's /api/logos.js and Cloudflare's functions/api/logos.js adapters.
// Decompression uses the standard Web Streams API (DecompressionStream) instead of node:zlib/Buffer
// so this exact logic runs unmodified on Vercel's Node.js runtime AND Cloudflare Workers.

const TMDB_BASE = 'https://api.themoviedb.org/3';
const RATINGS_URL = 'https://datasets.imdbws.com/title.ratings.tsv.gz';
const RATINGS_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_IDS = 40;
// At most this many TMDB requests at once per call (a card row asks for up to 40 titles).
const CONCURRENCY = 8;

// Runs fn over items with at most `limit` running at the same time.
const mapLimit = async (items, limit, fn) => {
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
};

// Decompresses a gzip HTTP response body via the standard Web Streams API.
const gunzipText = async (response) => {
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).text();
};

let ratingsText = null;
let ratingsAt = 0;
let ratingsLoading = null;

const getRatings = async () => {
  if (ratingsText && Date.now() - ratingsAt < RATINGS_TTL_MS) return ratingsText;
  if (!ratingsLoading) {
    ratingsLoading = (async () => {
      const r = await fetch(RATINGS_URL, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`IMDb dataset ${r.status}`);
      ratingsText = '\n' + (await gunzipText(r));
      ratingsAt = Date.now();
      return ratingsText;
    })().finally(() => {
      ratingsLoading = null;
    });
  }
  return ratingsLoading;
};

const lookupRating = (text, imdbId) => {
  if (!text || !imdbId) return null;
  const i = text.indexOf(`\n${imdbId}\t`);
  if (i < 0) return null;
  const end = text.indexOf('\n', i + 1);
  const cols = text.slice(i + 1, end < 0 ? undefined : end).split('\t');
  const rating = Number(cols[1]);
  const votes = Number(cols[2]);
  return Number.isFinite(rating) ? { ir: rating, iv: Number.isFinite(votes) ? votes : null } : null;
};

const pickLogo = (logos = []) => {
  const english = logos.filter((l) => l.iso_639_1 === 'en');
  const pool = english.length ? english : logos.filter((l) => !l.iso_639_1);
  if (!pool.length) return { p: null, r: 0 };
  pool.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0) || (b.width || 0) - (a.width || 0));
  const best = pool[0];
  return { p: best.file_path, r: Math.round((best.aspect_ratio || 0) * 100) / 100 };
};

// TMDB backdrops tagged with a language carry the title text (textless ones have no language).
const pickTitledBackdrop = (backdrops = []) => {
  const titled = backdrops.filter((b) => b.iso_639_1 === 'en' && (b.width || 0) >= 1280);
  if (!titled.length) return null;
  titled.sort((x, y) => (y.vote_average || 0) - (x.vote_average || 0) || (y.vote_count || 0) - (x.vote_count || 0));
  return titled[0].file_path;
};

export async function handleLogos({ searchParams, env }) {
  const apiKey = env.TMDB_API_KEY;
  if (!apiKey) {
    return {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ error: 'TMDB_API_KEY is not configured on the server.' }),
    };
  }

  const raw = searchParams.get('ids') || '';
  const ids = [...new Set(raw.split(',').filter((x) => /^(movie|tv):\d+$/.test(x)))].slice(0, MAX_IDS);
  if (!ids.length) {
    return {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ error: 'No valid ids.' }),
    };
  }

  // Start loading IMDb ratings in parallel with the TMDB lookups.
  const ratingsPromise = getRatings().catch(() => null);

  const out = {};
  await mapLimit(ids, CONCURRENCY, async (key) => {
    const [type, id] = key.split(':');
    try {
      const r = await fetch(
        `${TMDB_BASE}/${type}/${id}?append_to_response=images,external_ids&include_image_language=en,null&api_key=${apiKey}`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (!r.ok) {
        out[key] = null;
        return;
      }
      const d = await r.json();
      out[key] = {
        ...pickLogo(d.images && d.images.logos),
        b: pickTitledBackdrop(d.images && d.images.backdrops),
        imdb: (d.external_ids && d.external_ids.imdb_id) || d.imdb_id || null,
      };
    } catch {
      out[key] = null;
    }
  });

  const ratings = await ratingsPromise;
  for (const key of ids) {
    const entry = out[key];
    if (entry) Object.assign(entry, lookupRating(ratings, entry.imdb) || { ir: null, iv: null });
  }

  // Cache a complete answer for a day. If any title failed (null) or IMDb ratings didn't load, cache it
  // only briefly, so a short TMDB / IMDb hiccup can't leave titles without logos and ratings all day.
  const complete = !!ratings && ids.every((key) => out[key]);
  return {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': complete ? 'public, s-maxage=86400, stale-while-revalidate=604800' : 'public, s-maxage=300',
    },
    body: JSON.stringify(out),
  };
}
