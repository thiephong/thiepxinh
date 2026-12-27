"""Kiểm thử hồi quy thư viện mẫu. Chạy: python3 -m http.server 8801 (trong thư mục dự án) rồi python3 tests/regression.py"""
import re,json,sys
from playwright.sync_api import sync_playwright
old={"title":"Save the date","groom":{"full":"Thái Hữu Chiến","short":"Hữu Chiến","role":"Út nam","father":"Ông A","mother":"Bà B","addr":"Cẩm Giang"},"bride":{"full":"Nguyễn Thị Nga","short":"Thanh Nga","role":"Trưởng nữ","father":"Ông C","mother":"Bà D","addr":"Cẩm Sơn"},
 "ceremony":{"date":"2026-12-28","time":"11:30","place":"Tư gia"},"party":{"date":"2026-12-27","time":"16:00","venue":"Nhà trai","address":"Cẩm Giang","label":"Tiệc nhà trai","lat":20.9,"lng":106.2},
 "party2":{"label":"Tiệc nhà gái","time":"16:00","venue":"Nhà gái","address":"Cẩm Sơn","sameMap":True},"photos":{"cover":"","album":[]},"timeline":[["17:00","Đón"]],"banks":[{"who":"CR","name":"X","bank":"Agribank","num":"123","qr":""}],"show":{"album":True}}
empty={"groom":{"full":"A Rất Rất Dài Tên Họ Nguyễn Văn Trường Giang","short":"Trường Giang"},"bride":{"full":"B","short":"B"},"events":[{"title":"Tiệc","date":"2027-05-01","time":""}],"photos":{"cover":"","album":[]},"story":[],"timeline":[],"banks":[],"dress":[],"coverNote":"","intro":"","thanks":""}
TPL=["ky-niem-hoa","tulip-canvas","ngoc-trai","nhung-do","tulip-trang","hien-dai","thu-tay","vuon-xuan","thuoc-phim","ky-niem","ky-niem-lam","ky-niem-hong","nga-kim","nga-kim-den","nga-kim-navy","cuon-hy","cuon-hy-xanh","cuon-hy-lam","chuyen-bay","chuyen-bay-hoang-hon","dia-nhac","dia-nhac-xanh","rem-nhung","rem-nhung-luc","lan-ngoc","lavender","da-kim","so-dac-biet","sen-som","hop-thu-hong","song-hy","thu-phong","suong-cam-tu","lua-ngoc","phong-tranh","phung-kim","ren-hong"]
TPL=sys.argv[1:] or TPL  # chạy riêng vài mẫu: python3 tests/regression.py vuon-xuan
with sync_playwright() as p:
    b=p.chromium.launch()
    for rm in ["no-preference","reduce"]:
        ctx=b.new_context(viewport={'width':390,'height':844},reduced_motion=rm); pg=ctx.new_page()
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.route(re.compile(r".*(vietqr|maps\.google|fonts\.g).*"), lambda r: r.abort())
        pg.goto("http://localhost:8801/t.html?demo=thu-tay"); pg.wait_for_timeout(300); pg.evaluate("TX.loadAll()")
        for t in TPL:
            for name,data in [("sample",None),("old",old),("empty",empty)]:
                n0=len(errs)
                html=pg.evaluate("([t,d])=>TX.doc(t,d,{mode:'live',cover:true,guest:'Anh Nam'})",[t,data])
                pg.set_content(html); pg.wait_for_timeout(300)
                if pg.locator("#open").count(): pg.click("#open",force=True)
                # đợi màn mở chạy xong (trang hết khoá cuộn, bìa ẩn hẳn) rồi mới cuộn đo
                try: pg.wait_for_function("(()=>{const c=document.querySelector('#cover');return !c||(c.classList.contains('gone')&&!document.body.classList.contains('locked'))})()",timeout=15000)
                except Exception: pass
                pg.wait_for_timeout(500)
                cov=pg.evaluate("(()=>{const c=document.querySelector('#cover');return c?getComputedStyle(c).display+':'+c.className:'none'})()")
                pg.evaluate("window.scrollTo(0,document.body.scrollHeight)"); pg.wait_for_timeout(500)
                for y in range(0,20000,700):
                    pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(120)
                pg.wait_for_timeout(900)
                pre=pg.evaluate("document.querySelectorAll('.a-pre').length"); locked=pg.evaluate("document.body.classList.contains('locked')")
                ow=pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
                secs=pg.evaluate("document.querySelectorAll('main section, main footer').length")
                bad = pre or locked or ow or len(errs)>n0 or 'gone' not in cov and cov!='none'
                print(rm[:3],t,name,"secs",secs,"pre",pre,"locked",locked,"overflowX",ow,"cover",cov[:30],"ERR" if len(errs)>n0 else "", "<<" if bad else "")
        # thumb
        for t in TPL:
            html=pg.evaluate("t=>TX.doc(t,null,{mode:'thumb'})",t); pg.set_content(html); pg.wait_for_timeout(200)
        print("errors:",errs[:5])
        ctx.close()
    b.close()
