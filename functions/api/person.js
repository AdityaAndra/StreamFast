// Thin Cloudflare Pages Functions adapter. Shared logic lives in shared/api/person.js,
// which also powers Vercel's /api/person.js -- edit that file, not this one.
import { handlePerson } from '../../shared/api/person.js';

export async function onRequest({ request }) {
  const { searchParams } = new URL(request.url);
  const { status, headers, body } = await handlePerson({ searchParams });
  return new Response(body, { status, headers });
}
