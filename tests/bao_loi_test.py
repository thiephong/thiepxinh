"""Tự báo lỗi về quản trị, email nhắc hạn, email báo kích hoạt.
Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/bao_loi_test.py [thư mục ảnh]"""
import re, sys, json
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; OUT = sys.argv[1] if len(sys.argv) > 1 else None; bad = []
def T(name, ok, info=""):
    print(("✔ " if ok else "✘ ") + name + (f"  [{str(info)[:400]}]" if not ok else ""))
    if not ok: bad.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(); gui = []; net = {"treo": False}
    def ctx(tok, dev=None, thu=True):
        c = b.new_context(**(p.devices[dev] if dev else {"viewport": {"width": 1280, "height": 900}}))
        c.route(re.compile(r".*(fonts\.(googleapis|gstatic)|vietqr|accounts\.google|maps\.google).*"), lambda r: r.abort())
        def api(r):
            d = json.loads(r.request.post_data)
            if d["a"] == "loi": gui.append(d)
            r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data))
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), api)
        if thu: c.add_init_script("window.THU_LOI=1")
        if tok: c.add_init_script(f"localStorage.setItem('tx-session',JSON.stringify({{token:'{tok}',email:'khach@gmail.com',name:'x'}}))")
        return c.new_page()
    shot = lambda g, n: OUT and (g.wait_for_timeout(700), g.screenshot(path=f"{OUT}/{n}.png"))
    q = ctx(None); 
    for u in ("index.html", "bang-gia.html", "mau/lan-ngoc.html", "t.html?demo=da-kim", "editor.html?tpl=ngoc-trai"): q.goto(W + u); q.wait_for_timeout(1500)
    T("trang chạy bình thường thì không báo gì", gui == [], gui)
    q.goto(W + "index.html"); q.wait_for_timeout(500)
    q.evaluate("()=>{const s=document.createElement('script');s.src='assets/khong-co.js';document.head.append(s)}"); q.wait_for_timeout(2000)
    T("tệp mất: có báo", len(gui) == 1 and "khong-co.js" in gui[0]["ten"] and gui[0]["trang"] == "index.html" and "Chrome" in gui[0]["may"], gui); gui.clear()
    q.evaluate("setTimeout(()=>{throw new Error('lạ')},0)"); q.evaluate("Promise.reject(Object.assign(new Error('Không tìm thấy'),{code:'X'}))&&0"); q.wait_for_timeout(500); T("lỗi của tiện ích ngoài và lời báo của máy chủ: bỏ qua", gui == [], gui)
    q.route("**/assets/thu-hong.js", lambda r: r.fulfill(content_type="text/javascript", body="function a(){ throw new TypeError('hỏng ' + 1); }\nsetTimeout(a,0);setTimeout(a,9);setTimeout(()=>Promise.reject(new RangeError('hứa')),20);"))
    q.evaluate("()=>{const s=document.createElement('script');s.src='assets/thu-hong.js';document.head.append(s)}"); q.wait_for_timeout(900)
    T("lỗi mã: có tên, tệp, dòng; trùng thì báo một lần", [g["ten"] for g in gui] == ["TypeError: hỏng 1", "RangeError: hứa"] and gui[0]["cho"] == "assets/thu-hong.js:1" and "assets/thu-hong.js:2" in gui[1]["cho"], gui); gui.clear()
    t = ctx(None, "iPhone 13"); t.goto(W + "t.html?demo=ngoc-trai&to=" + "Anh%20Nam"); t.wait_for_timeout(1500); f = t.frames[1]
    f.evaluate("()=>{const s=document.createElement('script');s.textContent='setTimeout(function(){khongCo.x()},0)';document.body.append(s)}"); t.wait_for_timeout(600)
    T("lỗi trong khung thiệp: báo kèm mã mẫu, không kèm tên khách", len(gui) == 1 and "khongCo" in gui[0]["ten"] and "ngoc-trai" in gui[0]["cho"] and gui[0]["trang"] == "t.html" and "iPhone" in gui[0]["may"] and "Nam" not in json.dumps(gui, ensure_ascii=False), gui); gui.clear()
    n = ctx(None, thu=False); n.goto(W + "index.html"); n.evaluate("BaoLoi('x')"); n.wait_for_timeout(300); T("máy của người làm web không gửi báo cáo", gui == [])
    a = ctx("TA"); a.goto(W + "quan-tri.html#loi"); a.wait_for_timeout(1500); T("quản trị thấy đủ lỗi, có số trên thẻ", a.locator("#o .d").count() == 4 and a.inner_text("#sl") == "4" and "Thiệp khách xem" in a.inner_text("#o"), a.inner_text("#o")); shot(a, "loi-mt")
    m = ctx("TA", "iPhone 13"); m.goto(W + "quan-tri.html#loi"); m.wait_for_timeout(1500); T("điện thoại không tràn ngang", m.evaluate("document.documentElement.scrollWidth<=innerWidth")); shot(m, "loi-dt")
    a.locator("[data-xong]").first.click(); a.wait_for_timeout(1200); T("đánh dấu đã xử lý", a.locator("#o .d").count() == 3 and a.inner_text("#sl") == "3")
    a.click("[data-het]"); a.click("#ok"); a.wait_for_timeout(1500); T("xoá hết", "Chưa ghi nhận lỗi nào" in a.inner_text("#o") and not a.is_visible("#sl"))
    k = ctx("TK", "iPhone 13"); k.goto(W + "my.html#email"); k.wait_for_timeout(1800); T("link trong email mở thẳng hộp nhắc hạn, đang bật", k.is_checked("#nhac") and k.is_enabled("#nhac")); shot(k, "nhac-dt")
    k.uncheck("#nhac"); k.wait_for_timeout(700); k.keyboard.press("Escape"); k.wait_for_timeout(500); shot(k, "my-dt"); k.click("#thunhac"); k.wait_for_timeout(900); T("tắt rồi mở lại vẫn tắt", not k.is_checked("#nhac")); k.check("#nhac"); k.wait_for_timeout(600)
    i = k.evaluate("API.saveCard({template:'ngoc-trai',data:TX.norm({groom:{short:'Bảo'},bride:{short:'My'}})}).then(c=>c.id)")
    a.goto(W + "quan-tri.html#thiep"); a.reload(); a.wait_for_timeout(1300); a.fill("#tim", i); a.click("[data-thu]"); T("hộp xác nhận có ô gửi email, chọn sẵn", a.is_checked("#gthu")); shot(a, "thu"); a.click("#ok"); a.wait_for_timeout(700); T("báo đã gửi email cho khách", "đã gửi email cho khách" in a.inner_text("body"), a.inner_text("body")[-200:])
    k.evaluate("i=>API.deleteCard(i).then(()=>API.purgeCard(i))", i); b.close()
print("LỖI:", bad) if bad else print("TẤT CẢ ĐẠT")
