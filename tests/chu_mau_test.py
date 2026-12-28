"""Chữ mẫu và số tài khoản mẫu, mã QR vào tiệc, yêu cầu bị treo, tải nhiều ảnh.
Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/chu_mau_test.py [thư mục ảnh]"""
import re, sys, os, json, time, threading, urllib.request, cv2, numpy as np
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; OUT = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else None
bad = []; er = []; PH = AX = None
if OUT: sys.path.insert(0, "/tmp"); sys.argv = ["x"]; import chup; PH = chup.route; AX = open("/tmp/ax/node_modules/axe-core/axe.min.js").read(); os.makedirs(OUT, exist_ok=True)
def T(n, ok, info=""):
    print(("✔ " if ok else "✘ ") + n + (f"  [{str(info)[:400]}]" if not ok else "")); ok or bad.append(n)
OP = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def A(a, **o): return json.loads(OP.open(M, json.dumps(dict(o, a=a)).encode()).read())
with sync_playwright() as p:
    b = p.chromium.launch(); treo = {"a": None, "n": 0}; dem = {"max": 0, "dang": 0}
    def ctx(tok, dev=None):
        c = b.new_context(**(p.devices[dev] if dev else {"viewport": {"width": 1280, "height": 900}}))
        c.route(re.compile(r".*fonts\.(googleapis|gstatic).*"), PH or (lambda r: r.abort())); c.route(re.compile(r".*(vietqr|accounts\.google|maps\.google).*"), lambda r: r.abort())
        c.route(re.compile(r"https://lh3\.googleusercontent\.com/.*"), lambda r: r.fulfill(path="assets/demo/01.webp", content_type="image/webp"))
        def api(r):
            a = json.loads(r.request.post_data)["a"]
            if treo["a"] == a and treo["n"] > 0: treo["n"] -= 1; return   # treo: không bao giờ trả lời
            r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data))
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), api)
        c.add_init_script("try{localStorage.setItem('tx-chi-tiet','1')}catch(e){}")   # các bài này thử trình sửa đầy đủ
        if tok: c.add_init_script("localStorage.setItem('tx-session',JSON.stringify({token:'%s',email:'x',name:'x'}))" % tok)
        g = c.new_page(); g.on("pageerror", lambda e: er.append(str(e))); return g
    def shot(g, n, full=False):
        if OUT: g.wait_for_timeout(700); g.screenshot(path=f"{OUT}/{n}.png", full_page=full)
    for dev in (None, "iPhone 13"):
        k = "dt" if dev else "mt"; print("==", dev or "máy tính"); g = ctx("TK", dev)
        g.goto(W + "editor.html?tpl=ngoc-trai"); g.wait_for_timeout(1800); F = lambda q, v: g.locator(f'[data-p="{q}"]').fill(v)
        T("thiệp mới không có số tài khoản mẫu", g.locator('[data-p="banks.0.num"]').count() == 0 and "0123456789" not in g.evaluate("document.querySelector('iframe').srcdoc"))
        F("groom.full", "Trần Văn An"); F("bride.full", "Lê Thị Bình"); F("groom.short", "An"); F("bride.short", "Bình"); g.click("#pub"); g.wait_for_timeout(500)
        t = g.inner_text(".dlg"); T("bấm Xuất bản: chỉ ra đúng 4 phần còn chữ mẫu", "Còn 4 phần" in t and all(x in t for x in ("Ngày giờ và địa điểm", "Tên cha mẹ", "Câu chuyện tình yêu", "Lịch trình")) and "Tên cô dâu" not in t, t); shot(g, k + "-soat")
        if OUT: g.evaluate(AX); v = g.evaluate("axe.run('.dlg',{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>v.id))"); T("trợ năng hộp soát", v == [], v)
        g.keyboard.press("Escape"); g.wait_for_timeout(400); T("đóng hộp: chưa xuất bản gì", "id=" not in g.url)
        g.click("#pub"); g.click('[data-toi="events"]'); g.wait_for_timeout(700); T("bấm Sửa: mở đúng mục, con trỏ nằm trong ô", g.evaluate("document.querySelector('.grp[data-k=events]').open && document.querySelector('.grp[data-k=events]').contains(document.activeElement)"))
        F("events.0.venue", "Nhà văn hoá phường"); F("events.1.venue", "Nhà hàng Sen Vàng"); g.click("#pub"); g.click('.dlg [data-an="story"]'); g.wait_for_timeout(300); T("ẩn một phần ngay trong hộp", "Còn 2 phần" in g.inner_text(".dlg") and g.locator("#sCu").inner_text() == "Ẩn hết rồi xuất bản", g.inner_text(".dlg"))
        g.click("#sCu"); g.wait_for_url("**id=**", timeout=8000); g.wait_for_timeout(600); id = re.search("id=([^&#]+)", g.url)[1]; d = A("card", id=id)["data"]["data"]; T("ẩn hết rồi xuất bản: khách không nhận chữ mẫu của phần ẩn", d["show"]["family"] is False and d["show"]["timeline"] is False and d["story"] == [] and not d["groom"].get("father") and d["banks"] == [], d["show"])
        g.keyboard.press("Escape"); g.wait_for_timeout(300); g.evaluate("document.querySelector('.grp[data-k=thanks]').open=true"); F("thanks", "Cảm ơn"); g.wait_for_timeout(2500); g.click("#pub"); g.wait_for_timeout(2000); T("lần sau không hỏi lại", "Khách đã thấy bản mới" in g.inner_text(".dlg")); g.keyboard.press("Escape")
        # nhiều ảnh một lượt
        g.evaluate("document.querySelector('.grp[data-k=album]').open=true"); g.locator("input[data-album]").set_input_files([f"assets/demo/0{i}.webp" for i in (1, 2, 3, 4)]); g.wait_for_timeout(5000); T("tải 4 ảnh cùng lúc: đủ, không trùng, hết biểu tượng chờ", g.locator("#album .pic").count() == 4 and g.locator("#album .dang").count() == 0 and g.evaluate("new Set([...document.querySelectorAll('#album .pic')].map(x=>x.style.backgroundImage)).size") == 4)
        g.locator("input[data-album]").set_input_files([f"assets/demo/0{i}.webp" for i in (5, 6, 7)]); g.wait_for_timeout(2500); T("dùng thử: chọn 3 còn chỗ 1, thêm đúng 1 và nói rõ", g.locator("#album .pic").count() == 5 and "chỉ thêm 1 ảnh đầu" in g.inner_text(".dlg"), g.locator("#album .pic").count()); g.keyboard.press("Escape"); g.wait_for_timeout(2500)
        # thiệp cũ còn số tài khoản mẫu
        cu = g.evaluate("API.saveCard({template:'sen-som',data:Object.assign(TX.sample(),{banks:[{who:'Chú rể',name:'TEN DA SUA',bank:'Vietcombank',bin:'970436',num:'0123 456 789'},{who:'Cô dâu',name:'LE BINH',bank:'Techcombank',bin:'970407',num:'555666777'}]})}).then(c=>c.id)")
        T("máy chủ không gửi số mẫu cho khách, số thật vẫn còn", [x["num"] for x in A("card", id=cu)["data"]["data"]["banks"]] == ["555666777"]); g.goto(W + "my.html"); g.wait_for_timeout(2000); T("Thiệp của tôi: nhắc còn chữ mẫu", "Còn chữ mẫu trên thiệp" in g.locator(f'[data-id="{cu}"]').inner_text() and "số tài khoản" in g.locator(f'[data-id="{cu}"] .viec').inner_text()); shot(g, k + "-my", True)
        # ẩn, xoá đổi ngay
        it = g.locator(f'[data-id="{cu}"]'); it.locator("[data-an]").click(); t0 = time.time(); g.click("#ok"); it.locator("text=Đang tạm ẩn").first.wait_for(timeout=2000); T("tạm ẩn đổi ngay trên màn hình", time.time() - t0 < 1); g.wait_for_timeout(800); T("và máy chủ đã nhận", A("card", id=cu)["data"].get("an") == 1)
        it.locator("[data-del]").click(); g.click("#ok"); g.wait_for_timeout(900); T("xoá: mất khỏi danh sách, máy chủ đã nhận", it.count() == 0 and not A("card", id=cu)["ok"])
        # mã vào tiệc
        ma = A("guestSave", token="TK", id=id, guests=[{"title": "Cô", "name": "Lan"}])["data"][0]; h = ctx(None, dev); h.goto(W + f"t.html?id={id}&g={ma}"); h.wait_for_timeout(2500); f = h.frames[1]; f.evaluate("document.getElementById('open')&&document.getElementById('open').click()"); h.wait_for_timeout(3000)
        f.evaluate("document.querySelector('[data-open=rsvp]').click()"); h.wait_for_timeout(500); T("chưa trả lời: chưa hiện mã, có lối xem mã", not f.is_visible(".ve") and f.is_visible("#rsvpF .xemve")); f.click("#rsvpF [type=submit]"); h.wait_for_timeout(2500); T("báo đến xong: thấy mã QR", f.is_visible(".ve img")); shot(h, k + "-ve")
        h.add_script_tag(path="assets/vendor/jsqr.js"); im = cv2.imdecode(np.frombuffer(f.locator(".ve img").screenshot(), np.uint8), 1); im = cv2.cvtColor(im, cv2.COLOR_BGR2RGBA)   # đọc bằng đúng bộ đọc của trang quét
        s = h.evaluate("([d,w,h])=>(jsQR(new Uint8ClampedArray(d),w,h)||{data:''}).data", [im.flatten().tolist(), im.shape[1], im.shape[0]]); T("mã đọc ra đúng link riêng của khách", f"id={id}" in s and f"g={ma}" in s, s)
        h.reload(); h.wait_for_timeout(2500); f = h.frames[1]; T("mở lại thiệp: mã vẫn còn, sửa được câu trả lời", f.evaluate("!document.querySelector('.ve').hidden && !document.querySelector('[data-sualai]').hidden && document.getElementById('rsvpF').hidden")); f.evaluate("document.querySelector('[data-sualai]').click();document.querySelector('[name=attend][value=\"Không\"]').click();document.querySelector('#rsvpF [type=submit]').click()"); h.wait_for_timeout(2000); T("đổi thành không đến: cất mã đi", f.evaluate("document.querySelector('.ve').hidden && !document.querySelector('.ok').hidden"))
        h.goto(W + f"t.html?id={id}&k=Anh%20Nam"); h.wait_for_timeout(2000); T("link chung: không có mã", h.frames[1].evaluate("document.querySelector('.ve').hidden && document.querySelector('#rsvpF .xemve').hidden"))
        # yêu cầu treo
        if not dev:
            for a, url, sel in (("card", f"t.html?id={id}&g={ma}", "iframe"), ("guestList", "khach.html?id=" + id, ".tabs"), ("myCards", "my.html", ".item")):
                treo.update(a=a, n=1); x = h if a == "card" else g; t0 = time.time(); x.goto(W + url); x.locator(sel).first.wait_for(timeout=15000, state="attached"); T(f"{a} bị treo: tự gọi lại, mở được sau {time.time()-t0:.0f} giây", 6 < time.time() - t0 < 12, time.time() - t0)
        g.evaluate("i=>API.deleteCard(i).then(()=>API.purgeCard(i))", id); g.evaluate("i=>API.purgeCard(i)", cu)
    T("không lỗi JavaScript", not er, er); b.close()
print("\nKẾT QUẢ CHỮ MẪU, MÃ VÀO TIỆC:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(1 if bad else 0)
