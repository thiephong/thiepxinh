"""Kiểm thử sổ khách mời: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/so_khach_test.py [thư mục ảnh]"""
import re, sys, json, io, tempfile, os
import openpyxl
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; bad = []; OUT = sys.argv[1] if len(sys.argv) > 1 else None
def T(n, ok, i=""):
    print(("✔ " if ok else "✘ ") + n + ("" if ok else f"  [{str(i)[:400]}]"));
    if not ok: bad.append(n)
tmp = tempfile.mkdtemp()
def xl(rows, ten="k.xlsx"):
    wb = openpyxl.Workbook(); [wb.active.append(r) for r in rows]; p = os.path.join(tmp, ten); wb.save(p); return p
with sync_playwright() as p:
    b = p.chromium.launch(); net = {"cut": False}
    for dev in (None, "iPhone 13"):
        print("==", dev or "máy tính"); er = []; o = dict(p.devices[dev]) if dev else {"viewport": {"width": 1280, "height": 860}}
        c = b.new_context(**o, accept_downloads=True); c.route(re.compile(r".*(fonts\.g|googleapis|gstatic|vietqr|accounts\.google|maps\.google|zalo\.me).*"), lambda r: r.abort())
        if not dev: c.grant_permissions(["clipboard-read", "clipboard-write"])
        def api(r):
            if net["cut"]: return r.abort()
            r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data))
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), api)
        c.add_init_script("window.print=()=>window.__in=(window.__in||0)+1;" + ("navigator.share=async d=>{(window.__sh=window.__sh||[]).push(d.text)};" if dev else ""))
        g = c.new_page(); g.on("pageerror", lambda e: er.append(str(e))); g.on("dialog", lambda d: d.accept())
        shot = lambda n: OUT and g.screenshot(path=f"{OUT}/{n}_{'dt' if dev else 'mt'}.png")
        g.goto(W + "khach.html?id=x"); g.wait_for_timeout(500); T("chưa đăng nhập: chỉ hiện đăng nhập", "Đăng nhập để mở" in g.inner_text("#noi"))
        g.evaluate("localStorage.setItem('tx-session',JSON.stringify({token:'TK',email:'x',name:'x'}))")
        cid = g.evaluate("API.saveCard({template:'sen-som',data:{groom:{short:'An'},bride:{short:'Bình'}}}).then(c=>c.id)"); g.wait_for_timeout(200)
        L = lambda: g.evaluate("i=>API.so('guestList',i)", cid)
        g.goto(W + "my.html"); g.wait_for_timeout(900); g.click("text=Sổ khách mời"); g.wait_for_timeout(1200); T("mở từ Thiệp của tôi, sổ trống có hướng dẫn", "khach.html" in g.url and "Bắt đầu với danh sách" in g.inner_text("#noi")); shot("trong")
        # thêm tay
        g.click("[data-l=them]"); g.fill("#gt", "Cô"); g.fill("#gten", "Lan Hương"); g.fill("#gp", "0912 345 678"); g.click(".nhomn button >> text=Nhà gái"); g.select_option("#gm", "3"); T("thấy trước lời mời trên thiệp", "Thân mời Cô Lan Hương" in g.inner_text("#gx")); shot("them")
        net["cut"] = True; g.click("#gl"); g.wait_for_timeout(500); T("mất mạng khi thêm: báo lỗi, giữ chữ", "Mạng yếu" in g.inner_text("#ge") and g.input_value("#gten") == "Lan Hương"); net["cut"] = False
        g.click("#gl"); g.wait_for_timeout(900); T("thêm khách", len(L()["guests"]) == 1 and "Cô Lan Hương" in g.inner_text("#ds"), L())
        g.click("[data-l=them]"); g.fill("#gt", "Cô"); g.fill("#gten", "lan huong"); g.click("#gl"); g.wait_for_timeout(300); T("trùng tên: hỏi lại, chưa lưu", "đã có" in g.inner_text("#ge") and len(L()["guests"]) == 1); g.keyboard.press("Escape"); g.wait_for_timeout(400)
        # nhập Excel
        f = xl([["DANH SÁCH KHÁCH"], [], ["STT", "Họ và tên", "SĐT", "Bên", "Số người", "Ghi chú"], [1, "Bác Hoà", 987654321, "nha trai", 2, None], [2, "Gia đình anh Nam", "84901234567", "Bạn bè", 4, "Bàn 5"], [3, None, "0911", None, None, None], [4, "Cô Lan Hương", None, "Nhà gái", None, None], [5, "Chị Thảo", "123", "Hàng xóm", 99, None], [6, "Bác Hoà", None, None, None, None], [7, "=1+1", None, None, None, None], [8, "Trần <b>Đức</b>", None, None, 1, None]])
        g.click("[data-l=nhap]"); g.set_input_files("#nf", f); g.wait_for_timeout(700); t = g.inner_text("#nb"); shot("nhap")
        T("đọc tệp Excel, báo đúng dòng lỗi và dòng trùng", "3 khách sẽ được thêm" in t and "Thiếu tên khách" in t and "“99” phải từ 1 đến 20" in t and "Đã có trong sổ" in t and "Trùng với dòng 4" in t, t[:600])
        g.click("#no"); g.wait_for_timeout(1000); gs = {x["name"]: x for x in L()["guests"]}
        T("nhập xong: số 0 đầu được trả lại, nhóm khớp dù viết không dấu", gs["Bác Hoà"]["phone"] == "0987654321" and gs["Bác Hoà"]["group"] == "Nhà trai" and gs["Gia đình anh Nam"]["phone"] == "0901234567" and gs["Gia đình anh Nam"]["max"] == 4 and gs["Gia đình anh Nam"]["note"] == "Bàn 5" and "Trần <b>Đức</b>" in gs and len(gs) == 4, gs)
        T("tên có ký tự lạ hiện đúng chữ", "Trần <b>Đức</b>" in g.inner_text("#ds"))
        g.click("[data-l=nhap]"); g.fill("#nd", "Bạn Tuấn\nBạn Mai, Hà Nội\n\nBạn Tuấn"); g.click("#nx"); g.wait_for_timeout(300); g.select_option("#nmd", "Bạn bè"); g.click("#no"); g.wait_for_timeout(900); gs = {x["name"]: x for x in L()["guests"]}; T("dán danh sách tên", "Bạn Mai, Hà Nội" in gs and gs["Bạn Tuấn"]["group"] == "Bạn bè" and len(gs) == 6, list(gs))
        g.click("[data-l=nhap]"); g.set_input_files("#nf", {"name": "a.xls", "mimeType": "x", "buffer": b"\xd0\xcf\x11\xe0abc"}); g.wait_for_timeout(300); T("tệp .xls cũ: hướng dẫn lưu lại", ".xlsx" in g.inner_text("#ne")); g.keyboard.press("Escape"); g.wait_for_timeout(400)
        # gửi
        g.locator(".k", has_text="Bác Hoà").locator("[data-gui]").click(); g.wait_for_timeout(400); tin = g.inner_text(".tin"); ma = gs["Bác Hoà"]["id"]; T("câu nhắn đúng tên và link riêng", "Bác Hoà" in tin and f"t.html?id={cid}&g={ma}" in tin, tin); shot("gui")
        g.click("#b1"); g.wait_for_timeout(500)
        if dev: T("điện thoại: mở bảng chia sẻ của máy", ma in g.evaluate("window.__sh[0]"))
        else: T("máy tính: sao chép tin nhắn", ma in g.evaluate("navigator.clipboard.readText()")); g.click("#b1"); g.wait_for_timeout(500)
        g.wait_for_timeout(500); T("đánh dấu đã gửi", next(x for x in L()["guests"] if x["id"] == ma)["sentAt"] > 0 and "Đã gửi" in g.locator(".k", has_text="Bác Hoà").inner_text())
        g.click("[data-l=gui]"); g.wait_for_timeout(300); T("gửi lần lượt khách chưa nhận", "trong 5" in g.inner_text("#gg"), g.inner_text("#gg")); g.click("#b5"); g.wait_for_timeout(150)
        for _ in range(4): g.click("#b1"); g.wait_for_timeout(250); dev or (g.click("#b1"), g.wait_for_timeout(250))
        T("xong lượt gửi, đếm đúng", "Đã đánh dấu gửi 4 khách, bỏ qua 1" in g.inner_text("#gg"), g.inner_text("#gg")); g.click("#dong"); g.wait_for_timeout(1200); T("máy chủ ghi đủ", sum(1 for x in L()["guests"] if x["sentAt"]) == 5)
        # khách thật mở thiệp
        k = b.new_context(**p.devices["iPhone 13"]); k.route(re.compile(r".*(fonts\.g|googleapis|gstatic|vietqr|maps\.google).*"), lambda r: r.abort()); k.route(re.compile(r"https://script\.google\.com/macros/.*"), api); h = k.new_page(); ln = gs["Gia đình anh Nam"]["id"]
        h.goto(W + f"t.html?id={cid}&g={ln}"); h.wait_for_timeout(3600); fr = h.frames[1]; T("khách mở link: thấy tên, chỉ chọn được tối đa 4 người", fr.evaluate("document.body.textContent.includes('Gia đình anh Nam')&&document.querySelector('#rsvpF [name=count]').options.length===4"), fr.evaluate("document.querySelector('#rsvpF [name=count]').outerHTML"))
        fr.evaluate("()=>{const r=document.querySelector('#rsvpF');r.count.value='3';r.requestSubmit()}"); h.goto(W + f"t.html?id={cid}&g={gs['Bạn Tuấn']['id']}"); h.wait_for_timeout(3600); h.goto(W + f"t.html?id={cid}"); h.wait_for_timeout(2600); h.frames[1].evaluate("()=>{const r=document.querySelector('#rsvpF');r.name.value='Bác Hoà';r.count.value='2';r.requestSubmit();const w=document.querySelector('#wishF');w.name.value='Mai';w.msg.value='Trăm năm hạnh phúc'}"); h.wait_for_timeout(700); h.frames[1].evaluate("document.querySelector('#wishF').requestSubmit()"); h.wait_for_timeout(700)
        g.click("[data-l=moi]"); g.wait_for_timeout(900); t = g.inner_text("#noi"); T("trạng thái: sẽ đến 3 người, đã xem", "Sẽ đến, 3 người" in g.locator(".k", has_text="anh Nam").inner_text() and "Đã xem" in g.locator(".k", has_text="Bạn Tuấn").inner_text(), t[:500]); T("tổng người gồm cả link chung", g.locator("[data-loc=den] b").inner_text() == "5"); T("trả lời link chung nằm riêng", "Trả lời qua link chung" in t); shot("so")
        g.click("[data-gan]"); g.wait_for_timeout(300); g.click("#kq [data-id]"); g.wait_for_timeout(900); T("gắn vào đúng khách, tổng không đổi", g.locator(".khac").count() == 0 and g.locator("[data-loc=den] b").inner_text() == "5" and "Sẽ đến, 2" in g.locator(".k", has_text="Bác Hoà").inner_text())
        # lọc, tìm
        g.click("[data-loc=chuatl]"); g.wait_for_timeout(200); T("lọc chưa trả lời", g.locator(".k").count() == 4, g.locator(".k").count()); g.click("[data-loc='']"); g.fill("#tim", "nam"); g.wait_for_timeout(350); T("tìm không dấu", g.locator(".k").count() == 1); g.fill("#tim", "0987"); g.wait_for_timeout(350); T("tìm theo số điện thoại", g.locator(".k").count() == 1); g.fill("#tim", ""); g.wait_for_timeout(350)
        g.select_option("#lnhom", "Bạn bè"); g.wait_for_timeout(200); T("lọc nhóm", g.locator(".k").count() == 3)
        # chọn nhiều, đổi nhóm, xuất
        g.click("#tatca"); g.click("[data-l=cnhom]"); g.fill("#gn", "Cấp ba"); g.click("#ok"); g.wait_for_timeout(900); T("đổi nhóm nhiều khách, giữ nguyên thông tin khác", sum(1 for x in L()["guests"] if x["group"] == "Cấp ba") == 3 and next(x for x in L()["guests"] if x["id"] == ln)["max"] == 4)
        g.select_option("#lnhom", "") ; g.wait_for_timeout(200)
        with g.expect_download() as d: g.click("[data-l=xuat]")
        pth = os.path.join(tmp, "ra.xlsx"); d.value.save_as(pth); w = [[x.value for x in r] for r in openpyxl.load_workbook(pth).active.rows]; T("xuất Excel mở được, đủ khách và link", len(w) == 7 and w[0][1] == "Tên khách" and any(r[1] == "Gia đình anh Nam" and r[6] == "Sẽ đến" and r[7] == 3 and ln in r[-1] for r in w) and d.value.suggested_filename == "Khach moi an-binh.xlsx", [w, d.value.suggested_filename])
        g.click("[data-l=nhap]"); g.set_input_files("#nf", pth); g.wait_for_timeout(500); T("nhập lại chính tệp đã xuất: nhận ra trùng hết", "0 khách sẽ được thêm" in g.inner_text("#nb") and "6 dòng trùng" in g.inner_text("#nb"), g.inner_text("#nb")[:300]); g.keyboard.press("Escape"); g.wait_for_timeout(400)
        # QR
        g.locator(".k", has_text="Bác Hoà").locator("[data-qr]").click(); g.wait_for_timeout(400); src = g.get_attribute(".qr", "src"); shot("qr")
        import base64, cv2, numpy as np, zxingcpp   # pip install zxing-cpp opencv-python-headless
        doc = lambda x: (zxingcpp.read_barcodes(x) or [type("K", (), {"text": ""})])[0].text
        im = cv2.imdecode(np.frombuffer(base64.b64decode(src.split(",")[1]), np.uint8), 1); T("mã QR quét ra đúng link", doc(im) == W + f"t.html?id={cid}&g={ma}", doc(im))
        with g.expect_download() as d: g.click("#qt")
        d.value.save_as(os.path.join(OUT or tmp, "qr.png")); q = cv2.imread(os.path.join(OUT or tmp, "qr.png")); T("ảnh QR tải về quét được", ma in doc(q)); g.click("#qi"); g.wait_for_timeout(300); T("in QR", g.evaluate("window.__in") == 1 and g.locator("#in svg").count() == 1)
        # ghi trả lời giúp khách, xoá, lời chúc
        g.locator(".k", has_text="Bạn Mai").locator("[data-sua]").click(); g.select_option("#rn", "2"); g.click("[data-r='Có']"); g.wait_for_timeout(900); T("ghi trả lời giúp khách", next(x for x in L()["guests"] if "Mai" in x["name"])["rsvp"]["count"] == "2")
        g.locator(".k", has_text="anh Nam").locator("[data-sua]").click(); g.click("#gxoa"); g.wait_for_timeout(400); g.click("#ok"); g.wait_for_timeout(1000); T("xoá khách đã trả lời: câu trả lời không mất", len(L()["guests"]) == 5 and len(L()["khac"]) == 1 and g.locator(".khac").count() == 1)
        g.click("[data-tab=c]"); g.wait_for_timeout(200); T("xem lời chúc", "Trăm năm hạnh phúc" in g.inner_text("#than")); g.click("[data-an]"); g.wait_for_timeout(700); T("ẩn lời chúc", "Chưa có lời chúc" in g.inner_text("#than")); g.click("[data-tab=k]")
        # 1.000 khách
        import urllib.request, json as js; urllib.request.build_opener(urllib.request.ProxyHandler({})).open(M, js.dumps({"a": "adActivate", "token": "TA", "id": cid, "kind": "moi", "amount": 99000}).encode()).read(); g.reload(); g.wait_for_timeout(1500)   # bản dùng thử chỉ có 20 khách
        f = xl([["Tên khách", "Nhóm"]] + [[f"Khách số {i}", "Nhà trai" if i % 2 else "Nhà gái"] for i in range(995)], "to.xlsx"); g.click("[data-l=nhap]"); g.set_input_files("#nf", f); g.wait_for_selector("#no"); g.click("#no"); g.wait_for_timeout(2500); n = len(L()["guests"]); t0 = g.evaluate("performance.now()"); g.fill("#tim", "so 77"); g.wait_for_function("document.querySelectorAll('.k').length<20"); dt = g.evaluate("performance.now()") - t0; T(f"1.000 khách: nhập được, tìm trong {dt:.0f} ms", n == 1000 and dt < 900, n)
        T("không tràn ngang", g.evaluate("document.documentElement.scrollWidth<=innerWidth")); T("không lỗi JavaScript", not er, er); g.evaluate("i=>API.deleteCard(i)", cid); c.close()
print("\nKẾT QUẢ SỔ KHÁCH:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(bool(bad))
