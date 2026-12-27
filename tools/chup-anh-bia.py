"""Chụp ảnh bìa thu nhỏ của các mẫu cho trang chủ -> assets/thumb/<id>-c.webp (màn bìa) và <id>-p.webp (đầu trang thiệp).
Trang chủ dùng ảnh này thay cho thiệp thật, vì vài chục thiệp thật chạy cùng lúc làm Safari trên iPhone sập trang.
CHẠY LẠI mỗi khi thêm mẫu hoặc sửa phần bìa của mẫu, rồi tăng THUMB_V trong assets/app.js.

  python3 -m http.server 8801            (ở thư mục gốc của repo)
  python3 tools/chup-anh-bia.py [id ...] [--fonts <thư mục có node_modules/@fontsource>]

--fonts chỉ cần khi máy không vào được Google Fonts: lấy phông từ gói npm @fontsource/<tên phông>."""
import io, os, re, sys, urllib.parse as U
from PIL import Image
from playwright.sync_api import sync_playwright
a = sys.argv[1:]; FD = None
if '--fonts' in a: i = a.index('--fonts'); FD = os.path.join(a[i + 1], 'node_modules', '@fontsource'); del a[i:i + 2]
OUT = 'assets/thumb'; os.makedirs(OUT, exist_ok=True)
CSS = {}
def css(url):
    out = []
    for f in re.findall(r'family=([^&]+)', U.unquote(url)):
        slug = f.split(':')[0].replace('+', ' ').lower().replace(' ', '-'); spec = f.split(':')[-1] if ':' in f else ''
        ws = sorted(set(re.findall(r'\b([1-9]00)\b', spec))) or ['400']; it = 'ital' in spec
        for w in ws:
            for n in [w + '.css'] + ([w + '-italic.css'] if it else []):
                p = os.path.join(FD, slug, n)
                if os.path.exists(p): out.append(open(p).read().replace('url(./files/', f'url(https://fonts.gstatic.com/{slug}/files/'))
    return '\n'.join(out)
def route(r):
    u = r.request.url
    if 'googleapis' in u: return r.fulfill(body=css(u), content_type='text/css', headers={'access-control-allow-origin': '*'})
    p = os.path.join(FD, U.urlparse(u).path.lstrip('/').split('?')[0])
    return r.fulfill(path=p, headers={'access-control-allow-origin': '*'}) if os.path.exists(p) else r.abort()
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 390, 'height': 600}, device_scale_factor=2)
    if FD: cx.route(re.compile(r'fonts\.(googleapis|gstatic)\.com'), route)
    cx.route(re.compile(r'vietqr|google\.com/maps|accounts\.google'), lambda r: r.abort())
    g = cx.new_page(); g.goto('http://localhost:8801/index.html', wait_until='domcontentloaded'); g.wait_for_function('window.TX&&TX.list.length>5')
    g.evaluate('TX.loadAll()'); ids = a or g.evaluate('Object.keys(TX.map)'); tot = 0
    q = cx.new_page(); box = ['']
    q.route('**/_bia.html', lambda r: r.fulfill(body=box[0], content_type='text/html; charset=utf-8'))
    for t in ids:
        for k, cover in (('c', 'true'), ('p', 'false')):
            html = g.evaluate(f"id=>TX.doc(id,null,{{mode:'thumb',cover:{cover}}})", t)
            box[0] = html
            q.goto('http://localhost:8801/_bia.html', wait_until='load'); q.evaluate('document.fonts.ready'); q.wait_for_timeout(700)
            bad = q.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.src&&!i.src.includes('vietqr')&&i.getBoundingClientRect().top<700).map(i=>i.src)")
            im = Image.open(io.BytesIO(q.screenshot(clip={'x': 0, 'y': 0, 'width': 390, 'height': 600}))).convert('RGB').resize((560, 862), Image.LANCZOS)
            f = f'{OUT}/{t}-{k}.webp'; im.save(f, quality=82, method=6); tot += os.path.getsize(f)
            nf = q.evaluate("[...document.fonts].filter(f=>f.status==='error').map(f=>f.family)")
            if bad or nf: print('!', t, k, bad, set(nf))
    print(len(ids), 'mẫu,', tot // 1024, 'KB')
