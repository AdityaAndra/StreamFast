// Thin Vercel adapter. All real logic lives in shared/api/release.js so the exact same
// code also powers functions/api/release.js on Cloudflare Pages -- edit that file, not this one.
import { handleRelease } from '../shared/api/release.js';

export default async function handler(req, res) {
  const { searchParams } = new URL(req.url, 'http://x');
  const { status, headers, body } = await handleRelease({ searchParams, env: process.env });
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).send(body);
}
