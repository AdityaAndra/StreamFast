// Thin Cloudflare Pages Functions adapter. Shared logic lives in shared/api/brands.js,
// which also powers Vercel's /api/brands.js -- edit that file, not this one.
import { handleBrands } from '../../shared/api/brands.js';

export async function onRequest({ request, env }) {
  const { searchParams } = new URL(request.url);
  const { status, headers, body } = await handleBrands({ searchParams, env });
  return new Response(body, { status, headers });
}
