"""Tạo thiệp nhanh bốn bước. Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/tao_nhanh_test.py [thư mục ảnh]"""
import re, sys, os, json, urllib.request
from playwright.sync_api import sync_playwright
W, M = "http://localhost:8801/", "http://localhost:8899/"; OUT = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else None
bad = []; er = []; PH = AX = None
if OUT: sys.path.insert(0, "/tmp"); sys.argv = ["x"]; import chup; PH = chup.route; AX = open("/tmp/ax/node_modules/axe-core/axe.min.js").read(); os.makedirs(OUT, exist_ok=True)
def T(n, ok, info=""):
    print(("✔ " if ok else "✘ ") + n + (f"  [{str(info)[:400]}]" if not ok else "")); ok or bad.append(n)
OP = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def A(a, **o): return json.loads(OP.open(M, json.dumps(dict(o, a=a)).encode()).read())
with sync_playwright() as p:
    b = p.chromium.launch()
    for dev in (None, "iPhone 13"):
        k = "dt" if dev else "mt"; print("==", dev or "máy tính")
        c = b.new_context(**(p.devices[dev] if dev else {"viewport": {"width": 1280, "height": 900}}))
        c.route(re.compile(r".*fonts\.(googleapis|gstatic).*"), PH or (lambda r: r.abort())); c.route(re.compile(r".*(vietqr|accounts\.google|maps\.google).*"), lambda r: r.abort())
        c.route(re.compile(r"https://lh3\.googleusercontent\.com/.*"), lambda r: r.fulfill(path="assets/demo/01.webp", content_type="image/webp"))
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), lambda r: r.fulfill(response=r.fetch(url=M, method="POST", post_data=r.request.post_data)))
        g = c.new_page(); g.on("pageerror", lambda e: er.append(str(e))); Qi = lambda x, v: g.fill(f'[data-q="{x}"]', v); tiep = lambda: (g.click('[data-buoc="1"]'), g.wait_for_timeout(350)); xem = lambda: g.evaluate("document.getElementById('pv').contentDocument.body.innerText")
        def shot(n):
            if OUT: g.wait_for_timeout(900); g.screenshot(path=f"{OUT}/{k}-{n}.png"); g.evaluate(AX); v = g.evaluate("axe.run('#form',{runOnly:['wcag2a','wcag2aa']}).then(r=>r.violations.map(v=>[v.id,v.nodes[0].target.join(' ')]))"); T(n + ": trợ năng", v == [], v)
            T(n + ": không tràn ngang", g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        g.goto(W + "editor.html?tpl=ngoc-trai"); g.wait_for_timeout(1800); T("thiệp mới vào thẳng bước 1, chưa có nút Xuất bản", "Bước 1 trên 4" in g.inner_text("#form") and not g.is_visible("#pub"))
        tiep(); T("bỏ trống: chỉ ra hai ô thiếu, không đi tiếp", g.locator(".nh .loi").count() == 2 and "Bước 1" in g.inner_text("#form") and g.evaluate("document.activeElement.dataset.q") == "cf")
        Qi("cf", "Trần Văn An"); Qi("bf", "Nguyễn Ngọc Bình"); T("tên trên thiệp tự gợi ý, bỏ chữ Văn", g.get_attribute('[data-q="cs"]', "placeholder") == "An" and g.get_attribute('[data-q="bs"]', "placeholder") == "Ngọc Bình"); g.wait_for_timeout(1300)
        T("xem trước đổi theo ngay", "Ngọc Bình" in xem() and "Minh Quân" not in xem()); T("xem trước không có chữ mẫu của phần chưa hỏi", not any(x in xem() for x in ("Ông Nguyễn Văn Hải", "Lần đầu gặp gỡ", "Khai tiệc"))); shot("1")
        g.keyboard.press("Enter") if False else g.press('[data-q="bf"]', "Enter"); g.wait_for_timeout(400); T("Enter là đi tiếp", "Bước 2" in g.inner_text("#form"))
        Qi("date", "2020-05-05"); T("ngày đã qua thì nhắc", "đã qua" in g.inner_text("#qAm")); Qi("date", "2027-03-20"); Qi("time", "11:30"); T("có thứ và âm lịch", "Thứ bảy" in g.inner_text("#qAm"), g.inner_text("#qAm")); g.check('[data-q="le"]'); T("ngày lễ điền sẵn theo ngày tiệc", g.input_value('[data-q="ldate"]') == "2027-03-20"); Qi("ltime", "08:00"); shot("2"); tiep()
        Qi("venue", "Nhà hàng Sen Vàng"); g.reload(); g.wait_for_timeout(1800); T("tải lại giữa chừng: vẫn ở bước 3, chữ còn nguyên", "Bước 3" in g.inner_text("#form") and g.input_value('[data-q="venue"]') == "Nhà hàng Sen Vàng", g.inner_text("#form")[:200])
        Qi("addr", "12 Lê Lợi, Huế"); Qi("lvenue", "Tư gia nhà gái"); shot("3"); g.click('[data-buoc="-1"]'); g.wait_for_timeout(300); T("quay lại: giữ giờ đã chọn", g.input_value('[data-q="time"]') == "11:30" and g.input_value('[data-q="ltime"]') == "08:00"); tiep(); tiep()
        T("bước 4: nói rõ giới hạn ảnh", "Bước 4" in g.inner_text("#form") and "tối đa 5 ảnh" in g.inner_text("#form")); g.locator("input[data-album]").set_input_files(["assets/demo/01.webp"]); g.wait_for_timeout(500); T("chưa đăng nhập: mời đăng nhập, nói chữ vẫn còn", "vẫn còn nguyên" in g.inner_text(".dlg")); g.evaluate("localStorage.setItem('tx-session',JSON.stringify({token:'TK',email:'x',name:'x'}))"); g.reload(); g.wait_for_timeout(1800)
        g.locator("input[data-album]").set_input_files([f"assets/demo/0{i}.webp" for i in (1, 2, 3)]); g.wait_for_timeout(2500); T("thêm 3 ảnh", g.locator("#album .pic").count() == 3); shot("4"); tiep(); g.wait_for_timeout(1200)
        T("xong: vào trình sửa đầy đủ, nút Xuất bản hiện ra", g.is_visible("#pub") and g.locator(".grp").count() > 10 and g.locator("#xongQ").count() == 1); dev and T("điện thoại: chuyển sang xem thiệp", g.get_attribute("body", "data-v") == "view")
        if OUT: g.wait_for_timeout(900); g.screenshot(path=f"{OUT}/{k}-xong.png")
        g.click("#pub"); g.wait_for_url("**id=**", timeout=8000); g.wait_for_timeout(500); T("xuất bản thẳng, không còn chữ mẫu nào phải hỏi", "Khách đã thấy bản mới" in g.inner_text(".dlg"), g.inner_text(".dlg")); id = re.search("id=([^&#]+)", g.url)[1]; d = A("card", id=id)["data"]["data"]
        T("khách nhận đúng nội dung", d["groom"]["full"] == "Trần Văn An" and d["groom"]["short"] == "An" and d["bride"]["short"] == "Ngọc Bình" and [(x["title"], x["date"], x["time"], x["venue"]) for x in d["events"]] == [("Lễ thành hôn", "2027-03-20", "08:00", "Tư gia nhà gái"), ("Tiệc cưới", "2027-03-20", "11:30", "Nhà hàng Sen Vàng")] and d["events"][1]["address"] == "12 Lê Lợi, Huế" and d["events"][0]["address"] == "" and d["photos"]["cover"] and len(d["photos"]["album"]) == 3, d["events"])
        T("không lẫn chữ mẫu", not re.search("Trưởng nam|Thứ nữ|Hoàn Kiếm|Hoa Sen|Văn Hải|0123456789|gặp gỡ", json.dumps(d, ensure_ascii=False)), json.dumps(d, ensure_ascii=False)[:300]); g.evaluate("i=>API.deleteCard(i).then(()=>API.purgeCard(i))", id)
        # tự điền
        g.goto(W + "editor.html?tpl=sen-som"); g.wait_for_timeout(1500); g.click('[data-buoc="0"]'); g.wait_for_timeout(500); T("Tự điền từng mục: ra trình sửa đầy đủ, chữ mẫu như trước", g.input_value('[data-p="groom.full"]') == "Nguyễn Minh Quân" and g.is_visible("#pub")); g.goto(W + "editor.html?tpl=sen-som"); g.wait_for_timeout(1500); T("lần sau nhớ lựa chọn, vẫn có lối làm nhanh", g.locator("#goiQ").count() == 1 and g.locator(".nh").count() == 0); g.click("#goiQ button"); g.wait_for_timeout(400); T("đổi ý thì vào lại được", "Bước 1" in g.inner_text("#form"))
        Qi("cf", "Lê Nam"); g.click('[data-buoc="0"]'); g.wait_for_timeout(500); T("thoát giữa chừng: giữ chữ đã gõ", g.input_value('[data-p="groom.full"]') == "Lê Nam"); c.close()
    T("không lỗi JavaScript", not er, er); b.close()
print("\nKẾT QUẢ TẠO NHANH:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(1 if bad else 0)
