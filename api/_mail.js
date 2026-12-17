import nodemailer from 'nodemailer';
import { configured, redis } from './_lib.js';

// Settings come from Vercel env vars first, then from the private `cfg` hash in Redis
// (saved through /admin-settings). Call `await loadSettings()` before using anything below.
export const SETTING_NAMES = ['SMTP_USER', 'SMTP_PASS', 'NEWSLETTER_SEND_TOKEN'];
let stored = {}, storedAt = 0, lastErr = '', raw = null;
export async function loadSettings() {
  if (Date.now() - storedAt < 15000 || !configured()) return;
  try {
    const [vals, keys, typ, host] = await redis([['HMGET', 'cfg', ...SETTING_NAMES], ['HKEYS', 'cfg'], ['TYPE', 'cfg'], ['DBSIZE']]);
    raw = { vals: Array.isArray(vals) ? vals.map((v) => (v ? String(v).length : v)) : typeof vals, keys, typ, dbsize: host };
    const o = {};
    SETTING_NAMES.forEach((n, i) => { if (Array.isArray(vals) && vals[i]) o[n] = vals[i]; });
    stored = o; lastErr = '';
  } catch (e) { lastErr = String(e.message || e).slice(0, 80); }
  storedAt = Date.now();
}
export const setting = (name) => process.env[name] || (SETTING_NAMES.includes(name) ? stored[name] : '') || '';
export const forgetSettings = () => { storedAt = 0; smtp = undefined; };

// Mail goes out through Resend (RESEND_API_KEY + NEWSLETTER_FROM) or any SMTP account
// (SMTP_USER + SMTP_PASS, e.g. Gmail with an app password). NEWSLETTER_DRY_RUN=1 only logs.
export const SITE = (process.env.SITE_URL || 'https://nayeem-shaik.vercel.app').replace(/\/$/, '');

export const mailConfigured = () =>
  process.env.NEWSLETTER_DRY_RUN === '1' ||
  Boolean(process.env.RESEND_API_KEY && process.env.NEWSLETTER_FROM) ||
  Boolean(setting('SMTP_USER') && setting('SMTP_PASS'));

const fromAddress = () =>
  process.env.NEWSLETTER_FROM || `The Agentic Times <${setting('SMTP_USER')}>`;

let smtp, smtpKey;
const transport = () =>
  (smtpKey !== setting('SMTP_USER') + '\n' + setting('SMTP_PASS') && (smtp = undefined, smtpKey = setting('SMTP_USER') + '\n' + setting('SMTP_PASS')),
  smtp ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: (Number(process.env.SMTP_PORT) || 465) === 465,
    auth: { user: setting('SMTP_USER'), pass: setting('SMTP_PASS') },
  }));

// messages = [{ to, subject, html, text, headers }]. Returns { sent, failed }.
export async function sendMessages(messages) {
  const out = { sent: 0, failed: 0 };
  if (process.env.NEWSLETTER_DRY_RUN === '1') {
    for (const m of messages) console.log('[dry-run mail]', m.to, '|', m.subject, '|', (m.text || '').replace(/\n/g, ' // '));
    out.sent = messages.length;
    return out;
  }
  if (process.env.RESEND_API_KEY && process.env.NEWSLETTER_FROM) {
    for (let i = 0; i < messages.length; i += 50) {
      const chunk = messages.slice(i, i + 50).map((m) => ({
        from: fromAddress(), to: [m.to], subject: m.subject, html: m.html, text: m.text, headers: m.headers,
      }));
      try {
        const r = await fetch('https://api.resend.com/emails/batch', {
          method: 'POST',
          headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(chunk),
        });
        if (r.ok) out.sent += chunk.length; else out.failed += chunk.length;
      } catch { out.failed += chunk.length; }
    }
    return out;
  }
  for (const m of messages) {
    try {
      await transport().sendMail({ from: fromAddress(), to: m.to, subject: m.subject, html: m.html, text: m.text, headers: m.headers });
      out.sent++;
    } catch { out.failed++; }
  }
  return out;
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const shell = (inner, footer) => `<!doctype html><html><body style="margin:0;background:#fff6e5;padding:24px 12px;font-family:Georgia,'Times New Roman',serif;color:#111">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#f4efe3;border:3px solid #111">
<tr><td style="padding:20px 24px;border-bottom:4px double #111;text-align:center"><div style="font:700 11px Menlo,monospace;letter-spacing:.1em;text-transform:uppercase">The Agentic Times</div></td></tr>
${inner}
<tr><td style="padding:16px 24px;border-top:4px double #111;font:11px/1.6 Menlo,monospace;color:#3d3a33">${footer}</td></tr>
</table></td></tr></table></body></html>`;

export function confirmEmail(link) {
  const html = shell(
    `<tr><td style="padding:24px"><h1 style="margin:0 0 12px;font:700 26px/1.1 Georgia,serif">Confirm your subscription</h1>
<p style="margin:0 0 20px;font-size:16px;line-height:1.5">Someone (hopefully you) asked to get The Agentic Times by email: a short daily brief on AI, MCP and agents. Confirm to start receiving it.</p>
<p style="margin:0 0 20px"><a href="${esc(link)}" style="display:inline-block;background:#111;color:#ffe14d;text-decoration:none;font:700 15px Menlo,monospace;padding:12px 20px;border:3px solid #111">Yes, subscribe me</a></p>
<p style="margin:0;font-size:13px;color:#3d3a33">If you didn't ask for this, ignore this email and nothing will happen. The link works for 48 hours.</p></td></tr>`,
    'You are getting this one email because this address was entered on nayeem-shaik.vercel.app.',
  );
  return { subject: 'Confirm your Agentic Times subscription', html, text: `Confirm your subscription to The Agentic Times:\n${link}\n\nIf you didn't ask for this, ignore this email. The link works for 48 hours.` };
}

export function editionEmail(ed, slug, unsubLink) {
  const url = `${SITE}/news/${slug}`;
  const para = (p) => `<p style="margin:0 0 12px;font-size:16px;line-height:1.55">${esc(p)}</p>`;
  const lead = ed.lead;
  const stories = ed.stories.map((s) =>
    `<tr><td style="padding:18px 24px;border-top:1px solid #111"><div style="font:700 10px Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:#8a2415">${esc(s.kicker)}</div>
<h2 style="margin:4px 0 8px;font:700 20px/1.2 Georgia,serif">${esc(s.headline)}</h2>${para(s.body[0])}</td></tr>`).join('');
  const briefs = ed.briefs.map((b) => `<li style="margin:0 0 8px;font-size:14px;line-height:1.5">${esc(b.text)} <a href="${esc(b.source.url)}" style="color:#8a2415">[${esc(b.source.label)}]</a></li>`).join('');
  const html = shell(
    `<tr><td style="padding:24px 24px 8px"><div style="font:700 10px Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;color:#8a2415">Edition No. ${ed.edition} · ${esc(lead.kicker)}</div>
<h1 style="margin:6px 0 10px;font:700 28px/1.12 Georgia,serif">${esc(lead.headline)}</h1>
<p style="margin:0 0 14px;font-style:italic;font-size:16px;color:#3d3a33">${esc(lead.dek)}</p>${lead.body.slice(0, 2).map(para).join('')}
<p style="margin:16px 0 8px"><a href="${esc(url)}" style="display:inline-block;background:#111;color:#ffe14d;text-decoration:none;font:700 14px Menlo,monospace;padding:12px 18px;border:3px solid #111">Read the full edition with diagrams →</a></p></td></tr>
${stories}
<tr><td style="padding:18px 24px;border-top:1px solid #111"><div style="font:700 11px Menlo,monospace;letter-spacing:.14em;text-transform:uppercase;margin-bottom:8px">In brief</div><ul style="margin:0;padding-left:18px">${briefs}</ul></td></tr>`,
    `You subscribed at nayeem-shaik.vercel.app. Every claim above links to its source in the full edition.<br><a href="${esc(unsubLink)}" style="color:#8a2415">Unsubscribe</a>`,
  );
  const text = [
    `THE AGENTIC TIMES · Edition ${ed.edition}`, '', lead.headline, lead.dek, '', lead.body[0], '',
    ...ed.stories.map((s) => `- ${s.headline}`), '', `Full edition with diagrams and sources: ${url}`, '', `Unsubscribe: ${unsubLink}`,
  ].join('\n');
  return { subject: `The Agentic Times No. ${ed.edition}: ${lead.headline}`.slice(0, 150), html, text };
}

// Names (never values) of settings the running deployment is missing. Safe to show in a 503.
export const missingSettings = ({ needSendToken = false } = {}) => {
  const e = process.env, miss = [];
  if (!(e.UPSTASH_REDIS_REST_URL || e.KV_REST_API_URL)) miss.push('KV_REST_API_URL');
  if (!(e.UPSTASH_REDIS_REST_TOKEN || e.KV_REST_API_TOKEN)) miss.push('KV_REST_API_TOKEN');
  if (e.NEWSLETTER_DRY_RUN !== '1' && !(e.RESEND_API_KEY && e.NEWSLETTER_FROM)) {
    if (!setting('SMTP_USER')) miss.push('SMTP_USER');
    if (!setting('SMTP_PASS')) miss.push('SMTP_PASS');
  }
  if (needSendToken && !setting('NEWSLETTER_SEND_TOKEN')) miss.push('NEWSLETTER_SEND_TOKEN');
  return miss;
};

export const settingsDebug = () => ({ stored: Object.keys(stored), err: lastErr, raw, age: Date.now() - storedAt });
