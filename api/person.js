// Thin Vercel adapter. All real logic lives in shared/api/person.js so the exact same
// code also powers functions/api/person.js on Cloudflare Pages -- edit that file, not this one.
import { handlePerson } from '../shared/api/person.js';

export default async function handler(req, res) {
  const { searchParams } = new URL(req.url, 'http://x');
  const { status, headers, body } = await handlePerson({ searchParams });
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).send(body);
}
