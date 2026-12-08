// Shared logic: batch title metadata for Netflix-style cards (title logo + IMDb rating).
//   ids=movie:603,tv:1399 -> { "movie:603": { p, r, b, imdb, ir, iv }, ... }
// b = artwork with the title already printed on it (TMDB backdrops tagged English), used as card art.
//
// IMDb ratings come from IMDb's official daily dataset (title.ratings.tsv.gz). The site build
// (scripts/build-ratings.mjs) turns it into a small sorted binary file served as a static asset,
// so a request only does a binary search instead of downloading and unzipping the whole dataset
// (that unzip blew through Cloudflare's free 10 ms CPU limit). Information courtesy of IMDb
// (https://www.imdb.com). Used with permission.
//
// Used by both Vercel's /api/logos.js and Cloudflare's functions/api/logos.js adapters; each passes
// a fetchAsset(path) that reads a static file from its own deployment.

const TMDB_BASE = 'https://api.themoviedb.org/3';
const RATINGS_PATH = '/imdb-ratings.bin';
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

// The ratings file only changes with a new deployment, so warm instances keep it for their lifetime.
// Layout (little-endian, written by scripts/build-ratings.mjs): u32 count, then u32 ids[count]
// (IMDb tt-number, sorted), u32 votes[count], u8 rating x10[count].
let ratingsTable = null;
let ratingsLoading = null;

const getRatings = async (fetchAsset) => {
  if (ratingsTable) return ratingsTable;
  if (!ratingsLoading) {
    ratingsLoading = (async () => {
      const r = await fetchAsset(RATINGS_PATH);
      if (!r.ok) throw new Error(`Ratings file ${r.status}`);
      const buf = await r.arrayBuffer();
      const n = buf.byteLength >= 4 ? new DataView(buf).getUint32(0, true) : 0;
      // A missing file can come back as the site's index.html, so check the size adds up.
      if (!n || buf.byteLength !== 4 + n * 9) throw new Error('Ratings file missing or malformed');
      ratingsTable = {
        ids: new Uint32Array(buf, 4, n),
        votes: new Uint32Array(buf, 4 + n * 4, n),
        scores: new Uint8Array(buf, 4 + n * 8, n),
      };
      return ratingsTable;
    })().finally(() => {
      ratingsLoading = null;
    });
  }
  return ratingsLoading;
};

const lookupRating = (table, imdbId) => {
  if (!table || !imdbId) return null;
  const id = Number(imdbId.slice(2));
  if (!Number.isInteger(id)) return null;
  let lo = 0;
  let hi = table.ids.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (table.ids[mid] < id) lo = mid + 1;
    else if (table.ids[mid] > id) hi = mid - 1;
    else return { ir: table.scores[mid] / 10, iv: table.votes[mid] };
  }
  return null;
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

export async function handleLogos({ searchParams, env, fetchAsset }) {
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
  const ratingsPromise = getRatings(fetchAsset).catch(() => null);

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
