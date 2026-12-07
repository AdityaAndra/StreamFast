// Shared keep-awake heartbeat logic: touches the database so the Supabase project never pauses
// for inactivity. Called by .github/workflows/keep-awake.yml.
//   source=github -> { ok: true, db: true, at }   (503 { ok: false } if the database didn't answer)
// Writes one row per source in public.heartbeat with the service-role key (the table has RLS on
// and no policies, so nobody else can touch it).
//
// Used by both Vercel's /api/ping.js and Cloudflare's functions/api/ping.js adapters.

const TIMEOUT_MS = 10000;
// Known callers; anything else is recorded as "other" (so the endpoint can't be used to add rows).
const SOURCES = new Set(['site', 'github', 'cron', 'uptime', 'manual']);

export async function handlePing({ method, searchParams, env }) {
  if (method !== 'GET' && method !== 'HEAD') {
    return {
      status: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Allow: 'GET, HEAD' },
      body: JSON.stringify({ ok: false }),
    };
  }

  const base = String(env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
  const secret = env.SUPABASE_SECRET_KEY;
  if (!/^https:\/\//.test(base) || !secret) {
    return {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ ok: false }),
    };
  }

  const requested = String(searchParams.get('source') || 'site').toLowerCase();
  const source = SOURCES.has(requested) ? requested : 'other';
  const at = new Date().toISOString();

  try {
    const r = await fetch(`${base}/rest/v1/heartbeat?on_conflict=source`, {
      method: 'POST',
      headers: {
        apikey: secret,
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify([{ source, seen_at: at }]),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!r.ok) throw new Error(String(r.status));
    return {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ ok: true, db: true, at }),
    };
  } catch {
    return {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      body: JSON.stringify({ ok: false }),
    };
  }
}
