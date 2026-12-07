// Thin Vercel adapter. All real logic lives in shared/api/tmdb.js so the exact same
// code also powers functions/api/tmdb.js on Cloudflare Pages -- edit that file, not this one.
import { handleTmdb } from '../shared/api/tmdb.js';

export default async function handler(req, res) {
  const { searchParams } = new URL(req.url, 'http://x');
  const { status, headers, body } = await handleTmdb({ searchParams, env: process.env });
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).send(body);
}
