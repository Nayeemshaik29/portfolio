import { randomBytes } from 'node:crypto';
import { configured, redis, limited, sha } from './_lib.js';

const go = (res, s) => { res.statusCode = 302; res.setHeader('Location', `/news/subscribed?s=${s}`); res.end(); };

// Public: the link in the confirmation email. Adds the address to the list.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).end();
  if (!configured()) return go(res, 'error');
  const t = String(req.query?.t || '');
  if (!/^[a-f0-9]{48}$/.test(t)) return go(res, 'invalid');
  try {
    if (await limited(req, 'confirm', 30)) return go(res, 'error');
    const [email] = await redis([['GET', `pend:${sha(t)}`]]);
    if (!email) return go(res, 'invalid');
    const ut = randomBytes(24).toString('hex');
    await redis([
      ['HSET', 'subs', email, JSON.stringify({ at: new Date().toISOString(), ut })],
      ['SET', `unsub:${sha(ut)}`, email],
      ['DEL', `pend:${sha(t)}`],
    ]);
    return go(res, 'ok');
  } catch {
    return go(res, 'error');
  }
}
