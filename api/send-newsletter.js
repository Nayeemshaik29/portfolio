import { configured, redis, limited, safeEqual, readJson, sha } from './_lib.js';
import { mailConfigured, sendMessages, editionEmail, missingSettings, loadSettings, setting, SITE } from './_mail.js';

export const config = { maxDuration: 60 };

// Private: needs NEWSLETTER_SEND_TOKEN. The daily job calls this after a new edition is live.
// It reads the edition from the public site, so the email always matches what was published.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  await loadSettings();
  if (!configured() || !mailConfigured() || !setting('NEWSLETTER_SEND_TOKEN')) return res.status(503).json({ ok: false, error: 'not-configured', missing: missingSettings({ needSendToken: true }) });

  const { token, slug, action, force } = await readJson(req);
  try {
    if (await limited(req, 'send', 20)) return res.status(429).json({ ok: false, error: 'slow-down' });
    if (!token || !safeEqual(token, setting('NEWSLETTER_SEND_TOKEN'))) {
      const [fresh, n] = await redis([['HGET', 'cfg', 'NEWSLETTER_SEND_TOKEN'], ['HLEN', 'cfg']]);
      return res.status(401).json({ ok: false, dbg: { got: token ? sha(String(token)).slice(0, 6) : null, want: sha(setting('NEWSLETTER_SEND_TOKEN')).slice(0, 6), fresh: fresh ? sha(String(fresh)).slice(0, 6) : null, fields: n } });
    }
    if (true) return res.status(401).json({ ok: false, dbg: { fresh: fresh ? sha(String(fresh)).slice(0, 6) : null, fields: whole, got: token ? sha(String(token)).slice(0, 6) : null, want: sha(setting('NEWSLETTER_SEND_TOKEN')).slice(0, 6), env: Boolean(process.env.NEWSLETTER_SEND_TOKEN) } });

    if (action === 'count') {
      const [n] = await redis([['HLEN', 'subs']]);
      return res.status(200).json({ ok: true, subscribers: n });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(slug))) return res.status(400).json({ ok: false, error: 'slug' });

    const r = await fetch(`${SITE}/news/${slug}.json`);
    if (!r.ok) return res.status(404).json({ ok: false, error: 'edition-not-live' });
    const ed = await r.json();

    const [claimed] = await redis([['SET', `sent:${slug}`, new Date().toISOString(), ...(force ? [] : ['NX'])]]);
    if (claimed === null) return res.status(409).json({ ok: false, error: 'already-sent' });

    const [flat] = await redis([['HGETALL', 'subs']]);
    const subs = [];
    for (let i = 0; i < flat.length; i += 2) {
      try { subs.push({ email: flat[i], ut: JSON.parse(flat[i + 1]).ut }); } catch {}
    }
    const messages = subs.map((s) => {
      const unsub = `${SITE}/api/unsubscribe?t=${s.ut}`;
      return {
        to: s.email,
        ...editionEmail(ed, slug, unsub),
        headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      };
    });
    const out = messages.length ? await sendMessages(messages) : { sent: 0, failed: 0 };
    if (messages.length && out.sent === 0) await redis([['DEL', `sent:${slug}`]]); // nothing went out: allow a retry
    return res.status(200).json({ ok: true, subscribers: subs.length, ...out });
  } catch {
    return res.status(500).json({ ok: false });
  }
}
