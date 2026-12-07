// Thin Cloudflare Pages Functions adapter. Shared logic lives in shared/api/ping.js,
// which also powers Vercel's /api/ping.js -- edit that file, not this one.
import { handlePing } from '../../shared/api/ping.js';

export async function onRequest({ request, env }) {
  const { searchParams } = new URL(request.url);
  const { status, headers, body } = await handlePing({ method: request.method, searchParams, env });
  return new Response(body, { status, headers });
}
