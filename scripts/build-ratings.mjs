// Build step (runs after `vite build`): turns IMDb's daily ratings dataset into dist/imdb-ratings.bin,
// a compact sorted binary file that shared/api/logos.js binary-searches. Doing this once per build
// instead of on every cold function start keeps the logos function well under Cloudflare's 10 ms
// CPU limit. Layout (little-endian): u32 count, u32 ids[count] (IMDb tt-number, sorted ascending),
// u32 votes[count], u8 rating x10[count].
// Information courtesy of IMDb (https://www.imdb.com). Used with permission.
import { gunzipSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const SOURCE = 'https://datasets.imdbws.com/title.ratings.tsv.gz';
const OUT = 'dist/imdb-ratings.bin';

try {
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = gunzipSync(Buffer.from(await res.arrayBuffer())).toString('utf8');

  const rows = [];
  for (const line of text.split('\n').slice(1)) {
    const [tconst = '', rating, votes] = line.split('\t');
    const id = Number(tconst.slice(2));
    const score = Math.round(Number(rating) * 10);
    const count = Number(votes);
    if (Number.isInteger(id) && id > 0 && score >= 0 && score <= 100 && Number.isInteger(count)) rows.push([id, score, count]);
  }
  // tconst strings don't sort numerically (tt9999999 > tt10000000), so sort by the number.
  rows.sort((a, b) => a[0] - b[0]);

  const n = rows.length;
  const buf = Buffer.alloc(4 + n * 9);
  buf.writeUInt32LE(n, 0);
  rows.forEach(([id, score, count], i) => {
    buf.writeUInt32LE(id, 4 + i * 4);
    buf.writeUInt32LE(count, 4 + n * 4 + i * 4);
    buf[4 + n * 8 + i] = score;
  });
  writeFileSync(OUT, buf);
  console.log(`IMDb ratings: wrote ${n} titles to ${OUT} (${(buf.length / 1e6).toFixed(1)} MB)`);
} catch (e) {
  // Never fail the site build over ratings: without the file, cards just show no IMDb rating.
  console.warn(`IMDb ratings: skipped (${e.message}). Cards show no IMDb rating until the next build.`);
}
