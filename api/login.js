// Thin Vercel adapter. All real logic lives in shared/api/login.js so the exact same
// code also powers functions/api/login.js on Cloudflare Pages -- edit that file, not this one.
import { handleLogin } from '../shared/api/login.js';

const readBody = (req) => {
  let body;
  try {
    body = req.body; // Vercel parses JSON bodies (and throws on malformed JSON)
  } catch {
    return null;
  }
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return null;
    }
  }
  return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
};

export default async function handler(req, res) {
  const { status, headers, body } = await handleLogin({ method: req.method, body: readBody(req), env: process.env });
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.status(status).send(body);
}
