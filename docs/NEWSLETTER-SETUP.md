# Newsletter setup (email subscriptions for The Agentic Times)

Visitors subscribe on `/news`. They get one confirmation email (double opt-in), then every new edition.
Only the email address is stored (Upstash Redis, the same database the visitor wall uses).

## 1. Pick how email is sent (one of these)

**Option A: Gmail SMTP (works today, no domain needed)**
1. Turn on 2-step verification for the Gmail account.
2. Create an app password at https://myaccount.google.com/apppasswords.
3. In Vercel > Project > Settings > Environment Variables add:
   - `SMTP_USER` = your Gmail address
   - `SMTP_PASS` = the 16-character app password
   - (optional) `NEWSLETTER_FROM` = `The Agentic Times <your-gmail@gmail.com>`
   Gmail allows roughly 500 emails a day, fine for a small list.

**Option B: Resend (better deliverability, needs a domain you own)**
- `RESEND_API_KEY` and `NEWSLETTER_FROM` (an address on a domain verified in Resend).

## 2. Add the send token

Add `NEWSLETTER_SEND_TOKEN` in Vercel (any long random string). The daily job uses the same value,
read from `~/.config/agentic-times/send-token` on your Mac (chmod 600).

## 3. Redeploy
Environment variable changes need a redeploy. Until the variables exist, the form shows
"Subscriptions are not switched on yet" and nothing is sent.

## How it works
- `api/subscribe.js` validates the address, rate limits, sends the confirmation link (valid 48 h).
- `api/confirm.js` adds the address. `api/unsubscribe.js` removes it (link in every email, plus one-click header).
- `api/send-newsletter.js` (needs the send token) reads `/news/<date>.json` from the live site, emails every
  subscriber, and records `sent:<date>` so one edition is never sent twice.
- Check the list size: `POST /api/send-newsletter {"token": "...", "action": "count"}`.
- Test without sending real mail: set `NEWSLETTER_DRY_RUN=1` (emails are only logged).
