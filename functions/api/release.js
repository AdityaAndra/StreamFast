// Thin Cloudflare Pages Functions adapter. Shared logic lives in shared/api/release.js,
// which also powers Vercel's /api/release.js -- edit that file, not this one.
import { handleRelease } from '../../shared/api/release.js';

export async function onRequest({ request, env }) {
  const { searchParams } = new URL(request.url);
  const { status, headers, body } = await handleRelease({ searchParams, env });
  return new Response(body, { status, headers });
}
