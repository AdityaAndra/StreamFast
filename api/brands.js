// Thin Vercel adapter. All real logic lives in shared/api/brands.js so the exact same
// code also powers functions/api/brands.js on Cloudflare Pages -- edit that file, not this one.
import { handleBrands } from '../shared/api/brands.js';

export default async function handler(req, res) {
  const { searchParams } = new URL(req.url, 'http://x');
  const { status, headers, body } = await handleBrands({ searchParams, env: process.env });
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).send(body);
}
