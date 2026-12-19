#!/usr/bin/env python3
"""LinkedIn profile photo (800x800) in the neo-brutalist style -> public/linkedin-avatar.png. Needs Google Chrome."""
import subprocess, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
av = ROOT / 'public' / 'avatar.jpg'
html = f"""<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@700&display=swap" rel="stylesheet"><style>
*{{margin:0;box-sizing:border-box}} html,body{{width:800px;height:800px;overflow:hidden;background:#ffe14d;
background-image:linear-gradient(rgba(0,0,0,.08) 2px,transparent 2px),linear-gradient(90deg,rgba(0,0,0,.08) 2px,transparent 2px);background-size:50px 50px}}
.p{{position:absolute;left:90px;top:70px;width:600px;height:600px;border-radius:50%;border:12px solid #fff;box-shadow:0 0 0 6px #111,16px 16px 0 6px #111;background:#7cc4ff url(file://{av}) center/cover}}
.s{{position:absolute;left:250px;top:590px;background:#ff7aa8;border:6px solid #111;box-shadow:8px 8px 0 #111;padding:6px 22px;font:700 36px 'Space Mono',monospace;transform:rotate(-3deg);color:#111}}
</style></head><body><div class="p"></div><div class="s">JAVA DEV</div></body></html>"""
hp = pathlib.Path(__file__).parent / 'html' / 'linkedin-avatar.html'
hp.write_text(html)
png = ROOT / 'public' / 'linkedin-avatar.png'
subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=800,800',
                '--virtual-time-budget=8000', f'--screenshot={png}', f'file://{hp}'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
