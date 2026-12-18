#!/usr/bin/env python3
"""Builds the neo-brutalist link-preview card (1200x630) -> public/og-v4.png. Needs Google Chrome."""
import subprocess, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
av = ROOT / 'public' / 'avatar.jpg'
html = f"""<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
*{{box-sizing:border-box;margin:0}} html,body{{width:1200px;height:630px;overflow:hidden;background:#fff6e5;font-family:'Space Grotesk',sans-serif;color:#111}}
.f{{position:absolute;inset:0;border:12px solid #111;background-image:linear-gradient(rgba(0,0,0,.06) 2px,transparent 2px),linear-gradient(90deg,rgba(0,0,0,.06) 2px,transparent 2px);background-size:44px 44px}}
.chip{{position:absolute;left:60px;top:56px;background:#5ee6a8;border:4px solid #111;box-shadow:5px 5px 0 #111;padding:6px 14px;font:700 20px 'Space Mono',monospace}}
h1{{position:absolute;left:60px;top:120px;font-size:96px;line-height:.95;letter-spacing:-.035em;font-weight:700}}
h1 span{{background:#ffe14d;padding:0 10px;box-shadow:8px 8px 0 #111;border:4px solid #111;display:inline-block;margin-top:10px}}
.role{{position:absolute;left:60px;top:352px;font-size:36px;font-weight:700}}
.tag{{position:absolute;left:60px;top:404px;font-size:26px;font-weight:500;max-width:640px}}
.chips{{position:absolute;left:60px;top:476px;display:flex;gap:10px;flex-wrap:wrap;width:700px}}
.chips b{{background:#fff;border:3px solid #111;box-shadow:4px 4px 0 #111;padding:4px 11px;font:700 18px 'Space Mono',monospace}}
.url{{position:absolute;left:60px;bottom:40px;font:700 22px 'Space Mono',monospace}}
.ph{{position:absolute;right:70px;top:80px;width:340px;height:340px;border:6px solid #111;box-shadow:14px 14px 0 #111;background:#7cc4ff url(file://{av}) center/cover}}
.s{{position:absolute;border:4px solid #111;box-shadow:5px 5px 0 #111;padding:8px 14px;font:700 21px 'Space Mono',monospace}}
</style></head><body><div class="f">
<div class="chip">OPEN TO ROLES &amp; FREELANCE</div>
<h1>Shaik Nayeem<br><span>Basha</span></h1>
<div class="role">Java Backend Engineer</div>
<div class="tag">Backends that stay correct under failure.</div>
<div class="chips"><b>Spring Boot</b><b>Kafka</b><b>PostgreSQL</b><b>Docker</b><b>AWS</b></div>
<div class="ph"></div>
<div class="s" style="right:48px;top:450px;background:#ff7aa8;transform:rotate(-3deg)">6 PROJECTS</div>
<div class="s" style="right:240px;top:520px;background:#ffb35c;transform:rotate(2deg)">DAILY AI NEWS</div>
<div class="url">nayeem-shaik.vercel.app</div>
</div></body></html>"""
hp = pathlib.Path(__file__).parent / 'html' / 'og.html'
hp.write_text(html)
png = ROOT / 'public' / 'og-v4.png'
subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1200,630',
                '--virtual-time-budget=8000', f'--screenshot={png}', f'file://{hp}'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print('wrote', png)
