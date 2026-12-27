"""Kiểm thử trang quản trị và luồng báo chuyển khoản.
Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/quan_tri_test.py [thư mục ảnh]"""
import re, sys
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; OUT = sys.argv[1] if len(sys.argv) > 1 else None
bad = []; PH = None; AX = None
if OUT:
    sys.argv = ["x"]; sys.path.insert(0, "/tmp"); import chup; PH = chup.route; AX = open("/tmp/ax/node_modules/axe-core/axe.min.js").read()
def T(name, ok, info=""):
    print(("✔ " if ok else "✘ ") + name + (f"  [{str(info)[:300]}]" if not ok else ""))
    if not ok: bad.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(); net = {"cut": False}; er = []
    def ctx(tok, dev=None):
        c = b.new_context(**(p.devices[dev] if dev else {"viewport": {"width": 1280, "height": 900}}))
        c.route(re.compile(r".*fonts\.(googleapis|gstatic).*"), PH or (lambda r: r.abort())); c.route(re.compile(r".*(vietqr|accounts\.google|maps\.google).*"), lambda r: r.abort())
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), lambda r: r.abort() if net["cut"] else r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data)))
        if tok: c.add_init_script(f"localStorage.setItem('tx-session',JSON.stringify({{token:'{tok}',email:'x',name:'x'}}))")
        g = c.new_page(); g.on("pageerror", lambda e: er.append(str(e))); return g
    def shot(g, n):
        if OUT: g.wait_for_timeout(900); g.screenshot(path=f"{OUT}/{n}.png", full_page=True)
    axe = lambda g: (g.evaluate(AX), g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target.join(' ')]))"))[1] if OUT else []
    for dev in (None, "iPhone 13"):
        k = "dt" if dev else "mt"; print("==", dev or "máy tính")
        n = ctx(None, dev); n.goto(W + "quan-tri.html"); n.wait_for_timeout(700); T("chưa đăng nhập: chỉ thấy chỗ đăng nhập", "Đăng nhập" in n.inner_text("#than") and n.locator(".muc").count() == 0)
        g = ctx("TK", dev); g.goto(W + "quan-tri.html"); g.wait_for_timeout(900); T("khách vào: bị từ chối", "không có quyền" in g.inner_text("#than") and n.locator(".muc").count() == 0)
        id = g.evaluate("API.saveCard({template:'ngoc-trai',data:TX.norm({groom:{short:'Quốc Bảo'},bride:{short:'Hà My'}})}).then(c=>c.id)"); i2 = g.evaluate("API.saveCard({template:'sen-som',data:TX.norm({groom:{short:'Gia Huy'},bride:{short:'Khánh Linh'}})}).then(c=>c.id)")
        g.goto(W + "my.html"); g.wait_for_timeout(1500); T("khách không thấy lối vào quản trị", not g.is_visible("#qt"))
        it = g.locator(f'.item[data-id="{id}"]'); it.locator("[data-pay]").first.click(); g.wait_for_timeout(600); T("hộp chuyển khoản đúng giá", "amount=99000" in g.get_attribute(".pay img", "src"))
        net["cut"] = True; g.click("#daChuyen"); g.wait_for_timeout(600); T("báo lúc mất mạng: bấm lại được", g.is_enabled("#daChuyen") and "Mạng yếu" in g.inner_text("body")); net["cut"] = False
        g.click("#daChuyen"); g.wait_for_timeout(1500); T("báo xong: hộp thoại và thẻ thiệp đổi trạng thái", "Đã ghi nhận" in g.inner_text(".dlg") and "Đang chờ xác nhận" in it.inner_text()); shot(g, k + "-khach-bao")
        a = ctx("TA", dev); a.goto(W + "my.html"); a.wait_for_timeout(1500); T("admin thấy lối vào, không lẫn thiệp của khách", a.is_visible("#qt") and a.locator(f'[data-id="{id}"]').count() == 0)
        a.click("#qt"); a.wait_for_timeout(1300); T("tổng quan: có đơn chờ", a.inner_text("#cho") == "1", a.inner_text("#cho"))
        a.click('[data-k="don"]'); a.wait_for_timeout(900); T("đơn chờ có tên, mã, tiền", all(x in a.inner_text("#o") for x in ("Quốc Bảo & Hà My", id, "99.000"))); shot(a, k + "-don"); T("đơn hàng: axe, không tràn", axe(a) == [] and a.evaluate("document.documentElement.scrollWidth<=innerWidth"), OUT and axe(a))
        a.click("[data-thu]"); a.fill("#tien", "99.000"); shot(a, k + "-thu"); a.click("#ok"); a.wait_for_timeout(1500); T("xác nhận: hết đơn chờ, có trong Đã xử lý", not a.is_visible("#cho") and "Không có đơn nào" in a.inner_text("#o") and a.locator("[data-hoan]").count() == 1)
        g.reload(); g.wait_for_timeout(1500); T("khách thấy đã kích hoạt", "Đã kích hoạt" in it.inner_text())
        a.click("[data-hoan]"); a.click("#ok"); a.wait_for_timeout(1500); T("hoàn tác: thiệp về dùng thử", g.evaluate("i=>API.getCard(i,{fresh:1}).then(c=>c.status)", id) == "trial" and "Đã huỷ" in a.inner_text("#o"))
        a.click('[data-k="thiep"]'); a.wait_for_timeout(800); a.fill("#tim", "gia huy"); T("tìm không dấu", a.locator("#ds .d").count() == 1 and "Gia Huy" in a.inner_text("#ds")); a.click("[data-thu]"); T("mẫu Cao cấp: gợi ý đúng tiền", a.input_value("#tien") == "149000"); a.click("#ok"); a.wait_for_timeout(1500)
        T("kích hoạt trực tiếp từ mục Thiệp", g.evaluate("i=>API.getCard(i,{fresh:1}).then(c=>c.status+c.paidTier)", i2) == "paidpremium" and a.input_value("#tim") == "gia huy")
        a.fill("#tim", id); a.click("[data-khac]"); a.fill("#nn", "7"); a.click("#tn"); a.wait_for_timeout(1500); T("thêm ngày dùng thử", "10 ngày" in a.inner_text("#ds"), a.inner_text("#ds")); a.fill("#tim", ""); shot(a, k + "-thiep"); T("mục Thiệp: axe, không tràn", axe(a) == [] and a.evaluate("document.documentElement.scrollWidth<=innerWidth"), OUT and axe(a))
        a.click('[data-k="khach"]'); a.wait_for_timeout(800); a.locator('[data-m="khach@gmail.com"]').click(); a.wait_for_timeout(900); T("từ khách sang danh sách thiệp của khách", a.input_value("#tim") == "khach@gmail.com" and a.locator("#ds .d").count() == 2, a.locator("#ds .d").count())
        # mẫu và giá
        a.click('[data-k="mau"]'); a.wait_for_timeout(1300); shot(a, k + "-mau"); T("mẫu và giá: axe, không tràn", axe(a) == [] and a.evaluate("document.documentElement.scrollWidth<=innerWidth"), OUT and axe(a))
        a.fill("#g1", "120000"); a.locator('[data-m="trang-doi"] [data-k="ban"]').uncheck(); a.locator('[data-m="vang-bo"] [data-k="premium"]').check()
        a.click('[data-k="nk"]'); T("chưa lưu mà chuyển mục: hỏi lại", "Bỏ phần chưa lưu" in a.inner_text(".dlg")); a.keyboard.press("Escape"); a.wait_for_timeout(500); a.click("#luu"); a.wait_for_timeout(1500); T("lưu xong báo hết thay đổi", a.is_disabled("#luu") and a.input_value("#g1") == "120.000")
        a.click('[data-k="trang"]'); a.wait_for_timeout(1300); T("trang chủ: đủ mục sửa, chữ đang dùng", a.locator("#nds .nd").count() == 20 and "mời đúng tên" in a.input_value('[id="nd-dau.h"]'), a.locator("#nds .nd").count()); shot(a, k + "-trang"); T("trang chủ: axe, không tràn", axe(a) == [] and a.evaluate("document.documentElement.scrollWidth<=innerWidth"), OUT and axe(a))
        a.fill("#tb", "Nghỉ Tết vẫn làm"); a.fill('[id="nd-dau.h"]', "Thiệp <b>mới</b> của tôi"); a.click("#themcau"); a.fill('[data-h="0"]', "Có hoá đơn không?"); a.fill('[data-h="1"]', "Có, nhắn Zalo."); a.click("#luu"); a.wait_for_timeout(1700); T("lưu trang chủ không làm mất giá", a.is_disabled("#luu") and a.evaluate("APP.PRICE") == 120000)
        h = ctx(None, dev); h.goto(W + "index.html"); h.wait_for_timeout(2500); T("trang chủ của người lạ nhận giá, mẫu ẩn, hạng, thông báo mới", h.is_visible("#tbao") and h.locator('#grid [data-t="trang-doi"]').count() == 0 and h.locator('#grid .tile:has([data-t="vang-bo"]) .tier.cc').count() == 1)
        T("trang chủ nhận chữ mới dạng chữ thường, thêm câu hỏi", h.inner_text("h1") == "Thiệp <b>mới</b> của tôi" and "Có hoá đơn không?" in h.evaluate("document.querySelector('#faq').textContent"), h.inner_text("h1"))
        h.goto(W + "bang-gia.html"); h.wait_for_timeout(1500); T("bảng giá nhận giá mới", "120.000" in h.inner_text("#price")); h.reload(); T("lần mở sau hiện ngay từ đầu, không nháy", "120.000" in h.evaluate("document.querySelector('#price').textContent"))
        h.goto(W + "mau/vang-bo.html"); h.wait_for_timeout(900); T("trang riêng của mẫu đổi hạng theo", h.inner_text(".nh .tier") == "Cao cấp"); h.goto(W + "editor.html?tpl=ngoc-trai"); h.wait_for_timeout(1200); T("trình sửa dùng giá và danh sách mới", "120.000" in h.evaluate("document.querySelector('#tpl').innerHTML") and h.locator('#tpl option[value="trang-doi"]').count() == 0)
        h.goto(W + "t.html?demo=trang-doi"); h.wait_for_timeout(1500); T("mẫu ẩn: link cũ vẫn mở được", h.frames[1].locator("body").inner_text() != "")
        a.click('[data-k="trang"]'); a.wait_for_timeout(900); a.locator('[data-k="dau.h"] [data-goc]').click(); a.click("[data-bo]"); a.fill("#tb", ""); a.click("#luu"); a.wait_for_timeout(1500); T("về chữ gốc", a.evaluate("Object.keys(APP.TRANG).length+APP.HOI.length") == 0)
        a.click('[data-k="mau"]'); a.wait_for_timeout(1000)
        a.fill("#g1", "99000"); a.locator('[data-m="trang-doi"] [data-k="ban"]').check(); a.locator('[data-m="vang-bo"] [data-k="premium"]').uncheck(); a.click("#luu"); a.wait_for_timeout(1300)
        a.click('[data-k="nhac"]'); a.wait_for_timeout(700); a.fill("#nt", "Bài thử"); a.fill("#nu", "https://a.vn/x.mp3"); a.click("#nf button"); a.wait_for_timeout(900); T("thêm nhạc", "Bài thử" in a.inner_text("#o")); a.click("[data-x]"); a.click("#ok"); a.wait_for_timeout(1300); T("xoá nhạc", "Chưa có bài nào" in a.inner_text("#o"))
        a.click('[data-k="nk"]'); a.wait_for_timeout(800); T("nhật ký có đủ thao tác", all(x in a.inner_text("#o") for x in ("Kích hoạt", "Hoàn tác xác nhận", "Sửa mẫu và giá", "Xoá bài nhạc")))
        a.click('[data-k="tq"]'); a.wait_for_timeout(900); shot(a, k + "-tq"); T("tổng quan: axe, không tràn", axe(a) == [] and a.evaluate("document.documentElement.scrollWidth<=innerWidth"), OUT and axe(a))
        for i in (id, i2): g.evaluate("i=>API.deleteCard(i).then(()=>API.purgeCard(i))", i)
    T("không lỗi JavaScript", not er, er); b.close()
print("\nKẾT QUẢ QUẢN TRỊ:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(1 if bad else 0)
