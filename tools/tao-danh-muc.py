"""Tạo danh mục mẫu, trang riêng và ảnh chia sẻ cho từng mẫu. CHẠY LẠI mỗi khi thêm mẫu, sửa tên/mô tả/nhãn hoặc sửa bất kỳ templates/*.js.

  python3 -m http.server 8801            (ở thư mục gốc của repo)
  python3 tools/tao-danh-muc.py [--anh] [--fonts <thư mục có node_modules/@fontsource>]

Kết quả: assets/danh-muc.js, mau/<id>.html, sitemap.xml, robots.txt; thêm --anh thì tạo lại assets/og/*.jpg (cần ảnh bìa mới nhất).
Mỗi tệp mẫu có mã phiên bản tính từ nội dung nên trình duyệt tự lấy bản mới, không phải tăng ?v= bằng tay."""
import glob, hashlib, html, json, os, re, sys, urllib.parse as U
from playwright.sync_api import sync_playwright
SITE = 'https://thiephong.github.io/thiepxinh/'
LOAI = {}
for x in open('tools/xep-loai-mau.txt', encoding='utf8'):
    if x[0] != '#' and x.strip(): i, pc, bc, mua = x.strip().split(':'); LOAI[i] = {'pc': pc.split(','), 'bc': bc, **({'mua': mua} if mua else {})}
VER = 'n15'   # ?v= của các tệp dùng chung trong trang mau/*.html, tăng khi sửa một tệp trong số đó
FD = os.path.join(sys.argv[sys.argv.index('--fonts') + 1], 'node_modules', '@fontsource') if '--fonts' in sys.argv else None
# màu tự do trong tệp mẫu -> nhóm màu của bộ lọc
NHOM = {'Trắng': 'trang', 'Kem': 'trang', 'Ngà': 'trang', 'Hồng': 'hong', 'Đỏ': 'do', 'Đỏ son': 'do', 'Đỏ nhung': 'do', 'Nâu': 'nau', 'Kraft': 'nau', 'Cam': 'nau', 'Cam đất': 'nau',
        'Xanh lá': 'xanhla', 'Xanh olive': 'xanhla', 'Xanh': 'xanhduong', 'Xanh trời': 'xanhduong', 'Chàm': 'xanhduong', 'Xanh đêm': 'xanhduong', 'Tím': 'tim', 'Đen': 'den', 'Vàng': 'nhieu'}
RIENG = {'sen-som': ['xanhla', 'hong'], 'tulip-trang': ['trang', 'xanhla'], 'suong-cam-tu': ['xanhduong', 'tim'], 'thu-tay': ['trang', 'xanhla'], 'trang-doi': ['den', 'trang'], 'dang-hoa': ['tim', 'do'], 'nen-trang': ['den', 'trang'], 'lan-ngoc': ['hong', 'trang'], 'song-hy': ['do'], 'da-kim': ['xanhduong', 'den']}
esc = html.escape
def css(url):
    out = []
    for f in re.findall(r'family=([^&]+)', U.unquote(url)):
        slug = f.split(':')[0].replace('+', ' ').lower().replace(' ', '-')
        for w in sorted(set(re.findall(r'\b([1-9]00)\b', f))) or ['400']:
            p = os.path.join(FD, slug, w + '.css')
            if os.path.exists(p): out.append(open(p).read().replace('url(./files/', f'url(https://fonts.gstatic.com/{slug}/files/'))
    return '\n'.join(out)
def route(r):
    u = r.request.url
    if 'googleapis' in u: return r.fulfill(body=css(u), content_type='text/css', headers={'access-control-allow-origin': '*'})
    p = os.path.join(FD, U.urlparse(u).path.lstrip('/'))
    return r.fulfill(path=p, headers={'access-control-allow-origin': '*'}) if os.path.exists(p) else r.abort()

with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 1200, 'height': 630})
    if FD: cx.route(re.compile(r'fonts\.(googleapis|gstatic)\.com'), route)
    g = cx.new_page()
    core = ''.join(f'<script src="assets/{x}.js"></script>' for x in ('config', 'util', 'engine', 'anim', 'lib', 'canvas'))
    g.route('**/_dm.html', lambda r: r.fulfill(body='<!doctype html><meta charset=utf-8>' + core, content_type='text/html; charset=utf-8')); g.goto('http://localhost:8801/_dm.html')
    ds = []
    for f in sorted(glob.glob('templates/*.js')):
        g.evaluate("window.__c = new Set(Object.keys(TX.map))"); g.add_script_tag(url=f)
        for t in g.evaluate("Object.values(TX.map).filter(t=>!__c.has(t.id)).map(t=>({id:t.id,name:t.name,desc:t.desc||'',tags:t.tags||[],color:t.color||'',added:t.added||'',an:!!(t.hidden||TX.AN.includes(t.id))}))"):
            t['file'] = os.path.basename(f)[:-3]; t['v'] = hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]; t['mau'] = RIENG.get(t['id']) or [NHOM[t['color']]] if t['id'] in RIENG or t['color'] in NHOM else []
            if not t['mau'] and not t['an']: print('! chưa xếp nhóm màu:', t['id'], t['color'])
            if t['id'] in LOAI: t.update(LOAI[t['id']])
            elif not t['an']: print('! chưa xếp loại trong tools/xep-loai-mau.txt:', t['id'])
            if not t['an']: del t['an']
            if not t['added']: del t['added']
            ds.append(t)
    # thứ tự: ngày thêm mới nhất trước; cùng ngày thì mẫu chưa từng có trong danh mục đứng trước, còn lại giữ nguyên thứ tự cũ
    cu = re.findall(r'"id":"([^"]+)"', open('assets/danh-muc.js').read()) if os.path.exists('assets/danh-muc.js') else []
    ds.sort(key=lambda t: cu.index(t['id']) if t['id'] in cu else -1); ds.sort(key=lambda t: t.get('added', ''), reverse=True); ds.sort(key=lambda t: bool(t.get('an')))
    open('assets/danh-muc.js', 'w').write('/* TỆP TỰ TẠO bằng tools/tao-danh-muc.py, đừng sửa tay */\nwindow.TX_DM = [\n' + ',\n'.join(json.dumps(t, ensure_ascii=False, separators=(',', ':')) for t in ds) + '\n];\n')
    ban = [t for t in ds if not t.get('an')]
    dv = hashlib.sha1(open('assets/danh-muc.js', 'rb').read()).hexdigest()[:8]
    for x in glob.glob('*.html'):
        h = open(x).read(); h2 = re.sub(r'danh-muc\.js\?v=\w+', 'danh-muc.js?v=' + dv, h)
        if h2 != h: open(x, 'w').write(h2)
    pre = re.search(r'PREMIUM: \[([^\]]+)\]', open('assets/config.js').read()).group(1)
    FONT = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Display:wght@400;500;600&family=Ephesis&family=Be+Vietnam+Pro:wght@400;500;600&display=swap'
    for x in glob.glob('mau/*.html'): os.remove(x)
    for t in ban:
        cc = f'"{t["id"]}"' in pre; ten = esc(t['name']); url = f'{SITE}mau/{t["id"]}.html'; mt = esc(t['desc'])
        open(f'mau/{t["id"]}.html', 'w').write(f'''<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<base href="../">
<title>Mẫu thiệp cưới online {ten} – Thiệp Xinh</title>
<meta name="description" content="{mt}">
<link rel="canonical" href="{url}">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{{"@type":"ListItem","position":1,"name":"Mẫu thiệp","item":"{SITE}"}},{{"@type":"ListItem","position":2,"name":"{ten}","item":"{url}"}}]}}</script>
<meta property="og:type" content="website"><meta property="og:site_name" content="Thiệp Xinh"><meta property="og:locale" content="vi_VN">
<meta property="og:title" content="Mẫu thiệp cưới {ten}"><meta property="og:description" content="{mt}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}assets/og/{t["id"]}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONT}">
<link rel="stylesheet" href="assets/app.css?v={VER}">
<link rel="stylesheet" href="assets/mau.css?v={VER}">
</head>
<body data-mau="{t["id"]}">
<main class="wrap">
  <p class="ve"><a href="index.html#tatca" id="ve">Tất cả mẫu thiệp</a></p>
  <div class="ct">
    <div class="san" id="san">
      <div class="doi" role="group" aria-label="Xem thử trên"><button type="button" data-k="dt" aria-pressed="true">Điện thoại</button><button type="button" data-k="mt" aria-pressed="false">Máy tính</button></div>
      <div class="phan" id="phan" role="group" aria-label="Xem từng phần của thiệp" hidden></div>
      <div class="khung dt" id="khung"><img src="assets/thumb/{t["id"]}-c.webp" width="560" height="862" alt="Bìa mẫu thiệp {ten}"></div>
    </div>
    <div class="tin">
      <h1>{ten}</h1>
      <p class="mt">{mt}</p>
      <p class="nh"><span class="tier {"cc" if cc else "tc"}">{"Cao cấp" if cc else "Tiêu chuẩn"}</span>{"".join(f'<a href="index.html?tim={U.quote(x)}#tatca">{esc(x)}</a>' for x in t["tags"])}</p>
      <div class="nut"><a class="btn lg primary" href="editor.html?tpl={t["id"]}">Dùng mẫu này</a><a class="btn lg" id="toan" href="t.html?demo={t["id"]}">Mở toàn màn hình</a></div>
      <form class="ten" id="tenF" onsubmit="return false"><label for="tenI">Xem thiệp với tên khách của bạn</label><div><input id="tenI" maxlength="40" placeholder="Cô Lan, chú Hùng" autocomplete="off" enterkeyhint="go"><button class="btn lg" type="submit">Xem</button></div></form>
      <ul class="ghi"><li>Thay tên, ảnh, ngày giờ, địa điểm và màu trang phục. Nội dung trên mẫu chỉ là ví dụ.</li><li>Đổi sang mẫu khác lúc nào cũng được, chữ và ảnh đã nhập giữ nguyên.</li><li>Hai hạng mẫu đủ chức năng như nhau, chỉ khác thiết kế.</li></ul>
      <button class="btn sm" type="button" id="chep">Sao chép link mẫu này</button>
    </div>
  </div>
  <section class="gan" id="gan"><h2>Mẫu gần giống</h2><div class="luoi" id="luoi"></div></section>
</main>
''' + ''.join(f'<script src="assets/{x}.js?v={dv if x == "danh-muc" else VER}"></script>\n' for x in ('config', 'util', 'api', 'engine', 'anim', 'lib', 'canvas', 'danh-muc', 'tai-mau', 'app', 'trang-mau')) + '</body>\n</html>\n')
    open('sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}{u}</loc></url>\n' for u in ['', 'bang-gia.html', 'terms.html', 'privacy.html'] + [f'mau/{t["id"]}.html' for t in ban]) + '</urlset>\n')
    open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n')
    if '--anh' in sys.argv:
        box = ['']; g.route('**/_og.html', lambda r: r.fulfill(body=box[0], content_type='text/html; charset=utf-8'))
        S = f'<!doctype html><meta charset=utf-8><link rel=stylesheet href="{FONT}"><style>*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;background:#f0e8d8;color:#26281c;font:27px/1.5 "Be Vietnam Pro";display:grid;grid-template-columns:1fr 470px;overflow:hidden}}div{{padding:0 20px 0 76px;align-self:center}}h1{{font:400 86px/1.1 "Noto Serif Display";letter-spacing:-.02em}}p{{margin-top:22px;color:#57553f}}b{{display:block;margin-top:44px;font:500 32px "Noto Serif Display";color:#535f2e}}img{{height:570px;margin-top:30px;box-shadow:0 0 0 1px rgba(80,66,34,.2)}}</style>'
        for t in ban:
            d = t['desc']; d = d if len(d) < 105 else d[:100].rsplit(' ', 1)[0].rstrip(',;:') + '…'
            box[0] = S + f'<div><h1>{esc(t["name"])}</h1><p>{esc(d)}</p><b>Thiệp Xinh</b></div><img src="assets/thumb/{t["id"]}-c.webp">'
            g.goto('http://localhost:8801/_og.html', wait_until='load'); g.evaluate('document.fonts.ready'); g.screenshot(path=f'assets/og/{t["id"]}.jpg', type='jpeg', quality=82)
        box[0] = S.replace('grid-template-columns:1fr 470px', 'grid-template-columns:1fr 560px') + '<div><h1 style="font-size:70px">Một đám cưới. Hàng trăm lời mời riêng.</h1><b>Thiệp Xinh</b></div><section style="position:relative">' + ''.join(f'<img src="assets/thumb/{i}-c.webp" style="position:absolute;height:{h}px;left:{x}px;top:{y}px;margin:0">' for i, h, x, y in (('khu-vuon', 440, 250, 20), ('vuon-o-liu', 520, 0, 130))) + '</section>'
        g.goto('http://localhost:8801/_og.html', wait_until='load'); g.evaluate('document.fonts.ready'); g.screenshot(path='assets/og/trang-chu.jpg', type='jpeg', quality=84)
    print(len(ds), 'mẫu,', len(ban), 'đang mở bán'); b.close()
