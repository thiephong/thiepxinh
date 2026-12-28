"""Giới hạn bản dùng thử, đánh giá của khách, kho ảnh trang trí.
Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/goi_test.py [thư mục ảnh]"""
import re, sys, os
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; OUT = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else None
bad = []; er = []; PH = AX = None
if OUT: sys.path.insert(0, "/tmp"); sys.argv = ["x"]; import chup; PH = chup.route; AX = open("/tmp/ax/node_modules/axe-core/axe.min.js").read(); os.makedirs(OUT, exist_ok=True)
def T(n, ok, info=""):
    print(("✔ " if ok else "✘ ") + n + (f"  [{str(info)[:400]}]" if not ok else "")); ok or bad.append(n)
ANH = "assets/demo/0%d.webp"; hoa = "assets/lib/img/flowers/tulip-olive-bouquet.webp"
with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx(tok, dev=None):
        c = b.new_context(**(p.devices[dev] if dev else {"viewport": {"width": 1280, "height": 900}}))
        c.route(re.compile(r".*fonts\.(googleapis|gstatic).*"), PH or (lambda r: r.abort())); c.route(re.compile(r".*(vietqr|accounts\.google|maps\.google).*"), lambda r: r.abort())
        c.route(re.compile(r"https://lh3\.googleusercontent\.com/.*"), lambda r: r.fulfill(path=hoa if "studio" in r.request.headers.get("referer", "") or "quan-tri" in r.request.headers.get("referer", "") else ANH % 1, content_type="image/webp"))
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), lambda r: r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data)))
        if tok: c.add_init_script("localStorage.setItem('tx-session',JSON.stringify({token:'%s',email:'x',name:'x'%s}))" % (tok, ",admin:true" if tok == "TA" else ""))
        g = c.new_page(); g.on("pageerror", lambda e: er.append(str(e))); return g
    def shot(g, n, full=True):
        if OUT: g.wait_for_timeout(700); g.screenshot(path=f"{OUT}/{n}.png", full_page=full)
    def sach(g, n):
        v = (g.evaluate(AX), g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target.join(' ')]))"))[1] if OUT else []
        T(n + ": trợ năng, không tràn ngang", v == [] and g.evaluate("document.documentElement.scrollWidth<=innerWidth"), v)
    for dev in (None, "iPhone 13"):
        k = "dt" if dev else "mt"; print("==", dev or "máy tính")
        h = ctx(None, dev); h.goto(W + "index.html"); h.wait_for_timeout(1500); T("chưa có đánh giá: trang chủ không có phần này", not h.is_visible("#danhgia"))
        h.goto(W + "bang-gia.html"); h.wait_for_timeout(900); T("bảng giá ghi rõ giới hạn dùng thử", "tối đa 20 khách mời và 5 ảnh" in h.inner_text("#pp"), h.inner_text("#pp")); shot(h, k + "-gia"); sach(h, "bảng giá")
        # khách: giới hạn ảnh trong trình sửa
        g = ctx("TK", dev); g.goto(W + "my.html"); g.wait_for_timeout(900)
        id = g.evaluate("API.saveCard({template:'ngoc-trai',data:TX.norm({groom:{short:'Vũ'},bride:{short:'Hà'},party:{date:'2027-01-16'}})}).then(c=>c.id)")
        g.goto(W + "editor.html?id=" + id); g.wait_for_timeout(2500)
        g.evaluate("document.querySelectorAll('.acc,.sect,details').forEach(x=>{x.open=true;x.classList.add('open','on')})")
        g.locator("input[data-album]").first.set_input_files([ANH % i for i in range(1, 8)]); g.wait_for_timeout(6000)
        T("chọn 7 ảnh: nhận 5, báo hết phần dùng thử", g.locator("#album .pic").count() == 5 and "Đã hết phần dùng thử" in g.inner_text(".dlg"), g.locator("#album .pic").count()); shot(g, k + "-het-anh", False)
        g.locator(".dlg #kh").click(); g.wait_for_timeout(900); T("bấm Kích hoạt: ra mã chuyển khoản đúng giá", "amount=99000" in g.get_attribute(".pay img", "src")); g.keyboard.press("Escape"); g.wait_for_timeout(500)
        g.locator('input[data-up="photos.cover"]').set_input_files(ANH % 2); g.wait_for_timeout(900); T("thêm ảnh bìa cũng bị chặn", "Đã hết phần dùng thử" in g.inner_text(".dlg")); g.keyboard.press("Escape"); g.wait_for_timeout(4000)
        T("5 ảnh đã lưu lên máy chủ", g.evaluate("i=>API.getCard(i,{fresh:1}).then(c=>((c.draft||c).data.photos.album||[]).length)", id) == 5)
        # sổ khách
        g.goto(W + "khach.html?id=" + id); g.wait_for_timeout(1500); T("sổ khách: thấy đã dùng bao nhiêu", "0/20 khách" in g.inner_text(".thu"))
        g.evaluate("i=>API.so('guestSave',i,{guests:Array.from({length:19},(_,n)=>({name:'Khách '+(n+1)}))})", id); g.reload(); g.wait_for_timeout(1500); T("19/20", "19/20 khách" in g.inner_text(".thu")); shot(g, k + "-so"); sach(g, "sổ khách dùng thử")
        g.click("[data-l=nhap]"); g.wait_for_timeout(500)
        ta = g.locator(".dlg textarea"); ta.fill("Cô Lan\nChú Hùng\nBác Hoà"); g.locator(".dlg button:has-text('Xem')").first.click(); g.wait_for_timeout(600)
        T("nhập quá giới hạn: báo còn thêm được mấy dòng, không ghi", "thêm trước 1 khách đầu" in g.inner_text(".dlg") and g.inner_text("#no") == "Thêm 1 khách đầu" and g.evaluate("i=>API.so('guestList',i).then(x=>x.guests.length)", id) == 19, g.inner_text(".dlg")[:300]); g.keyboard.press("Escape"); g.wait_for_timeout(400)
        # admin
        a = ctx("TA", dev); a.goto(W + "quan-tri.html#mau"); a.wait_for_timeout(1800); T("quản trị: ô giới hạn đúng số đang dùng", [a.input_value(x) for x in ("#t1", "#t2", "#t3")] == ["3", "20", "5"]); shot(a, k + "-qt-goi", False)
        a.fill("#t2", "30"); a.click("#luu"); a.wait_for_timeout(1500); g.reload(); g.wait_for_timeout(1500); T("đổi giới hạn thành 30: khách thấy 19/30", "19/30" in g.inner_text(".thu")); a.fill("#t2", "20"); a.click("#luu"); a.wait_for_timeout(1500)
        g.evaluate("0"); a.evaluate("i=>API.ad('Activate',{id:i,kind:'moi',amount:99000})", id); g.reload(); g.wait_for_timeout(1500); T("đã trả tiền: hết giới hạn", g.locator(".thu").count() == 0)
        # đánh giá
        a.click('[data-k="dg"]'); a.wait_for_timeout(900); T("chưa có đánh giá", "Chưa có đánh giá" in a.inner_text("#o")); a.click("[data-moi]"); a.fill("#rn", "Tên Thử & Kiểm Thử"); a.fill("#rt", "Câu chữ dùng để kiểm thử, không phải lời của khách.\nDòng thứ hai <b>x</b>"); a.fill("#rd", "Cưới tháng 11/2026")
        a.click("#rl"); T("chưa xác nhận đồng ý thì không lưu", a.is_visible("#re")); a.set_input_files("#rfi", ANH % 3); a.wait_for_timeout(1500); a.check("#ry"); shot(a, k + "-qt-dg-form", False); a.click("#rl"); a.wait_for_timeout(1200); T("đã thêm và đang bật", a.locator("[data-bat]").is_checked()); 
        a.evaluate("API.ad('Review',{name:'Người Thử Hai',text:'Một câu khác để xem bố cục hai cột khi có nhiều lời.',show:1,dongY:1})"); shot(a, k + "-qt-dg"); sach(a, "đánh giá")
        h.evaluate("localStorage.removeItem('tx-cfg')"); h.goto(W + "index.html"); h.wait_for_timeout(2500); T("trang chủ hiện 2 đánh giá, chữ thường", h.locator("#dgs figure").count() == 2 and "<b>x</b>" in h.inner_text("#dgs")); h.locator("#danhgia").scroll_into_view_if_needed(); shot(h, k + "-chu-dg", False); sach(h, "trang chủ có đánh giá")
        a.click("[data-bat]"); a.wait_for_timeout(1000); T("tắt hiện", a.evaluate("API.cauHinh(1).then(c=>c.danhGia.length)") == 1)
        a.evaluate("API.ad('Reviews').then(async l=>{for(const x of l) await API.ad('Review',{id:x.id,xoa:1})})"); a.wait_for_timeout(600)
        # kho ảnh
        a.click('[data-k="kho"]'); a.wait_for_timeout(900); a.set_input_files("#kf", [hoa, "README.md"]); a.wait_for_timeout(2500); T("kho: thêm ảnh, báo tệp hỏng", a.locator(".khoa figure").count() == 1 and "Đã thêm 1 ảnh" in a.inner_text("#kt") and "README.md" in a.inner_text("#kt"), a.inner_text("#o"))
        shot(a, k + "-qt-kho"); sach(a, "kho ảnh"); a.fill("[data-ten]", "Tulip riêng"); a.locator("[data-ten]").blur(); a.wait_for_timeout(900); T("đổi tên ảnh", a.input_value("[data-ten]") == "Tulip riêng")
        if not dev:
            s = ctx("TA"); s.on("dialog", lambda d: d.accept()); s.goto(W + "studio.html?tpl=tulip-canvas"); s.wait_for_timeout(3500); s.evaluate("STUDIO.select({k:'section',id:'s-hero'})"); s.click("#tabs [data-tab=deco]"); s.wait_for_timeout(1500); s.click('[data-g="kho-rieng"]'); s.wait_for_timeout(400); s.click('.lib [data-u]'); s.wait_for_timeout(600)
            T("Studio: chèn ảnh từ kho", s.evaluate("STUDIO.layer(STUDIO.S.sel.id).props.src.startsWith('https://lh3.')")); shot(s, "mt-studio", False); s.click("#bSave"); s.wait_for_timeout(2500); T("máy chủ nhận mẫu có ảnh kho", s.evaluate("STUDIO.S.remote") is True)
        a.click("[data-xoa]"); a.click("#ok"); a.wait_for_timeout(1500); T("bỏ khỏi kho", "Kho đang trống" in a.inner_text("#o"))
        g.evaluate("i=>API.deleteCard(i).then(()=>API.purgeCard(i))", id)
    T("không lỗi JavaScript", not er, er); b.close()
print("\nKẾT QUẢ GÓI, ĐÁNH GIÁ, KHO ẢNH:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(1 if bad else 0)
