#!/usr/bin/env python3
"""Builds the neo-brutalist project banners (1600x900 PNG) from small HTML templates.
Run: python3 design/banners/build.py   (needs Google Chrome; writes public/projects/<slug>/banner.png)"""
import os, subprocess, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
HTML_DIR = pathlib.Path(__file__).parent / 'html'
HTML_DIR.mkdir(exist_ok=True)

FONT = "font-family:'Space Grotesk',sans-serif"
MONO = "font-family:'Space Mono',monospace"

def box(x, y, w, h, label, fill='#fff', sub=None, fs=26):
    t = f'<text x="{x+w/2}" y="{y+h/2+(-4 if sub else 9)}" text-anchor="middle" style="{FONT};font-weight:700;font-size:{fs}px" fill="#111">{label}</text>'
    if sub: t += f'<text x="{x+w/2}" y="{y+h/2+22}" text-anchor="middle" style="{MONO};font-size:17px" fill="#111">{sub}</text>'
    return f'<rect x="{x+6}" y="{y+6}" width="{w}" height="{h}" fill="#111"/><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="#111" stroke-width="4"/>{t}'

def arrow(x1, y1, x2, y2, color='#111'):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="5"/><circle cx="{x2}" cy="{y2}" r="7" fill="{color}"/>'

def txt(x, y, s, size=20, anchor='start', mono=True, fill='#111', weight=400):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" style="{MONO if mono else FONT};font-size:{size}px;font-weight:{weight}" fill="{fill}">{s}</text>'

# ---------- diagrams (viewBox 0 0 700 560) ----------
def d_sentinelbank():
    s = txt(0, 24, 'TRANSFER STATE MACHINE', 20, weight=700)
    s += box(0, 70, 150, 80, 'PENDING', '#fff', fs=24)
    s += box(275, 70, 150, 80, 'DEBITED', '#fff', fs=24)
    s += box(550, 70, 150, 80, 'COMPLETED', '#5ee6a8', fs=22)
    s += arrow(156, 110, 270, 110) + arrow(431, 110, 545, 110)
    s += txt(213, 98, 'debit ok', 15, 'middle') + txt(488, 98, 'partner ok', 15, 'middle')
    s += box(275, 250, 150, 80, 'COMPENSATING', '#ffb35c', fs=16)
    s += box(550, 250, 150, 80, 'REVERSED', '#ff7aa8', fs=22)
    s += arrow(350, 158, 350, 244) + arrow(431, 290, 545, 290)
    s += txt(360, 205, 'partner failed', 15) + txt(488, 278, 'refund', 15, 'middle')
    s += box(0, 250, 150, 80, 'FAILED', '#ff7aa8', fs=24)
    s += arrow(75, 158, 75, 244) + txt(85, 205, 'rejected', 15)
    s += box(0, 410, 700, 100, 'Idempotency-Key · Outbox · Saga', '#ffe14d', 'a double click moves the money once', 30)
    return s

def d_skillora():
    s = box(230, 10, 240, 70, 'API Gateway', '#7cc4ff')
    names = [('User', 0), ('Post', 180), ('Connections', 360), ('Notify', 540)]
    for n, x in names:
        s += arrow(350, 86, x + 80, 196) + box(x, 200, 160, 70, n, '#fff', fs=24)
    s += box(0, 350, 700, 70, 'Kafka events', '#ffe14d', fs=30)
    for n, x in names[:3]:
        s += arrow(x + 80, 276, x + 80, 346)
    s += arrow(620, 346, 620, 280)
    s += box(0, 470, 330, 70, 'Zipkin traces', '#fff', fs=24) + box(370, 470, 330, 70, 'ELK logs', '#fff', fs=24)
    return s

def d_bookingblock():
    s = txt(0, 24, 'ROOM INVENTORY · 12 – 14 MAY', 20, weight=700)
    booked = {1, 4, 7, 8, 11, 12, 14}
    n = 0
    for r in range(3):
        for c in range(5):
            x, y = c * 140, 60 + r * 120
            fill = '#111' if n in booked else '#fff'
            if n == 9: fill = '#5ee6a8'
            s += f'<rect x="{x+6}" y="{y+6}" width="124" height="100" fill="#111"/><rect x="{x}" y="{y}" width="124" height="100" fill="{fill}" stroke="#111" stroke-width="4"/>'
            s += txt(x + 62, y + 60, f'{101+n}', 28, 'middle', fill='#fff' if n in booked else '#111', weight=700)
            if n == 9: s += txt(x + 62, y + 88, 'LOCKED', 16, 'middle', weight=700)
            n += 1
    s += box(0, 440, 700, 100, 'Two guests, one room, one winner', '#ffe14d', 'inventory locking inside the booking transaction', 30)
    return s

def d_cicd():
    steps = [('git push', 'main', '#fff'), ('Build', 'mvnw package', '#fff'), ('Docker', 'buildx arm64', '#fff'), ('Deploy', 'ssh to EC2', '#ffe14d')]
    s = txt(0, 24, 'WORKFLOW RUN', 20, weight=700)
    for i, (a, b, f) in enumerate(steps):
        y = 60 + i * 120
        s += box(0, y, 520, 90, a, f, b, 30)
        if i < 3: s += arrow(260, y + 96, 260, y + 144)
        s += f'<circle cx="610" cy="{y+45}" r="34" fill="#5ee6a8" stroke="#111" stroke-width="4"/><path d="M594 {y+45} l12 13 l22 -26" stroke="#111" stroke-width="7" fill="none"/>'
    s += txt(350, 556, 'live on AWS Graviton · port 8081', 20, 'middle', weight=700)
    return s

def d_kafka():
    s = box(0, 20, 220, 90, 'deliveryboy', '#fff', 'producer :8080', 28)
    s += box(480, 20, 220, 90, 'enduser', '#fff', 'consumer :8081', 28)
    s += arrow(226, 65, 300, 200) + arrow(400, 200, 474, 65)
    s += '<rect x="26" y="206" width="654" height="110" fill="#111"/><rect x="20" y="200" width="654" height="110" fill="#c9a7ff" stroke="#111" stroke-width="4"/>'
    for i in range(6):
        s += f'<rect x="{44+i*100}" y="228" width="84" height="54" fill="#fff" stroke="#111" stroke-width="4"/>' + txt(86 + i * 100, 262, f'{i+1}', 24, 'middle', weight=700)
    s += txt(347, 345, 'location-update-topic', 22, 'middle', weight=700)
    # map route
    s += '<rect x="0" y="380" width="700" height="160" fill="#fff" stroke="#111" stroke-width="4"/>'
    s += '<path d="M40 500 C 160 420, 240 520, 360 450 S 560 400, 650 430" stroke="#111" stroke-width="6" fill="none" stroke-dasharray="14 12"/>'
    s += '<circle cx="40" cy="500" r="14" fill="#5ee6a8" stroke="#111" stroke-width="4"/><circle cx="650" cy="430" r="16" fill="#ff7aa8" stroke="#111" stroke-width="4"/>'
    s += txt(60, 410, 'LIVE POSITION', 18, weight=700)
    return s

def d_noscambro():
    s = '<rect x="26" y="16" width="648" height="520" fill="#06302f"/><rect x="20" y="10" width="648" height="520" fill="#f6f3ec" stroke="#06302f" stroke-width="5"/>'
    s += txt(50, 56, 'RECRUITER EMAIL · SCAM CHECK', 19, weight=700, fill='#06302f')
    rows = [('Sender domain matches the company', True), ('Asks for a fee or deposit', False), ('Personal Gmail, not company mail', False), ('Real job on the official board', True)]
    for i, (t, ok) in enumerate(rows):
        y = 90 + i * 86
        col = '#c8ff2e' if ok else '#ff7a7a'
        s += f'<rect x="46" y="{y}" width="580" height="66" fill="#fff" stroke="#06302f" stroke-width="4"/>'
        s += f'<rect x="56" y="{y+10}" width="46" height="46" fill="{col}" stroke="#06302f" stroke-width="4"/>'
        s += (f'<path d="M64 {y+34} l10 11 l18 -22" stroke="#06302f" stroke-width="6" fill="none"/>' if ok else f'<path d="M68 {y+22} l22 22 M90 {y+22} l-22 22" stroke="#06302f" stroke-width="6"/>')
        s += txt(116, y + 42, t, 20, fill='#06302f', weight=700)
    s += '<rect x="46" y="448" width="580" height="62" fill="#06302f"/>' + txt(336, 488, 'LOOKS RISKY · DO NOT PAY', 26, 'middle', fill='#c8ff2e', weight=700)
    return s

PROJECTS = {
  'sentinelbank': dict(title='SentinelBank', tag='Money moves correctly when networks fail.', bg='#ffe14d', ink='#111', chips=['Spring Boot 4', 'Kafka', 'PostgreSQL', 'MongoDB', 'Saga'], dia=d_sentinelbank, kicker='9 MICROSERVICES'),
  'skillora': dict(title='Skillora', tag='A LinkedIn-style network, as microservices.', bg='#7cc4ff', ink='#111', chips=['Gateway', 'Eureka', 'Kafka', 'Resilience4j', 'ELK'], dia=d_skillora, kicker='EVENT-DRIVEN'),
  'bookingblock': dict(title='BookingBlock', tag='A hotel backend that never double-books.', bg='#5ee6a8', ink='#111', chips=['Spring Security', 'JWT', 'PostgreSQL', 'JPA', 'Strategy'], dia=d_bookingblock, kicker='CONCURRENCY-SAFE'),
  'ci-cd-playground': dict(title='CI/CD Playground', tag='From git push to a live container on AWS.', bg='#ffb35c', ink='#111', chips=['GitHub Actions', 'Docker Buildx', 'AWS EC2', 'Graviton', 'Maven'], dia=d_cicd, kicker='ZERO MANUAL STEPS'),
  'kafka-location-tracking': dict(title='Live Location with Kafka', tag='Real-time delivery tracking, the way the apps do it.', bg='#c9a7ff', ink='#111', chips=['Spring Boot', 'Apache Kafka', 'Producer', 'Consumer', 'Docker'], dia=d_kafka, kicker='PUB / SUB'),
  'noscambro': dict(title='NoScamBro', tag='A free AI career agent for IT freshers in India.', bg='#06302f', ink='#f6f3ec', accent='#c8ff2e', chips=['Spring Boot 4', 'React PWA', 'pgvector', 'Gemini', 'Gmail API'], dia=d_noscambro, kicker='SCAM-AWARE JOB SEARCH'),
}

TEMPLATE = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
*{{box-sizing:border-box;margin:0}} html,body{{width:1600px;height:900px;overflow:hidden;background:{bg}}}
.frame{{position:absolute;inset:0;border:14px solid #111;background:{bg};background-image:linear-gradient(rgba(0,0,0,.07) 2px,transparent 2px),linear-gradient(90deg,rgba(0,0,0,.07) 2px,transparent 2px);background-size:50px 50px}}
.left{{position:absolute;left:80px;top:90px;width:690px;color:{ink};{FONT}}}
.kick{{display:inline-block;background:#111;color:{accent};padding:10px 18px;font:700 24px 'Space Mono',monospace;letter-spacing:.08em;box-shadow:8px 8px 0 {shadow}}}
h1{{margin-top:34px;font-weight:700;font-size:{fs}px;line-height:.98;letter-spacing:-.03em}}
.tag{{margin-top:26px;font-weight:500;font-size:32px;line-height:1.25;max-width:660px}}
.chips{{position:absolute;left:80px;bottom:70px;width:690px;display:flex;flex-wrap:wrap;gap:12px}}
.chips span{{background:#fff;color:#111;border:4px solid #111;box-shadow:5px 5px 0 #111;padding:6px 14px;font:700 20px 'Space Mono',monospace}}
.panel{{position:absolute;right:70px;top:110px;width:710px;height:620px;background:{panel};border:5px solid #111;box-shadow:16px 16px 0 #111;padding:20px}}
.name{{position:absolute;right:80px;bottom:46px;color:{ink};font:700 24px 'Space Mono',monospace;letter-spacing:.06em}}
</style></head><body><div class="frame">
<div class="left"><span class="kick">{kicker}</span><h1>{title}</h1><p class="tag">{tag}</p></div>
<div class="chips">{chips}</div>
<div class="panel"><svg viewBox="-10 -6 720 570" width="670" height="580" xmlns="http://www.w3.org/2000/svg">{dia}</svg></div>
<div class="name">NAYEEM SHAIK · PORTFOLIO</div>
</div></body></html>"""

for slug, p in PROJECTS.items():
    accent = p.get('accent', '#ffe14d')
    title = p['title']
    longest = max(len(w) for w in title.split())
    fs = min(132 if len(title.split()) == 1 else 108, int(1180 / longest))
    if len(title) > 18: fs = 92
    html = TEMPLATE.format(
        bg=p['bg'], ink=p['ink'], accent=accent if slug != 'noscambro' else '#c8ff2e', shadow='#ff7aa8' if slug != 'noscambro' else '#c8ff2e',
        FONT=FONT, panel='#fff' if slug != 'noscambro' else '#c8ff2e', fs=fs,
        kicker=p['kicker'], title=title, tag=p['tag'], chips=''.join(f'<span>{c}</span>' for c in p['chips'][:4]), dia=p['dia'](),
    )
    hp = HTML_DIR / f'{slug}.html'
    hp.write_text(html)
    out = ROOT / 'public' / 'projects' / slug
    out.mkdir(parents=True, exist_ok=True)
    png = out / 'banner.png'
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
                    '--window-size=1600,900', '--virtual-time-budget=8000', f'--screenshot={png}', f'file://{hp}'],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print('wrote', png.relative_to(ROOT), png.stat().st_size // 1024, 'KB')
