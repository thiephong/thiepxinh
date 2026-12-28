"""Kiểm thử hạng mẫu trên trang (chế độ demo, không gọi máy chủ thật). Chạy: python3 -m http.server 8801 rồi python3 tests/tier_test.py [thư mục ảnh]"""
import re,sys,json
from playwright.sync_api import sync_playwright
OUT=sys.argv[1] if len(sys.argv)>1 else None
ok=bad=0
def ck(n,c,i=''):
    global ok,bad
    if c: ok+=1; print('✔',n)
    else: bad+=1; print('✘',n,i)
with sync_playwright() as p:
    b=p.chromium.launch(); cx=b.new_context(viewport={'width':430,'height':800}); er=[]
    cfg=re.sub(r'API_URL: "[^"]*"','API_URL: ""',open('assets/config.js',encoding='utf8').read())
    cx.route('**/assets/config.js*',lambda r:r.fulfill(body=cfg,content_type='application/javascript'))
    cx.route(re.compile(r'vietqr|fonts\.g|accounts\.google'),lambda r:r.abort())
    pg=cx.new_page(); pg.on('pageerror',lambda e:er.append(str(e)))
    shot=lambda n:OUT and pg.screenshot(path=f'{OUT}/{n}.png')
    B='http://localhost:8801/'
    pg.goto(B+'index.html'); pg.wait_for_timeout(2500)
    n=pg.evaluate("[TX.list.length,TX.list.filter(t=>App.premium(t.id)).length]")
    ck('Trang chủ không hiện giá',not re.search(r'\d{2,3}[.]000',pg.evaluate("document.body.textContent.replace(/PRICE.*/g,'')")) )
    pg.goto('about:blank'); pg.goto(B+'index.html#gia'); pg.wait_for_url('**/bang-gia.html'); pg.wait_for_timeout(1200)
    ck('Bảng giá có hai hạng',pg.locator('#price .plan').count()==2 and '99.000' in pg.inner_text('#price') and '149.000' in pg.inner_text('#price'))
    shot('gia'); pg.goto(B+'index.html'); pg.wait_for_timeout(1500)
    import os; thieu=[f'{t}-{k}' for t in pg.evaluate("TX.list.map(t=>t.id)") for k in 'cp' if not os.path.exists(f'assets/thumb/{t}-{k}.webp')]
    ck('Mẫu công khai nào cũng có ảnh bìa (tools/chup-anh-bia.py)',not thieu,thieu)
    import hashlib,glob; dm=dict(re.findall(r'"file":"([^"]+)","v":"([^"]+)"',open('assets/danh-muc.js',encoding='utf8').read()))
    cu=[x for x in glob.glob('templates/*.js') if dm.get(os.path.basename(x)[:-3])!=hashlib.sha1(open(x,'rb').read()).hexdigest()[:8]]
    ck('Danh mục khớp với templates/ (chạy lại tools/tao-danh-muc.py)',not cu,cu)
    ck('Mẫu nào cũng có trang riêng và ảnh chia sẻ',not [t for t in pg.evaluate("TX.list.map(t=>t.id)") if not (os.path.exists(f'mau/{t}.html') and os.path.exists(f'assets/og/{t}.jpg'))])
    ck('Trang chủ không chạy thiệp thật (tránh sập Safari iPhone)',pg.locator('.mini iframe').count()==0,pg.locator('.mini iframe').count())
    ck('Trang chủ không tràn ngang',pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    pg.goto(B+'bang-gia.html'); pg.wait_for_timeout(900); pg.locator('#price .plan').nth(1).click(); pg.wait_for_timeout(2500); shot('loc')
    ck('Bấm bảng giá thì lọc đúng mẫu Cao cấp',pg.locator('#grid .tile').count()==n[1] and pg.locator('#grid .tier.cc').count()==n[1],n)
    ck('Thẻ mẫu không ghi giá','000đ' not in pg.inner_text('#grid')+pg.inner_text('#rail'))
    pg.locator('#tiers button',has_text='Tiêu chuẩn').click(); pg.wait_for_timeout(500); pg.click('#more'); pg.wait_for_timeout(300)
    ck('Lọc Tiêu chuẩn đúng số mẫu',pg.locator('#grid .tile').count()==n[0]-n[1] and pg.locator('#grid .tier').count()==0)
    pg.goto(B+'index.html'); pg.wait_for_timeout(900); pg.click('#moLoc'); pg.click('#mua [data-v=xuan]'); pg.wait_for_timeout(300); x1=pg.locator('#grid .tile').count(); pg.click('#bocuc [data-v=dan]'); pg.wait_for_timeout(300); x2=pg.locator('#grid .tile').count()
    ck('Lọc theo mùa rồi bố cục, giữ trên địa chỉ',0<x2<x1 and 'mua=xuan' in pg.url and 'bocuc=dan' in pg.url,[x1,x2,pg.url])
    ck('Thẻ mẫu có nút Dùng mẫu đúng địa chỉ',all('editor.html?tpl=' in h for h in pg.eval_on_selector_all('#grid .nutm a:last-child','x=>x.map(a=>a.getAttribute("href"))')))
    pg.goto(B+'mau/sen-som.html'); pg.wait_for_timeout(2500); pg.click('#phan [data-p=noi]'); pg.wait_for_timeout(2600); ck('Trang mẫu: nhảy tới phần Địa điểm',pg.frames[1].evaluate('scrollY')>500); pg.goto(B+'index.html?hang=Tiêu chuẩn'); pg.wait_for_timeout(900); pg.click('#more'); pg.wait_for_timeout(300)
    a=pg.locator('#grid .tile').count(); pg.locator('#chips button').first.click(); pg.wait_for_timeout(400); c1=pg.locator('#grid .tile').count(); pg.locator('#chips button').first.click(); pg.wait_for_timeout(400)
    ck('Lọc thêm phong cách rồi bỏ chọn',0<c1<a and int(pg.inner_text('#cntT').split()[0])==a,[a,c1])
    # tạo thiệp Tiêu chuẩn đã trả tiền
    pg.evaluate("API.loginDemo()"); cid=pg.evaluate("API.saveCard({template:'ngoc-trai',data:{groom:{short:'An'},bride:{short:'Bình'}}}).then(c=>c.id)")
    pg.goto(B+'my.html'); pg.wait_for_timeout(1500); ck('Thiệp của tôi: nút kích hoạt 99.000đ','99.000' in pg.inner_text('[data-pay]'))
    pg.click('[data-pay]'); pg.wait_for_timeout(500); src=pg.get_attribute('.pay img','src'); ck('Mã chuyển khoản 99.000',f'amount=99000' in src and 'TX%20'+cid in src,src)
    pg.click('#fake'); pg.wait_for_timeout(600)
    pg.goto(B+'editor.html?id='+cid); pg.wait_for_timeout(2500)
    pg.select_option('#tpl','nhung-do'); pg.wait_for_timeout(2300); ck('Đã trả Tiêu chuẩn: đổi trong hạng',pg.evaluate(f"API.getCard('{cid}').then(c=>(c.draft||c).template)")=='nhung-do')
    pg.select_option('#tpl','sen-som'); pg.wait_for_timeout(700); shot('nang')
    ck('Chọn mẫu Cao cấp: hiện nâng hạng 50.000đ, giữ mẫu cũ','50.000' in pg.inner_text('.dlg .pay') and 'amount=50000' in pg.get_attribute('.pay img','src') and pg.input_value('#tpl')=='nhung-do')
    pg.click('#fake'); pg.wait_for_timeout(700); pg.select_option('#tpl','sen-som'); pg.wait_for_timeout(2300)
    ck('Nâng hạng xong đổi được',pg.evaluate(f"API.getCard('{cid}').then(c=>(c.draft||c).template+c.paidTier)")=='sen-sompremium')
    # thiệp dùng thử với mẫu cao cấp
    c2=pg.evaluate("API.saveCard({template:'lavender',data:{groom:{short:'Ba'},bride:{short:'Chi'}}}).then(c=>c.id)")
    pg.goto(B+'my.html'); pg.wait_for_timeout(1500); pg.click('[data-pay]'); pg.wait_for_timeout(500); shot('tra')
    ck('Mẫu Cao cấp: mã chuyển khoản 149.000','amount=149000' in pg.get_attribute('.pay img','src'))
    ck('Không có lỗi JavaScript',not er,er[:3]); b.close()
print(f'\nKẾT QUẢ HẠNG MẪU: {ok} đạt, {bad} lỗi'); sys.exit(bad>0)
