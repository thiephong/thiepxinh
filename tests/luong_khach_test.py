"""Kiểm thử luồng khách hàng: soạn, xuất bản, tự lưu, mất mạng, hai nơi cùng sửa, khách xác nhận.
Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/luong_khach_test.py"""
import re, sys
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"
bad = []
def T(name, ok, info=""):
    print(("✔ " if ok else "✘ ") + name + (f"  [{str(info)[:250]}]" if not ok else ""))
    if not ok: bad.append(name)

def PB(g):
    """Bấm Xuất bản; thiệp thử còn chữ mẫu nên qua luôn hộp nhắc"""
    g.click("#pub"); g.wait_for_timeout(150)
    if g.locator(".dlg #sCu").count(): g.click("#sCu")
with sync_playwright() as p:
    b = p.chromium.launch(); net = {"mode": "ok"}
    def ctx(tok, dev=None):
        c = b.new_context(**(p.devices[dev] if dev else {"viewport": {"width": 1280, "height": 800}}))
        c.route(re.compile(r".*(fonts\.g|googleapis|gstatic|vietqr|accounts\.google|maps\.google).*"), lambda r: r.abort())
        def api(r):
            if net["mode"] == "cut": return r.abort()
            res = r.fetch(url=M, method="POST", post_data=r.request.post_data)
            if net["mode"] == "lost": return r.abort()      # máy chủ đã nhận, câu trả lời bị mất
            r.fulfill(response=res)
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), api)
        c.add_init_script("try{localStorage.setItem('tx-chi-tiet','1')}catch(e){}")   # các bài này thử trình sửa đầy đủ
        if tok: c.add_init_script(f"localStorage.setItem('tx-session',JSON.stringify({{token:'{tok}',email:'x',name:'x'}}))")
        return c
    G, B = '[data-p="groom.short"]', '[data-p="bride.short"]'
    for dev in (None, "iPhone 13"):
        print("==", dev or "máy tính"); net["mode"] = "ok"; er = []
        c = ctx("TA", dev); g = c.new_page(); g.on("pageerror", lambda e: er.append(str(e)))
        g.on("dialog", lambda d: d.accept())
        g.goto(W + "editor.html?tpl=sen-som"); g.wait_for_timeout(1000)
        g.fill(G, "Đức Anh"); g.fill(B, "Mai"); g.wait_for_timeout(300)
        g.goto(W + "editor.html?tpl=lavender"); g.wait_for_timeout(1000)
        T("chọn mẫu khác khi chưa xuất bản: giữ chữ đã gõ, dùng mẫu mới", g.input_value(G) == "Đức Anh" and g.input_value("#tpl") == "lavender" and g.locator("#res").count() == 1)
        net["mode"] = "cut"; PB(g); g.wait_for_timeout(900)
        T("xuất bản lúc mất mạng: báo lỗi, không hiện 'đã sẵn sàng'", g.locator(".dlg").count() == 0 and "Chưa xuất bản" in g.inner_text("#st") and g.is_enabled("#pub"))
        net["mode"] = "ok"; PB(g); g.wait_for_timeout(1500)
        T("xuất bản ra link", g.locator(".dlg").count() == 1 and "id=" in g.url, g.url)
        cid = re.search("id=([^&]+)", g.url).group(1); g.keyboard.press("Escape"); g.wait_for_timeout(400)
        ten = "d=>d.groom.short+'|'+d.bride.short"
        read = lambda: g.evaluate("i=>API.getCard(i,{fresh:1}).then(c=>(%s)((c.draft||c).data))" % ten, cid)      # bản mới nhất, chủ thiệp thấy
        khach = lambda: g.evaluate("i=>API.getCard(i).then(c=>(%s)(c.data))" % ten, cid)                         # bản khách đang thấy
        g.fill(G, "Đức Anh 2"); g.wait_for_timeout(2500); T("tự lưu vào bản nháp, khách vẫn thấy bản cũ", read() == "Đức Anh 2|Mai" and khach() == "Đức Anh|Mai" and g.locator("#nhap").count() == 1, [read(), khach()])
        T("dòng trạng thái lưu nhìn thấy được", g.is_visible("#st") and "Đã lưu" in g.inner_text("#st"), g.inner_text("#st"))
        PB(g); g.wait_for_timeout(1200); T("xuất bản: khách thấy bản mới, hết dòng báo nháp, nút thành Lấy link", khach() == "Đức Anh 2|Mai" and g.locator("#nhap").count() == 0 and g.inner_text("#pub") == "Lấy link", khach()); g.keyboard.press("Escape"); g.wait_for_timeout(400)
        g.fill(G, "Lỡ tay"); g.wait_for_timeout(2300); g.reload(); g.wait_for_timeout(1000); T("mở lại trình sửa: tiếp tục từ bản nháp", g.input_value(G) == "Lỡ tay" and g.locator("#nhap").count() == 1 and g.inner_text("#pub") == "Xuất bản")
        g.click("#boNhap"); g.click("#bn"); g.wait_for_timeout(900); T("bỏ thay đổi: về đúng bản khách đang thấy", g.input_value(G) == "Đức Anh 2" and read() == khach() and g.locator("#nhap").count() == 0, [read(), khach()])
        g.fill(G, "Bấm liền"); PB(g); g.wait_for_timeout(1500); T("gõ xong bấm Xuất bản ngay: không mất chữ", khach().startswith("Bấm liền"), khach()); g.keyboard.press("Escape"); g.wait_for_timeout(400)
        lạ = ctx("TK", dev).new_page(); lạ.goto(W + "editor.html?id=" + cid); lạ.wait_for_timeout(1200); T("tài khoản khác mở trình sửa: không thấy nội dung, được nhắc đăng nhập đúng tài khoản", lạ.locator(G).count() == 0 and lạ.locator(".dlg").count() == 1); lạ.close()
        # hai nơi cùng sửa
        a = c.new_page(); d = ctx("TA", dev).new_page()
        for t in (a, d): t.on("pageerror", lambda e: er.append(str(e))); t.on("dialog", lambda x: x.accept()); t.goto(W + "editor.html?id=" + cid); t.wait_for_timeout(900)
        a.fill(G, "Chú rể"); a.wait_for_timeout(2300); d.fill(B, "Cô dâu"); d.wait_for_timeout(2800)
        T("sửa 2 mục khác nhau ở 2 nơi: giữ đủ cả hai", read() == "Chú rể|Cô dâu" and d.input_value(G) == "Chú rể", read())
        T("đang gõ không bị mất con trỏ khi ghép", d.evaluate("document.activeElement.dataset.p") == "bride.short")
        a.reload(); a.wait_for_timeout(900); a.fill(B, "Nơi A"); a.wait_for_timeout(2600); d.fill(B, "Nơi B"); d.wait_for_timeout(2600)
        T("cùng sửa một ô: hỏi trước khi ghi đè", d.locator("#cMine").count() == 1 and read().endswith("Nơi A"), read())
        d.click("#cThey"); d.wait_for_timeout(1200); T("chọn chữ ở nơi kia", read().endswith("Nơi A") and d.input_value(B) == "Nơi A", read())
        a.reload(); a.wait_for_timeout(900); a.fill(B, "A3"); a.wait_for_timeout(2600); d.fill(B, "B3"); d.wait_for_timeout(2600)
        if d.locator("#cMine").count(): d.click("#cMine")
        d.wait_for_timeout(1200); T("chọn chữ vừa gõ", read().endswith("B3"), read())
        # mất mạng khi lưu
        net["mode"] = "cut"; d.fill(B, "Offline"); d.wait_for_timeout(2300); T("mất mạng: báo chưa lưu", "thử lại" in d.inner_text("#st"), d.inner_text("#st"))
        net["mode"] = "ok"; d.wait_for_timeout(6500); T("có mạng lại: tự lưu", read().endswith("Offline"), read())
        net["mode"] = "lost"; d.fill(B, "Mất trả lời"); d.wait_for_timeout(2300); net["mode"] = "ok"; d.wait_for_timeout(6500)
        T("máy chủ đã lưu nhưng mất câu trả lời: không báo đụng giả", d.locator("#cMine").count() == 0 and "Đã lưu" in d.inner_text("#st"), d.inner_text("#st"))
        net["mode"] = "cut"; d.fill(B, "Gõ rồi đóng"); d.wait_for_timeout(2300); d.goto("about:blank"); net["mode"] = "ok"
        d.goto(W + "editor.html?id=" + cid); d.wait_for_timeout(2500); T("đóng trang khi chưa lưu, mở lại: khôi phục và lưu", d.input_value(B) == "Gõ rồi đóng" and read().endswith("Gõ rồi đóng"), read())
        PB(d); d.wait_for_timeout(1500); T("xuất bản sau khi khôi phục", khach().endswith("Gõ rồi đóng"), khach())
        net["mode"] = "cut"; d.reload(); d.wait_for_timeout(900); T("không mở được thiệp: không cho sửa nhầm lên thiệp trống", d.is_disabled("#pub") and d.locator(G).count() == 0); net["mode"] = "ok"
        T("nút bật/tắt có tên đọc được", g.evaluate("[...document.querySelectorAll('.swt')].every(x=>x.getAttribute('aria-label'))"))
        # khách mời
        k = ctx(None, "iPhone 13"); h = k.new_page(); h.on("pageerror", lambda e: er.append("khách " + str(e)))
        h.goto(W + f"t.html?id={cid}&k=Anh%20Nam"); h.wait_for_timeout(1500); f = h.frames[1]
        n = lambda: g.evaluate("i=>API.guests(i).then(x=>[x.rsvp.length,x.wishes.length])", cid)
        send = "s=>{const r=document.querySelector(s);r.requestSubmit()}"
        seen = "!document.querySelector('#rsvp .ok').hidden"; err = "s=>{const e=document.querySelector(s+' .sent-err');return e&&!e.hidden?e.textContent:''}"
        net["mode"] = "cut"; f.evaluate(send, "#rsvpF"); h.wait_for_timeout(700)
        T("khách mất mạng: thấy lỗi, không thấy lời cảm ơn, giữ chữ", not f.evaluate(seen) and "mạng yếu" in f.evaluate(err, "#rsvpF") and f.evaluate("document.querySelector('#rsvpF').name.value") == "Anh Nam")
        net["mode"] = "lost"; f.evaluate(send, "#rsvpF"); h.wait_for_timeout(700); net["mode"] = "ok"; f.evaluate(send, "#rsvpF"); h.wait_for_timeout(900)
        T("gửi lại được cảm ơn, sổ chỉ có 1 dòng", f.evaluate(seen) and n()[0] == 1, n())
        h.reload(); h.wait_for_timeout(1500); f = h.frames[1]; f.evaluate("document.querySelector('#rsvpF [value=\"Không\"]').checked=true"); f.evaluate(send, "#rsvpF"); h.wait_for_timeout(900)
        T("khách đổi ý: cập nhật dòng cũ", n()[0] == 1 and g.evaluate("i=>API.guests(i).then(x=>x.rsvp[0].attend)", cid) == "Không", n())
        net["mode"] = "cut"; f.evaluate("()=>{const w=document.querySelector('#wishF');w.name.value='=Nam';w.msg.value='Chúc mừng';}"); f.evaluate(send, "#wishF"); h.wait_for_timeout(700)
        T("lời chúc mất mạng: báo lỗi, giữ chữ", f.evaluate(err, "#wishF") != "" and f.evaluate("document.querySelector('#wishF').msg.value") == "Chúc mừng"); net["mode"] = "ok"
        f.evaluate(send, "#wishF"); h.wait_for_timeout(900); T("lời chúc lưu và khách được báo đã gửi", n()[1] == 1 and f.locator(".sent-ok").count() == 1, n())
        h.goto(W + "t.html?demo=sen-som"); h.wait_for_timeout(1200); f = h.frames[1]; f.evaluate("document.querySelector('#rsvpF').name.value='X'"); f.evaluate(send, "#rsvpF"); T("thiệp mẫu vẫn thử được form", f.evaluate(seen))
        g.evaluate("i=>API.deleteCard(i)", cid); er = [x for x in er if "for this document" not in x]   # about:blank không có localStorage
        T("không lỗi JavaScript", not er, er)
    b.close()
print("\nKẾT QUẢ:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(1 if bad else 0)
