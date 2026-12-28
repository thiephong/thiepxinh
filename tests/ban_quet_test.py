"""Kiểm thử bàn tiệc, check-in, tạm ẩn, mã QR hàng loạt: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/ban_quet_test.py [thư mục ảnh]"""
import re, sys, os, io, zipfile, tempfile, subprocess
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; bad = []; OUT = sys.argv[1] if len(sys.argv) > 1 else None
def T(n, ok, i=""):
    print(("✔ " if ok else "✘ ") + n + ("" if ok else f"  [{str(i)[:400]}]"));
    if not ok: bad.append(n)
AX = next((p for p in ("/tmp/ax/node_modules/axe-core/axe.min.js",) if os.path.exists(p)), None)
def axe(g): g.add_script_tag(path=AX) if AX else 0; return g.evaluate("axe.run({exclude:['iframe']},{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target.join(' ')]))") if AX else []
DS = [("Cô", "Lan", "Nhà gái", 2), ("Gia đình anh", "Nam", "Bạn bè", 4), ("Bác", "Hoà", "Nhà trai", 2), ("Chị", "Thảo", "Nhà trai", 1), ("Bạn", "Minh Anh", "Bạn bè", 3), ("Chú", "Hùng", "Nhà gái", 3)]
with sync_playwright() as p:
    net = {"cut": False}
    def ctx(b, dev=None, tk=None, w=1280, **k):
        o = dict(p.devices[dev]) if dev else {"viewport": {"width": w, "height": 860}}; c = b.new_context(**o, **k)
        if OUT:
            sys.path.insert(0, "/tmp"); import chup; c.route(re.compile(r"fonts\.(googleapis|gstatic)\.com"), chup.route)
        c.route(re.compile(r".*(vietqr|accounts\.google|maps\.google|lh3).*" if OUT else r".*(fonts\.g|vietqr|accounts\.google|maps\.google|lh3).*"), lambda r: r.abort())
        def api(r):
            if net["cut"]: return r.abort()
            r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data))
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), api)
        if tk: c.add_init_script("localStorage.setItem('tx-session',JSON.stringify({token:'%s',email:'x',name:'x'}));window.print=()=>window.__in=(window.__in||0)+1;" % tk)
        return c
    b = p.chromium.launch(); c = ctx(b, None, "TK", accept_downloads=True); g = c.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e)))
    g.goto(W + "my.html"); cid = g.evaluate("API.saveCard({template:'sen-som',data:{groom:{short:'An'},bride:{short:'Bình'}}}).then(c=>c.id)")
    ids = g.evaluate("([i,d])=>API.so('guestSave',i,{guests:d.map(x=>({title:x[0],name:x[1],group:x[2],max:x[3],phone:'0912345678',note:'bí mật'}))})", [cid, DS])
    g.evaluate("([i,a])=>API.rsvp(i,{g:a[1],name:'x',attend:'Có',count:'5'}).then(()=>API.rsvp(i,{g:a[3],name:'x',attend:'Không'}))", [cid, ids])
    L = lambda: {x["name"]: x for x in g.evaluate("i=>API.so('guestList',i)", cid)["guests"]}
    shot = lambda pg, n: OUT and pg.screenshot(path=f"{OUT}/{n}.png", full_page=False)
    print("== bàn tiệc"); g.goto(W + "khach.html?id=" + cid); g.wait_for_timeout(1000); g.click("[data-tab=b]"); T("chưa có bàn: hướng dẫn", "Chưa có bàn nào" in g.inner_text("#than"))
    g.click("[data-b=them]"); g.fill("#bn", "3"); g.fill("#bg", "6"); g.click("#ok"); g.wait_for_timeout(600); T("tạo ba bàn", g.locator(".banh").count() == 3 and "18 ghế" in g.inner_text("#than .cap"), g.inner_text("#than")[:200])
    T("khách báo không đến không nằm trong danh sách chờ", "Thảo" not in g.inner_text(".cx") and "(5)" in g.inner_text(".cx h2"))
    g.locator(".banh").first.locator("[data-b=xep]").click(); g.locator(".chonk label", has_text="Nam").click(); g.locator(".chonk label", has_text="Lan").click(); T("báo quá ghế trước khi xếp", "Quá 1 người" in g.inner_text("#xs"), g.inner_text("#xs")); g.locator(".chonk label", has_text="Lan").click(); g.click("#ok"); g.wait_for_timeout(500)
    T("xếp vào bàn, đếm theo câu trả lời", "5/6 ghế" in g.inner_text(".banh >> nth=0") and L()["Nam"]["table"] != "")
    g.locator(".cx .ng", has_text="Lan").drag_to(g.locator(".banh").nth(1)); g.wait_for_timeout(500); T("kéo thả khách vào bàn", "Lan" in g.inner_text(".banh >> nth=1") and L()["Lan"]["table"] != "")
    net["cut"] = True; g.locator(".cx .ng", has_text="Hoà").click(); g.locator(".dlg [data-x]").nth(2).click(); g.wait_for_timeout(600); T("mất mạng khi xếp: trả về chỗ cũ", "Hoà" in g.inner_text(".cx")); net["cut"] = False
    g.click("[data-b=tu]"); g.click("#ok"); g.wait_for_timeout(700); l = L(); T("xếp thử: ai cũng có bàn, không quá ghế, người cũ giữ chỗ", all(l[n[1]]["table"] for n in DS if n[1] != "Thảo") and g.locator(".qua").count() == 0, g.inner_text(".luoib")); shot(g, "ban")
    g.click("[data-b=in]"); g.wait_for_timeout(200); T("in danh sách bàn", g.evaluate("window.__in") == 1); T("trợ năng, không tràn", axe(g) == [] and g.evaluate("document.documentElement.scrollWidth<=innerWidth"), axe(g))
    g.locator(".banh").nth(2).locator("[data-b=sua]").click(); g.fill("#sn", "Bàn Hoa Sen"); g.click("#ok"); g.wait_for_timeout(500); T("đổi tên bàn", "Bàn Hoa Sen" in g.inner_text(".luoib"))
    print("== mã QR, Excel"); g.click("[data-tab=k]"); g.click("[data-l=mqr]")
    with g.expect_download() as d: g.click("#qzip")
    z = zipfile.ZipFile(d.value.path()); T("tệp nén có đủ 6 ảnh đọc được", z.testzip() is None and len(z.namelist()) == 6 and z.namelist()[0] == "001 co-lan.png" and all(z.read(n)[:4] == b"\x89PNG" for n in z.namelist()), z.namelist()); anh = os.path.join(tempfile.mkdtemp(), "a.png"); open(anh, "wb").write(z.read("002 gia-dinh-anh-nam.png")); g.keyboard.press("Escape"); g.wait_for_timeout(400)
    print("== check-in"); g.click("[data-tab=q]"); T("chưa ai tới", "Chưa có khách nào tới" in g.inner_text("#than")); g.click("[data-q=tao]"); g.wait_for_timeout(500); lk = g.input_value(".copyrow input"); T("có link cho người đón khách", re.search(r"quet\.html\?id=.+#ma=[a-z0-9]{20}$", lk), lk)
    # máy ảnh giả: dựng video từ đúng ảnh QR tải ở trên
    y4m = anh[:-4] + ".y4m"; co = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-i", anh, "-t", "2", "-r", "8", "-vf", "scale=-2:720,pad=1280:720:(ow-iw)/2:0:gray", "-pix_fmt", "yuv420p", y4m]).returncode == 0
    b2 = p.chromium.launch(args=["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", f"--use-file-for-fake-video-capture={y4m}"] if co else []); h = ctx(b2, "iPhone 13", None, permissions=["camera"]).new_page(); e2 = []; h.on("pageerror", lambda e: e2.append(str(e)))
    h.goto(lk); h.wait_for_timeout(1200); T("người đón khách mở được, không cần đăng nhập", "An & Bình" in h.inner_text("#ten") and h.is_visible("#lam")); t = h.content() + str(h.evaluate("JSON.stringify(localStorage)")); T("không lộ số điện thoại, ghi chú", "0912345678" not in t and "bí mật" not in t); T("trợ năng trang quét", axe(h) == [], axe(h)); shot(h, "quet0")
    if co:
        h.click("#bat"); h.wait_for_timeout(3500); T("quét mã QR thật từ máy ảnh ra đúng khách", h.is_visible("#the") and "Gia đình anh Nam" in h.inner_text("#the") and "Bàn 1" in h.inner_text("#the"), h.inner_text("body")[:300]); shot(h, "quet1")
    else: h.evaluate("u=>TXQ.nhan(u)", W + f"t.html?id={cid}&g={ids[1]}")
    T("số người lấy theo câu trả lời", h.inner_text(".sn b") == "5"); h.click('[data-n="-1"]'); h.click("#xn"); h.wait_for_timeout(900); T("ghi khách đã tới", L()["Nam"]["arrived"] == 4 and L()["Nam"]["checkinAt"] > 0 and "Đã lưu" in h.inner_text("#mang"), L()["Nam"])
    h.evaluate("TXQ.nhan('https://example.com/x')"); T("mã lạ: báo rõ", "không phải thiệp mời" in h.inner_text("#the")); h.click("#the [data-dong]"); h.evaluate("u=>TXQ.nhan(u)", W + "t.html?id=khac&g=" + ids[0]); T("mã đám cưới khác", "đám cưới khác" in h.inner_text("#the")); h.click("#the [data-dong]"); h.evaluate("u=>TXQ.nhan(u)", W + f"t.html?id={cid}"); T("mã chung không tên", "không có tên khách" in h.inner_text("#the")); h.click("#the [data-dong]")
    net["cut"] = True; h.fill("#tim", "lan"); h.click("#kq [data-g]"); h.click("#xn"); h.wait_for_timeout(500); h.fill("#tim", "hoa"); h.click("#kq [data-g]"); h.click("#xn"); h.wait_for_timeout(500); T("mất mạng: vẫn ghi, báo chờ gửi", "2 lượt chờ" in h.inner_text("#mang") and h.locator("#vao li").count() == 3, h.inner_text("#mang"))
    h.click("#ngoai"); h.fill("#nt", "Khách lạ"); h.fill("#nn", "2"); h.click("#xn"); h.wait_for_timeout(300); h.on("dialog", lambda d: d.accept()); h.reload(); h.wait_for_timeout(1500); T("tải lại trang khi mất mạng: không mất lượt nào", h.locator("#vao li").count() == 4 and "3 lượt chờ" in h.inner_text("#mang"), h.inner_text("body")[:300])
    net["cut"] = False; h.evaluate("dispatchEvent(new Event('online'))"); h.wait_for_timeout(1500); l = L(); T("có mạng lại: tự gửi đủ, không trùng", l["Lan"]["arrived"] == 2 and l["Hoà"]["arrived"] == 2 and l["Khách lạ"]["arrived"] == 2 and len(l) == 7 and "Đã lưu" in h.inner_text("#mang"), l)
    h.fill("#tim", "lan"); h.click("#kq [data-g]"); T("quét lại: nhắc đã check-in", "Đã check-in lúc" in h.inner_text("#the")); shot(h, "quet2"); h.click("#bo"); h.wait_for_timeout(800); T("bỏ check-in", L()["Lan"]["checkinAt"] == 0)
    g.click("[data-q=moi]"); g.wait_for_timeout(900); T("sổ khách thấy ai đã tới", "8" in g.inner_text(".to b") and "Khách lạ" in g.inner_text(".vao"), g.inner_text("#than")[:200]); shot(g, "checkin"); T("trợ năng tab check-in", axe(g) == [], axe(g))
    g.click("[data-q=tat]"); g.click("#ok"); g.wait_for_timeout(600); h.reload(); h.wait_for_timeout(1500); T("tắt link: người cầm link bị chặn", "hết dùng được" in h.inner_text("#chan") and h.is_hidden("#lam"), h.inner_text("body")[:200])
    T("trang quét chưa đăng nhập, không mã: chỉ báo cần đăng nhập", (h.goto(W + "quet.html?id=" + cid), h.wait_for_timeout(500), "Cần đăng nhập" in h.inner_text("#chan"))[2])
    print("== thiệp của tôi, tạm ẩn"); g.evaluate("API.saveCard({template:'ngoc-trai',data:{groom:{short:'Quân'},bride:{short:'Trang'}}})"); g.goto(W + "my.html"); g.wait_for_timeout(1500); it = g.locator(f'.item[data-id="{cid}"]')
    T("tổng gộp nhiều thiệp", g.is_visible("#tong") and g.locator("#tong div").count() == 5, g.inner_text("#tong")); T("thanh trả lời có đủ số", all(x in " ".join(it.inner_text().split()) for x in ("Sẽ đến 1", "Không đến 1", "Chưa trả lời 5", "Đã tới tiệc 8 người")), it.locator(".tl3").inner_text()); shot(g, "my"); T("trợ năng Thiệp của tôi", axe(g) == [], axe(g))
    it.locator("[data-an]").click(); g.click("#ok"); g.wait_for_timeout(1200); T("tạm ẩn: hiện rõ trạng thái", "Đang tạm ẩn" in it.inner_text() and "Mở lại cho khách xem" in it.inner_text(), it.inner_text())
    k = ctx(b, "iPhone 13").new_page(); k.goto(W + "t.html?id=" + cid); k.wait_for_timeout(1500); T("khách mở link: chỉ thấy lời báo", "tạm ẩn thiệp này" in k.inner_text("body") and k.locator("iframe").count() == 0, k.inner_text("body")); it.locator("[data-viec]").click(); g.wait_for_timeout(1200); k.reload(); k.wait_for_timeout(2500); T("mở lại: khách xem được", k.locator("iframe").count() == 1)
    m = ctx(b, "iPhone 13", "TK").new_page(); m.goto(W + "khach.html?id=" + cid); m.wait_for_timeout(1000)
    for t in "bq": m.click(f"[data-tab={t}]"); m.wait_for_timeout(400); T(f"điện thoại tab {t}: không tràn", m.evaluate("document.documentElement.scrollWidth<=innerWidth")); shot(m, "dt-" + t)
    m.goto(W + "my.html"); m.wait_for_timeout(1500); T("điện thoại Thiệp của tôi: không tràn", m.evaluate("document.documentElement.scrollWidth<=innerWidth")); shot(m, "dt-my"); T("không lỗi JavaScript", er == [] and e2 == [], er + e2)
print("\nKẾT QUẢ BÀN TIỆC, CHECK-IN:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(bool(bad))
