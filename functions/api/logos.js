// Thin Cloudflare Pages Functions adapter. Shared logic lives in shared/api/logos.js,
// which also powers Vercel's /api/logos.js -- edit that file, not this one.
import { handleLogos } from '../../shared/api/logos.js';

export async function onRequest({ request, env }) {
  const { searchParams } = new URL(request.url);
  const { status, headers, body } = await handleLogos({ searchParams, env });
  return new Response(body, { status, headers });
}
