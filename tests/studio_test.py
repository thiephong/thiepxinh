"""Kiểm thử tự động trình thiết kế Studio (giai đoạn 2) bằng thao tác chuột/bàn phím thật.
Chạy: (trong thư mục thiepxinh) python3 -m http.server 8801  rồi  python3 tests/studio_test.py"""
import re, json, sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:8801/studio.html?tpl=tulip-canvas"
OK, BAD = [], []
def check(name, cond, info=""):
    (OK if cond else BAD).append(name); print(("✔ " if cond else "✘ ") + name + (f"  [{info}]" if info and not cond else ""))

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("dialog", lambda d: d.accept())
    pg.route(re.compile(r".*(fonts\.g|googleapis|gstatic|vietqr|maps\.google).*"), lambda r: r.abort())
    # chạy ở chế độ demo (API_URL trống: lưu trong trình duyệt, coi như admin); kiểm thử với máy chủ ở studio_server_test.py
    def demo_cfg(route):
        r = route.fetch(); route.fulfill(response=r, body=re.sub(r'API_URL:\s*"[^"]*"', 'API_URL: ""', r.text()))
    pg.route(re.compile(r".*/assets/config\.js.*"), demo_cfg)
    pg.goto(BASE); pg.wait_for_timeout(3500)
    pg.evaluate("localStorage.clear()")
    pg.reload(); pg.wait_for_timeout(3500)
    E = lambda js: pg.evaluate(js)
    L = lambda i: E(f"JSON.parse(JSON.stringify(STUDIO.layer('{i}')||null))")
    nL = lambda: E("STUDIO.S.design.layers.length")

    def show(lid):
        E(f"STUDIO.select({{k:'layer',id:'{lid}'}},{{scroll:true}})"); pg.wait_for_timeout(900)
    def center(lid):
        return E(f"""(()=>{{const fr=document.getElementById('frame').getBoundingClientRect(),s=STUDIO.S.scale,
          el=document.getElementById('frame').contentDocument.querySelector('[data-lid="{lid}"]'),r=el.getBoundingClientRect();
          return [fr.left+(r.left+r.width/2)*s, fr.top+(r.top+r.height/2)*s];}})()""")
    def handle(h):
        return E(f"""(()=>{{const e=document.querySelector('#overlay [data-h="{h}"]');if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];}})()""")
    def drag(a, bxy, steps=8, mods=None):
        pg.mouse.move(*a); pg.mouse.down()
        if mods: pg.keyboard.down(mods)
        pg.mouse.move(*bxy, steps=steps)
        if mods: pg.keyboard.up(mods)
        pg.mouse.up(); pg.wait_for_timeout(350)

    check("Mở mẫu canvas trong Studio", nL() > 40, nL())

    # 1. chọn bằng chuột
    show("h-n1"); E("STUDIO.select({k:'page'})"); pg.wait_for_timeout(200)
    c = center("h-n1"); pg.mouse.click(*c); pg.wait_for_timeout(300)
    check("Bấm chọn đối tượng trên canvas", E("STUDIO.S.sel && STUDIO.S.sel.id") == "h-n1", E("JSON.stringify(STUDIO.S.sel)"))
    check("Hiện khung chọn + 8 tay nắm + tay xoay", E("document.querySelectorAll('#overlay .sbox .h').length") == 9)

    # 2. kéo thả (Alt = tắt bám gióng)
    x0 = L("h-n1")["x"]; s = E("STUDIO.S.scale")
    drag(c, (c[0] + 60, c[1] + 30), mods="Alt")
    x1 = L("h-n1")["x"]
    check("Kéo thả di chuyển đối tượng", abs((x1 - x0) - 60 / s) < 2, f"{x0}->{x1}")

    # 3. đổi kích thước (ảnh trang trí giữ tỉ lệ)
    show("h-heart"); g0 = L("h-heart")
    hd = handle("1,1"); drag(hd, (hd[0] + 40, hd[1] + 40))
    g1 = L("h-heart")
    check("Đổi kích thước bằng tay nắm góc", g1["w"] > g0["w"] + 10, f"{g0['w']}->{g1['w']}")
    check("Ảnh trang trí giữ tỉ lệ khi kéo góc", abs(g1["w"] / g1["h"] - g0["w"] / g0["h"]) < 0.03)

    # 4. xoay
    hd = handle("rot"); drag(hd, (hd[0] + 80, hd[1] + 30))
    check("Xoay bằng tay xoay", abs(L("h-heart").get("rot", 0)) > 10, L("h-heart").get("rot"))

    # 5. thêm văn bản + sửa trực tiếp
    E("STUDIO.select({k:'section',id:'s-hero'})"); pg.click("#tabs [data-tab=text]"); pg.wait_for_timeout(200)
    n0 = nL(); pg.click("#tabBody [data-p='1']"); pg.wait_for_timeout(500)
    tid = E("STUDIO.S.sel.id"); check("Thêm đoạn văn", nL() == n0 + 1 and L(tid)["type"] == "text")
    c = center(tid); pg.mouse.dblclick(*c); pg.wait_for_timeout(300)
    fr = pg.frame_locator("#frame")
    pg.keyboard.type("Trân trọng kính mời"); pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
    check("Sửa chữ trực tiếp trên canvas (nháy đúp)", "Trân trọng kính mời" in (L(tid)["props"].get("html") or ""), L(tid)["props"].get("html"))

    # 6. đổi font + màu + cỡ
    pg.select_option("#props select[data-k=font]", "Lora"); pg.wait_for_timeout(1200)
    check("Đổi font chữ (tự nạp Google Font)", "Lora" in L(tid)["props"]["font"] and "Lora" in E("STUDIO.S.design.page.fonts"))
    pg.fill("#props input[data-k='props.size']", "24"); pg.press("#props input[data-k='props.size']", "Tab"); pg.wait_for_timeout(300)
    check("Đổi cỡ chữ", L(tid)["props"]["size"] == 24)
    pg.click("#props [data-tg='props.weight']"); pg.wait_for_timeout(300)
    check("In đậm", L(tid)["props"].get("weight") == 700)
    pg.click("#props [data-set='props.align'][data-v='left']"); pg.wait_for_timeout(300)
    check("Căn trái", L(tid)["props"].get("align") == "left")

    # 7. thêm ảnh từ thư viện + cắt ảnh
    pg.click("#tabs [data-tab=image]"); pg.wait_for_timeout(200)
    E("STUDIO.select({k:'section',id:'s-hero'})"); pg.click("#tabs [data-tab=image]"); pg.wait_for_timeout(200)
    n0 = nL(); pg.click("#tabBody .lib button >> nth=2"); pg.wait_for_timeout(900)
    iid = E("STUDIO.S.sel.id"); check("Thêm ảnh từ thư viện", nL() == n0 + 1 and L(iid)["type"] == "image")
    # ảnh khít một chiều thì chiều đó bị khoá → tăng Phóng trước rồi mới dịch
    pg.evaluate("(()=>{const z=document.querySelector(\"#props input[data-k='props.crop.zoom']\");z.value=1.3;z.dispatchEvent(new Event('input'));z.dispatchEvent(new Event('change'))})()"); pg.wait_for_timeout(400)
    pg.locator("#props input[data-k='props.crop.fy']").fill("20"); pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector(\"#props input[data-k='props.crop.fy']\").dispatchEvent(new Event('change'))"); pg.wait_for_timeout(300)
    check("Cắt ảnh (chỉnh khung dọc)", (L(iid)["props"].get("crop") or {}).get("fy") == 20, L(iid)["props"].get("crop"))
    pg.select_option("#props select[data-k=frame]", "pola"); pg.wait_for_timeout(400)
    check("Gắn khung polaroid cho ảnh", bool(L(iid)["props"].get("frame")))

    # 8. thêm hoa trang trí
    pg.click("#tabs [data-tab=deco]"); pg.wait_for_timeout(800)
    pg.click("#tabBody .chips button:has-text('Hoa')"); pg.wait_for_timeout(300)
    E("STUDIO.select({k:'section',id:'s-hero'})"); pg.click("#tabs [data-tab=deco]"); pg.wait_for_timeout(600)
    n0 = nL(); pg.click("#tabBody .lib button >> nth=0"); pg.wait_for_timeout(600)
    did = E("STUDIO.S.sel.id"); check("Thêm hoa / vật trang trí", nL() == n0 + 1 and L(did)["type"] == "deco", L(did) and L(did)["props"])
    pg.click("#props [data-tg=flipX]"); pg.wait_for_timeout(300)
    check("Lật ngang vật trang trí", L(did).get("flipX") is True)

    # 9. đổi nền section
    E("STUDIO.select({k:'section',id:'s-hero'})"); pg.click("#tabs [data-tab=bg]"); pg.wait_for_timeout(500)
    pg.click("#tabBody .lib button[title*=paper]"); pg.wait_for_timeout(900)
    check("Thay ảnh nền section", "paper" in (E("STUDIO.section('s-hero').bg.image") or ""), E("STUDIO.section('s-hero').bg"))

    # 10. layer: chọn đồng bộ, thứ tự, ẩn, khoá, đổi tên
    E("STUDIO.select({k:'layer',id:'h-dt'})"); pg.wait_for_timeout(300)
    check("Bảng layer đồng bộ khi chọn", E("!!document.querySelector('#layerList li.on[data-id=\"h-dt\"]')"))
    order = lambda: E("STUDIO.S.design.layers.filter(l=>l.sec==='s-hero').map(l=>l.id)")
    i0 = order().index("h-dt"); pg.click("#layers [data-act=up]"); pg.wait_for_timeout(300)
    check("Đưa layer lên trên", order().index("h-dt") == i0 + 1)
    pg.click("#layers [data-act=back]"); pg.wait_for_timeout(300)
    check("Đưa layer xuống cuối", order().index("h-dt") == 0)
    pg.click("#layerList li[data-id='h-dt'] [data-la=eye]"); pg.wait_for_timeout(300)
    check("Ẩn layer", L("h-dt").get("hidden") is True)
    pg.click("#layerList li[data-id='h-dt'] [data-la=eye]"); pg.click("#layerList li[data-id='h-dt'] [data-la=lock]"); pg.wait_for_timeout(300)
    check("Khoá layer", L("h-dt").get("locked") is True and not L("h-dt").get("hidden"))
    pg.dblclick("#layerList li[data-id='h-dt'] .nm"); pg.keyboard.press("Control+A"); pg.keyboard.type("Ngày cưới (chính)"); pg.keyboard.press("Enter"); pg.wait_for_timeout(300)
    check("Đổi tên layer", L("h-dt")["name"] == "Ngày cưới (chính)")

    # 11. phím tắt: copy/paste, nhân bản, xoá, undo/redo
    E(f"STUDIO.select({{k:'layer',id:'{did}'}})"); pg.wait_for_timeout(200)
    n0 = nL(); pg.locator("#work").focus()
    pg.keyboard.press("Control+c"); pg.keyboard.press("Control+v"); pg.wait_for_timeout(500)
    check("Ctrl+C / Ctrl+V", nL() == n0 + 1)
    pg.keyboard.press("Control+d"); pg.wait_for_timeout(500)
    check("Ctrl+D nhân bản", nL() == n0 + 2)
    pg.keyboard.press("Delete"); pg.wait_for_timeout(400)
    check("Delete xoá", nL() == n0 + 1)
    pg.keyboard.press("Control+z"); pg.wait_for_timeout(1200)
    check("Ctrl+Z hoàn tác", nL() == n0 + 2, nL())
    pg.keyboard.press("Control+y"); pg.wait_for_timeout(1200)
    check("Ctrl+Y làm lại", nL() == n0 + 1, nL())
    E(f"STUDIO.select({{k:'layer',id:'{did}'}})"); x0 = L(did)["x"]; pg.locator("#work").focus(); pg.keyboard.press("Shift+ArrowRight"); pg.wait_for_timeout(700)
    check("Phím mũi tên dời đối tượng", abs(L(did)["x"] - x0 - 10) < .01)

    # 12. section: thêm, nhân bản, đổi thứ tự, xoá
    pg.click("#tabs [data-tab=sections]"); pg.wait_for_timeout(200)
    ns = lambda: E("STUDIO.S.design.sections.length")
    E("STUDIO.select({k:'section',id:'s-couple'})"); s0 = ns()
    pg.click("#aFree"); pg.wait_for_timeout(1500)
    check("Thêm section", ns() == s0 + 1)
    nid = E("STUDIO.S.sel.id"); ids = E("STUDIO.S.design.sections.map(s=>s.id)")
    check("Section mới nằm sau section đang chọn", ids.index(nid) == ids.index("s-couple") + 1)
    E("STUDIO.select({k:'section',id:'s-couple'})"); pg.click("#props [data-sa=dup]"); pg.wait_for_timeout(1500)
    check("Nhân bản section (kèm layer)", ns() == s0 + 2)
    E(f"STUDIO.select({{k:'section',id:'{nid}'}})"); pg.click("#tabs [data-tab=sections]"); pg.wait_for_timeout(300)
    before = E("STUDIO.S.design.sections.map(s=>s.id)").index(nid)
    pg.click(f"#tabBody li[data-sid='{nid}'] [data-sa=up]"); pg.wait_for_timeout(1500)
    check("Đổi thứ tự section", E("STUDIO.S.design.sections.map(s=>s.id)").index(nid) == before - 1)
    pg.click(f"#tabBody li[data-sid='{nid}'] [data-sa=del]"); pg.wait_for_timeout(1500)
    check("Xoá section", ns() == s0 + 1)

    # 13. thêm tiện ích vào section tiện ích
    E("STUDIO.select({k:'section',id:'s-gift'})"); pg.click("#tabs [data-tab=widget]"); pg.wait_for_timeout(300)
    pg.click("#tabBody [data-w=timeline]"); pg.wait_for_timeout(900)
    check("Thêm tiện ích (lịch trình) vào section", "timeline" in E("STUDIO.section('s-gift').widgets"))

    # 14. zoom
    z0 = E("STUDIO.S.scale"); pg.locator("#work").focus(); pg.keyboard.press("Control+Equal"); pg.wait_for_timeout(300)
    check("Phóng to (Ctrl +)", E("STUDIO.S.scale") > z0)
    pg.click("#bZ100"); pg.wait_for_timeout(300)
    check("Zoom 100%", abs(E("STUDIO.S.scale") - 1) < 1e-6)

    # 15. hiệu ứng từng đối tượng
    E(f"STUDIO.select({{k:'layer',id:'{did}'}})"); pg.wait_for_timeout(300)
    pg.click("#props details.sec2 summary:has-text('Hiệu ứng')"); pg.wait_for_timeout(200)
    pg.select_option("#props select[data-k='anim.in.type']", "zoom-in"); pg.wait_for_timeout(300)
    if not E("!!document.querySelector('#props details.sec2[open]')"): pg.click("#props details.sec2 summary:has-text('Hiệu ứng')")
    pg.select_option("#props select[data-k='anim.loop.type']", "sway"); pg.wait_for_timeout(300)
    a = L(did).get("anim") or {}
    check("Cấu hình hiệu ứng cho đối tượng", (a.get("in") or {}).get("type") == "zoom-in" and (a.get("loop") or {}).get("type") == "sway", a)

    # 16. lưu + tải lại trang → khôi phục bản nháp
    pg.fill("#dName", "Tulip thử nghiệm Studio"); pg.press("#dName", "Enter")
    pg.click("#bSave"); pg.wait_for_timeout(600)
    snapshot = E("JSON.stringify(STUDIO.S.design)")
    pg.reload(); pg.wait_for_timeout(4000)
    after = E("JSON.stringify(STUDIO.S.design)")
    check("Lưu và tải lại thiết kế", after == snapshot and E("STUDIO.S.name") == "Tulip thử nghiệm Studio", f"diff@{next((i for i,(x,y) in enumerate(zip(snapshot,after)) if x!=y),-1)}: {snapshot[max(0,next((i for i,(x,y) in enumerate(zip(snapshot,after)) if x!=y),0)-80):][:160]} || {after[max(0,next((i for i,(x,y) in enumerate(zip(snapshot,after)) if x!=y),0)-80):][:160]} len {len(snapshot)}/{len(after)} name={E('STUDIO.S.name')}")

    # 17. xem trước
    with ctx.expect_page() as pp:
        pg.click("#bPreview")
    pv = pp.value; pv.wait_for_timeout(2500)
    check("Xem trước mở thiệp như khách (có bìa + nút mở)", pv.evaluate("!!document.querySelector('.cv') && !!document.querySelector('#cover #open')"))
    pv.close()

    check("Không có lỗi JavaScript", not errs, errs[:3])
    pg.screenshot(path="/tmp/studio-final.png")
    b.close()
print(f"\nKẾT QUẢ: {len(OK)} đạt, {len(BAD)} lỗi"); sys.exit(1 if BAD else 0)
