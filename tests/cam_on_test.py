"""Nhắc khách trả lời và lời cảm ơn sau cưới. Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/cam_on_test.py [thư mục ảnh]"""
import re, sys, os, json, datetime, urllib.request
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; OUT = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else None
bad = []; er = []; PH = None; sys.path.insert(0, "/tmp"); AX = open("/tmp/ax/node_modules/axe-core/axe.min.js").read() if os.path.exists("/tmp/ax") else None
if OUT: sys.argv = ["x"]; import chup; PH = chup.route; os.makedirs(OUT, exist_ok=True)
def T(n, ok, info=""):
    print(("✔ " if ok else "✘ ") + n + (f"  [{str(info)[:400]}]" if not ok else "")); ok or bad.append(n)
OP = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def A(a, **o): return json.loads(OP.open(M, json.dumps(dict(o, a=a)).encode()).read())
hom = lambda n: (datetime.date.today() + datetime.timedelta(days=n)).isoformat()
with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx(tok, dev=None):
        c = b.new_context(permissions=["clipboard-read", "clipboard-write"], **(p.devices[dev] if dev else {"viewport": {"width": 1280, "height": 900}}))
        c.route(re.compile(r".*fonts\.(googleapis|gstatic).*"), PH or (lambda r: r.abort())); c.route(re.compile(r".*(vietqr|accounts\.google|maps\.google|zalo\.me).*"), lambda r: r.abort())
        c.route(re.compile(r"https://lh3\.googleusercontent\.com/.*"), lambda r: r.fulfill(path=f"assets/demo/0{1 + sum(map(ord, r.request.url)) % 8}.webp", content_type="image/webp"))
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), lambda r: r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data)))
        c.add_init_script("try{localStorage.setItem('tx-chi-tiet','1');delete Navigator.prototype.share}catch(e){}")
        if tok: c.add_init_script("try{localStorage.setItem('tx-session',JSON.stringify({token:'%s',email:'x',name:'x'}))}catch(e){}" % tok)
        g = c.new_page(); g.on("pageerror", lambda e: er.append(str(e))); return g
    def shot(g, n):
        if OUT: g.wait_for_timeout(900); g.screenshot(path=f"{OUT}/{n}.png")
    for dev in (None, "iPhone 13"):
        k = "dt" if dev else "mt"; print("==", dev or "máy tính"); g = ctx("TK", dev); g.goto(W + "my.html"); g.wait_for_timeout(700)
        tao = lambda ngay: g.evaluate("n=>{const d=TX.norm({groom:{short:'An',full:'Trần An'},bride:{short:'Bình',full:'Lê Bình'},events:[{title:'Tiệc cưới',date:n,time:'11:30',venue:'Nhà hàng Sen Vàng',address:'Huế'}],sd:{event:0}});d.timeline=[];return API.saveCard({template:'ngoc-trai',data:d}).then(c=>c.id)}", ngay)
        # nhắc
        id = tao(hom(10)); ids = A("guestSave", token="TK", id=id, guests=[{"title": "Cô", "name": "Lan"}, {"name": "Nam"}, {"name": "Hoà"}, {"name": "Mai"}])["data"]; A("guestSent", token="TK", id=id, ids=ids[:3]); A("rsvp", id=id, g=ids[2], attend="Có", count="2")
        L = lambda: {x["id"]: x for x in A("guestList", token="TK", id=id)["data"]["guests"]}
        g.goto(W + "khach.html?id=" + id); g.wait_for_timeout(1300); T("còn khách chưa gửi: có cả hai việc, đếm đúng số cần nhắc", g.locator(".lam [data-l=gui]").count() == 1 and "Nhắc 2 khách chưa trả lời" in g.inner_text(".lam")); shot(g, k + "-so")
        g.click(".lam [data-l=nhac]"); g.wait_for_timeout(300); t = g.inner_text(".dlg"); ng = datetime.date.today() + datetime.timedelta(days=10); T("tin nhắc: có tên, ngày cưới, link riêng", "Nhắc Cô Lan" in t and f"ngày cưới {ng.day}/{ng.month}" in t and "g=" + ids[0] in t and "Khách 1 trong 2" in t, t); shot(g, k + "-nhac")
        g.click("#b1"); g.wait_for_timeout(300); T("tin đã sao chép đúng", "Cô Lan" in g.evaluate("navigator.clipboard.readText()")); g.click("#b1"); g.wait_for_timeout(300); g.click("#b5"); g.wait_for_timeout(300); T("xong: nói đã nhắc 1, bỏ qua 1", "nhắc 1 khách, bỏ qua 1" in g.inner_text(".dlg"), g.inner_text(".dlg")); g.click("#dong"); g.wait_for_timeout(900)
        x = L(); T("máy chủ ghi giờ nhắc, giờ gửi thiệp giữ nguyên", x[ids[0]]["nhacAt"] > 0 and not x[ids[1]]["nhacAt"] and x[ids[0]]["sentAt"] < x[ids[0]]["nhacAt"]); T("khách vừa nhắc không hiện lại, danh sách ghi đã nhắc", "Nhắc 1 khách" in g.inner_text(".lam") and "đã nhắc" in g.locator(".k").first.inner_text())
        g.click("[data-l=cau]"); g.wait_for_timeout(300); g.click('#cloai [data-k="nhac"]'); g.fill("#ct", "Nhắc {tên}: {link}"); g.click('#cloai [data-k="moi"]'); T("đổi loại không lẫn câu", "Thân mời" in g.input_value("#ct")); g.click("#cl"); g.wait_for_timeout(400); g.click(".lam [data-l=nhac]"); g.wait_for_timeout(300); T("câu nhắc riêng được dùng", "Nhắc Nam: http" in g.inner_text(".tin"), g.inner_text(".tin")); g.keyboard.press("Escape"); g.wait_for_timeout(400)
        # cảm ơn
        i2 = tao(hom(-3)); j = A("guestSave", token="TK", id=i2, guests=[{"title": "Cô", "name": "Lan"}, {"name": "Nam"}])["data"]; A("rsvp", id=i2, g=j[0], attend="Có", count="2")
        g.goto(W + "my.html"); g.wait_for_timeout(1500); v = g.locator(f'[data-id="{i2}"] .viec'); T("qua ngày cưới: gợi ý cảm ơn khách", "Cảm ơn khách đã đến" in v.inner_text(), v.inner_text())
        g.goto(W + "khach.html?id=" + i2); g.wait_for_timeout(1300); T("sổ khách: việc chính là gửi lời cảm ơn", "Gửi lời cảm ơn" in g.inner_text(".lam") and g.locator(".lam>[data-l=gui]").count() == 0); g.click(".lam [data-l=cam]"); g.wait_for_timeout(300); T("chưa bật thì nhắc soạn trước", "chưa bật" in g.inner_text(".dlg")); g.click(".dlg a.primary"); g.wait_for_timeout(2500)
        T("mở đúng mục Lời cảm ơn", g.evaluate("document.querySelector('.grp[data-k=camOn]').open && document.querySelectorAll('.grp[open]').length===1")); f = lambda: g.evaluate("document.getElementById('pv').contentDocument.getElementById('camOn')?document.getElementById('pv').contentDocument.getElementById('camOn').innerText:''"); T("chưa bật: xem trước không có", f() == "")
        g.click('[data-sw="camOn.bat"]'); g.locator('[data-alb="camOn.anh"] input').set_input_files([f"assets/demo/0{n}.webp" for n in (1, 2, 3)]); g.wait_for_timeout(2500); g.fill('[data-p="camOn.loi"]', "Cảm ơn mọi người <b>nhiều</b>"); g.wait_for_timeout(1500); T("bật lên: thêm 3 ảnh, xem trước thấy ngay, chữ thường", g.locator('[data-alb="camOn.anh"] .pic').count() == 3 and "<b>nhiều</b>" in f(), f()); T("ảnh cảm ơn không lẫn vào album cưới", g.locator("#album .pic").count() == 0, g.locator("#album .pic").count())
        try: g.wait_for_function("localStorage.getItem('tx-draft-'+new URLSearchParams(location.search).get('id'))===null", timeout=12000); luu = True
        except Exception: luu = False
        T("tự lưu xong thì bản tạm trên máy được dọn", luu); shot(g, k + "-soan")
        g.click("#pub"); g.wait_for_timeout(2000); g.keyboard.press("Escape"); h = ctx(None, dev); h.goto(W + f"t.html?id={i2}&g={j[0]}"); h.wait_for_timeout(2500); w = h.frames[1]; w.evaluate("document.getElementById('open').click()"); h.wait_for_timeout(3500)
        T("khách mở thiệp: thấy lời cảm ơn có tên mình, đủ ảnh", w.is_visible("#camOn") and "Cảm ơn Cô Lan" in w.inner_text("#camOn") and w.locator("#camOn img").count() == 3, w.inner_text("#camOn")[:200]); shot(h, k + "-camon"); T("không còn hỏi tham dự", w.locator("#rsvpF").count() == 0 and "Tham dự" not in w.inner_text(".tx-bar")); T("không tràn ngang", w.evaluate("document.getElementById('camOn').scrollWidth<=innerWidth"))
        w.evaluate("document.querySelector('#camOn [data-open=wishM]').click()"); h.wait_for_timeout(500); T("gửi lời chúc ngay từ lời cảm ơn", w.is_visible("#wishF")); w.evaluate("document.querySelector('#wishM [data-close]').click()"); h.wait_for_timeout(400); w.click("[data-camon]"); h.wait_for_timeout(300); T("Xem lại thiệp cưới: về thiệp, cuộn được", not w.is_visible("#camOn") and w.evaluate("getComputedStyle(document.body).overflowY") != "hidden")
        g.goto(W + "my.html"); g.wait_for_timeout(1500); T("Thiệp của tôi: đổi thành gửi lời cảm ơn", "Chọn khách để gửi" in v.inner_text()); v.locator("a").click(); g.wait_for_timeout(1500); t = g.inner_text(".dlg"); T("mở thẳng hộp gửi, chỉ khách đã đến", "Cảm ơn Cô Lan" in t and "Nam" not in t and "lời cảm ơn và vài tấm ảnh" in t, t); g.click("#b1"); g.wait_for_timeout(300); g.click("#b1"); g.wait_for_timeout(900); T("ghi đã cảm ơn", A("guestList", token="TK", id=i2)["data"]["guests"][0]["camAt"] > 0)
        for i in (id, i2): g.evaluate("i=>API.deleteCard(i).then(()=>API.purgeCard(i))", i)
    # mọi mẫu: chữ đọc rõ
    g = ctx(None, "iPhone 13"); g.goto(W + "t.html?demo=ngoc-trai"); g.wait_for_timeout(800); g.evaluate("TX.loadAll()"); ds = g.evaluate("TX_DM.map(t=>t.id)"); xau = []; q = ctx(None, "iPhone 13")
    if AX:
        q.goto(W + "terms.html")
        for i in ds:
            q.set_content(g.evaluate("i=>{const d=TX.sample();d.camOn={bat:true,loi:'Cảm ơn bạn nhiều',anh:['assets/demo/01.webp']};return TX.doc(i,d,{mode:'preview',camOn:true,guest:'Cô Lan'})}", i).replace("<head>", f'<head><base href="{W}">'), wait_until="domcontentloaded"); q.wait_for_timeout(250); q.evaluate(AX); v = q.evaluate("axe.run('#camOn',{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>v.id+' '+v.nodes.map(n=>n.target.join(' ')+' '+((n.any[0]||{}).data||{}).contrastRatio)))"); v and xau.append((i, v))
            if OUT and i in ("phung-kim", "song-hy", "da-kim", "rap-cu", "ruou-vang", "vuon-o-liu"): q.wait_for_timeout(500); q.screenshot(path=f"{OUT}/m-{i}.png")
    T(f"{len(ds)} mẫu: lời cảm ơn đọc rõ", not xau, xau); T("không lỗi JavaScript", not er, er); b.close()
print("\nKẾT QUẢ NHẮC KHÁCH, CẢM ƠN:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(1 if bad else 0)
