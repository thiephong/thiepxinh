"""Chụp các màn hình minh hoạ trang chủ từ thiệp mẫu và sổ khách THẬT -> assets/img-trang-chu/*.webp
Cần: python3 -m http.server 8801 và node tests/mock_api.js 8899 (sổ khách dùng dữ liệu ví dụ trên máy chủ giả, không đụng dữ liệu thật).
  python3 tools/chup-trang-chu.py --fonts <thư mục có node_modules/@fontsource>"""
import io, os, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright
sys.argv = sys.argv[:1] + ['x'] + sys.argv[1:]
src = open('tools/chup-anh-bia.py', encoding='utf8').read().split("def route(r):")[0]
FD = os.path.join(sys.argv[sys.argv.index('--fonts') + 1], 'node_modules', '@fontsource') if '--fonts' in sys.argv else None
exec(src[src.index('CSS = {}'):], globals())
import urllib.parse as U
def route(r):
    u = r.request.url
    if 'googleapis' in u: return r.fulfill(body=css(u), content_type='text/css', headers={'access-control-allow-origin': '*'})
    p = os.path.join(FD, U.urlparse(u).path.lstrip('/').split('?')[0])
    return r.fulfill(path=p, headers={'access-control-allow-origin': '*'}) if os.path.exists(p) else r.abort()
W, M, O = 'http://localhost:8801/', 'http://localhost:8899/', 'assets/img-trang-chu/'
HIEN = '<style>[data-a],.rv,.a-pre{opacity:1!important;transform:none!important;clip-path:none!important;filter:none!important}.tx-bar,.music,.tx-play,.tx-toast{display:none!important}html{scrollbar-width:none}</style></head>'
def luu(g, ten, rong=640, **k):
    im = Image.open(io.BytesIO(g.screenshot(**k))).convert('RGB'); im = im.resize((rong, round(im.height * rong / im.width)), Image.LANCZOS); im.save(O + ten + '.webp', quality=84, method=6); print(ten, im.size)
with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx(w, h, mb):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=mb, has_touch=mb, reduced_motion='reduce')
        c.add_init_script("localStorage.setItem('tx-chi-tiet','1')")
        if FD: c.route(re.compile(r'fonts\.(googleapis|gstatic)\.com'), route)
        c.route(re.compile(r'https://script\.google\.com/macros/.*'), lambda r: r.fulfill(response=r.fetch(url=M, method='POST', post_data=r.request.post_data)))
        c.route(re.compile(r'vietqr|accounts\.google|maps\.google'), lambda r: r.abort()); return c
    g = ctx(390, 794, True).new_page(); g.goto(W + 't.html?demo=thu-tay'); g.wait_for_timeout(500); g.evaluate('TX.loadAll()')
    def thiep(tid, bia): g.set_content(g.evaluate("([t,c])=>TX.doc(t,null,{mode:'preview',cover:c,guest:'Cô Lan, chú Hùng',silent:true})", [tid, bia]).replace('</head>', HIEN)); g.wait_for_timeout(1800)
    thiep('ngoc-trai', True); luu(g, 'dau')
    def toi(chu, len_):   # cuộn tới chỗ có dòng chữ này, để nó cách mép trên len_ điểm ảnh
        assert g.evaluate("([c,l])=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(n.data.includes(c)&&n.parentElement.getClientRects().length){const r=n.parentElement.getBoundingClientRect();scrollTo(0,scrollY+r.top-l);return true}return false}", [chu, len_]), chu
        g.wait_for_timeout(1000)
    for ten, tid, chu, cach in (('tn1', 'ruou-vang', 'Nếm từng', 40), ('tn2', 'vuon-o-liu', 'Theo mùi', 110), ('tn4', 'giay-do', 'Lời chúc viết', 90), ('tn5', 'ngoc-trai', 'Hộp quà mừng', 170)):
        thiep(tid, False); toi(chu, cach); luu(g, ten)
    thiep('sen-som', False); toi('Bạn về chung', 200); g.get_by_text('Xác nhận tham dự').first.dispatch_event('click'); g.wait_for_timeout(1500); luu(g, 'tn3')
    DS = [('Cô', 'Lan', 'Họ nội', 2, 'Có'), ('Gia đình anh', 'Nam', 'Bạn bè', 4, 'Có'), ('Bác', 'Hoà', 'Họ ngoại', 2, 'Có'), ('Chị', 'Thảo', 'Đồng nghiệp', 1, 'Không'), ('Bạn', 'Minh Anh', 'Bạn bè', 2, ''), ('Chú', 'Hùng', 'Họ nội', 3, 'Có'), ('Em', 'Phương', 'Đồng nghiệp', 1, '')]
    cid = None
    for ten, w, h, mb, r in (('so-may-tinh', 1180, 760, False, 1500), ('so-dien-thoai', 390, 794, True, 640)):
        q = ctx(w, h, mb).new_page(); q.goto(W + 'terms.html'); q.evaluate("localStorage.setItem('tx-session',JSON.stringify({token:'TK',email:'x',name:'x'}))"); q.goto(W + 'my.html'); q.wait_for_timeout(600)
        if not cid:
            cid = q.evaluate("API.saveCard({template:'sen-som',data:{groom:{short:'Minh Quân'},bride:{short:'Thu Trang'}}}).then(c=>c.id)")
            ids = q.evaluate("([i,d])=>API.so('guestSave',i,{guests:d.map(x=>({title:x[0],name:x[1],group:x[2],max:x[3]}))})", [cid, DS])
            for i, x in zip(ids, DS):
                q.evaluate("([i,g])=>API.so('guestSent',i,{ids:[g]}).catch(()=>0)", [cid, i])
                if x[4]: q.evaluate("([i,g,a,n])=>API.seen(i,g).then(()=>API.rsvp(i,{g,name:'x',attend:a,count:String(n),side:''}))", [cid, i, x[4], x[3]])
        q.goto(W + 'khach.html?id=' + cid); q.wait_for_timeout(2500); luu(q, ten, r)
    e = ctx(390, 794, True).new_page(); e.goto(W + 'editor.html?tpl=lanh-o-liu'); e.wait_for_timeout(2500); luu(e, 'tn6')
