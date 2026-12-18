import { randomBytes } from 'node:crypto';
import { configured, redis, limited, safeEqual, readJson, sha } from './_lib.js';
import { SETTING_NAMES, forgetSettings, setting, loadSettings } from './_mail.js';

// Private: needs ADMIN_PIN. Saves the newsletter mail settings into Redis when they are not
// set as Vercel env vars. It never returns a value, only which names are set and where from.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  if (!configured() || !process.env.ADMIN_PIN) return res.status(503).json({ ok: false, error: 'not-configured' });

  const { pin, settings, clear, generate } = await readJson(req);
  try {
    if (await limited(req, 'cfg', 12)) return res.status(429).json({ ok: false, error: 'slow-down' });
    if (!pin || !safeEqual(pin, process.env.ADMIN_PIN)) return res.status(401).json({ ok: false });

    const cmds = [];
    let fresh = '';
    if (generate === 'NEWSLETTER_SEND_TOKEN') { fresh = randomBytes(32).toString('hex'); cmds.push(['HSET', 'cfg', 'NEWSLETTER_SEND_TOKEN', fresh]); }
    for (const name of SETTING_NAMES) {
      let v = settings && typeof settings[name] === 'string' ? settings[name].trim() : '';
      if (name === 'SMTP_PASS') v = v.replace(/\s+/g, ''); // Google shows app passwords in groups of four
      if (v) {
        if (v.length > 200 || /[\u0000-\u001f]/.test(v)) return res.status(400).json({ ok: false, error: 'bad-value', name });
        cmds.push(['HSET', 'cfg', name, v]);
      }
    }
    if (Array.isArray(clear)) for (const name of clear) if (SETTING_NAMES.includes(name)) cmds.push(['HDEL', 'cfg', name]);
    if (cmds.length) {
      await redis(cmds);
      const [back] = await redis([['HMGET', 'cfg', ...SETTING_NAMES]]);
      const wanted = cmds.filter((c) => c[0] === 'HSET').map((c) => c[2]);
      if (wanted.some((n) => !back[SETTING_NAMES.indexOf(n)])) return res.status(500).json({ ok: false, error: 'write-not-verified' });
    }

    forgetSettings();
    await loadSettings();
    const [names] = await redis([['HKEYS', 'cfg']]);
    return res.status(200).json({
      ok: true,
      status: Object.fromEntries(SETTING_NAMES.map((n) => [n, process.env[n] ? 'vercel' : names.includes(n) ? `saved · fingerprint ${['SMTP_PASS','RESEND_API_KEY'].includes(n) ? '(hidden)' : sha(setting(n)).slice(0, 6)}` : 'missing'])),
      ...(fresh ? { token: fresh } : {}),
      provider: setting('RESEND_API_KEY') ? 'Resend' : (setting('SMTP_USER') && setting('SMTP_PASS')) ? 'Gmail (SMTP)' : 'none',
      ready: Boolean(setting('RESEND_API_KEY') || (setting('SMTP_USER') && setting('SMTP_PASS'))),
    });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message || 'error').slice(0, 140) });
  }
}
