"""Kiểm thử màu nhấn, phông tên, thứ tự phần, hoàn tác: python3 -m http.server 8801 & python3 tests/kieu_test.py [thư mục ảnh]"""
import re, sys
from playwright.sync_api import sync_playwright
W = "http://localhost:8801/"; OUT = sys.argv[1] if len(sys.argv) > 1 and "/" in sys.argv[1] else None; bad = []; CHI = [x for x in sys.argv[1:] if x.startswith("chi=") and x[4:]]; CHI = CHI[0][4:].split(",") if CHI else []
def T(n, ok, i=""):
    print(("✔ " if ok else "✘ ") + n + ("" if ok else f"  [{str(i)[:600]}]"));
    if not ok: bad.append(n)
DO = """()=>{const kh=s=>s.replace(/\\s+/g,' ').toLowerCase();return [...document.querySelectorAll('main *,#cover *')].filter(x=>x.getClientRects().length&&/minh quân|thu trang/.test(kh(x.textContent))&&x.textContent.length<40&&!x.closest('.tick,.mq,.marquee,[class*=chay],[class*=roll]')).map(x=>{const r=x.getBoundingClientRect();return [Math.round(r.height),Math.round(r.right),Math.round(r.left)]})}"""
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 390, "height": 800}); c.route(re.compile(r".*(vietqr|script\.google|accounts\.google|maps\.google).*"), lambda r: r.abort())
    if 1: c.route(re.compile(r"fonts\.(googleapis|gstatic)\.com"), lambda r: r.abort())
    g = c.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e))); g.goto(W + "t.html?demo=thu-tay"); g.wait_for_timeout(500); g.evaluate("TX.loadAll()")
    ids = [x for x in g.evaluate("TX.list.map(t=>t.id)") if not CHI or x in CHI]
    khong = g.evaluate("""ids=>{const doi=(t,x)=>TX.doc(t,Object.assign(TX.sample(),x),{mode:'preview',cover:true});return ids.filter(t=>{const d=TX.sample();const h=TX.doc(t,d,{cover:true});return h===TX.doc(t,d,{cover:true})&&h!==TX.doc(t,Object.assign(TX.sample(),{kieu:{}}),{cover:true}).replace(',"kieu":{}','')})}""", ids)
    T("không chọn gì: thiệp y nguyên", khong == [], khong)
    T("mẫu nào cũng đổi được màu", (r := g.evaluate("ids=>ids.filter(t=>!TX.mauGoc(TX.map[t]))", ids)) == [], r)
    r = g.evaluate("""ids=>{const L=h=>{const f=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*f[0]+.7152*f[1]+.0722*f[2]};const ra=[];ids.forEach(t=>{const g=TX.mauGoc(TX.map[t]);['#6c7843','#8a2433','#f0e000','#3f6f98','#3b3a36','#0000ff'].forEach(m=>{const n=TX.hopMau(m,g),a=L(g),b=L(n);if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>1.06)ra.push([t,m,g,n])})});return ra}""", ids)
    T("màu mới sáng bằng màu gốc nên tương phản giữ nguyên", r == [], r)
    T("mẫu nào cũng có phông để chọn", (r := g.evaluate("ids=>ids.filter(t=>TX.phongChon(t).length<6)", ids)) == [], r)
    xau = []
    for t in ids:
        g.set_content(g.evaluate("t=>TX.doc(t,Object.assign(TX.sample(),{kieu:{chu:'charm'}}),{mode:'preview',cover:true})", t)); g.wait_for_timeout(120)
        r = g.evaluate("""()=>{const kh=s=>s.replace(/\\s+/g,' ').trim().toLowerCase();let doi=0;const sot=[];document.querySelectorAll('main *,#cover *').forEach(x=>{const s=kh(x.textContent);if(getComputedStyle(x).fontFamily.includes('TX Ten'))doi++;if(!['minh quân','thu trang'].includes(s))return;let y=x;while(y.children.length)y=y.children[0];const c=getComputedStyle(y);if(parseFloat(c.fontSize)<22)return;if(!c.fontFamily.includes('TX Ten'))sot.push(x.className||x.tagName)});return [doi,sot]}""")
        if not r[0] or r[1]: xau.append((t, r))
    T("đổi phông: tên ở mọi chỗ đều đổi, mẫu nào cũng vậy", xau == [], xau)
    if "--phong" in sys.argv:   # chậm: dựng từng mẫu với từng phông, tìm tên rớt dòng hoặc tràn khung
        sys.path.insert(0, "/tmp"); import chup; c.route(re.compile(r"fonts\.(googleapis|gstatic)\.com"), chup.route); xau = []
        for t in ids:
            def dung(k):
                g.set_content(g.evaluate('([t,k])=>TX.doc(t,Object.assign(TX.sample(),k?{kieu:{chu:k}}:{}),{mode:"preview",cover:false})', [t, k]), wait_until="domcontentloaded"); g.evaluate("document.fonts.ready.then(()=>1)"); g.wait_for_timeout(200); return g.evaluate(DO)
            goc = dung("")
            for f in g.evaluate("t=>TX.phongChon(t).map(x=>x.k)", t):
                n = dung(f); d = [(x, y) for x, y in zip(goc, n) if y[0] > x[0] * 1.9 or (y[1] > 392 and y[1] > x[1] + 3)]
                if d or len(goc) != len(n): xau.append((t, f, d[:2], len(goc), len(n)))
        T("45 mẫu × mọi phông: tên không rớt dòng, không tràn", xau == [], xau)
    cl = g.evaluate("TX.list.filter(t=>(TX.map[t.id].order||[]).filter(k=>TX.PHAN[k]).length>3).map(t=>t.id)"); print(len(cl), "mẫu đổi được thứ tự")
    r = g.evaluate("""([ids])=>ids.filter(t=>{const m=TX.map[t],o=m.order,a=TX.thuTu(m,['gift','album','story']),k=x=>x.filter(z=>TX.PHAN[z]);return a.length!==o.length||[...a].sort().join()!==[...o].sort().join()||a[0]!=='hero'||a[a.length-1]!=='thanks'||!(k(a).indexOf('gift')<k(a).indexOf('album')&&k(a).indexOf('album')<k(a).indexOf('story'))||TX.thuTu(m,['x',5,null]).join()!==o.join()||TX.thuTu(m,'abc').join()!==o.join()})""", [cl])
    T("đổi thứ tự: đủ phần, đầu và cuối đứng yên, dữ liệu lạ bị bỏ qua", r == [], r); T("không lỗi JavaScript", er == [], er)
    if "--phong" in sys.argv: sys.exit(bool(bad))
    for dev in (None, "iPhone 13"):
        o = dict(p.devices[dev]) if dev else {"viewport": {"width": 1280, "height": 860}}; k = b.new_context(**o); k.route(re.compile(r".*(fonts\.g|googleapis|gstatic|vietqr|script\.google|accounts\.google|maps\.google).*"), lambda r: r.abort())
        k.add_init_script("try{localStorage.setItem('tx-chi-tiet','1')}catch(e){}")   # các bài này thử trình sửa đầy đủ
        g = k.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e))); g.goto(W + "editor.html?tpl=ngoc-trai"); g.wait_for_timeout(900)
        g.evaluate("()=>{const d=TX.sample();d.banks=[{who:'Chú rể',name:'THU',bank:'Vietcombank',bin:'970436',num:'555666777'}];localStorage.setItem('tx-draft-new',JSON.stringify({tpl:'ngoc-trai',data:d}))}"); g.reload(); g.wait_for_timeout(2000); n = dev or "máy tính"; print("==", n)
        nut = lambda h: g.locator(f'[data-hl="{h}"]:visible')
        T("chưa sửa gì: nút hoàn tác mờ", nut(-1).is_disabled() and nut(1).is_disabled())
        g.fill('[data-p="groom.short"]', "Hoàng"); g.wait_for_timeout(1000); g.fill('[data-p="bride.short"]', "Ngọc Ánh"); g.wait_for_timeout(200)
        nut(-1).click(); T("hoàn tác từng bước", g.input_value('[data-p="groom.short"]') == "Hoàng" and g.input_value('[data-p="bride.short"]') == "Thu Trang", [g.input_value('[data-p="bride.short"]')])
        nut(-1).click(); T("hoàn tác tới đầu", g.input_value('[data-p="groom.short"]') == "Minh Quân" and nut(-1).is_disabled()); nut(1).click(); nut(1).click(); T("làm lại", g.input_value('[data-p="bride.short"]') == "Ngọc Ánh" and nut(1).is_disabled())
        if not dev: g.focus('[data-p="groom.short"]'); g.keyboard.press("Control+z"); T("Ctrl+Z", g.input_value('[data-p="bride.short"]') == "Thu Trang"); g.keyboard.press("Control+y"); T("Ctrl+Y", g.input_value('[data-p="bride.short"]') == "Ngọc Ánh")
        g.click('[data-k="kieu"]>summary'); g.wait_for_timeout(300); g.click('[data-mau="#3f6f98"]'); g.click('[data-chu="charm"]'); g.wait_for_timeout(1500); OUT and g.screenshot(path=f"{OUT}/kieu-{'dt' if dev else 'mt'}.png")
        f = g.frames[1]; T("xem trước đổi màu và phông ngay", f.evaluate("[...document.querySelectorAll('main *')].some(x=>/Hoàng/.test(x.textContent)&&!x.children.length&&getComputedStyle(x).fontFamily.includes('TX Ten'))") and not f.evaluate("t=>document.querySelector('style').textContent.toLowerCase().includes(t)", g.evaluate("TX.mauGoc(TX.map['ngoc-trai'])")))
        g.click('[data-k="thutu"]>summary'); g.wait_for_timeout(200); g.locator('.tt li', has_text="Hộp mừng cưới").get_by_label("lên").click(); g.wait_for_timeout(1200); OUT and g.screenshot(path=f"{OUT}/thutu-{'dt' if dev else 'mt'}.png")
        L = g.locator(".tt li span").all_inner_texts(); T("đưa Hộp mừng lên trước Sổ lưu bút", L.index("Hộp mừng cưới") < L.index("Sổ lưu bút") if "Sổ lưu bút" in L else L, L)
        y = g.frames[1].evaluate("[document.querySelector('.s-gift').getBoundingClientRect().top,(document.querySelector('.wish-list')||{getBoundingClientRect:()=>({top:1e9})}).getBoundingClientRect().top]"); T("thiệp đổi chỗ theo", y[0] < y[1], y)
        g.select_option("#tpl", "giay-do"); g.wait_for_timeout(1500); T("mẫu kể theo mạch: giải thích, không có nút", "mạch liền" in g.inner_text("#in_thutu") and g.locator(".tt").count() == 0)
        nut(-1).click(); g.wait_for_timeout(1200); T("hoàn tác cả việc đổi mẫu", g.input_value("#tpl") == "ngoc-trai")
        sw = g.locator('[data-sw="show.album"]'); sw.scroll_into_view_if_needed(); mo = g.locator('[data-k="album"]').evaluate("x=>x.open"); sw.click(); T("nút bật tắt không làm mở mục", sw.get_attribute("aria-checked") == "false" and g.locator('[data-k="album"]').evaluate("x=>x.open") == mo and "off" in g.locator('[data-k="album"]').get_attribute("class"))
        T("không có nút lồng trong tiêu đề", g.locator("summary button").count() == 0); T("không tràn ngang, không lỗi", g.evaluate("document.documentElement.scrollWidth<=innerWidth") and er == [], er)
print("\nKẾT QUẢ KIỂU DÁNG:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(bool(bad))
