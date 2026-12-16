"""Kiểm thử Studio trên điện thoại (iPhone 13 giả lập, thao tác chạm). Chạy: python3 -m http.server 8801 rồi python3 tests/studio_mobile_test.py"""
import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(**p.devices["iPhone 13"]); pg=c.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    c.route(re.compile(r".*(fonts\.g|googleapis|gstatic|vietqr).*"),lambda r:r.abort())
    def cfg(route):
        r=route.fetch(); route.fulfill(response=r, body=re.sub(r'API_URL:\s*"[^"]*"','API_URL: ""',r.text()))
    c.route(re.compile(r".*/assets/config\.js.*"),cfg)
    pg.goto("http://localhost:8801/studio.html?tpl=tulip-canvas"); pg.wait_for_timeout(4000)
    cdp=c.new_cdp_session(pg)
    def center(i):
        return pg.evaluate(f"""(()=>{{const e=document.getElementById('frame').contentDocument.querySelector('[data-lid="{i}"]').getBoundingClientRect(),f=document.getElementById('frame').getBoundingClientRect(),s=STUDIO.S.scale;return [f.left+(e.left+e.width/2)*s,f.top+(e.top+e.height/2)*s]}})()""")
    def drag(x,y,dx,dy):
        cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":x,"y":y}]})
        for k in range(1,9): cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":x+dx*k/8,"y":y+dy*k/8}]}); pg.wait_for_timeout(20)
        cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]}); pg.wait_for_timeout(400)
    L=lambda i:pg.evaluate(f"[STUDIO.layer('{i}').x,STUDIO.layer('{i}').y]")
    pg.evaluate("document.getElementById('work').scrollTop+=" + str(center("h-n2")[1]-350)); pg.wait_for_timeout(300)
    x,y=center("h-n2"); x0=L("h-n2"); print("center",x,y); st0=pg.evaluate("document.getElementById('work').scrollTop")
    drag(x,y,0,-100)
    print("vuốt layer chưa chọn: chọn",pg.evaluate("STUDIO.S.sel.id"),"không dịch:",L("h-n2")==x0,"cuộn:",pg.evaluate("document.getElementById('work').scrollTop")-st0)
    x,y=center("h-n2"); drag(x,y,40,0)
    print("kéo layer đã chọn: x",x0[0],"->",L("h-n2")[0])
    tid=pg.evaluate("STUDIO.S.design.layers.find(l=>l.type==='text'&&!l.bind&&!l.locked&&!l.hidden&&l.sec==='s-hero').id"); print("text",tid)
    pg.evaluate("document.getElementById('work').scrollTop+=" + str(center(tid)[1]-350)); pg.wait_for_timeout(300)
    pg.touchscreen.tap(*center(tid)); pg.wait_for_timeout(400); print("sel",pg.evaluate("STUDIO.S.sel.id"))
    pg.touchscreen.tap(*center(tid)); pg.wait_for_timeout(500)
    print("chạm lại chữ đã chọn -> sửa chữ:",pg.evaluate("STUDIO.S.editing"))
    print("errs",errs); b.close()
