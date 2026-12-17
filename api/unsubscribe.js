import { configured, redis, limited, sha } from './_lib.js';

// Public: the unsubscribe link in every email. GET shows the result page; POST is the
// one-click unsubscribe that mail apps send (List-Unsubscribe-Post).
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const post = req.method === 'POST';
  if (!post && req.method !== 'GET') return res.status(405).end();
  const done = (s, code) => {
    if (post) return res.status(code).json({ ok: code === 200 });
    res.statusCode = 302; res.setHeader('Location', `/news/subscribed?s=${s}`); return res.end();
  };
  if (!configured()) return done('error', 503);
  const t = String(req.query?.t || '');
  if (!/^[a-f0-9]{48}$/.test(t)) return done('invalid', 400);
  try {
    if (await limited(req, 'unsub', 30)) return done('error', 429);
    const [email] = await redis([['GET', `unsub:${sha(t)}`]]);
    if (!email) return done('bye', 200); // already gone: same answer
    await redis([['HDEL', 'subs', email], ['DEL', `unsub:${sha(t)}`]]);
    return done('bye', 200);
  } catch {
    return done('error', 500);
  }
}
