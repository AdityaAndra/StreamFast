// Thin Cloudflare Pages Functions adapter. Shared logic lives in shared/api/tmdb.js,
// which also powers Vercel's /api/tmdb.js -- edit that file, not this one.
import { handleTmdb } from '../../shared/api/tmdb.js';

export async function onRequest({ request, env }) {
  const { searchParams } = new URL(request.url);
  const { status, headers, body } = await handleTmdb({ searchParams, env });
  return new Response(body, { status, headers });
}
