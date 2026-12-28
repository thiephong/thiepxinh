"""Những chỗ vấp khi đi thử như một khách mới: nhập danh sách không có dòng tiêu đề, chép số tài khoản trên điện thoại, lối vào kho mẫu.
Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/khach_moi_test.py [thư mục ảnh]"""
import re, sys
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; OUT = sys.argv[1] if len(sys.argv) > 1 else None; bad = []
def T(name, ok, info=""):
    print(("✔ " if ok else "✘ ") + name + (f"  [{str(info)[:400]}]" if not ok else ""))
    if not ok: bad.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(**p.devices["iPhone 13"], permissions=["clipboard-read", "clipboard-write"])
    c.route(re.compile(r".*(fonts\.(googleapis|gstatic)|vietqr|accounts\.google|maps\.google).*"), lambda r: r.abort())
    c.route(re.compile(r"https://script\.google\.com/macros/.*"), lambda r: r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data)))
    c.add_init_script("localStorage.setItem('tx-session',JSON.stringify({token:'TK',email:'khach@gmail.com',name:'x'}))"); g = c.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e)))
    shot = lambda n: OUT and (g.wait_for_timeout(700), g.screenshot(path=f"{OUT}/{n}.png"))
    g.goto(W + "my.html"); g.wait_for_timeout(1500); g.click("text=Tạo thiệp mới"); g.wait_for_timeout(2500); T("Tạo thiệp mới: tới thẳng kho mẫu", 0 <= g.evaluate("document.querySelector('#tatca').getBoundingClientRect().top") < 260, g.evaluate("document.querySelector('#tatca').getBoundingClientRect().top")); shot("kho")
    i = g.evaluate("API.saveCard({template:'ngoc-trai',data:TX.norm({groom:{short:'Bảo'},bride:{short:'My'}})}).then(c=>c.id)")
    g.goto(W + f"khach.html?id={i}"); g.wait_for_timeout(1500)
    def nhap(t):
        g.click("[data-l=nhap]"); g.fill("#nd", t); g.click("#nx"); g.wait_for_timeout(400); return g.inner_text("#nb")
    def dong(): g.keyboard.press("Escape"); g.wait_for_timeout(450)
    t = nhap("Anh\tKhách 01\t2\nAnh\tKhách 02\t2"); T("không có tiêu đề: không mất người đầu", t.startswith("2 khách sẽ được thêm") and "Anh Khách 01" in t and "tiêu đề" not in t, t[:200]); dong()
    t = nhap("Khách nhà trai\tCô Ba\t0912345678\nKhách nhà gái\tCô Tư\t0912345679"); T("cột nhóm bắt đầu bằng chữ Khách: không nhầm là tiêu đề", t.startswith("2 khách") and re.search(r"Cô Ba\s+Khách nhà trai\s+0912345678", t), t[-300:]); dong()
    for h in ("STT\tHọ và tên\tGhi chú", "Xưng hô\tTên khách mời (*)\tSố người", "Họ tên đầy đủ của khách\tNhóm khách\tSố điện thoại liên hệ"):
        t = nhap(h + "\n1\tCô Ba\t2\n2\tCô Tư\t3"); T("nhận ra tiêu đề: " + h.split("\t")[1], t.startswith("2 khách") and "Dòng 1 là tiêu đề" in t, t[:200]); dong()
    t = nhap("\n".join(f"Bạn {chr(65 + k)}" for k in range(23))); T("quá giới hạn: báo ngay, cho thêm 20 người đầu", "thêm trước 20 khách đầu" in t and g.inner_text("#no") == "Thêm 20 khách đầu", t[-300:]); g.locator("#no").scroll_into_view_if_needed(); shot("qua"); g.click("#no"); g.wait_for_timeout(1200)
    T("thêm đúng 20 người đầu", g.evaluate("i=>API.so('guestList',i).then(x=>x.guests.map(y=>y.name).join())", i) == ",".join(f"Bạn {chr(65 + k)}" for k in range(20)))
    t = nhap("\n".join(f"Bạn {chr(65 + k)}" for k in range(23))); T("sổ đầy: nút thêm bị khoá", g.is_disabled("#no") and "Kích hoạt thiệp để thêm" in t, t[-200:]); dong()
    g.goto(W + "my.html"); g.wait_for_timeout(1500); g.locator("[data-pay]").first.click(); g.wait_for_timeout(700); shot("tra"); cs = g.locator(".chep button"); T("chuyển khoản: có ba nút sao chép", cs.count() == 3)
    got = []
    for k in range(3): cs.nth(k).click(); g.wait_for_timeout(200); got.append(g.evaluate("navigator.clipboard.readText()"))
    T("chép đúng số tài khoản, nội dung, số tiền", got == [g.evaluate("APP.BANK.account"), "TX " + i, "99000"], got); T("điện thoại: có hướng dẫn lưu mã, không tràn ngang", g.is_visible(".cam") and g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    g.evaluate("i=>API.deleteCard(i).then(()=>API.purgeCard(i))", i); T("không lỗi JavaScript", not er, er); b.close()
print("\nKẾT QUẢ KHÁCH MỚI:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(1 if bad else 0)
