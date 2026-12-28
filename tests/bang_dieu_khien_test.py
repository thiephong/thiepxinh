"""Kiểm thử Thiệp của tôi: số liệu, việc nên làm tiếp, nhân bản, thùng rác.
Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/bang_dieu_khien_test.py [thư mục ảnh]"""
import re, sys
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; OUT = sys.argv[1] if len(sys.argv) > 1 else None
bad = []
def T(name, ok, info=""):
    print(("✔ " if ok else "✘ ") + name + (f"  [{str(info)[:250]}]" if not ok else ""))
    if not ok: bad.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(); net = {"cut": False}
    for dev in (None, "iPhone 13"):
        print("==", dev or "máy tính"); er = []
        c = b.new_context(**(p.devices[dev] if dev else {"viewport": {"width": 1280, "height": 860}}))
        if not OUT: c.route(re.compile(r".*(fonts\.g|gstatic).*"), lambda r: r.abort())
        c.route(re.compile(r".*(vietqr|accounts\.google|maps\.google).*"), lambda r: r.abort())
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), lambda r: r.abort() if net["cut"] else r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data)))
        c.add_init_script("localStorage.setItem('tx-session',JSON.stringify({token:'TK',email:'x',name:'x'}))")
        g = c.new_page(); g.on("pageerror", lambda e: er.append(str(e)))
        g.goto(W + "my.html"); g.wait_for_timeout(900); T("chưa có thiệp: có lối chọn mẫu", "chưa có thiệp" in g.inner_text("#list") and g.locator("#list a.btn").count() == 1)
        mk = "([t,a,b,ph,ngay])=>{const n=new Date(Date.now()+ngay*864e5),z=x=>String(x).padStart(2,'0'),d=TX.norm({groom:{short:a},bride:{short:b}});d.party.date=n.getFullYear()+'-'+z(n.getMonth()+1)+'-'+z(n.getDate());(d.events||[]).forEach(x=>{x.date=d.party.date;x.venue='Nhà hàng thử'});d.timeline=[];if(ph)d.photos.cover='assets/demo/'+ph;return API.saveCard({template:t,data:d}).then(c=>c.id)}"
        import os; anh = sorted(x for x in os.listdir("assets/demo") if x.endswith((".jpg", ".webp")))[0]
        i1 = g.evaluate(mk, ["lavender", "Minh Khang", "Thảo Vy", "", 42]); i2 = g.evaluate(mk, ["sen-som", "Đức Anh", "Ngọc Mai", anh, 12])
        call = "o=>fetch(APP.API_URL,{method:'POST',body:JSON.stringify(o)}).then(r=>r.json())"
        g.evaluate(call, {"a": "guestSave", "token": "TK", "id": i2, "guests": [{"name": "Anh Nam"}, {"name": "Chị Hoa"}]})
        g.evaluate(call, {"a": "rsvp", "id": i2, "name": "Anh Nam", "attend": "Có", "count": "3", "side": "", "rid": "aaaaaaaa1"})
        g.reload(); g.wait_for_timeout(1800); it = lambda i: g.locator(f'.item[data-id="{i}"]')
        so = lambda i: it(i).locator(".so dd").all_inner_texts()
        T("số khách mời và người sẽ đến đúng", so(i2)[1:] == ["2", "3"] and so(i1)[1:] == ["0", "0"], [so(i2), so(i1)])
        T("việc nên làm: thiếu ảnh thì nhắc thêm ảnh; đủ rồi thì nhắc kích hoạt", "Thêm ảnh" in it(i1).locator(".viec").inner_text() and "Kích hoạt" in it(i2).locator(".viec").inner_text(), it(i2).locator(".viec").inner_text())
        T("đếm ngày tới lễ", "còn 12 ngày" in it(i2).inner_text(), it(i2).locator(".meta").inner_text())
        g.evaluate("i=>API.getCard(i,{fresh:1}).then(c=>{c.data.groom.short='Bảo';return API.saveDraft({id:i,template:c.template,data:c.data,base:c.moc})})", i2); g.reload(); g.wait_for_timeout(2500)
        T("có nháp: việc đầu tiên là xuất bản, tên vẫn là bản khách thấy", "Xuất bản phần vừa sửa" in it(i2).inner_text() and "Đức Anh" in it(i2).locator("h2").inner_text())
        if OUT: g.evaluate("document.fonts.ready"); g.wait_for_timeout(2500); g.screenshot(path=f"{OUT}/{'dt' if dev else 'mt'}.png", full_page=bool(dev))
        T("không tràn ngang", g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        nho = g.evaluate("[...document.querySelectorAll('#list button,#list a,#rac button')].filter(x=>x.getClientRects().length&&x.getBoundingClientRect().height<38).map(x=>x.textContent)"); T("nút đủ lớn để bấm", not nho, nho)
        it(i2).locator("[data-cp2]").click(); g.click("#ok"); g.wait_for_timeout(1800); T("nhân bản: mở trình sửa thiệp mới với nội dung mới nhất", "editor.html?id=" in g.url and i2 not in g.url and g.input_value('[data-p="groom.short"]') == "Bảo", g.url); i3 = re.search("id=([^&]+)", g.url).group(1)
        g.goto(W + "my.html"); g.wait_for_timeout(1200); it(i1).locator("[data-cp2]").click(); g.click("#ok"); g.wait_for_timeout(900)
        T("quá 3 thiệp dùng thử: nói rõ lý do, bấm lại được", "3 thiệp dùng thử" in g.inner_text("body") and g.is_enabled("#ok")); g.keyboard.press("Escape"); g.wait_for_timeout(500)
        net["cut"] = True; it(i3).locator("[data-del]").click(); g.click("#ok"); g.wait_for_timeout(700); T("xoá lúc mất mạng: báo lỗi, thiệp còn nguyên", it(i3).count() == 1 and "Mạng yếu" in g.inner_text("body")); net["cut"] = False
        it(i3).locator("[data-del]").click(); g.click("#ok"); g.wait_for_timeout(1300); T("bỏ vào thùng rác: hết trong danh sách, link đóng", it(i3).count() == 0 and g.evaluate("i=>API.getCard(i).then(()=>0,()=>1)", i3) == 1)
        g.click("#rac>button"); g.wait_for_timeout(700); T("thùng rác hiện thiệp và số ngày còn lại", "sau 30 ngày" in g.inner_text("#racds"), g.inner_text("#racds"))
        if OUT: g.locator("#racds").scroll_into_view_if_needed(); g.wait_for_timeout(500); g.screenshot(path=f"{OUT}/{'dt' if dev else 'mt'}-rac.png")
        g.click("[data-lai]"); g.wait_for_timeout(1300); T("khôi phục được", it(i3).count() == 1 and "trống" in g.inner_text("#racds"))
        it(i3).locator("[data-del]").click(); g.click("#ok"); g.wait_for_timeout(1300); g.click("[data-het]"); g.click("#ok"); g.wait_for_timeout(1000); T("xoá hẳn", "trống" in g.inner_text("#racds"))
        net["cut"] = True; g.reload(); g.wait_for_timeout(900); net["cut"] = False; g.click("#list button"); g.wait_for_timeout(1200); T("mất mạng khi mở: có nút thử lại và chạy", g.locator(".item").count() == 2)
        for i in (i1, i2): g.evaluate("i=>API.deleteCard(i).then(()=>API.purgeCard(i))", i)
        T("không lỗi JavaScript", not er, er)
    b.close()
print("\nKẾT QUẢ BẢNG ĐIỀU KHIỂN:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(1 if bad else 0)
