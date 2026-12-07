// Thin Cloudflare Pages Functions adapter. Shared logic lives in shared/api/login.js,
// which also powers Vercel's /api/login.js -- edit that file, not this one.
import { handleLogin } from '../../shared/api/login.js';

export async function onRequest({ request, env }) {
  let body = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const result = await handleLogin({ method: request.method, body, env });
  return new Response(result.body, { status: result.status, headers: result.headers });
}
