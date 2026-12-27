"""Đo tương phản chữ/nền trên toàn thiệp (chữ thật so với màu nền thật chụp từ màn hình). Dùng: python3 tests/tuong_phan.py <cổng> [mã mẫu...]"""
import io, re, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
port, ids = sys.argv[1], sys.argv[2:]
JS = r"""()=>{const o=[],w=document.createTreeWalker(document.querySelector('main')||document.body,4);let n;while(n=w.nextNode()){const s=n.data.trim(),e=n.parentElement;if(!s||e.closest('style,script,svg,.tx-bar,.tx-play,.modal,#cover,.gl-bar,.lb,.wd'))continue;const c=getComputedStyle(e);if(c.visibility=='hidden'||c.display=='none'||/transparent|rgba\(0, 0, 0, 0\)/.test(c.webkitTextFillColor))continue;let op=1;for(let x=e;x;x=x.parentElement)op*=+getComputedStyle(x).opacity;if(op<.3)continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(b.width<8||b.height<6||b.height>400)continue;const m=c.color.match(/[\d.]+/g).map(Number);o.push([s.slice(0,34),b.left,b.top+scrollY,b.width,b.height,m.slice(0,3),(m[3]??1)*op,parseFloat(c.fontSize)])}return o}"""
lum = lambda c: float(np.dot(np.where(np.array(c)/255 <= .03928, np.array(c)/255/12.92, ((np.array(c)/255+.055)/1.055)**2.4), [.2126,.7152,.0722]))
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 390, "height": 780}, reduced_motion="reduce")
    c.route(re.compile(r".*(vietqr|google|gstatic).*"), lambda r: r.abort())
    g = c.new_page(); g.goto(f"http://localhost:{port}/index.html", wait_until="domcontentloaded"); g.wait_for_timeout(1200)
    g.evaluate("TX.loadAll()"); ids = ids or g.evaluate("TX.list.map(t=>t.id)"); q = c.new_page(); box = [""]; q.route("**/_s.html", lambda r: r.fulfill(body=box[0], content_type="text/html; charset=utf-8")); bad = 0
    for t in ids:
        box[0] = g.evaluate("t=>TX.doc(t,null,{mode:'live',cover:true,guest:'Anh Nam'})", t); q.set_viewport_size({"width": 390, "height": 780})
        q.goto(f"http://localhost:{port}/_s.html", wait_until="load"); q.evaluate("()=>{document.querySelectorAll('#cover,.lb,.modal,.tx-bar,.tx-play').forEach(e=>e.remove());document.body.classList.remove('locked');document.documentElement.style.overflow=document.body.style.overflow='visible';document.querySelectorAll('img').forEach(i=>i.loading='eager');document.querySelectorAll('.a-pre').forEach(e=>e.classList.remove('a-pre'))}")
        q.wait_for_timeout(1500); T = q.evaluate(JS); q.add_style_tag(content="*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}"); q.wait_for_timeout(1300)
        im = np.asarray(Image.open(io.BytesIO(q.screenshot(full_page=True))).convert("RGB")).astype(float); out = []
        for s, x, y, w, h, col, a, fs in T:
            z = im[max(0,int(y)):int(y+h), max(0,int(x)):int(x+w)]
            if not z.size: continue
            bg = np.median(z.reshape(-1,3), 0); fg = np.array(col)*a + bg*(1-a); l1, l2 = sorted((lum(fg), lum(bg)), reverse=True); k = (l1+.05)/(l2+.05)
            if k < (1.7 if fs > 26 else 2.1): out.append(f"{s!r} {k:.2f} cỡ {fs:.0f}")
        bad += len(out); print(t, "ok" if not out else "\n   " + "\n   ".join(dict.fromkeys(out)), flush=True)
    print("TỔNG chữ chìm:", bad)
