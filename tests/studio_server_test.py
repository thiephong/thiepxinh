"""Kiểm thử đầu–cuối giai đoạn 3: Studio ↔ máy chủ (backend/Code.gs chạy trong giả lập tests/mock_api.js).
Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/studio_server_test.py"""
import re, json, sys, base64
from playwright.sync_api import sync_playwright

WEB = "http://localhost:8801/"
MOCK = "http://localhost:8899/"
OK, BAD = [], []
def check(name, cond, info=""):
    (OK if cond else BAD).append(name); print(("✔ " if cond else "✘ ") + name + (f"  [{str(info)[:300]}]" if info and not cond else ""))

PNG = "data:image/png;base64," + base64.b64encode(bytes.fromhex(
    "89504e470d0a1a0a0000000d4948445200000002000000020802000000fdd49a73000000164944415408d763f8cfc0f09f81e1ff7f06860cff0300350a05fd5d5a2c3d0000000049454e44ae426082")).decode()

with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx(token=None):
        c = b.new_context(viewport={"width": 1440, "height": 900})
        c.route(re.compile(r".*(fonts\.g|googleapis|gstatic|vietqr|accounts\.google).*"), lambda r: r.abort())
        def api(route):
            r = route.fetch(url=MOCK, method="POST", post_data=route.request.post_data)
            route.fulfill(response=r)
        c.route(re.compile(r"https://script\.google\.com/macros/.*"), api)
        if token:
            c.add_init_script(f"localStorage.setItem('tx-session', JSON.stringify({{token:'{token}',email:'x',name:'x'}}))")
        return c
    dlg = {"mode": "accept", "text": None, "last": ""}
    def on_dialog(d):
        dlg["last"] = d.message
        if dlg["mode"] == "accept": d.accept(dlg["text"]) if d.type == "prompt" else d.accept()
        else: d.dismiss()

    # ---- 1. quyền vào Studio ----
    c0 = ctx(); pg = c0.new_page(); pg.goto(WEB + "studio.html?tpl=tulip-canvas"); pg.wait_for_timeout(1500)
    check("Chưa đăng nhập: hiện cổng đăng nhập, không mở editor", pg.evaluate("!document.getElementById('gate').hidden && !STUDIO.S.design"))
    c0.close()
    ck = ctx("TK"); pg = ck.new_page(); pg.goto(WEB + "studio.html?tpl=tulip-canvas"); pg.wait_for_timeout(2000)
    check("Tài khoản khách: bị chặn (không phải admin)", pg.evaluate("!document.getElementById('gate').hidden && /không có quyền admin/.test(document.getElementById('gateMsg').textContent) && !STUDIO.S.design"))
    r = pg.evaluate("API.tplSaveDraft({id:'tulip-canvas',design:{schema:1,page:{},sections:[],layers:[]},baseRev:0}).then(()=>'OK',e=>e.code)")
    check("Khách gọi thẳng API lưu mẫu: máy chủ từ chối", r == "FORBIDDEN", r)
    r = pg.evaluate("API.tplCreate({id:'hack-1',name:'x',design:{schema:1,page:{},sections:[],layers:[]}}).then(()=>'OK',e=>e.code)")
    check("Khách gọi thẳng API tạo mẫu: máy chủ từ chối", r == "FORBIDDEN", r)

    # ---- 2. admin: quản lý mẫu ----
    ca = ctx("TA"); pg = ca.new_page(); pg.on("dialog", on_dialog)
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(WEB + "studio.html"); pg.wait_for_timeout(2000)
    check("Admin mở Studio không kèm mẫu → trang Quản lý mẫu", pg.evaluate("!document.getElementById('modal').hidden && /Quản lý mẫu/.test(document.getElementById('mTitle').textContent)"))
    check("Quản lý mẫu liệt kê mẫu có sẵn chưa lên máy chủ", pg.evaluate("/tulip-canvas/.test(document.getElementById('mBody').textContent) && /Chưa lên máy chủ/.test(document.getElementById('mBody').textContent)"))
    pg.click("#mBody a[href*='tulip-canvas']"); pg.wait_for_timeout(3500)
    check("Mở mẫu có sẵn (chưa có trên máy chủ)", pg.evaluate("STUDIO.S.remote===false && /Chưa lên máy chủ/.test(document.getElementById('chip').textContent)"))

    # ---- 3. lưu lần đầu = tạo mẫu trên máy chủ; ảnh dataURL được tải lên trước ----
    pg.evaluate("STUDIO.select({k:'section',id:'s-hero'})"); pg.click("#tabs [data-tab=image]"); pg.wait_for_timeout(300)
    pg.set_input_files("#fUp", files=[{"name": "a.png", "mimeType": "image/png", "buffer": base64.b64decode(PNG.split(',')[1])}]); pg.wait_for_timeout(1500)
    nid = pg.evaluate("STUDIO.S.sel.id")
    check("Tải ảnh từ máy vào thiết kế (tạm dạng dataURL)", pg.evaluate(f"STUDIO.layer('{nid}').props.src.startsWith('data:image')"))
    pg.click("#bSave"); pg.wait_for_timeout(2500)
    check("Lưu lần đầu → tạo mẫu trên máy chủ (bản nháp)", pg.evaluate("STUDIO.S.remote===true && /Nháp/.test(document.getElementById('chip').textContent)"), pg.evaluate("document.getElementById('status').textContent"))
    srv = pg.evaluate("API.tplGet('tulip-canvas','draft')")
    src = [L for L in srv["design"]["layers"] if L["id"] == nid][0]["props"]["src"]
    check("Ảnh được tải lên Drive trước khi lưu (máy chủ không nhận dataURL)", src.startswith("https://lh3.googleusercontent.com/d/"), src)
    check("Trạng thái 'Đã lưu lên máy chủ'", pg.evaluate("/Đã lưu lên máy chủ/.test(document.getElementById('status').textContent)"))

    # ---- 4. xuất bản v1 → khách thấy ----
    guest = lambda js: pg.evaluate(f"fetch(APP.API_URL,{{method:'POST',body:JSON.stringify({js})}}).then(r=>r.json())")
    check("Trước khi xuất bản: khách không thấy mẫu", guest("{a:'tplList'}")["data"] == [])
    dlg["text"] = "Bản đầu tiên"; pg.click("#bPublish"); pg.wait_for_timeout(2000)
    check("Xuất bản phiên bản 1", pg.evaluate("/Đã xuất bản v1/.test(document.getElementById('chip').textContent)"), pg.evaluate("document.getElementById('chip').textContent"))
    g = guest("{a:'tplGet',id:'tulip-canvas'}")
    check("Khách tải được mẫu đã xuất bản v1", g["ok"] and g["data"]["version"] == 1, g)
    x_v1 = [L for L in g["data"]["design"]["layers"] if L["id"] == "h-n1"][0]["x"]

    # ---- 5. sửa tiếp + lưu: khách vẫn dùng v1; xuất bản v2 → khách mới dùng v2 ----
    pg.evaluate("STUDIO.select({k:'layer',id:'h-n1'})"); pg.locator("#work").focus(); pg.keyboard.press("Shift+ArrowRight"); pg.keyboard.press("Shift+ArrowRight"); pg.wait_for_timeout(700)
    pg.keyboard.press("Control+s"); pg.wait_for_timeout(2000)
    g = guest("{a:'tplGet',id:'tulip-canvas'}")
    check("Lưu nháp không ảnh hưởng phiên bản khách đang dùng", [L for L in g["data"]["design"]["layers"] if L["id"] == "h-n1"][0]["x"] == x_v1)
    dlg["text"] = "Dời tên"; pg.click("#bPublish"); pg.wait_for_timeout(2000)
    g = guest("{a:'tplGet',id:'tulip-canvas'}")
    check("Xuất bản v2 → khách mới dùng phiên bản mới", g["data"]["version"] == 2 and abs([L for L in g["data"]["design"]["layers"] if L["id"] == "h-n1"][0]["x"] - (x_v1 + 20)) < .01, g["data"]["version"])

    pg.evaluate("window.onbeforeunload=null"); pg.reload(); pg.wait_for_timeout(3500)
    check("Tải lại mẫu đã xuất bản: chip ghi đúng số phiên bản", "Đã xuất bản v2" in pg.evaluate("document.getElementById('chip').textContent"), pg.evaluate("document.getElementById('chip').textContent"))
    # ---- 6. lịch sử + khôi phục ----
    pg.click("#bMore"); pg.click("#bVers"); pg.wait_for_timeout(1500)
    check("Lịch sử phiên bản liệt kê v2 (hiện hành) và v1", pg.evaluate("document.querySelectorAll('#mBody [data-rs]').length===2 && /hiện hành/.test(document.querySelector('#mBody tr:nth-child(2)').textContent)"))
    pg.click("#mBody [data-rs='1']"); pg.wait_for_timeout(2500)
    check("Khôi phục v1 thành bản nháp trong editor", pg.evaluate(f"Math.abs(STUDIO.layer('h-n1').x - {x_v1})<.01"))
    check("Khôi phục không làm đổi bản khách đang dùng (vẫn v2)", guest("{a:'tplGet',id:'tulip-canvas'}")["data"]["version"] == 2)

    # ---- 7. chống ghi đè: người khác lưu trước ----
    pg.evaluate("API.tplGet('tulip-canvas','draft').then(r=>API.tplSaveDraft({id:'tulip-canvas',design:r.design,baseRev:r.rev}))")
    pg.evaluate("STUDIO.select({k:'layer',id:'h-n1'})"); pg.locator("#work").focus(); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(600)
    dlg["mode"] = "dismiss"; dlg["last"] = ""
    pg.click("#bSave"); pg.wait_for_timeout(2500)
    check("Phát hiện xung đột khi bản trên máy chủ mới hơn", "lưu ở nơi khác" in dlg["last"], dlg["last"])
    srv = pg.evaluate("API.tplGet('tulip-canvas','draft')")
    check("Chọn ghi đè → bản đang sửa được lưu lên máy chủ", pg.evaluate("STUDIO.S.rev") == srv["rev"] and abs([L for L in srv["design"]["layers"] if L["id"] == "h-n1"][0]["y"] - pg.evaluate("STUDIO.layer('h-n1').y")) < .01)
    dlg["mode"] = "accept"

    # ---- 8. mất kết nối / lưu thất bại → giữ bản nháp trong máy → tải lại khôi phục ----
    pg.evaluate("fetch('%s__fail?n=50',{method:'POST'})" % MOCK)
    pg.evaluate("STUDIO.select({k:'layer',id:'h-n2'})"); pg.locator("#work").focus(); pg.keyboard.press("Shift+ArrowLeft"); pg.wait_for_timeout(600)
    want_x = pg.evaluate("STUDIO.layer('h-n2').x")
    pg.click("#bSave"); pg.wait_for_timeout(2000)
    check("Lưu thất bại (mất kết nối) → báo lỗi rõ ràng", pg.evaluate("/Chưa lưu được/.test(document.getElementById('status').textContent)"), pg.evaluate("document.getElementById('status').textContent"))
    check("Lưu thất bại → bản nháp được giữ trong máy", pg.evaluate("!!localStorage.getItem('txs:draft:tulip-canvas')"))
    pg.evaluate("fetch('%s__fail?n=0',{method:'POST'})" % MOCK)
    pg.evaluate("window.onbeforeunload=null"); pg.goto(WEB + "studio.html?tpl=tulip-canvas"); pg.wait_for_timeout(3500)
    check("Tải lại trang → hỏi & khôi phục bản nháp chưa lưu", "Khôi phục bản nháp" in dlg["last"] and abs(pg.evaluate("STUDIO.layer('h-n2').x") - want_x) < .01, dlg["last"])
    pg.click("#bSave"); pg.wait_for_timeout(2000)
    srv = pg.evaluate("API.tplGet('tulip-canvas','draft')")
    check("Có mạng lại → lưu được bản đã khôi phục", abs([L for L in srv["design"]["layers"] if L["id"] == "h-n2"][0]["x"] - want_x) < .01 and not pg.evaluate("localStorage.getItem('txs:draft:tulip-canvas')"))

    # ---- 9. tự lưu lên máy chủ sau 30 giây ----
    rev0 = pg.evaluate("STUDIO.S.rev")
    pg.evaluate("STUDIO.select({k:'layer',id:'h-n2'})"); pg.locator("#work").focus(); pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(33000)
    check("Tự lưu lên máy chủ (sau 30 giây)", pg.evaluate("STUDIO.S.rev") == rev0 + 1 and pg.evaluate("STUDIO.state()===STUDIO.S.saved"), pg.evaluate("[STUDIO.S.rev, document.getElementById('status').textContent]"))

    # ---- 10. lưu trữ / hiện lại ----
    pg.click("#bMore"); pg.click("#bArchive"); pg.wait_for_timeout(1500)
    check("Lưu trữ mẫu → khách không còn thấy", guest("{a:'tplList'}")["data"] == [] and "Lưu trữ" in pg.evaluate("document.getElementById('chip').textContent"))
    pg.click("#bMore"); pg.click("#bArchive"); pg.wait_for_timeout(1500)
    check("Hiện lại mẫu cho khách", len(guest("{a:'tplList'}")["data"]) == 1)

    # ---- 11. nhân bản từ trang quản lý ----
    dlg["text"] = "Tulip bản xanh"
    pg.click("#bMore"); pg.click("#bMgr"); pg.wait_for_timeout(1500)
    with pg.expect_navigation(): pg.click("#mBody [data-dup='tulip-canvas']")
    pg.wait_for_timeout(3000)
    check("Nhân bản mẫu → mở bản sao (nháp riêng)", "tulip-ban-xanh" in pg.url and pg.evaluate("STUDIO.S.remote && /Nháp/.test(document.getElementById('chip').textContent) && STUDIO.S.design.layers.length>40"), pg.url)

    check("Không có lỗi JavaScript", not errs, errs[:3])
    b.close()
print(f"\nKẾT QUẢ GĐ3: {len(OK)} đạt, {len(BAD)} lỗi"); sys.exit(1 if BAD else 0)
