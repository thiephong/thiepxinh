"""Đo phông chữ của tên cô dâu chú rể trong từng mẫu và chép các phông cho khách chọn -> assets/phong.js, assets/phong/*.woff2
CHẠY LẠI khi thêm mẫu hoặc đổi phông của mẫu. Cần: python3 -m http.server 8801
  python3 tools/do-phong.py --fonts <thư mục có node_modules/@fontsource>
Phông đều là giấy phép mở (OFL), lấy từ gói @fontsource."""
import json, os, re, shutil, sys
from playwright.sync_api import sync_playwright
FT = sys.argv[sys.argv.index('--fonts') + 1]
src = open('tools/chup-anh-bia.py', encoding='utf8').read(); FD = os.path.join(FT, 'node_modules', '@fontsource'); import urllib.parse as U
exec(src[src.index('CSS = {}'):src.index("def route(r):")]); exec(src[src.index("def route(r):"):src.index("def route(r):") + src[src.index("def route(r):"):].index('\n', src[src.index("def route(r):"):].index('return r.fulfill(path=p'))])
DS = [('great-vibes', 'Great Vibes', 1), ('dancing-script', 'Dancing Script', 1), ('ephesis', 'Ephesis', 1), ('alex-brush', 'Alex Brush', 1), ('charm', 'Charm', 1), ('playball', 'Playball', 1),
      ('playfair-display', 'Playfair Display', 0), ('cormorant-garamond', 'Cormorant Garamond', 0), ('lora', 'Lora', 0), ('noto-serif-display', 'Noto Serif Display', 0), ('be-vietnam-pro', 'Be Vietnam Pro', 0), ('montserrat', 'Montserrat', 0), ('josefin-sans', 'Josefin Sans', 0)]
os.makedirs('assets/phong', exist_ok=True)
for k, n, t in DS:
    for w in ('400',) if t else ('400', '700'):
        for s in ('latin', 'vietnamese'): shutil.copy(f'{FD}/{k}/files/{k}-{s}-{w}-normal.woff2', f'assets/phong/{k}-{s}-{w}.woff2')
DO = """async ([f,hoa])=>{const c=document.createElement('canvas').getContext('2d'),s='Minh Quân Thu Trang Nguyễn Đức Ánh';await document.fonts.load(`100px "${f}"`,s);c.font=`100px "${f}"`;return +(c.measureText(hoa?s.toUpperCase():s).width/1000).toFixed(3)}"""
# phông của mọi chỗ ghi tên từ 20px trở lên, chỗ to nhất đứng đầu
TIM = """()=>{const kh=s=>s.replace(/\\s+/g,' ').trim().toLowerCase(),o={};document.querySelectorAll('main *,#cover *').forEach(x=>{const s=kh(x.textContent);if(!/minh quân|thu trang/.test(s)||s.length>40)return;let y=x;for(;;){const c=[...y.children].find(z=>/minh|quân|trang/.test(kh(z.textContent)));if(!c)break;y=c}const c=getComputedStyle(y),z=parseFloat(c.fontSize),n=c.fontFamily.split(',')[0].replace(/"/g,'');if(z>=20)o[n]=Math.max(o[n]||0,z)});return Object.entries(o).sort((a,b)=>b[1]-a[1])}"""
with sync_playwright() as p:
    g = p.chromium.launch().new_page(viewport={'width': 390, 'height': 800}); g.route(re.compile(r'fonts\.(googleapis|gstatic)\.com'), route)
    g.goto('http://localhost:8801/t.html?demo=thu-tay'); g.wait_for_timeout(600); g.evaluate('TX.loadAll()'); ra = {}
    fam = {}
    for t in g.evaluate('Object.keys(TX.map)'):
        g.set_content(g.evaluate("t=>TX.doc(t,null,{mode:'preview',cover:true})", t)); g.wait_for_timeout(500)
        r = g.evaluate(TIM)
        if not r: print('! không tìm thấy tên trong mẫu', t); continue
        ra[t] = r[0][0]
        for n, _ in r:
            if n not in fam: fam[n] = [g.evaluate(DO, [n, 0]), g.evaluate(DO, [n, 1])]
        print(t, [x[0] for x in r])
    ph = [dict(k=k, n=n, w=g.evaluate("async ([n,k])=>{const f=new FontFace(n+' do','url(http://localhost:8801/assets/phong/'+k+'-latin-400.woff2)');await f.load();return 0}", [n, k]) or 0, tay=t) for k, n, t in DS]
    g.set_content('<link rel=stylesheet href="https://fonts.googleapis.com/css2?' + '&'.join('family=' + n.replace(' ', '+') for _, n, _ in DS) + '">'); g.wait_for_timeout(800)
    for x in ph: x['w'] = g.evaluate(DO, [x['n'], 0]); x['W'] = g.evaluate(DO, [x['n'], 1])
open('assets/phong.js', 'w').write('/* TỆP TỰ TẠO bằng tools/do-phong.py. ds: phông khách chọn được; rong: bề rộng [chữ thường, chữ hoa] của từng phông, để đổi phông mà tên vẫn rộng như cũ; mau: phông tên chính của từng mẫu */\nwindow.TX_PHONG = ' + json.dumps({'ds': [{k: x[k] for k in ('k', 'n', 'tay')} for x in ph], 'rong': {**fam, **{x['n']: [x['w'], x['W']] for x in ph}}, 'mau': ra}, ensure_ascii=False, separators=(',', ':')) + ';\n')
