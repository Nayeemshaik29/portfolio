#!/usr/bin/env python3
"""LinkedIn post image (1200x627) for the Wipro TalentNext lab -> design/banners/out/wtn-post.png. Needs Google Chrome."""
import subprocess, pathlib
D = pathlib.Path(__file__).parent
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
html = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box;margin:0} html,body{width:1200px;height:627px;overflow:hidden;background:#fff6e5;font-family:'Space Grotesk',sans-serif;color:#111}
.f{position:absolute;inset:0;border:12px solid #111;background-image:linear-gradient(rgba(0,0,0,.06) 2px,transparent 2px),linear-gradient(90deg,rgba(0,0,0,.06) 2px,transparent 2px);background-size:44px 44px}
.k{position:absolute;left:56px;top:48px;background:#7cc4ff;border:4px solid #111;box-shadow:5px 5px 0 #111;padding:6px 14px;font:700 20px 'Space Mono',monospace}
h1{position:absolute;left:56px;top:110px;font-size:84px;line-height:.98;letter-spacing:-.035em;font-weight:700;width:720px}
h1 span{background:#ffe14d;border:4px solid #111;box-shadow:8px 8px 0 #111;padding:0 10px;display:inline-block;margin-top:8px}
.s{position:absolute;left:56px;top:372px;font-size:29px;font-weight:500;width:640px;line-height:1.25}
.c{position:absolute;left:56px;top:470px;width:700px;display:flex;flex-wrap:wrap;gap:10px}
.c b{background:#fff;border:3px solid #111;box-shadow:4px 4px 0 #111;padding:4px 11px;font:700 18px 'Space Mono',monospace}
.u{position:absolute;left:56px;bottom:34px;font:700 20px 'Space Mono',monospace}
.st{position:absolute;right:52px;width:320px;border:5px solid #111;box-shadow:9px 9px 0 #111;padding:14px 20px}
.st big{display:block;font-size:68px;line-height:1;font-weight:700;letter-spacing:-.03em}
.st small{font:700 19px 'Space Mono',monospace}
</style></head><body><div class="f">
<div class="k">WIPRO TALENTNEXT · FULL STACK</div>
<h1>33 days. <span>One</span> capstone.</h1>
<div class="s">Spring Boot microservices, Kafka, JWT, React and Angular in one hands-on lab.</div>
<div class="c"><b>Spring Boot</b><b>Kafka</b><b>MySQL</b><b>React</b><b>Angular</b><b>JWT</b></div>
<div class="u">Student Management System · day-wise lab</div>
<div class="st" style="top:56px;background:#5ee6a8;transform:rotate(2deg)"><big>33</big><small>DAYS OF HANDS-ON LABS</small></div>
<div class="st" style="top:236px;background:#ff7aa8;transform:rotate(-2deg)"><big>63</big><small>TESTS PASSING (CAPSTONE)</small></div>
<div class="st" style="top:416px;background:#ffb35c;transform:rotate(1.5deg)"><big>3</big><small>MICROSERVICES + GATEWAY</small></div>
</div></body></html>"""
(D/'out').mkdir(exist_ok=True)
hp = D/'html'/'wtn-post.html'; hp.write_text(html)
png = D/'out'/'wtn-post.png'
subprocess.run([CHROME,'--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--window-size=1200,627','--virtual-time-budget=8000',f'--screenshot={png}',f'file://{hp}'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
print(png)
