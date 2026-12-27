"""Kiểm nhanh mọi mẫu: dữ liệu mẫu, thiệp kiểu cũ, thiệp gần trống, tắt hết mục. Không lỗi JS, không tràn ngang, có đúng một sổ lời chúc.
Chạy: python3 -m http.server 8801 & python3 tests/nhanh_test.py"""
import re, sys
from playwright.sync_api import sync_playwright
src = open("tests/regression.py").read(); ns = {}; exec(src[src.index("old="):src.index("TPL=")], ns); bad = []
off = {k: False for k in "note family couple story album sd events timeline dress rsvp wishes gift thanks".split()}
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 390, "height": 844}); er = []; g.on("pageerror", lambda e: er.append(str(e))); g.on("console", lambda m: er.append(m.text) if m.type == "error" and re.search("section|widget", m.text) else None)
    g.route(re.compile("fonts|google|vietqr"), lambda r: r.abort()); g.goto("http://localhost:8801/t.html?demo=thu-tay"); g.wait_for_timeout(400); g.evaluate("TX.loadAll()"); ids = g.evaluate("TX_DM.map(t=>t.id)")
    for t in ids:
        for n, d in (("mẫu", None), ("cũ", ns["old"]), ("trống", ns["empty"]), ("tắt hết", dict(ns["old"], show=off))):
            k = len(er); g.set_content(g.evaluate("([t,d])=>TX.doc(t,d,{mode:'live',cover:false,guest:'Anh Nam'})", [t, d])); g.wait_for_timeout(260)
            r = g.evaluate("[document.documentElement.scrollWidth>innerWidth+1,document.querySelectorAll('#roll').length,document.documentElement.scrollHeight]"); muon = 0 if n == "tắt hết" else 1
            if len(er) > k or r[0] or r[1] != muon or r[2] < 500: bad.append([t, n, r, er[k:][:1]])
    b.close()
print(len(ids), "mẫu"); [print("✘", x) for x in bad[:30]]; print("\nKẾT QUẢ NHANH:", "ĐẠT HẾT" if not bad else f"{len(bad)} lỗi"); sys.exit(1 if bad else 0)
