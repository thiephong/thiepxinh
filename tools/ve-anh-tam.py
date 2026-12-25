"""Vẽ TẠM hình trang trí bằng code cho các mẫu chưa có ảnh riêng -> assets/lib/img/<nhóm>/<tên>.webp.
Khi có ảnh thật chỉ cần ghi đè đúng tên file. Tệp đã có thì bỏ qua (thêm --lai để vẽ lại, chỉ các tên nêu ra).
Dùng: python3 tools/ve-anh-tam.py [--lai nhóm/tên ...]"""
import io, math, os, random, sys
import cv2, numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
OUT = 'assets/lib/img/'; LAI = sys.argv[2:] if '--lai' in sys.argv else []
R = random.Random(7); JOBS = {}
L = lambda n: Image.open(OUT + n + '.webp').convert('RGBA')
def job(n): return lambda f: JOBS.setdefault(n, f)
def fit(im, w, h=None): return im.resize((round(w), round(h or im.height * w / im.width)), Image.LANCZOS)
GOLD = '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b57a28"/><stop offset=".25" stop-color="#f7dc95"/><stop offset=".5" stop-color="#c88f3a"/><stop offset=".72" stop-color="#fff0bd"/><stop offset="1" stop-color="#a86d20"/></linearGradient>'
PG = {}
def svg(w, h, body, defs=''):
    PG['p'].set_viewport_size({'width': w, 'height': h})
    PG['p'].set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="display:block"><defs>{GOLD}{defs}</defs>{body}</svg>')
    return Image.open(io.BytesIO(PG['p'].screenshot(omit_background=True))).convert('RGBA')
def shadow(im, dy=8, bl=10, a=.3, col=(40, 10, 10), pad=26):
    o = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad)); s = Image.new('RGBA', o.size, col + (0,)); al = Image.new('L', o.size); al.paste(im.getchannel('A'), (pad, pad + dy)); s.putalpha(al.filter(ImageFilter.GaussianBlur(bl)).point(lambda v: int(v * a))); o.alpha_composite(s); o.alpha_composite(im, (pad, pad)); return o
def noise(w, h, sx, sy, seed=1):
    r = np.random.default_rng(seed).normal(size=(h, w)).astype(np.float32); r = cv2.GaussianBlur(r, (0, 0), sigmaX=sx, sigmaY=sy); return (r - r.mean()) / r.std()
def tex(w, h, base, amp, seed=1, k=1.0):   # nền sơn / vải: vệt cọ nhiều hướng, có nổi khối
    n = noise(w, h, 22 * k, 3 * k, seed) * .5 + noise(w, h, 3 * k, 18 * k, seed + 1) * .5 + noise(w, h, 90, 70, seed + 2) * .8
    e = n - np.roll(n, 2, 0); im = np.array(base, np.float32)[None, None] * (1 + amp * n[..., None] * .5) + (e[..., None] * amp * 70); return Image.fromarray(np.clip(im, 0, 255).astype(np.uint8))
def oil(im, sz=5, it=1):   # lọc sơn dầu (Kuwahara)
    a = np.asarray(im.convert('RGBA')).astype(np.float32); rgb, al = a[..., :3], a[..., 3:]
    for _ in range(it):
        best = None; bv = None; k = sz
        for dx, dy in ((0, 0), (k - 1, 0), (0, k - 1), (k - 1, k - 1)):
            m = cv2.blur(rgb, (k, k), anchor=(dx, dy), borderType=cv2.BORDER_REFLECT); s = (cv2.blur(rgb * rgb, (k, k), anchor=(dx, dy), borderType=cv2.BORDER_REFLECT) - m * m).sum(2)
            if best is None: best, bv = m.copy(), s
            else: q = s < bv; best[q] = m[q]; bv = np.minimum(bv, s)
        rgb = best
    return Image.fromarray(np.dstack([rgb, al]).clip(0, 255).astype(np.uint8))
P = lambda pts: 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
def bez(p, n=60):   # Catmull-Rom qua các điểm
    q = [p[0]] + list(p) + [p[-1]]; o = []
    for i in range(1, len(q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = map(np.array, (q[i - 1], q[i], q[i + 1], q[i + 2])); o.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return o + [tuple(p[-1])]
def feather(pts, wmax, step=5, eye=0, sw=1.6, lean=.55, prof=None):   # lông: sống + tơ hai bên, mắt lông ở ngọn
    c = bez(pts, 40); n = len(c); o = f'<path d="{P(c)}" stroke-width="{sw * 1.6}"/>'
    for i in range(3, n - 2, max(1, step // 2)):
        t = i / n; w = wmax * (prof(t) if prof else math.sin(math.pi * min(1, t * .9 + .06)) ** .7); (x, y), (x2, y2) = c[i], c[min(n - 1, i + 2)]; a = math.atan2(y2 - y, x2 - x)
        for s in (1, -1):
            b = a + s * lean; o += f'<path d="M{x:.1f} {y:.1f}Q{x + math.cos(b) * w * .6:.1f} {y + math.sin(b) * w * .6:.1f} {x + math.cos(a + s * lean * .7) * w * 1.1:.1f} {y + math.sin(a + s * lean * .7) * w * 1.1:.1f}" stroke-width="{sw}"/>'
    if eye: x, y = c[-1]; o += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{eye}" fill="#8e1414" stroke-width="2.4"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{eye * .55}" fill="url(#g)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{eye * 1.5}" stroke-dasharray="2 4"/>'
    return o
GS = 'fill="none" stroke="url(#g)" stroke-linecap="round" stroke-linejoin="round"'
GU = '<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="{0}" y2="{1}"><stop offset="0" stop-color="#d9a64a"/><stop offset=".2" stop-color="#fbe6a8"/><stop offset=".42" stop-color="#c98f38"/><stop offset=".62" stop-color="#ffefbd"/><stop offset=".82" stop-color="#c08430"/><stop offset="1" stop-color="#f3d58c"/></linearGradient>'
def gsvg(w, h, body, defs=''):
    global GOLD; k = GOLD; GOLD = GU.format(w, h); r = svg(w, h, body, defs); GOLD = k; return r

# ---------------------------------------------------------------- phung
@job('phung/bg')
def _():
    a = L('hy/bg').convert('RGB').resize((900, 1350)); w = svg(900, 1350, '<rect width="900" height="1350" fill="url(#p)"/>', '<pattern id="p" width="120" height="60" patternUnits="userSpaceOnUse">' + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#f0c56d" stroke-opacity=".10" stroke-width="1.6"/>' for x, y in ((60, 60), (0, 30), (120, 30), (60, 0)) for r in (56, 42, 28, 14)) + '</pattern>'); a = a.convert('RGBA'); a.alpha_composite(w); return a.convert('RGB')
@job('phung/cloud')
def _():
    def sp(x, y, r, d=1, t=2.4): return P([(x + d * math.cos(a) * r * (1 - a / (t * 2 * math.pi + .6)), y - math.sin(a) * r * (1 - a / (t * 2 * math.pi + .6))) for a in np.linspace(0, t * 2 * math.pi, 90)])
    C = [(150, 170, 62, 1), (270, 112, 82, 1), (420, 96, 90, -1), (560, 140, 74, -1), (680, 182, 52, -1), (360, 186, 58, 1), (500, 200, 46, -1)]; b = ''
    for x, y, r, d in C: b += f'<circle cx="{x}" cy="{y}" r="{r}" fill="#b3231c" stroke="url(#g)" stroke-width="5"/>'
    b += '<path d="M20 250Q120 190 240 236T470 240T700 226T884 252Q760 292 620 270T380 280T140 282T20 250Z" fill="#a51c17" stroke="url(#g)" stroke-width="5"/>'
    for x, y, r, d in C: b += f'<path d="{sp(x, y, r * .74, d)}" {GS} stroke-width="4.5"/>'
    return gsvg(900, 306, b + f'<path d="M90 256Q220 226 340 258T600 252T800 252" {GS} stroke-width="3.5"/>')
@job('phung/feathers')
def _():
    b = ''.join(feather([(60, 640), (150 + i * 26, 470 - i * 18), (210 + i * 78, 250 + i * 26 - 60 * (i % 2)), (230 + i * 118, 90 + i * 62)], 34, 5, 15, 2) for i in range(4)); return gsvg(720, 720, f'<g {GS}>{b}</g>')
@job('phung/phoenix')
def _():   # hai cánh ôm vòm ảnh từ dưới lên, đuôi cuộn sang hai bên (toạ độ 480x720)
    def leaf(x, y, a, l, w, f): return f'<g transform="translate({x:.1f} {y:.1f}) rotate({math.degrees(a):.1f})"><path d="M0 0C{l * .2} {-w} {l * .75} {-w * .9} {l} {w * .25}C{l * .7} {w * .9} {l * .2} {w * .7} 0 0Z" fill="{f}" stroke-width="1.7"/><path d="M{l * .08} 0Q{l * .5} {-w * .25} {l * .9} {w * .2}" stroke-width="1"/>' + ''.join(f'<path d="M{l * t} {-w * .1}l{l * .1} {-w * .5}M{l * t} {-w * .1}l{l * .1} {w * .5}" stroke-width=".7" stroke-opacity=".7"/>' for t in (.3, .45, .6, .74)) + '</g>'
    c = bez([(258, 604), (326, 610), (388, 566), (406, 470), (404, 360), (386, 236)], 40); n = len(c); w = ''
    for m, l0, l1, wd, off, f in ((17, 78, 128, 13, .42, '#8e1414'), (15, 54, 84, 12, .5, '#a81f19'), (17, 30, 46, 10, .62, '#c5342a'), (20, 15, 22, 7, .8, '#d9a64a')):
        for i in range(m):
            t = i / (m - 1); k = int(t * (n - 6)) + 2; (x, y), (x2, y2) = c[k], c[k + 2]; a = math.atan2(y2 - y, x2 - x) + off * (1 - .55 * t); w += leaf(x, y, a, l0 + (l1 - l0) * math.sin(math.pi * (.12 + .7 * t)), wd, f)
    w += f'<path d="{P(c)}" stroke-width="7"/>'
    tl = ''.join(feather(q, 15, 5, e, 1.3, .5) for q, e in (([(244, 650), (300, 706), (400, 700), (456, 640), (440, 590), (408, 612)], 9), ([(244, 650), (284, 690), (350, 684), (396, 650), (384, 622)], 8), ([(242, 652), (262, 700), (320, 716), (372, 712)], 7)))
    b = f'{tl}{w}<g transform="translate(480 0) scale(-1 1)">{tl}{w}</g>'
    b += '<path d="M240 508C214 512 212 540 222 560C200 584 196 618 214 644C224 660 256 660 266 644C284 618 280 584 258 560C268 540 266 512 240 508Z" fill="#a81f19" stroke-width="3"/>'
    for r in range(8):
        for q in range(-3, 4):
            x = 240 + q * 13 + (6.5 if r % 2 else 0); y = 566 + r * 11; hw = 34 * math.sin(math.pi * min(1, (r + 1.5) / 9.5))
            if abs(x - 240) < hw: b += f'<path d="M{x - 6} {y}Q{x} {y + 13} {x + 6} {y}" stroke-width="1.5"/>'
    for r in range(4): b += f'<path d="M{225 - r * .3} {528 + r * 9}Q240 {538 + r * 9} {255 + r * .3} {528 + r * 9}" stroke-width="1.6"/>'
    for x, y, q in ((206, 452, 6), (226, 436, 7), (250, 434, 7), (272, 448, 6)): b += f'<path d="M242 504Q{(242 + x) / 2 + (x - 240) * .3} {(504 + y) / 2 + 4} {x} {y}" stroke-width="2.4"/><circle cx="{x}" cy="{y}" r="{q}" fill="url(#g)" stroke-width="1.6"/><circle cx="{x}" cy="{y}" r="{q * .42}" fill="#a81f19" stroke="none"/>'
    b += '<path d="M240 490C222 490 214 502 217 514C220 526 232 530 243 528C258 526 264 514 260 503C257 494 250 490 240 490Z" fill="#c5342a" stroke-width="2.6"/><path d="M219 506C206 506 198 512 192 520C204 520 212 520 219 518Z" fill="url(#g)" stroke-width="1.4"/><path d="M222 522C216 532 222 542 230 536Z" fill="#d9a64a" stroke-width="1.4"/><circle cx="231" cy="507" r="4" fill="#fff0c0" stroke-width="1.8"/><circle cx="230.6" cy="507" r="1.7" fill="#3a0405" stroke="none"/>'
    im = gsvg(960, 1440, f'<g transform="scale(2)" {GS}>{b}</g>'); return shadow(im, 5, 6, .5, (50, 4, 4), 0)
@job('phung/lotus')
def _():
    b = ''
    for a, l, w in ((-74, 120, 30), (74, 120, 30), (-52, 140, 36), (52, 140, 36), (-27, 156, 40), (27, 156, 40), (0, 164, 42)): b += f'<path transform="rotate({a} 180 236)" d="M180 236C{180 - w * 1.5} {236 - l * .4} {180 - w} {236 - l * .8} 180 {236 - l}C{180 + w} {236 - l * .8} {180 + w * 1.5} {236 - l * .4} 180 236Z" fill="#c23a28" fill-opacity=".55" stroke-width="5"/><path transform="rotate({a} 180 236)" d="M180 226V{236 - l * .72}M180 216L{180 - w * .5} {236 - l * .62}M180 216L{180 + w * .5} {236 - l * .62}" stroke-width="2.4"/>'
    return gsvg(360, 290, f'<g {GS}>{b}<path d="M60 254Q180 292 300 254M96 270Q180 296 264 270" stroke-width="5"/></g>')
@job('phung/seal')
def _():
    n = 24; o = P([(300 + math.cos(i * math.pi / n) * (286 if i % 2 == 0 else 268), 300 + math.sin(i * math.pi / n) * (286 if i % 2 == 0 else 268)) for i in range(2 * n)]) + 'Z'
    b = f'<path d="{o}" fill="url(#g)" stroke="#8a5a18" stroke-width="3"/><circle cx="300" cy="300" r="246" fill="#8e1414" stroke="#fbe6a8" stroke-width="4"/><circle cx="300" cy="300" r="246" fill="url(#rr)"/><g {GS} stroke-width="4"><circle cx="300" cy="300" r="228"/><circle cx="300" cy="300" r="192"/>'
    for i in range(20): b += f'<g transform="rotate({i * 18} 300 300)"><path d="M285 92H315V74H292V84H308M300 92V108"/></g>'
    return shadow(gsvg(600, 600, b + '</g>', '<radialGradient id="rr" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#e2543c" stop-opacity=".55"/><stop offset=".6" stop-color="#8e1414" stop-opacity="0"/><stop offset="1" stop-color="#3a0405" stop-opacity=".6"/></radialGradient>'), 10, 12, .5)
@job('phung/knot')
def _():
    b = '<path d="M110 0V60" stroke-width="7"/>'
    for i in range(4): b += f'<path d="M{44 + i * 22} {126 + i * 22}L{110 + i * 22} {60 + i * 22}M{176 - i * 22} {126 + i * 22}L{110 - i * 22} {60 + i * 22}" stroke-width="9"/>'
    b += '<circle cx="34" cy="136" r="17" stroke-width="7"/><circle cx="186" cy="136" r="17" stroke-width="7"/><path d="M110 200V236" stroke-width="7"/>'
    t = ''.join(f'<path d="M110 268Q{110 + (i - 9) * 3} 330 {110 + (i - 9) * 5.2} {500 - abs(i - 9) * 2}" stroke="{"#c5281f" if i % 2 else "#e2543c"}" stroke-width="5"/>' for i in range(19))
    return gsvg(220, 530, f'<g fill="none" stroke="#c5281f" stroke-linecap="round" stroke-linejoin="round">{b}</g><g fill="none" stroke="#ff9a72" stroke-opacity=".6" stroke-linecap="round" stroke-width="2">{b.replace("stroke-width", "data-w")}</g><g fill="none">{t}</g><rect x="88" y="232" width="44" height="40" rx="8" fill="url(#g)" stroke="#8a5a18" stroke-width="2"/>')
def lixi(op):
    flo = ''.join(f'<path transform="rotate({i * 60} 260 {430 + 40 * op})" d="M260 {430 + 40 * op}C222 {390 + 40 * op} 226 {330 + 40 * op} 260 {316 + 40 * op}C294 {330 + 40 * op} 298 {390 + 40 * op} 260 {430 + 40 * op}Z" stroke-width="4"/>' for i in range(6)); y = 40 * op
    top = '<path d="M60 150V60Q60 20 100 20H420Q460 20 460 60V150Z" fill="#7d1012" stroke="url(#g)" stroke-width="5"/>' if op else ''
    card = '<rect x="96" y="60" width="328" height="420" rx="8" fill="#fffaf0" stroke="#d9a955" stroke-width="4"/>' if op else ''
    fl = '' if op else f'<path d="M60 40H460V150Q260 268 60 150Z" fill="#a81a1a" stroke="url(#g)" stroke-width="6"/><circle cx="260" cy="206" r="46" fill="url(#g)" stroke="#8a5a18" stroke-width="3"/><text x="260" y="226" font-size="58" text-anchor="middle" font-family="serif" fill="#8e1414">囍</text>'
    b = f'{top}{card}<rect x="60" y="{(250 if op else 40)}" width="400" height="{(500 if op else 660)}" rx="14" fill="url(#rd)" stroke="url(#g)" stroke-width="6"/>' + (f'<path d="M60 250Q260 372 460 250" fill="none" stroke="url(#g)" stroke-width="5"/>' if op else '') + f'<g {GS}>{flo}<circle cx="260" cy="{430 + y}" r="128" stroke-width="4"/><path d="M90 {620 + y}Q170 {580 + y} 260 {620 + y}T430 {620 + y}M90 {646 + y}Q170 {606 + y} 260 {646 + y}T430 {646 + y}" stroke-width="4"/></g>{fl}'
    return shadow(gsvg(520, 770, b, '<linearGradient id="rd" x1="0" x2="1" y2="1"><stop stop-color="#d0342a"/><stop offset=".5" stop-color="#a81a1a"/><stop offset="1" stop-color="#7d1012"/></linearGradient>'))
job('phung/lixi-closed')(lambda: lixi(0)); job('phung/lixi-open')(lambda: lixi(1))

# ---------------------------------------------------------------- ren (ren vẽ theo mắt lưới)
IV = '#fffaf2'
def flower(x, y, r, n=6, f=.92):
    return ''.join(f'<ellipse transform="rotate({i * 360 / n} {x} {y})" cx="{x}" cy="{y - r * .58}" rx="{r * .3}" ry="{r * .42}" fill="{IV}" fill-opacity="{f}" stroke="#ead9cb" stroke-width="1.2"/>' for i in range(n)) + f'<circle cx="{x}" cy="{y}" r="{r * .2}" fill="#fff" stroke="#e3cfbf" stroke-width="1.4"/>'
NET = '<pattern id="net" width="12" height="20.8" patternUnits="userSpaceOnUse"><path d="M6 0L12 3.5V10.4L6 13.9L0 10.4V3.5ZM6 13.9V20.8" fill="none" stroke="#fffaf2" stroke-width="1.5"/></pattern>'
def lace_edge(n, w, h, y0, rr):   # dải vỏ sò + móc tròn
    s = w / n; b = ''
    for i in range(n):
        x = (i + .5) * s; b += f'<path d="M{x - s / 2} {y0}A{s / 2} {rr} 0 0 0 {x + s / 2} {y0}Z" fill="url(#net)" stroke="{IV}" stroke-width="5"/><path d="M{x - s / 2 + 9} {y0}A{s / 2 - 9} {rr - 11} 0 0 0 {x + s / 2 - 9} {y0}" fill="none" stroke="{IV}" stroke-width="2.6"/>'
        for k in range(1, 9): a = math.pi * k / 9; b += f'<circle cx="{x - math.cos(a) * (s / 2 + 3):.1f}" cy="{y0 + math.sin(a) * (rr + 4):.1f}" r="4.4" fill="none" stroke="{IV}" stroke-width="2.6"/>'
        b += flower(x, y0 + rr * .36, 26, 6)
    return b
@job('ren/band')
def _():
    w, h = 1200, 240; b = f'<rect y="16" width="{w}" height="112" fill="url(#net)"/>' + lace_edge(10, w, h, 126, 88) + ''.join(f'<path d="M0 {y}H{w}" stroke="{IV}" stroke-width="{q}"/>' for y, q in ((8, 16), (28, 3), (120, 4), (128, 6)))
    for i in range(10): x = i * 120; b += flower(x + 60, 74, 38, 8) + f'<path d="M{x + 96} 74Q{x + 120} 44 {x + 144} 74Q{x + 120} 104 {x + 96} 74Z" fill="{IV}" fill-opacity=".8"/><circle cx="{x + 120}" cy="74" r="6" fill="#ecd9cc"/>'
    b += ''.join(f'<circle cx="{x}" cy="8" r="3.2" fill="#ecd9cc"/>' for x in range(10, w, 20)); return svg(w, h, b, NET)
@job('ren/vert')
def _(): return L('ren/band').rotate(90, expand=True).resize((260, 1100), Image.LANCZOS)
@job('ren/corner')
def _():
    b = f'<path d="M0 0H400A400 400 0 0 1 0 400Z" transform="scale(.78)" fill="url(#net)" stroke="{IV}" stroke-width="5"/>'
    for k, r in enumerate((60, 118, 176, 236)): b += f'<path d="M{r} 0A{r} {r} 0 0 1 0 {r}" fill="none" stroke="{IV}" stroke-width="{4 if k % 2 else 7}"/>'
    for r, q, m in ((90, 24, 3), (206, 28, 6)): b += ''.join(flower(math.cos(a) * r, math.sin(a) * r, q) for a in [math.pi / 2 * (i + .5) / m for i in range(m)])
    for i in range(9): a = math.pi / 2 * (i + .5) / 9; x, y = math.cos(a) * 312, math.sin(a) * 312; b += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="28" fill="url(#net)" stroke="{IV}" stroke-width="5"/>' + flower(x, y, 17)
    return svg(350, 350, b, NET)
@job('ren/card')
def _():
    w, h = 760, 1100; b = f'<rect x="52" y="52" width="{w - 104}" height="{h - 104}" rx="10" fill="url(#net)"/>'; nx, ny = 11, 16; sx, sy = (w - 96) / nx, (h - 96) / ny
    for i in range(nx):
        for y in (48, h - 48): x = 48 + (i + .5) * sx; b += f'<circle cx="{x}" cy="{y}" r="{sx / 2 + 1}" fill="url(#net)" stroke="{IV}" stroke-width="5"/>' + flower(x, y, 20)
    for i in range(ny):
        for x in (48, w - 48): y = 48 + (i + .5) * sy; b += f'<circle cx="{x}" cy="{y}" r="{sy / 2 + 1}" fill="url(#net)" stroke="{IV}" stroke-width="5"/>' + flower(x, y, 20)
    b += f'<rect x="76" y="76" width="{w - 152}" height="{h - 152}" rx="8" fill="#fffaf3"/><rect x="92" y="92" width="{w - 184}" height="{h - 184}" rx="4" fill="none" stroke="#dcb9a8" stroke-width="2"/><rect x="100" y="100" width="{w - 200}" height="{h - 200}" rx="2" fill="none" stroke="#ead3c6" stroke-width="1.2"/>'
    return svg(w, h, b, NET)
@job('ren/bg')
def _(): a = np.asarray(L('backgrounds/romantic-pink-silk').convert('RGB').resize((900, 1350))).astype(np.float32); return Image.fromarray((a * .5 + np.array([247, 222, 219]) * .5).astype(np.uint8))
def page(n, pal=None):
    def f(): i = L(n).convert('RGB'); i.thumbnail((760, 1200)); o = Image.new('RGB', (i.width, i.height * 2)); o.paste(i, (0, 0)); o.paste(i.transpose(Image.FLIP_TOP_BOTTOM), (0, i.height)); return o
    return f
job('ren/page')(page('ren/bg')); job('ren/bow')(lambda: L('decorations/ivory-silk-bow')); job('ren/dried')(lambda: L('flowers/ivory-dried-bundle').rotate(-24, expand=True, resample=Image.BICUBIC))
@job('ren/glove')
def _():
    o = fit(L('decorations/paper-lace-doily'), 520); r = fit(L('hoa-kho-nau/icon-rings'), 210) if False else fit(L('so/rings'), 270); o.alpha_composite(shadow(r, 6, 6, .3, pad=10), (115, 170)); return o
def envl(op):
    e = fit(L('hong/env-open' if op else 'hong/env-closed'), 760); a = np.asarray(e).astype(np.float32); g = a[..., :3].mean(2, keepdims=True); t = np.array([240, 205, 200]) * (g / 150) ** .6; m = (a[..., 0:1] - a[..., 1:2] > 28) & (a[..., 1:2] < 150); a[..., :3] = np.where(m, t * .75 + a[..., :3] * .25, a[..., :3]); e = Image.fromarray(a.clip(0, 255).astype(np.uint8)); band = fit(L('ren/band'), 700)
    e.alpha_composite(band, (30, e.height - 150)); al = L('hong/env-open' if op else 'hong/env-closed').resize(e.size).getchannel('A'); e.putalpha(al); return e
job('ren/env-closed')(lambda: envl(0)); job('ren/env-open')(lambda: envl(1))

# ---------------------------------------------------------------- tranh
@job('tranh/wall')
def _():   # nhát cọ ngắn, xoay nhiều hướng, tông xanh đêm
    r = np.random.default_rng(3); im = np.zeros((1350, 900, 3), np.uint8); im[:] = (18, 34, 53); n = noise(900, 1350, 120, 110, 3)
    for _ in range(9000):
        x, y = int(r.integers(0, 900)), int(r.integers(0, 1350)); a = n[y, x] * 1.1 + r.normal() * .25; l = r.integers(24, 64); c = np.array([20, 38, 60]) * (1 + n[y, x] * .16 + r.normal() * .13); cv2.line(im, (x, y), (int(x + math.cos(a) * l), int(y + math.sin(a) * l)), tuple(int(v) for v in c.clip(0, 255)), int(r.integers(5, 13)), cv2.LINE_AA)
    f = im.astype(np.float32); g = cv2.GaussianBlur(f.mean(2), (0, 0), 1.2); f += ((g - np.roll(g, 3, 0)) * .9)[..., None]; return Image.fromarray(cv2.GaussianBlur(f, (0, 0), .8).clip(0, 255).astype(np.uint8))
job('tranh/canvas')(lambda: tex(900, 1350, (242, 230, 205), .05, 9, .5)); job('tranh/page')(page('tranh/canvas'))
@job('tranh/stroke')
def _():
    w, h = 1200, 320; X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); wp = lambda q: cv2.remap(q.astype(np.float32), X, Y + 26 * np.sin(X / 190 + .6) + 10 * np.sin(X / 71), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); n = wp(noise(w, h, 110, 1.6, 4)); y = np.linspace(-1, 1, h)[:, None]; x = np.linspace(0, 1, w)[None]; env = 1 - np.abs(y + .12 * np.sin(x * 5)) ** 2.4 * (1.25 + .3 * n); end = np.minimum(x / .06, (1 - x) / .16) + n * .28; a = np.clip(np.minimum(env * 5 + n * .7, end * 3), 0, 1)
    v = wp(noise(w, h, 130, 5, 8)); pal = np.array([[158, 108, 44], [214, 166, 84], [246, 224, 170], [40, 66, 92]], np.float32); t = np.clip((v + 1.6) / 1.15, 0, 2.99); i = t.astype(int); f = (t - i)[..., None]; c = pal[i] * (1 - f) + pal[np.minimum(i + 1, 3)] * f; e = wp(noise(w, h, 70, 1.6, 5)); c += (e - np.roll(e, 2, 0))[..., None] * 26
    return Image.fromarray(np.dstack([c, a * 255]).clip(0, 255).astype(np.uint8))
def frame(w, h, m):
    def side(q, ang): return f'<g transform="{ang}">{q}</g>'
    bands = [(0, .16, '#7a4c17', '#c08a3a'), (.16, .30, '#f7dfa0', '#c4913f'), (.30, .62, '#a06a26', '#e9c676'), (.62, .74, '#fff0bd', '#b57e30'), (.74, .92, '#8a5a1e', '#d3a14e'), (.92, 1, '#f9e4a8', '#a56f28')]; b = ''; defs = ''
    for i, (a, c, c1, c2) in enumerate(bands):
        A, C = a * m, c * m
        for s, (pts, x1, y1, x2, y2) in enumerate((([(A, A), (w - A, A), (w - C, C), (C, C)], 0, A, 0, C), ([(w - A, A), (w - A, h - A), (w - C, h - C), (w - C, C)], w - A, 0, w - C, 0), ([(A, h - A), (w - A, h - A), (w - C, h - C), (C, h - C)], 0, h - A, 0, h - C), ([(A, A), (A, h - A), (C, h - C), (C, C)], A, 0, C, 0))):
            k = (1, .82, .7, .92)[s]; g = lambda q: '#%02x%02x%02x' % tuple(int(int(q[j:j + 2], 16) * k) for j in (1, 3, 5)); defs += f'<linearGradient id="b{i}{s}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"><stop stop-color="{g(c1)}"/><stop offset="1" stop-color="{g(c2)}"/></linearGradient>'; b += f'<path d="{P(pts)}Z" fill="url(#b{i}{s})"/>'
    r = m * .46; st = m * .5   # hoạ tiết lá cuộn chạy quanh khung
    def leaf(x, y, a): return f'<g transform="translate({x:.1f} {y:.1f}) rotate({a})"><path d="M-{st * .5} 0C-{st * .3} -{m * .2} {st * .1} -{m * .2} {st * .2} -{m * .04}C{st * .4} -{m * .16} {st * .5} 0 {st * .5} 0C{st * .3} {m * .2} -{st * .1} {m * .2} -{st * .2} {m * .04}C-{st * .4} {m * .16} -{st * .5} 0 -{st * .5} 0Z" fill="#f3d58c" fill-opacity=".8" stroke="#7a4c17" stroke-width="1.5"/></g>'
    nx, ny = round((w - 2 * m) / st), round((h - 2 * m) / st)
    for i in range(nx): x = m + (i + .5) * (w - 2 * m) / nx; b += leaf(x, r, 0) + leaf(x, h - r, 180)
    for i in range(ny): y = m + (i + .5) * (h - 2 * m) / ny; b += leaf(r, y, 270) + leaf(w - r, y, 90)
    im = svg(w, h, b, defs); c = fit(L('frames/gold-filigree-corner'), m * 2.1); c = shadow(c, 3, 3, .6, (50, 30, 5), 0)
    for f, x, y in ((c, 0, 0), (c.transpose(0), w - c.width, 0), (c.transpose(1), 0, h - c.height), (c.transpose(0).transpose(1), w - c.width, h - c.height)): im.alpha_composite(f, (x, y))
    hole = Image.new('L', im.size, 255); hole.paste(0, (m, m, w - m, h - m)); im.putalpha(Image.composite(im.getchannel('A'), Image.new('L', im.size), hole)); return im
job('tranh/frame-p')(lambda: frame(700, 1120, 84)); job('tranh/frame-w')(lambda: frame(1100, 800, 84)); job('tranh/frame-o')(lambda: L('frames/gold-baroque-oval'))
@job('tranh/cloth')
def _():
    w, h = 760, 1140; v = np.asarray(L('backgrounds/burgundy-velvet').convert('RGB').resize((w, h))).astype(np.float32); x = np.linspace(0, 1, w)[None]; y = np.linspace(0, 1, h)[:, None]
    f = np.sin((x - .5) * 34 * (1 - .25 * y) + np.sin(y * 3) * .8) * .5 + np.sin((x - .5) * 61 + 1) * .25; amp = .25 + .75 * np.clip(y * 1.8, 0, 1); im = v * .5 + np.array([120, 18, 34]) * .5; im = im * (1 + f * amp * .55)[..., None]; low = .93 + .02 * np.sin(x * 34) + .025 * np.sin(x * 9); mask = ((y < low) & (y > .012 + .02 * np.abs(x - .5))).astype(np.float32); side = .03 * (1 - y) + .012 * np.sin(y * 14); mask *= (x > side) & (x < 1 - side)
    o = Image.fromarray(np.dstack([im, cv2.GaussianBlur(mask, (0, 0), 1) * 255]).clip(0, 255).astype(np.uint8)); fr = ''.join(f'<path d="M{i} {(.925 + .02 * math.sin(i / w * 34) + .025 * math.sin(i / w * 9)) * h:.0f}v{48 + 6 * (i % 3)}" stroke="{"#f0cf86" if i % 8 else "#b98335"}" stroke-width="3"/>' for i in range(20, w - 18, 4)); q = svg(w, h, fr); q.alpha_composite(o); return shadow(q, 14, 18, .5, (5, 8, 16), 0)
job('tranh/flowers')(lambda: oil(fit(L('hoa-kho-nau/goc-duoi').transpose(0), 700), 7, 2))
@job('tranh/lake')
def _():
    w, h = 900, 1100; y = np.linspace(0, 1, h)[:, None]; x = np.linspace(0, 1, w)[None]; ho = .5
    def gr(st, t): return np.stack([np.interp(t, [s[0] for s in st], [s[1][k] for s in st]) for k in range(3)], -1)
    sky = gr([(0, (24, 44, 78)), (.22, (76, 78, 116)), (.36, (196, 122, 110)), (.46, (246, 186, 118)), (.5, (255, 224, 160))], np.repeat(y, w, 1)); n = noise(w, h, 60, 9, 2); sky += (n * np.clip(1 - np.abs(y - .3) * 4, 0, 1))[..., None] * np.array([24, 14, 6]); sun = np.exp(-(((x - .6) * w / 90) ** 2 + ((y - .455) * h / 90) ** 2)); sky += sun[..., None] * np.array([90, 70, 40])
    for d, col, am, sd in ((.44, (120, 98, 128), .05, 3), (.47, (72, 74, 104), .045, 5), (.488, (38, 54, 74), .03, 9)): rid = d - am * (np.interp(x[0], np.linspace(0, 1, 14), np.random.default_rng(sd).random(14))) - .008 * noise(w, 1, 6, 1, sd)[0]; sky = np.where((y > rid[None])[..., None], np.array(col, np.float32), sky)
    m = int(h * ho); ref = sky[:m][::-1]; ref = cv2.resize(ref, (w, h - m)); wob = (noise(w, h - m, 30, 1.4, 7) * 9 * np.linspace(.3, 2, h - m)[:, None]).astype(np.float32); X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h - m, dtype=np.float32)); ref = cv2.remap(ref.astype(np.float32), X + wob * 2, np.clip(Y + wob, 0, h - m - 1), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) * .8 + np.array([8, 16, 30]); im = np.vstack([sky[:m], ref]); g = noise(w, h, 26, 1.2, 12); im += (np.clip(g - 1, 0, 2) * (y > ho) * np.exp(-((x - .6) / .14) ** 2))[..., None] * np.array([80, 60, 30])
    o = oil(Image.fromarray(im.clip(0, 255).astype(np.uint8)), 9, 2); a = np.asarray(o.convert('RGB')).astype(np.float32); e = noise(w, h, 9, 1.6, 21); a += (e - np.roll(e, 2, 0))[..., None] * 9; return Image.fromarray(a.clip(0, 255).astype(np.uint8))
def paint(op):
    wd = '<linearGradient id="w" x2="0" y2="1"><stop stop-color="#b07a44"/><stop offset=".5" stop-color="#8d5a2b"/><stop offset="1" stop-color="#6d4220"/></linearGradient>'; gr = ''.join(f'<path d="M50 {y}Q300 {y + R.randint(-9, 9)} 710 {y + R.randint(-5, 5)}" stroke="#5a3417" stroke-opacity=".35" stroke-width="{R.choice((1.5, 2.5))}" fill="none"/>' for y in range(424, 690, 16)); y0 = 400
    lid = '<path d="M70 392L100 60H660L690 392Z" fill="#7b4c24" stroke="#4a2a10" stroke-width="5"/><path d="M104 372L128 86H632L656 372Z" fill="#efe0c0"/><rect x="214" y="96" width="332" height="330" fill="#fffaf0" stroke="#c9a45c" stroke-width="4"/>' if op else '<path d="M50 400L84 260H676L710 400Z" fill="url(#w)" stroke="#4a2a10" stroke-width="5"/><path d="M96 300H664M88 340H672" stroke="#5a3417" stroke-opacity=".4" stroke-width="2.5"/>'
    tubes = ''.join(f'<g transform="translate({96 + i * 84} 330) rotate({(-14, 8, -5, 12, -9, 6, -12)[i]} 30 60)"><rect width="52" height="110" rx="8" fill="#e9e6df" stroke="#a9a49a" stroke-width="2"/><rect y="26" width="52" height="44" fill="{c}"/><rect x="14" y="-22" width="24" height="24" rx="4" fill="#2b2b2b"/></g>' for i, c in enumerate(('#17304a', '#a67a35', '#8e2a2a', '#4f6b3f', '#d98a3d', '#6d4a7a', '#e6c65a')) if op and i not in (2, 3, 4)) if op else ''
    b = f'{lid}{tubes}<rect x="50" y="{y0}" width="660" height="300" rx="10" fill="url(#w)" stroke="#4a2a10" stroke-width="5"/>{gr}' + ''.join(f'<path d="{d}" fill="url(#g)" stroke="#7a4c17" stroke-width="2.5"/>' for d in ('M50 400h70l-70 70z', 'M710 400h-70l70 70z', 'M50 700v-70l70 70z', 'M710 700v-70l-70 70z')) + '<rect x="336" y="384" width="88" height="70" rx="8" fill="url(#g)" stroke="#7a4c17" stroke-width="3"/><circle cx="380" cy="424" r="10" fill="#4a2a10"/><rect x="250" y="520" width="260" height="96" rx="4" fill="#fbf2dd" stroke="#c9a45c" stroke-width="4"/><path d="M292 556H468M322 582H438" stroke="#a67a35" stroke-width="5"/><path d="M130 520c30-26 60 10 90-12M520 600c40 20 60-20 110 4" stroke="#c9a45c" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M150 616c40 14 50-16 86-2" stroke="#2f5674" stroke-width="13" stroke-linecap="round" fill="none"/>'
    return shadow(svg(760, 710, b, wd), 12, 12, .35)
job('tranh/box-closed')(lambda: paint(0)); job('tranh/box-open')(lambda: paint(1))
@job('lua/shell-open')
def _():
    s = L('lua/shell-closed'); o = Image.new('RGBA', (760, 1000)); o.alpha_composite(s, (0, 0)); c = shadow(fit(L('frames/ivory-deckle-card'), 380, 460), 6, 8, .25); o.alpha_composite(c, (164, 220)); f = s.transpose(1).crop((0, 0, 760, 420)); o.alpha_composite(f.resize((760, 400)), (0, 560)); return o.crop(o.getbbox())

# ---------------------------------------------------------------- buu (bưu ảnh)
@job('buu/dau')
def _():   # dấu bưu điện
    c = '#8f2f26'; b = f'<g fill="none" stroke="{c}" stroke-width="5"><circle cx="170" cy="170" r="140"/><circle cx="170" cy="170" r="98"/>' + ''.join(f'<path d="M318 {90 + i * 40}q38 -26 76 0t76 0t76 0t76 0"/>' for i in range(5)) + '</g>'
    b += f'<defs><path id="a" d="M52 170A118 118 0 0 1 288 170"/><path id="d" d="M60 170A110 110 0 0 0 280 170"/></defs><g fill="{c}" font-family="DejaVu Sans" font-weight="700" text-anchor="middle"><text font-size="24" letter-spacing="3"><textPath href="#a" startOffset="50%">BƯU ĐIỆN TÌNH YÊU</textPath></text><text font-size="20" letter-spacing="3" dy="10"><textPath href="#d" startOffset="50%">GỬI TỚI BẠN</textPath></text><text x="170" y="162" font-size="30">♥</text><text x="170" y="200" font-size="22">CƯỚI</text></g>'
    im = svg(630, 340, b); a = np.asarray(im).copy(); n = noise(630, 340, 2.2, 2.2, 5); a[..., 3] = (a[..., 3] * np.clip(1.15 - np.clip(n - .5, 0, 1.4) * .7, .12, 1)).astype(np.uint8); return Image.fromarray(a)
@job('buu/pho')
def _():   # nét vẽ: cầu Long Biên, tháp Rùa, nhà phố
    c = '#7a5a44'; o = [f'<path d="M0 372H1400" stroke-width="3"/>']
    for k in range(4):
        x = 20 + k * 170; o.append(f'<path d="M{x} 316H{x + 170}M{x} 328H{x + 170}M{x} 316L{x + 34} 262H{x + 136}L{x + 170} 316M{x + 34} 262L{x + 51} 316L{x + 68} 262L{x + 85} 316L{x + 102} 262L{x + 119} 316L{x + 136} 262M{x + 34} 262V316M{x + 68} 262V316M{x + 102} 262V316M{x + 136} 262V316"/><path d="M{x + 158} 328V372M{x + 178} 328V372M{x + 152} 372L{x + 158} 340H{x + 178}L{x + 184} 372"/>')
    X = 850; o.append(f'<path d="M{X - 100} 372Q{X} 338 {X + 100} 372M{X - 46} 354V300H{X + 46}V354M{X - 54} 300H{X + 54}M{X - 36} 300V262H{X + 36}V300M{X - 44} 262H{X + 44}M{X - 24} 262V232H{X + 24}V262M{X - 38} 234Q{X - 26} 214 {X} 200Q{X + 26} 214 {X + 38} 234ZM{X} 200V186"/>' + ''.join(f'<path d="M{X + d - 8} {y}v-{h}a8 8 0 0 1 16 0v{h}"/>' for y, h, ds in ((354, 26, (-28, 0, 28)), (298, 16, (-20, 0, 20)), (260, 10, (-10, 10))) for d in ds) + f'<path d="M{X + 58} 356q22 -46 58 -44M{X + 74} 352q-6 -40 -28 -52M{X + 62} 356q40 -20 60 -4"/>')
    x = 1010
    for w, h in ((56, 120), (46, 164), (60, 138), (50, 182), (58, 126), (52, 156), (60, 112)):
        t = 372 - h; o.append(f'<path d="M{x} 372V{t}H{x + w}V372M{x - 4} {t}H{x + w + 4}M{x + 6} {t}L{x + w / 2} {t - 22}L{x + w - 6} {t}"/>' + ''.join(f'<path d="M{x + 10} {y}h{w / 2 - 14}v24h-{w / 2 - 14}zM{x + w / 2 + 4} {y}h{w / 2 - 14}v24h-{w / 2 - 14}z"/>' for y in range(int(t) + 16, 350, 40))); x += w
    o.append('<path d="M120 120q20 -14 30 0q14 -14 32 0M200 90q14 -10 22 0q10 -10 24 0M700 130q16 -12 26 0q12 -12 28 0" /><path d="M560 390h120M300 398h90M760 402h180M1040 396h140" stroke-width="2"/>')
    return svg(1400, 410, f'<g fill="none" stroke="{c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">{"".join(o)}</g>')
@job('buu/may')
def _(): return svg(900, 220, '<path d="M10 190C200 40 380 30 470 110S640 200 690 110S800 20 850 40" fill="none" stroke="#8f2f26" stroke-width="4" stroke-dasharray="14 12" stroke-linecap="round"/><g transform="translate(836 40) rotate(-18)" fill="#8f2f26"><path d="M-34 0L34 -16L6 22L-4 8L-16 16L-14 4Z"/></g>')

# ---------------------------------------------------------------- do (giấy dó, tranh khắc gỗ)
def torn(w, h, seed, top=1, bot=1, amp=16):   # mép giấy xé: 2 lớp, lớp dưới sáng hơn
    r = noise(w, 1, 30, 1, seed)[0] * amp * .5 + noise(w, 1, 6, 1, seed + 1)[0] * amp * .22 + noise(w, 1, 1.4, 1, seed + 2)[0] * amp * .08; q = noise(w, 1, 26, 1, seed + 3)[0] * amp * .5 + noise(w, 1, 5, 1, seed + 4)[0] * amp * .24; y = np.arange(h)[:, None]; t = (amp * 1.3 + r) if top else np.full(w, -9.); b = (h - amp * 1.3 + q) if bot else np.full(w, h + 9.); d = np.minimum(y - t[None], b[None] - y); return d
@job('do/giay')
def _():
    w, h = 900, 1350; im = np.array([238, 224, 196], np.float32)[None, None] * (1 + .03 * noise(w, h, 50, 40, 2) + .018 * noise(w, h, 1.2, 1.2, 3))[..., None]; im = im.clip(0, 255).astype(np.uint8).copy(); r = np.random.default_rng(5)
    for _ in range(900):
        x, y = r.integers(0, w), r.integers(0, h); a = r.random() * 6.3; l = r.integers(12, 70); k = r.normal() * .5; pts = np.array([[x + math.cos(a + k * t) * l * t, y + math.sin(a + k * t) * l * t] for t in np.linspace(0, 1, 9)], np.int32); c = (206, 184, 146) if r.random() < .6 else (250, 242, 224); cv2.polylines(im, [pts], False, c, 1, cv2.LINE_AA)
    for _ in range(420): cv2.circle(im, (int(r.integers(0, w)), int(r.integers(0, h))), int(r.integers(1, 3)), (252, 247, 236) if r.random() < .7 else (176, 148, 108), -1, cv2.LINE_AA)
    return Image.fromarray(im)
job('do/page')(page('do/giay'))
def sheet(w, h, col, seed, top=1, bot=1, amp=16):
    d = torn(w, h, seed, top, bot, amp); tex_ = (1 + .03 * noise(w, h, 40, 30, seed + 7) + .03 * noise(w, h, 1.3, 1.3, seed + 8))[..., None]; core = np.clip((d - 7 - 3 * noise(w, h, 9, 5, seed + 9)) / 1.4, 0, 1)[..., None]; im = (np.array(col, np.float32) * tex_) * core + np.array([252, 246, 233]) * (1 - core); a = np.clip(d / 1.3, 0, 1); return Image.fromarray(np.dstack([im, a * 255]).clip(0, 255).astype(np.uint8))
job('do/xe-cham')(lambda: shadow(sheet(1200, 420, (38, 58, 88), 11), 8, 8, .3, pad=14)); job('do/xe-son')(lambda: shadow(sheet(1200, 420, (178, 62, 38), 21), 8, 8, .3, pad=14)); job('do/xe-diep')(lambda: shadow(sheet(1200, 420, (250, 243, 226), 31), 8, 8, .3, pad=14)); job('do/xe-vang')(lambda: shadow(sheet(1200, 420, (226, 170, 72), 41), 8, 8, .3, pad=14))
@job('do/niem')
def _(): return shadow(sheet(1200, 150, (178, 62, 38), 61, amp=9), 6, 7, .35, pad=12)
def khac(body, w, h, seed):   # bản khắc gỗ: mực loang không đều
    im = svg(w, h, body); a = np.asarray(im).copy(); n = noise(w, h, 1.6, 1.6, seed) * .5 + noise(w, h, 14, 9, seed + 1) * .6; a[..., 3] = (a[..., 3] * np.clip(1.25 - np.clip(n - .55, 0, 1.5) * .8, .1, 1)).astype(np.uint8); return Image.fromarray(a)
@job('do/uyen')
def _():   # đôi uyên ương trên sóng nước
    def vit(fx): return f'<g transform="{fx}"><path d="M60 250C40 200 80 170 130 176C170 180 190 160 192 130C180 96 212 66 246 74C284 82 292 126 270 156C300 190 300 240 262 268C210 296 96 296 60 250Z" fill="#b23e26"/><path d="M60 250C96 244 150 206 206 212C250 216 262 246 244 262C196 292 96 292 60 250Z" fill="#e2aa48"/><path d="M84 248Q150 220 214 230M106 262Q160 240 226 246" stroke="#263a58" stroke-width="7" fill="none"/><path d="M60 250C30 238 14 214 18 196C44 200 72 212 86 228Z" fill="#263a58"/><path d="M196 100C206 70 240 58 262 74C240 82 226 96 214 118Z" fill="#263a58"/><circle cx="250" cy="106" r="9" fill="#faf3e2"/><circle cx="252" cy="106" r="4.5" fill="#1c2434"/><path d="M280 104L324 116L282 128Z" fill="#e2aa48"/></g>'
    s = ''.join(f'<path d="M{-20 + (r % 2) * 40} {300 + r * 26}' + 'q20 -24 40 0t40 0' * 11 + '" stroke="#263a58" stroke-width="7" fill="none"/>' for r in range(3)); return khac(vit('translate(30 0)') + vit('translate(690 0) scale(-1 1)') + f'<path d="M360 150C340 118 300 132 316 168C324 186 344 200 360 214C376 200 396 186 404 168C420 132 380 118 360 150Z" fill="#b23e26" transform="translate(0 -96) scale(1)"/>' + s, 720, 380, 3)
@job('do/sen')
def _(): return khac(''.join(f'<path transform="rotate({a} 160 200)" d="M160 200C118 150 126 90 160 {60 + abs(a) * .3}C194 90 202 150 160 200Z" fill="{"#b23e26" if i % 2 else "#e2aa48"}" stroke="#263a58" stroke-width="6"/>' for i, a in enumerate((-70, 70, -46, 46, -23, 23, 0))) + '<path d="M40 214Q160 262 280 214Q220 286 160 286T40 214Z" fill="#3f6a4c" stroke="#263a58" stroke-width="6"/>', 320, 300, 9)
@job('do/nhat')
def _(): return khac('<circle cx="250" cy="250" r="150" fill="#b23e26"/>' + ''.join(f'<path transform="rotate({i * 15} 250 250)" d="M250 82L258 {30 if i % 2 else 48}H242Z" fill="#e2aa48"/>' for i in range(24)) + '<circle cx="250" cy="250" r="126" fill="none" stroke="#f3e6c8" stroke-width="6"/>', 500, 500, 14)

# ---------------------------------------------------------------- rap (rạp chiếu cũ)
@job('rap/ve')
def _():   # vé giấy ngà có cuống
    w, h = 1000, 460; g = '<linearGradient id="v" x2="0" y2="1"><stop stop-color="#f8ead0"/><stop offset="1" stop-color="#e6cda0"/></linearGradient>'; d = f'M30 20H{w - 30}' + ''.join(f'a14 14 0 0 0 0 28v14' for _ in range(10)) + f'H30' + ''.join('v-14a14 14 0 0 0 0 -28' for _ in range(10)) + 'Z'
    return shadow(svg(w, h, f'<path d="{d}" fill="url(#v)"/><rect x="58" y="44" width="{w - 116}" height="372" fill="none" stroke="#8a4b2a" stroke-width="4"/><rect x="68" y="54" width="{w - 136}" height="352" fill="none" stroke="#8a4b2a" stroke-width="1.6"/><path d="M752 44V416" stroke="#8a4b2a" stroke-width="4" stroke-dasharray="4 14" stroke-linecap="round"/>', g), 10, 12, .45, (0, 0, 0))
@job('rap/khung')
def _():   # khung phim cháy viền, ô giữa trống
    w, h = 1000, 760; a = Image.new('RGBA', (w, h)); n = noise(w, h, 26, 22, 4) * 10 + noise(w, h, 6, 6, 5) * 5; X, Y = np.meshgrid(np.arange(w), np.arange(h)); do = np.minimum.reduce([X - 14, w - 14 - X, Y - 14, h - 14 - Y]) + n; dx = np.maximum(np.abs(X - w / 2) - (w / 2 - 118), 0); dy = np.maximum(np.abs(Y - h / 2) - (h / 2 - 84), 0); di = np.where(np.hypot(dx, dy) == 0, -99, np.hypot(dx, dy) + n * .35 - 6)
    al = np.clip(do / 2, 0, 1) * np.clip(di / 2, 0, 1); em = np.exp(-np.abs(di) / 9) + .55 * np.exp(-np.abs(do) / 7); c = np.array([22, 15, 11]) + em[..., None] * np.array([190, 88, 26]) + noise(w, h, 1.2, 1.2, 8)[..., None] * 5; im = Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8)); ho = svg(w, h, ''.join(f'<rect x="{x}" y="{y}" width="34" height="30" rx="7" fill="#000"/>' for x in range(50, 940, 66) for y in (34, h - 64))); A = np.asarray(im).copy(); A[..., 3] = np.where(np.asarray(ho)[..., 3] > 128, 0, A[..., 3]); return Image.fromarray(A)
@job('rap/lo')
def _(): return svg(60, 720, '<rect width="60" height="720" fill="#120c08"/>' + ''.join(f'<rect x="16" y="{y}" width="28" height="22" rx="6" fill="#4a382b"/>' for y in range(9, 720, 40)))
@job('rap/may')
def _():   # máy chiếu nét khắc
    return shadow(svg(640, 520, f'<g stroke="#e9c48a" stroke-width="7" fill="#2b1d14" stroke-linejoin="round" stroke-linecap="round"><path d="M190 470L250 380H350L410 470M300 380V330"/><rect x="170" y="210" width="260" height="150" rx="14"/><path d="M430 250L540 214V350L430 316Z"/><circle cx="220" cy="120" r="92"/><circle cx="392" cy="130" r="76"/>' + ''.join(f'<circle cx="{cx + math.cos(a) * r * .55:.0f}" cy="{cy + math.sin(a) * r * .55:.0f}" r="{r * .2:.0f}"/>' for cx, cy, r in ((220, 120, 92), (392, 130, 76)) for a in [i * math.pi * 2 / 5 for i in range(5)]) + '<circle cx="220" cy="120" r="10"/><circle cx="392" cy="130" r="9"/><circle cx="240" cy="290" r="26"/><path d="M300 260H400M300 290H400M300 320H370"/></g>'), 6, 8, .5, (0, 0, 0))

# ---------------------------------------------------------------- nga (hồ thiên nga, màu nước)
def wc(w, h, col, seed, a0=.75):   # mảng màu nước: loang, viền đậm
    n = noise(w, h, 60, 40, seed) * .5 + noise(w, h, 14, 10, seed + 1) * .25; g = noise(w, h, 1.1, 1.1, seed + 2) * .05; return n, g
@job('nga/ho')
def _():
    w, h = 900, 1500; X, Y = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h)); im = np.ones((h, w, 3), np.float32) * np.array([249, 250, 251]); mul = lambda im, c, a: im * (1 - a[..., None] * (1 - np.array(c, np.float32) / 255)); wash = noise(w, h, 90, 60, 1) * .5 + .5; im = mul(im, (170, 200, 226), np.clip((.34 - Y) * 2.2 * (.6 + wash * .5), 0, .8)); im = mul(im, (250, 214, 206), np.clip(1 - np.abs(Y - .33) * 9, 0, 1) * .5 * np.clip(wash + .3, 0, 1))
    for d, c, am, sd, a in ((.37, (150, 172, 200), .10, 3, .5), (.40, (112, 146, 178), .075, 6, .62), (.425, (84, 124, 140), .05, 9, .7)):
        rid = d - am * np.abs(noise(w, 1, 70, 1, sd)[0]) * .6 - .01 * noise(w, 1, 9, 1, sd + 1)[0]; q = Y - rid[None]; m = np.clip(q * 400, 0, 1) * np.clip((d + .03 - Y) * 26, 0, 1) * (.75 + .25 * noise(w, h, 40, 24, sd)); edge = np.exp(-np.abs(q) * 260) * .25; im = mul(im, c, np.clip(m * a + edge * m, 0, 1))
    wt = np.clip((Y - .45) * 14, 0, 1); im = mul(im, (150, 190, 212), wt * np.clip(.62 - (Y - .45) * .75, .12, 1) * (.8 + .2 * noise(w, h, 120, 5, 21))); st = np.clip(noise(w, h, 70, 2.2, 23) - 1.1, 0, 1.2) * wt * np.clip(1 - (Y - .45) * 1.6, 0, 1); im = im + st[..., None] * 40; im = mul(im, (110, 158, 190), np.clip(noise(w, h, 80, 2.6, 27) - 1.0, 0, 1) * wt * np.clip(1 - (Y - .45) * 1.7, 0, 1) * .5); im *= (1 + .012 * noise(w, h, 1, 1, 30))[..., None]; return Image.fromarray(im.clip(0, 255).astype(np.uint8))
def blur_edge(im, seed):   # viền màu nước: đậm mép, loang trong
    a = np.asarray(im).astype(np.float32).copy(); w, h = im.size; al = a[..., 3] / 255; e = np.clip(cv2.GaussianBlur(al, (0, 0), 7), 0, 1); n = noise(w, h, 22, 18, seed); a[..., :3] *= (1 - .10 * np.clip(1 - e, 0, 1) * al * 2.2 + .035 * n)[..., None]; return Image.fromarray(a.clip(0, 255).astype(np.uint8))
@job('nga/nga')
def _():
    b = '<path d="M150 470C110 400 190 330 300 326C400 322 470 350 520 300C560 260 520 210 470 190C400 160 380 90 440 56C486 30 540 50 548 92C530 80 500 84 492 108C486 140 530 160 566 196C620 250 620 340 580 400C540 470 430 520 320 520C240 520 180 510 150 470Z" fill="url(#s)"/><path d="M170 452C120 420 70 330 90 250C130 300 170 310 210 318C170 280 160 230 176 190C220 260 270 290 330 300C400 312 460 350 440 410C410 470 260 500 170 452Z" fill="url(#s2)"/><path d="M196 420C160 390 130 340 124 300M250 430C214 396 200 350 196 300M310 432C280 404 262 372 252 326M372 428C352 404 336 376 326 340" stroke="#a9bfd4" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M548 92C566 96 590 112 602 130C580 132 552 126 540 112Z" fill="#e08a4a"/><path d="M548 92C540 84 524 82 514 90C522 100 534 106 542 112Z" fill="#33424f"/><circle cx="516" cy="78" r="5.5" fill="#24303a"/><path d="M190 506C260 530 460 530 560 440" stroke="#8fb0c8" stroke-width="6" fill="none" opacity=".6"/>'
    d = '<linearGradient id="s" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset=".6" stop-color="#f3f7fb"/><stop offset="1" stop-color="#bcd0e2"/></linearGradient><linearGradient id="s2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".7" stop-color="#e6eef6"/><stop offset="1" stop-color="#b6cbdf"/></linearGradient>'; i = blur_edge(svg(640, 560, b, d), 3); o = shadow(i, 0, 3, .35, (70, 110, 150), 10); return o
@job('nga/lieu')
def _():   # cành liễu rủ
    r = np.random.default_rng(8); b = ''
    for i in range(24):
        x = 20 + i * 25 + r.normal() * 10; l = 300 + 480 * math.sin(i / 23 * math.pi * .9 + .35) * (.6 + .4 * r.random()); s = r.normal() * 26; c = ('#6f9a86', '#86ad93', '#557f73', '#9dbd9d')[i % 4]; b += f'<path d="M{x:.0f} -10Q{x + s:.0f} {l * .5:.0f} {x + s * 1.6:.0f} {l:.0f}" stroke="{c}" stroke-width="2.4" fill="none"/>'
        for t in np.arange(.06, 1, .035):
            px = (1 - t) ** 2 * x + 2 * t * (1 - t) * (x + s) + t * t * (x + s * 1.6); py = t * t * l + 2 * t * (1 - t) * l * .5; sd = 1 if r.random() < .5 else -1; a = 90 - sd * (24 + r.random() * 18); L_ = 22 + 14 * r.random(); b += f'<path transform="translate({px:.1f} {py:.1f}) rotate({a:.0f})" d="M0 0Q{L_ * .5:.0f} -5 {L_:.0f} 0Q{L_ * .5:.0f} 5 0 0Z" fill="{c}" fill-opacity="{.55 + r.random() * .4:.2f}"/>'
    return blur_edge(svg(660, 820, b), 12)
@job('nga/suong')
def _(): w, h = 900, 420; X, Y = np.meshgrid(np.linspace(-1, 1, w), np.linspace(-1, 1, h)); m = np.clip(1.1 - X ** 2 - (Y * 1.15) ** 2 + .28 * noise(w, h, 60, 30, 3), 0, 1) ** 1.4 * np.clip((1 - np.abs(X)) * 6, 0, 1) * np.clip((1 - np.abs(Y)) * 5, 0, 1); return Image.fromarray(np.dstack([np.full((h, w, 3), 252.), m * 245]).astype(np.uint8))
@job('nga/coc')
def _():   # lau sậy + lá súng ở mép dưới
    r = np.random.default_rng(4); b = ''
    for i in range(46):
        x = r.random() * 330 if i % 2 else 900 - r.random() * 330; l = 120 + r.random() * 230; s = r.normal() * 60; c = ('#5f8a7a', '#7fa58c', '#94b48e', '#4c7568')[i % 4]; b += f'<path d="M{x:.0f} 420Q{x + s * .3:.0f} {420 - l * .6:.0f} {x + s:.0f} {420 - l:.0f}Q{x + s * .3 + 7:.0f} {420 - l * .55:.0f} {x + 10:.0f} 420Z" fill="{c}" fill-opacity="{.6 + r.random() * .35:.2f}"/>' + (f'<rect x="{x + s - 5:.0f}" y="{420 - l - 34:.0f}" width="10" height="44" rx="5" fill="#94672c"/>' if i % 9 == 0 else '')
    return blur_edge(svg(900, 420, b), 5)

# ================================================================ ĐỢT 4
def facet(outer, inner, cols, seed, w, h, extra=''):   # vành pha lê: các mặt cắt giữa hai đa giác
    r = random.Random(seed); n = len(outer); b = ''
    for i in range(n):
        o1, o2, i1, i2 = outer[i], outer[(i + 1) % n], inner[i], inner[(i + 1) % n]; m = ((o1[0] + o2[0] + i1[0] + i2[0]) / 4 + r.uniform(-7, 7), (o1[1] + o2[1] + i1[1] + i2[1]) / 4 + r.uniform(-7, 7))
        for t in ((o1, o2, m), (o2, i2, m), (i2, i1, m), (i1, o1, m)): b += f'<path d="{P(t)}Z" fill="{r.choice(cols)}" fill-opacity="{r.uniform(.55, .95):.2f}" stroke="#fff" stroke-opacity=".85" stroke-width="1.6" stroke-linejoin="round"/>'
    return svg(w, h, b + extra)
ICE = ['#ffffff', '#e8f4fb', '#cfe6f3', '#aecfe4', '#8fb8d6', '#dfe3f6', '#f3e9f7', '#bfe3e6']
def ring(cx, cy, rx, ry, n, a0=0): return [(cx + math.cos(a0 + i * 2 * math.pi / n) * rx, cy + math.sin(a0 + i * 2 * math.pi / n) * ry) for i in range(n)]
job('bt/khung-o')(lambda: shadow(facet(ring(400, 520, 380, 500, 26), ring(400, 520, 312, 428, 26), ICE, 3, 800, 1040), 6, 9, .35, (60, 100, 140), 12))
@job('bt/khung-d')
def _():
    q = lambda m: [(m + 110, m), (400, m), (690 - m, m), (800 - m, m + 110), (800 - m, 500), (800 - m, 890 - m), (690 - m, 1000 - m), (400, 1000 - m), (m + 110, 1000 - m), (m, 890 - m), (m, 500), (m, m + 110)]; return shadow(facet(q(8), [(x + (400 - x) * .13, y + (500 - y) * .105) for x, y in q(8)], ICE, 5, 800, 1000), 6, 9, .35, (60, 100, 140), 12)
@job('bt/hoa')
def _():
    r = random.Random(2); b = ''
    for k, (n, l, wd_) in enumerate(((9, 230, 62), (8, 165, 52), (6, 100, 40))):
        for i in range(n):
            a = i * 360 / n + k * 17; b += f'<g transform="rotate({a} 260 260)"><path d="M260 260L{260 - wd_} {260 - l * .55}L260 {260 - l}Z" fill="{r.choice(ICE[:4])}" fill-opacity=".85" stroke="#fff" stroke-width="2"/><path d="M260 260L{260 + wd_} {260 - l * .55}L260 {260 - l}Z" fill="{r.choice(ICE[2:])}" fill-opacity=".85" stroke="#fff" stroke-width="2"/></g>'
    return shadow(svg(520, 520, b + '<circle cx="260" cy="260" r="20" fill="#fff"/><circle cx="260" cy="260" r="11" fill="#cfe6f3"/>'), 5, 8, .35, (60, 100, 140), 8)
@job('bt/den')
def _():
    r = random.Random(6); b = '<g fill="none" stroke="#9db9cf" stroke-width="5"><path d="M400 0V120M400 120Q240 130 150 250M400 120Q560 130 650 250M400 120Q330 160 290 280M400 120Q470 160 510 280"/></g>'
    def drop(x, y, s): return f'<path d="M{x} {y}L{x - 9 * s} {y + 20 * s}L{x} {y + 38 * s}L{x + 9 * s} {y + 20 * s}Z" fill="{r.choice(ICE)}" stroke="#fff" stroke-width="1.5"/><path d="M{x} {y}L{x} {y + 38 * s}M{x - 9 * s} {y + 20 * s}H{x + 9 * s}" stroke="#8fb8d6" stroke-width="1" opacity=".7"/>'
    for x, y in ((150, 250), (290, 280), (400, 300), (510, 280), (650, 250)): b += f'<path d="M{x - 26} {y}H{x + 26}L{x + 16} {y + 16}H{x - 16}Z" fill="#dcebf5" stroke="#9db9cf" stroke-width="2"/><rect x="{x - 7}" y="{y - 52}" width="14" height="52" fill="#fff" stroke="#c5d8e6"/><path d="M{x} {y - 84}C{x + 14} {y - 66} {x + 9} {y - 54} {x} {y - 52}C{x - 9} {y - 54} {x - 14} {y - 66} {x} {y - 84}Z" fill="#ffe9b8"/>'
    for i in range(33):
        t = i / 32; x = 120 + 560 * t; y = 262 + 150 * math.sin(math.pi * t)
        for k in range(1 + int(4 * math.sin(math.pi * t))): b += drop(x, y + k * 34 - 60 * math.sin(math.pi * t), .8)
    return shadow(svg(800, 560, b + drop(400, 430, 2.4)), 4, 8, .3, (60, 100, 140), 8)
@job('bt/bg')
def _():
    w, h = 900, 1350; r = np.random.default_rng(4); im = np.ones((h, w, 3), np.float32) * np.array([232, 242, 249]); Y, X = np.mgrid[:h, :w]
    for _ in range(26):   # các mặt phẳng khúc xạ lớn
        a = r.random() * 6.3; d = (X - r.integers(0, w)) * math.cos(a) + (Y - r.integers(0, h)) * math.sin(a); im += (d > 0)[..., None] * (r.random() - .5) * np.array([13, 9, 7]) + (np.exp(-np.abs(d) / 2.2) * 10)[..., None]
    return Image.fromarray(im.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
job('bt/page')(page('bt/bg'))

job('rv/mep')(lambda: shadow(sheet(1200, 190, (250, 243, 232), 71, amp=13), 5, 7, .3, pad=12)); job('rv/mep-do')(lambda: shadow(sheet(1200, 190, (92, 22, 34), 81, amp=13), 5, 7, .35, pad=12))

@job('mn/man')
def _():   # màn nhung kéo lên: nếp đứng, đáy lượn vỏ sò, tua vàng
    w, h = 1100, 1300; x = np.arange(w); X, Y = np.meshgrid(x, np.arange(h)); n = 5; s = w / n; low = h * .86 + 70 * np.abs(np.sin(math.pi * x / s)); u = (X % s) / s; f = np.sin(X / 13.5 + np.sin(Y / 150) * .7) * .5 + np.sin(X / 7.1 + 1) * .2 + np.sin(X / 41.) * .3; cur = np.clip((Y - h * .55) / (h * .35), 0, 1); f = f * (1 - cur * .5) + np.sin((Y - 210 * np.sin(math.pi * u)) / 17.) * .5 * cur
    c = np.array([126, 14, 26], np.float32) * (1 + .62 * f)[..., None] + np.clip(f - .55, 0, 1)[..., None] * 60; al = np.clip(low[None] - Y, 0, 1); o = Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8)); t = ''.join(f'<path d="M{i} {low[i] - 8:.0f}v{54 + 5 * (i % 3)}" stroke="{("#f3d58c", "#c98f38", "#e9c26d")[i // 5 % 3]}" stroke-width="3.6"/>' for i in range(2, w, 5)); q = svg(w, h, t + '<path d="' + P([(i, low[i] - 6) for i in range(0, w, 6)]) + '" fill="none" stroke="#e9c26d" stroke-width="16"/><path d="' + P([(i, low[i] - 6) for i in range(0, w, 6)]) + '" fill="none" stroke="#8a5a1e" stroke-width="3" stroke-dasharray="5 7"/>'); o.alpha_composite(q); return o
@job('mn/nen')
def _():   # giá nến ba nhánh
    b = f'<g {GS} stroke-width="13"><path d="M300 330V640M300 470C220 470 120 460 110 330M300 470C380 470 480 460 490 330"/></g><g fill="url(#g)" stroke="#7a4c17" stroke-width="3"><path d="M210 700Q300 640 390 700L410 726H190Z"/><circle cx="300" cy="560" r="22"/><circle cx="300" cy="470" r="26"/><path d="M262 330H338L322 356H278ZM72 330H148L132 356H88ZM452 330H528L512 356H468Z"/></g>'
    for x, t in ((300, 150), (110, 200), (490, 180)): b += f'<rect x="{x - 19}" y="{t}" width="38" height="{330 - t}" fill="url(#c)"/><path d="M{x} {t}v-16" stroke="#3a2210" stroke-width="4"/><path d="M{x} {t - 86}C{x + 24} {t - 50} {x + 17} {t - 14} {x} {t - 10}C{x - 17} {t - 14} {x - 24} {t - 50} {x} {t - 86}Z" fill="url(#f)"/>'
    return shadow(gsvg(600, 740, b, '<linearGradient id="c"><stop stop-color="#e9d9b8"/><stop offset=".4" stop-color="#fffaf0"/><stop offset="1" stop-color="#d3bd92"/></linearGradient><radialGradient id="f" cy=".7"><stop stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffd56a"/><stop offset="1" stop-color="#ff9a2e" stop-opacity=".75"/></radialGradient>'), 6, 9, .4, (20, 0, 0), 10)

@job('kv/cong')
def _():   # một cánh cổng sắt uốn, khớp bản lề bên trái
    c = '#20281f'; cu = lambda x, y, s, f: f'<path d="M{x} {y}c{f * 60 * s} {-10 * s} {f * 78 * s} {60 * s} {f * 34 * s} {74 * s}c{-f * 34 * s} {8 * s} {-f * 44 * s} {-34 * s} {-f * 14 * s} {-40 * s}c{f * 18 * s} {-2 * s} {f * 22 * s} {18 * s} {f * 8 * s} {22 * s}"/>'
    b = '<path d="M20 1390V250Q30 190 160 150T480 20V1390M20 1390H480M20 1180H480M20 640H480" stroke-width="16"/>' + ''.join(f'<path d="M{x} {1390}V{262 - (x - 20) * .5 + (18 if x < 200 else -10)}" stroke-width="7"/>' for x in range(78, 470, 57)) + '<g stroke-width="8">' + ''.join(cu(x, 700, 1.1, f) + cu(x, 1000, -1.1, f) for x, f in ((130, 1), (130, -1), (365, 1), (365, -1))) + ''.join(cu(x, 1210, 1, f) for x, f in ((130, 1), (130, -1), (365, 1), (365, -1))) + '</g><g fill="#20281f" stroke="none">' + ''.join(f'<path d="M{x} {248 - (x - 20) * .5 - 26 + (18 if x < 200 else -10)}l-10 26 10 14 10-14z"/>' for x in range(78, 470, 57)) + ''.join(f'<path transform="translate({x} {y}) rotate({a})" d="M0 0C14 -16 40 -16 56 0C40 16 14 16 0 0Z"/>' for x, y, a in ((250, 850, 45), (250, 850, 135), (250, 850, 225), (250, 850, 315), (250, 850, 0), (250, 850, 90), (250, 850, 180), (250, 850, 270))) + '</g>'
    return shadow(svg(500, 1410, f'<g fill="none" stroke="{c}" stroke-linecap="round">{b}</g><g fill="none" stroke="#8f8a5a" stroke-opacity=".55" stroke-width="2" transform="translate(-3 -3)"><path d="M20 1390V250Q30 190 160 150T480 20V1390M20 1180H480M20 640H480"/></g>'), 6, 8, .4, (0, 0, 0), 0)
def la(x, y, a, l, w, c, o=1): return f'<path transform="translate({x:.0f} {y:.0f}) rotate({a:.0f})" d="M0 0C{l * .25:.0f} {-w:.0f} {l * .75:.0f} {-w * .9:.0f} {l:.0f} 0C{l * .75:.0f} {w * .9:.0f} {l * .25:.0f} {w:.0f} 0 0Z" fill="{c}" fill-opacity="{o}"/>'
@job('kv/la')
def _():   # dải lá xanh thẫm ở mép trên
    r = random.Random(9); b = ''
    for k, cs in enumerate((('#16301f', '#1d3b26'), ('#27492f', '#2f5638'), ('#3f6b45', '#527d50'))):
        for i in range(74): x = r.uniform(-30, 1230); m = 1 - abs(x - 600) / 600; y = r.uniform(-20, 210 - 120 * m - k * 34); b += la(x, y, r.uniform(30, 150), r.uniform(70, 130), r.uniform(15, 26), r.choice(cs)) + ''
        b += f'<rect y="-6" width="1200" height="{44 - k * 10}" fill="{cs[0]}"/>' if k == 0 else ''
    return shadow(svg(1200, 330, b), 8, 10, .35, (5, 15, 8), 0)
@job('kv/tra')
def _():   # hoa trà trắng nhiều lớp cánh
    b = ''.join(la(300, 300, a, 285, 58, c) for a, c in ((18, '#27492f'), (150, '#2f5638'), (262, '#1d3b26'), (205, '#3f6b45')))
    for k, (n, rr, q) in enumerate(((8, 205, 98), (8, 160, 82), (7, 116, 64), (5, 72, 46), (4, 38, 30))):
        for i in range(n): a = i * 360 / n + k * 23; b += f'<g transform="rotate({a} 300 300)"><path d="M300 300C{300 - q} {300 - rr * .35} {300 - q * .9} {300 - rr} 300 {300 - rr * .94}C{300 + q * .9} {300 - rr} {300 + q} {300 - rr * .35} 300 300Z" fill="url(#t)" stroke="#d9d3bd" stroke-width="1.6"/></g>'
    b += ''.join(f'<circle cx="{300 + math.cos(i) * 15:.0f}" cy="{300 + math.sin(i) * 15:.0f}" r="5" fill="#e2b84e"/>' for i in range(7)); return shadow(svg(600, 600, b, '<radialGradient id="t" gradientUnits="userSpaceOnUse" cx="300" cy="300" r="205"><stop stop-color="#d9d6bd"/><stop offset=".35" stop-color="#f3f0e2"/><stop offset="1" stop-color="#ffffff"/></radialGradient>'), 6, 9, .35, (5, 15, 8), 6)
@job('kv/bong')
def _():   # bóng lá đổ, mờ
    r = random.Random(3); b = ''
    for s in range(9):
        x0, y0, a0 = r.uniform(300, 900), r.uniform(-60, 260), r.uniform(100, 170); 
        for t in range(14): x, y = x0 + math.cos(math.radians(a0)) * t * 46, y0 + math.sin(math.radians(a0)) * t * 46; b += la(x, y, a0 + 48, 96 - t * 3, 17, '#000') + la(x, y, a0 - 48, 96 - t * 3, 17, '#000')
    i = svg(900, 900, b); a = np.asarray(i.getchannel('A').filter(ImageFilter.GaussianBlur(7))).astype(np.float32) * .42; e = np.linspace(-1, 1, 900); f = np.clip((1 - np.abs(e)) * 5, 0, 1); a = a * f[None] * f[:, None]; return Image.fromarray(np.dstack([np.full((900, 900, 3), (62, 58, 44)), a]).astype(np.uint8))

@job('nt/nen')
def _():   # cụm nến trắng (chưa có lửa, lửa vẽ bằng CSS)
    b = ''
    for x, t, w in ((90, 210, 74), (196, 90, 86), (310, 260, 70), (404, 160, 80)): b += f'<path d="M{x - w / 2} {t + 10}Q{x} {t - 8} {x + w / 2} {t + 10}V600H{x - w / 2}Z" fill="url(#c{x})"/><ellipse cx="{x}" cy="{t + 9}" rx="{w / 2}" ry="10" fill="#fffdf5" stroke="#e6dcc6"/><path d="M{x} {t + 8}v-22" stroke="#4a3a28" stroke-width="4"/><path d="M{x - w / 2} {t + 14}q6 46 12 0t14 10 8 34 9 -34" fill="#fffef8" opacity=".9"/>'
    d = ''.join(f'<linearGradient id="c{x}"><stop stop-color="#e2d5bb"/><stop offset=".35" stop-color="#fffdf6"/><stop offset="1" stop-color="#cdbd9c"/></linearGradient>' for x in (90, 196, 310, 404)); return shadow(svg(470, 600, b, d), 6, 9, .3, (30, 20, 10), 8)
@job('nt/sach')
def _():
    b = '<path d="M30 70H870V640H30Z" fill="#7a5a3a"/><path d="M450 60C330 20 160 24 44 50V616C160 592 330 590 450 628Z" fill="url(#l)"/><path d="M450 60C570 20 740 24 856 50V616C740 592 570 590 450 628Z" fill="url(#r)"/>' + ''.join(f'<path d="M450 {628 + i * 3}C330 {590 + i * 3} 160 {592 + i * 3} 44 {616 + i * 3}M450 {628 + i * 3}C570 {590 + i * 3} 740 {592 + i * 3} 856 {616 + i * 3}" stroke="#d6c8a8" fill="none" stroke-width="1.4"/>' for i in range(6)) + '<g fill="none" stroke="#c9a45c" stroke-width="2.5"><path d="M420 92C330 60 180 62 76 84V584C180 564 330 562 420 590ZM480 92C570 60 720 62 824 84V584C720 564 570 562 480 590Z"/></g>'
    return shadow(svg(900, 680, b, '<linearGradient id="l"><stop stop-color="#fdf8ea"/><stop offset=".82" stop-color="#f7efdb"/><stop offset="1" stop-color="#cdbd9a"/></linearGradient><linearGradient id="r"><stop stop-color="#cdbd9a"/><stop offset=".18" stop-color="#f7efdb"/><stop offset="1" stop-color="#fdf8ea"/></linearGradient>'), 12, 14, .4, (20, 12, 4))

@job('dh/den')
def _():   # đèn trời
    return shadow(svg(300, 400, '<path d="M60 40Q150 -10 240 40C284 130 262 260 222 340H78C38 260 16 130 60 40Z" fill="url(#d)"/><path d="M150 14V340M104 22C74 120 84 240 112 340M196 22C226 120 216 240 188 340" stroke="#c2541c" stroke-opacity=".4" stroke-width="3" fill="none"/><path d="M78 340H222L214 356H86Z" fill="#8a3a14"/><ellipse cx="150" cy="348" rx="26" ry="9" fill="#fff6c8"/><text x="150" y="215" text-anchor="middle" font-size="104" font-family="serif" fill="#9c2a14" fill-opacity=".72">囍</text>', '<radialGradient id="d" cy=".88" r=".95"><stop stop-color="#fff3b0"/><stop offset=".32" stop-color="#ffc45e"/><stop offset=".72" stop-color="#ee7a2c"/><stop offset="1" stop-color="#b8401c"/></radialGradient>'), 0, 22, .8, (255, 150, 50), 34)
@job('dh/pho')
def _():   # mái ngói phố cổ, cửa sổ sáng đèn
    r = random.Random(5); b = ''; x = -30
    while x < 1230:
        w = r.choice((130, 160, 190)); h_ = r.choice((120, 160, 200)); y = 420 - h_; b += f'<path d="M{x} 420V{y}H{x + w}V420Z" fill="{r.choice(("#2a0f12", "#331316", "#240c10"))}"/><path d="M{x - 26} {y + 8}Q{x + 6} {y - 8} {x + 30} {y - 52}H{x + w - 30}Q{x + w - 6} {y - 8} {x + w + 26} {y + 8}Z" fill="#3f171a"/>' + ''.join(f'<path d="M{x - 10 + k * 13} {y + 3}L{x + 32 + k * (w - 64) / (w / 13)} {y - 50}" stroke="#5a2424" stroke-width="2"/>' for k in range(int((w + 20) / 13)))
        for k in range(w // 48): b += f'<rect x="{x + 16 + k * 46}" y="{y + 30}" width="26" height="38" rx="3" fill="{r.choice(("#ffc766", "#f2a03c", "#5a2424"))}"/>'
        for k in range(2): lx = x + 24 + k * (w - 48); b += f'<path d="M{lx} {y + 6}v14" stroke="#c98f38" stroke-width="2"/><ellipse cx="{lx}" cy="{y + 32}" rx="11" ry="13" fill="#ff6a3a"/>'
        x += w + r.choice((-8, 6))
    return svg(1200, 420, b)

def baby(x, y, s, r):   # một bông hoa baby
    return ''.join(f'<circle cx="{x + math.cos(a) * s * .5:.1f}" cy="{y + math.sin(a) * s * .5:.1f}" r="{s * .46:.1f}" fill="#fff" stroke="#e6dccf" stroke-width=".8"/>' for a in [k * 1.257 + r.random() for k in range(5)]) + f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{s * .24:.1f}" fill="#efe2b8"/>'
def nhanh(x, y, a, l, r, dep=3):
    x2, y2 = x + math.cos(a) * l, y + math.sin(a) * l; b = f'<path d="M{x:.1f} {y:.1f}Q{(x + x2) / 2 + r.uniform(-8, 8):.1f} {(y + y2) / 2:.1f} {x2:.1f} {y2:.1f}" stroke="#9aa886" stroke-width="{.8 + dep * .5:.1f}" fill="none"/>'
    if dep == 0: return b + baby(x2, y2, r.uniform(9, 16), r)
    return b + ''.join(nhanh(x2, y2, a + d + r.uniform(-.15, .15), l * r.uniform(.55, .75), r, dep - 1) for d in ((-.55, .05, .6) if dep > 1 else (-.5, .5)))
@job('vs/tham')
def _(): r = random.Random(4); return shadow(svg(1200, 420, ''.join(nhanh(x + r.uniform(-14, 14), 430, -math.pi / 2 + r.uniform(-.35, .35), r.uniform(80, 130) * (.65 + .35 * abs(x - 600) / 600), r) for x in range(-10, 1220, 46))), 2, 4, .18, (90, 70, 50), 0)
@job('vs/day')
def _():
    r = random.Random(7); b = ''
    for x in range(20, 1190, 34): t = x / 1200; y = 20 + 130 * math.sin(math.pi * t); b += nhanh(x, y, math.pi / 2 + r.uniform(-.8, .8), r.uniform(34, 52), r, 2) + la(x, y, r.uniform(20, 160), 44, 8, '#a9b795', .9)
    return shadow(svg(1200, 330, b), 3, 5, .2, (90, 70, 50), 0)
@job('vs/vong')
def _():
    r = random.Random(8); b = '<circle cx="450" cy="450" r="300" fill="none" stroke="#a99370" stroke-width="7"/>'
    for i in range(54): a = i * math.pi * 2 / 54; x, y = 450 + math.cos(a) * 300, 450 + math.sin(a) * 300; b += la(x, y, math.degrees(a) + r.uniform(20, 120), 56, 10, r.choice(('#a9b795', '#8fa07c')), .9) + nhanh(x, y, a + r.uniform(-1.3, 1.3), r.uniform(28, 44), r, 2)
    return shadow(svg(900, 900, b), 3, 5, .2, (90, 70, 50), 0)
@job('vs/voan')
def _():   # tấm voan rủ, trong mờ
    w, h = 900, 1300; X, Y = np.meshgrid(np.linspace(0, 1, w), np.linspace(0, 1, h)); f = np.sin(X * 46 + 2.4 * np.sin(Y * 3.1) + Y * 5) * .5 + np.sin(X * 23 - Y * 4) * .35 + np.sin(X * 91 + Y * 7) * .15; a = .40 + .30 * f; a = np.clip(a, .1, .9) * np.clip(np.minimum(X, 1 - X) * 9, 0, 1) ** .8 * np.clip((1.0 - Y + .03 * np.sin(X * 19)) * 22, 0, 1); c = np.array([255, 251, 246]) - np.clip(-f, 0, 1)[..., None] * np.array([26, 30, 34]); return Image.fromarray(np.dstack([c, a * 255]).clip(0, 255).astype(np.uint8))

@job('lo/lanh')
def _():   # vải lanh ô liu, sợi dệt
    w, h = 900, 1350; a = noise(w, h, 60, .8, 3); b = noise(w, h, .8, 60, 4); X, Y = np.meshgrid(np.arange(w), np.arange(h)); wv = ((X // 3 + Y // 3) % 2) * 2 - 1; im = np.array([92, 100, 70], np.float32)[None, None] * (1 + .06 * a + .06 * b + .045 * wv + .05 * noise(w, h, 120, 120, 5))[..., None]; return Image.fromarray(cv2.GaussianBlur(im, (0, 0), .7).clip(0, 255).astype(np.uint8))
@job('lo/page')
def _(): i = np.asarray(Image.open(OUT + 'lo/lanh.webp').convert('RGB')).astype(np.float32); m = i.mean((0, 1)); return Image.fromarray(((i - m) * .75 + np.array([240, 231, 210])).clip(0, 255).astype(np.uint8))
job('lo/lanh2')(page('lo/lanh')); job('lo/page2')(page('lo/page'))
@job('nt/page')
def _(): a = np.asarray(page('backgrounds/ivory-satin')()).astype(np.float32); return Image.fromarray((a * .42 + np.array([253, 248, 238]) * .58).astype(np.uint8))
@job('lo/khung')
def _():   # khung thêu tròn bằng gỗ
    b = '<circle cx="450" cy="470" r="400" fill="none" stroke="url(#w)" stroke-width="46"/><circle cx="450" cy="470" r="377" fill="none" stroke="#7a5430" stroke-width="3"/><circle cx="450" cy="470" r="423" fill="none" stroke="#7a5430" stroke-width="3"/><circle cx="450" cy="470" r="400" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="8"/><g stroke="#7a4c17" stroke-width="3"><rect x="414" y="26" width="30" height="50" rx="5" fill="url(#g)"/><rect x="456" y="26" width="30" height="50" rx="5" fill="url(#g)"/><rect x="392" y="40" width="116" height="14" rx="7" fill="url(#g)"/><circle cx="520" cy="47" r="15" fill="url(#g)"/></g>'; return shadow(svg(900, 900, b, '<linearGradient id="w" x2="1" y2="1"><stop stop-color="#e6c18c"/><stop offset=".5" stop-color="#c2935a"/><stop offset="1" stop-color="#d9ae74"/></linearGradient>'), 10, 12, .4, (20, 20, 5), 12)
def theu(x, y, a, l, w, cs, r):   # lá thêu đâm xô
    g = f'<g transform="translate({x:.1f} {y:.1f}) rotate({a:.1f})">'; n = int(l / 3.2)
    for i in range(n): t = (i + .5) / n; q = w * math.sin(math.pi * t) ** .8; X_ = t * l; g += f'<path d="M{X_:.1f} 0L{X_ + 7:.1f} {-q:.1f}M{X_:.1f} 0L{X_ + 7:.1f} {q:.1f}" stroke="{r.choice(cs)}" stroke-width="2.7"/>'
    return g + f'<path d="M0 0H{l:.0f}" stroke="{cs[0]}" stroke-width="2.4" stroke-dasharray="9 3"/></g>'
@job('lo/canh')
def _():
    r = random.Random(12); cs = ('#5f6f3c', '#7d8c50', '#9aa86a', '#b9c48c'); c = bez([(60, 330), (240, 250), (450, 210), (680, 130), (850, 40)], 40); b = f'<path d="{P(c)}" stroke="#8a6a3e" stroke-width="5" stroke-dasharray="12 3" fill="none"/>'
    for k, i in enumerate(range(8, len(c) - 4, 11)): (x, y), (x2, y2) = c[i], c[i + 2]; a = math.degrees(math.atan2(y2 - y, x2 - x)); s = 1 if k % 2 else -1; b += theu(x, y, a + s * r.uniform(38, 56), r.uniform(92, 122), 15, cs, r)
    for x, y in ((300, 286), (520, 240), (650, 190)): b += ''.join(f'<path d="M{x - 15 + i * 3} {y - math.sqrt(max(0, 1 - ((i - 5) / 5.2) ** 2)) * 20:.1f}V{y + math.sqrt(max(0, 1 - ((i - 5) / 5.2) ** 2)) * 20:.1f}" stroke="{r.choice(("#3d3550", "#54476a", "#6c5d80"))}" stroke-width="3.2"/>' for i in range(11))
    return shadow(svg(900, 420, f'<g stroke-linecap="round" fill="none">{b}</g>'), 2, 2, .4, (20, 20, 5), 0)

def go(w, h, col, seed): n = noise(w, h, 170, 3, seed) * .5 + noise(w, h, 260, 1.1, seed + 1) * .35; X, Y = np.meshgrid(np.arange(w), np.arange(h)); g = np.sin((Y + 26 * noise(w, h, 200, 60, seed + 2)) / 9.) * .3; return Image.fromarray((np.array(col, np.float32)[None, None] * (1 + .13 * n + .10 * g)[..., None]).clip(0, 255).astype(np.uint8))
@job('hn/go')
def _():
    o = go(900, 1350, (78, 34, 30), 3); d = np.asarray(o).astype(np.float32).copy()
    for y in range(0, 1350, 225): d[y:y + 5] *= .45; d[y + 5:y + 8] *= 1.25
    return Image.fromarray(d.clip(0, 255).astype(np.uint8))
job('hn/page')(page('hn/go'))
@job('hn/ngan')
def _():   # mặt ngăn kéo gỗ mận, núm đồng
    o = go(1000, 520, (112, 44, 38), 8).convert('RGBA'); q = svg(1000, 520, '<rect x="6" y="6" width="988" height="508" rx="10" fill="none" stroke="#2c0f0d" stroke-width="12"/><rect x="52" y="52" width="896" height="416" rx="8" fill="none" stroke="#3a1512" stroke-width="7"/><rect x="60" y="60" width="880" height="400" rx="6" fill="none" stroke="#c07a5a" stroke-opacity=".45" stroke-width="3"/><ellipse cx="500" cy="372" rx="74" ry="26" fill="#2c0f0d" opacity=".5"/><path d="M410 330Q500 432 590 330" fill="none" stroke="url(#g)" stroke-width="20" stroke-linecap="round"/><circle cx="410" cy="328" r="22" fill="url(#g)" stroke="#7a4c17" stroke-width="3"/><circle cx="590" cy="328" r="22" fill="url(#g)" stroke="#7a4c17" stroke-width="3"/>'); o.alpha_composite(q); return o

@job('vo/dia')
def _():   # đĩa sứ viền lá, nhìn từ trên
    r = random.Random(2); b = '<circle cx="450" cy="450" r="430" fill="url(#s)"/><circle cx="450" cy="450" r="424" fill="none" stroke="#c9a45c" stroke-width="5"/><circle cx="450" cy="450" r="300" fill="url(#i)"/><circle cx="450" cy="450" r="300" fill="none" stroke="#d9d3c2" stroke-width="3"/>'
    for i in range(36): a = i * 10; b += f'<g transform="rotate({a} 450 450)">' + la(450, 88, 22, 52, 9, '#7d8c50', .85) + la(450, 88, -14, 46, 8, '#a3ae78', .85) + (f'<circle cx="470" cy="106" r="7" fill="#54476a" opacity=".8"/>' if i % 3 == 0 else '') + '</g>'
    return shadow(svg(900, 900, b, '<radialGradient id="s"><stop offset=".68" stop-color="#f3efe4"/><stop offset=".73" stop-color="#ffffff"/><stop offset="1" stop-color="#ece6d6"/></radialGradient><radialGradient id="i"><stop stop-color="#fffefa"/><stop offset=".9" stop-color="#f7f3e8"/><stop offset="1" stop-color="#e2dccb"/></radialGradient>'), 14, 18, .35, (50, 45, 25))
SILVER = '<linearGradient id="k"><stop stop-color="#9b8a5a"/><stop offset=".3" stop-color="#f6e6b4"/><stop offset=".6" stop-color="#c7a866"/><stop offset="1" stop-color="#8a7440"/></linearGradient>'
job('vo/nia')(lambda: shadow(svg(120, 760, '<path d="M22 20V170Q22 230 50 244L46 700Q46 740 60 740T74 700L70 244Q98 230 98 170V20H86V150H76V20H64V150H56V20H44V150H34V20Z" fill="url(#k)" stroke="#7a6536" stroke-width="1.5"/>', SILVER), 6, 6, .35, (50, 45, 25), 10)); job('vo/dao')(lambda: shadow(svg(120, 760, '<path d="M44 20Q92 60 88 330Q86 372 70 380L74 700Q74 740 60 740T46 700L44 380Z" fill="url(#k)" stroke="#7a6536" stroke-width="1.5"/>', SILVER), 6, 6, .35, (50, 45, 25), 10))
@job('vo/ban')
def _():   # khăn bàn vải thô kem, nếp gấp, bóng lá
    w, h = 900, 1350; X, Y = np.meshgrid(np.arange(w), np.arange(h)); im = np.array([233, 226, 206], np.float32)[None, None] * (1 + .025 * noise(w, h, 50, .8, 1) + .025 * noise(w, h, .8, 50, 2) + .02 * noise(w, h, 90, 90, 3) + .05 * np.exp(-np.abs(X - 450) / 5) * 1 - .06 * np.exp(-np.abs(X - 462) / 9))[..., None]; o = Image.fromarray(im.clip(0, 255).astype(np.uint8)).convert('RGBA'); s = Image.open(OUT + 'kv/bong.webp').convert('RGBA').resize((1000, 1000)); s.putalpha(s.getchannel('A').point(lambda v: int(v * .6))); o.alpha_composite(s.crop((0, 0, 900, 1000))); o.alpha_composite(s.transpose(0).crop((0, 0, 900, 650)), (0, 700)); return o.convert('RGB')
@job('vo/vai')
def _(): w, h = 900, 1350; im = np.array([239, 233, 216], np.float32)[None, None] * (1 + .02 * noise(w, h, 50, .8, 1) + .02 * noise(w, h, .8, 50, 2) + .012 * noise(w, h, 90, 90, 3))[..., None]; return Image.fromarray(im.clip(0, 255).astype(np.uint8))
job('vo/page')(page('vo/vai'))
@job('vo/canh')
def _():   # cành ô liu + chanh vàng
    r = random.Random(6); c = bez([(40, 260), (260, 220), (520, 200), (760, 130), (980, 60)], 40); b = f'<path d="{P(c)}" stroke="#7a6440" stroke-width="6" fill="none"/>'
    for k, i in enumerate(range(6, len(c) - 3, 7)): (x, y), (x2, y2) = c[i], c[i + 2]; a = math.degrees(math.atan2(y2 - y, x2 - x)); b += la(x, y, a + (1 if k % 2 else -1) * r.uniform(28, 60), r.uniform(80, 120), 13, r.choice(('#6f7f49', '#8b9962', '#a9b486', '#5d6d3c')))
    b += ''.join(f'<g transform="translate({x} {y}) rotate({a})"><path d="M-62 0C-56 -44 -16 -50 6 -48C40 -46 56 -20 74 0C56 20 40 46 6 48C-16 50 -56 44 -62 0Z" fill="url(#y)"/><path d="M-62 0l-12 -6 2 12z" fill="#6f7f49"/></g>' for x, y, a in ((330, 300, 24), (440, 330, -12))) + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="17" fill="#4a5230"/><ellipse cx="{x - 4}" cy="{y - 6}" rx="3" ry="5" fill="#a9b486"/>' for x, y in ((610, 226), (700, 196), (180, 262)))
    return shadow(svg(1020, 400, b, '<radialGradient id="y" cx=".35" cy=".3"><stop stop-color="#fff1a0"/><stop offset=".5" stop-color="#f3cd49"/><stop offset="1" stop-color="#cf9c22"/></radialGradient>'), 8, 9, .3, (50, 45, 25), 8)

@job('gt/dia')
def _(): return shadow(svg(900, 900, '<circle cx="450" cy="450" r="436" fill="url(#v)"/>' + ''.join(f'<circle cx="450" cy="450" r="{q}" fill="none" stroke="#fff" stroke-opacity="{.05 + .06 * (i % 4 == 0)}" stroke-width="1.6"/>' for i, q in enumerate(range(170, 432, 7))) + '<path d="M450 450L250 66A434 434 0 0 1 420 17ZM450 450L650 834A434 434 0 0 1 480 883Z" fill="#fff" opacity=".13"/>', '<radialGradient id="v"><stop offset=".3" stop-color="#6c4f9a"/><stop offset=".75" stop-color="#4b3478"/><stop offset="1" stop-color="#33225a"/></radialGradient>'), 10, 14, .45, (30, 15, 60), 14)
@job('gt/can')
def _(): return shadow(svg(260, 560, '<circle cx="180" cy="80" r="62" fill="#d9d0ea" stroke="#8a7bb0" stroke-width="4"/><circle cx="180" cy="80" r="34" fill="url(#g)" stroke="#8a5a18" stroke-width="3"/><path d="M180 80L170 330Q166 372 130 410L92 456" fill="none" stroke="url(#g)" stroke-width="14" stroke-linecap="round"/><path d="M104 430L62 494L92 516L134 452Z" fill="#3a2a66" stroke="#d9d0ea" stroke-width="3"/>'), 8, 8, .4, (30, 15, 60), 8)
@job('nk/cua')
def _():   # cánh cửa chớp gỗ sơn kem (bản lề trái)
    b = '<rect x="4" y="4" width="492" height="1292" fill="#efe3c8" stroke="#b99b6a" stroke-width="5"/>'
    for y0, y1 in ((60, 620), (680, 1240)):
        b += f'<rect x="58" y="{y0}" width="384" height="{y1 - y0}" fill="#cdb78c"/>' + ''.join(f'<path d="M62 {y}H438V{y + 25}H62Z" fill="url(#h)" stroke="#a98a58" stroke-width="1.4"/>' for y in range(y0 + 5, y1 - 22, 29))
    return svg(500, 1300, b + '<circle cx="466" cy="650" r="14" fill="url(#g)" stroke="#7a4c17" stroke-width="2"/>', '<linearGradient id="h" x2="0" y2="1"><stop stop-color="#fffaf0"/><stop offset=".7" stop-color="#eadbb8"/><stop offset="1" stop-color="#c2a878"/></linearGradient>')
@job('nk/tuong')
def _(): w, h = 900, 1350; n = noise(w, h, 26, 22, 5) * .6 + noise(w, h, 6, 5, 6) * .4; e = n - np.roll(n, 3, 0); e[:3] = 0; im = np.array([239, 224, 193], np.float32)[None, None] * (1 + .008 * noise(w, h, 140, 120, 7))[..., None] + e[..., None] * 9; return Image.fromarray(im.clip(0, 255).astype(np.uint8))
job('nk/page')(page('nk/tuong'))
@job('nk/nang')
def _():   # vệt nắng qua khung cửa sổ chiếu xiên
    q = ''.join(f'<path d="M{x} {y}h190v250h-190z"/>' for x in (120, 340) for y in (60, 340, 620)); i = svg(900, 1100, f'<g fill="#fff" transform="translate(60 0) skewX(-14) rotate(4 400 500)">{q}</g>'); a = np.asarray(i.getchannel('A').filter(ImageFilter.GaussianBlur(9))).astype(np.float32); return Image.fromarray(np.dstack([np.full((1100, 900, 3), (255, 236, 184)), a * .72]).astype(np.uint8))

if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); PG['p'] = b.new_page()
        for n, f in JOBS.items():
            fp = OUT + n + '.webp'
            if os.path.exists(fp) and n not in LAI: continue
            os.makedirs(os.path.dirname(fp), exist_ok=True); im = f(); im.save(fp, quality=84, method=6); print(n, im.size, os.path.getsize(fp) // 1024, 'KB')
