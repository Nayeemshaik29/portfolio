#!/usr/bin/env python3
"""LinkedIn cover (1584x396) in the site's neo-brutalist style -> public/linkedin-cover.png. Needs Google Chrome."""
import subprocess, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
html = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0} html,body{width:1584px;height:396px;overflow:hidden;background:#fff6e5;font-family:'Space Grotesk',sans-serif;color:#111}
.f{position:absolute;inset:0;border:10px solid #111;background-image:linear-gradient(rgba(0,0,0,.06) 2px,transparent 2px),linear-gradient(90deg,rgba(0,0,0,.06) 2px,transparent 2px);background-size:40px 40px}
/* profile photo sits bottom-left on LinkedIn, so the text starts to its right */
.t{position:absolute;left:400px;top:56px}
.k{display:inline-block;background:#5ee6a8;border:3px solid #111;box-shadow:4px 4px 0 #111;padding:6px 14px;font:700 20px 'Space Mono',monospace}
h1{margin-top:16px;font-size:62px;line-height:1;letter-spacing:-.03em;font-weight:700}
h1 span{background:#ffe14d;border:3px solid #111;box-shadow:6px 6px 0 #111;padding:0 10px}
.s{margin-top:22px;font-size:32px;font-weight:500}
.c{margin-top:18px;display:flex;gap:10px}
.c b{background:#fff;border:3px solid #111;box-shadow:4px 4px 0 #111;padding:4px 12px;font:700 19px 'Space Mono',monospace}
.p{position:absolute;right:44px;top:70px;display:grid;gap:18px}
.p div{border:4px solid #111;box-shadow:6px 6px 0 #111;padding:10px 14px;font:700 20px 'Space Mono',monospace}
</style></head><body><div class="f">
<div class="t"><span class="k">OPEN TO ROLES &amp; FREELANCE</span>
<h1>Java <span>Backend</span> Engineer</h1>
<div class="s">Backends that stay correct under failure.</div>
<div class="c"><b>Spring Boot</b><b>Kafka</b><b>PostgreSQL</b><b>Docker</b><b>AWS</b></div></div>
<div class="p"><div style="background:#ff7aa8;transform:rotate(2deg)">6 PROJECTS</div><div style="background:#ffb35c;transform:rotate(-2deg)">DAILY AI NEWS</div><div style="background:#7cc4ff;transform:rotate(1deg)">nayeem-shaik.vercel.app</div></div>
</div></body></html>"""
hp = pathlib.Path(__file__).parent / 'html' / 'linkedin-cover.html'
hp.write_text(html)
png = ROOT / 'public' / 'linkedin-cover.png'
subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1584,396',
                '--virtual-time-budget=8000', f'--screenshot={png}', f'file://{hp}'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print(png)
