// Thin Vercel adapter. All real logic lives in shared/api/ping.js so the exact same
// code also powers functions/api/ping.js on Cloudflare Pages -- edit that file, not this one.
import { handlePing } from '../shared/api/ping.js';

export default async function handler(req, res) {
  const { searchParams } = new URL(req.url, 'http://x');
  const { status, headers, body } = await handlePing({ method: req.method, searchParams, env: process.env });
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).send(body);
}
