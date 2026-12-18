import { randomBytes } from 'node:crypto';
import { configured, redis, limited, clean, readJson, sha } from './_lib.js';
import { mailConfigured, sendMessages, confirmEmail, missingSettings, loadSettings, setting, SITE } from './_mail.js';

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

// Public: asks for an email address and sends a confirmation link (double opt-in).
// The answer is always the same, so nobody can use this to find out who is subscribed.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  await loadSettings();
  if (!configured() || !mailConfigured()) return res.status(503).json({ ok: false, error: 'not-configured', missing: missingSettings() });

  const body = await readJson(req);
  if (body.website) return res.status(200).json({ ok: true }); // honeypot

  const email = clean(body.email, 254).toLowerCase();
  if (!EMAIL.test(email)) return res.status(400).json({ ok: false, error: 'email' });

  try {
    if (await limited(req, 'sub', 6)) return res.status(429).json({ ok: false, error: 'slow-down' });
    const [exists, cooled] = await redis([
      ['HEXISTS', 'subs', email],
      ['SET', `cool:${sha(email)}`, '1', 'NX', 'EX', 600], // one email per address per 10 minutes
    ]);
    if (exists === 1 || cooled === null) return res.status(200).json({ ok: true });

    const token = randomBytes(24).toString('hex');
    await redis([['SET', `pend:${sha(token)}`, email, 'EX', 172800]]);
    const m = confirmEmail(`${SITE}/api/confirm?t=${token}`);
    const r = await sendMessages([{ to: email, ...m }]);
    if (r.sent !== 1) {
      await redis([['DEL', `cool:${sha(email)}`, `pend:${sha(token)}`]]).catch(() => {});
      return res.status(502).json({ ok: false, error: 'mail', detail: (r.err || '').slice(0, 30) + ` [user ${setting('SMTP_USER').length} chars, starts ${setting('SMTP_USER').slice(0,6)}, ends ${setting('SMTP_USER').slice(-10)}; pass ${setting('SMTP_PASS').length} chars]` });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(500).json({ ok: false, detail: String((e && e.message) || '').slice(0, 120) });
  }
}
