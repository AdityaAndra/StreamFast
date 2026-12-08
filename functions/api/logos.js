// Thin Cloudflare Pages Functions adapter. Shared logic lives in shared/api/logos.js,
// which also powers Vercel's /api/logos.js -- edit that file, not this one.
import { handleLogos } from '../../shared/api/logos.js';

export async function onRequest({ request, env }) {
  const { searchParams } = new URL(request.url);
  const fetchAsset = (path) => env.ASSETS.fetch(new URL(path, request.url));
  const { status, headers, body } = await handleLogos({ searchParams, env, fetchAsset });
  return new Response(body, { status, headers });
}
