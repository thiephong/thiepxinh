"""Chèn mã HTML vào mọi ô khách nhập rồi mở mọi trang: không trang nào được chạy mã đó.
Chạy: python3 -m http.server 8801 & node tests/mock_api.js 8899 & python3 tests/chen_ma_test.py"""
import re,sys; from playwright.sync_api import sync_playwright
W="http://localhost:8801/"; M="http://localhost:8899/"; X='<img src=x onerror=window.__x=1>'
with sync_playwright() as p:
    b=p.chromium.launch(); hit=[]
    def ctx(tok):
        c=b.new_context(viewport={"width":1200,"height":900}); c.route(re.compile(r".*(fonts\.|vietqr|accounts\.google|maps\.google|google\.com/maps).*"),lambda r:r.abort()); c.route(re.compile(r"https://script\.google\.com/macros/.*"),lambda r:r.fulfill(response=r.fetch(url=M,method="POST",post_data=r.request.post_data)))
        if tok:c.add_init_script("localStorage.setItem('tx-session',JSON.stringify({token:'%s',email:'x',name:'<img src=x onerror=window.__x=1>',admin:true}))"%tok)
        c.add_init_script("window.print=()=>{}"); return c.new_page()
    def ck(g,n):
        g.wait_for_timeout(1100); r=any(f.evaluate("window.__x===1") for f in g.frames); print(n,"HỎNG" if r else "sạch"); r and hit.append(n)
    g=ctx("TA"); g.goto(W+"my.html"); g.wait_for_timeout(800)
    id=g.evaluate("X=>API.saveCard({template:'ngoc-trai',data:TX.norm({groom:{short:X,full:X,father:X},bride:{short:X,full:X},thanks:X,coverNote:X,party:{date:'2027-01-16',venue:X,addr:X}})}).then(c=>c.id)",X); print(id)
    g.evaluate("""async([i,X])=>{const s=await API.so('guestSave',i,{guests:[{name:X,title:'"><b>',group:X,note:X,phone:X.slice(0,20)}]});const t=await API.so('tableSave',i,{tables:[{name:X.slice(0,40),seats:4}]});await API.so('seat',i,{items:[{id:s[0],table:t[0].id}]});await API.rsvp(i,{name:X,attend:'Có',count:'1',side:X,answers:X});await API.wish(i,{name:X,msg:X});await API.ad('Review',{name:X,text:X,date:X,show:1,dongY:1});await API.ad('Asset',{name:X,cat:'hoa',url:'https://lh3.googleusercontent.com/d/'+'a'.repeat(30)+'=w1600'});window.ma=s[0]}""",[id,X]); ma=g.evaluate("window.ma")
    g.reload(); ck(g,"my"); 
    g.goto(W+"khach.html?id="+id); ck(g,"khach")
    for t in "bqc": g.click(f"[data-tab={t}]"); ck(g,"khach "+t)
    g.goto(W+"quet.html?id="+id); ck(g,"quet"); i=g.locator("input").first; i.fill("img"); ck(g,"quet tìm")
    for m in "tq don thiep khach mau trang dg nhac kho nk".split(): g.goto(W+"quan-tri.html#"+m); g.reload(); ck(g,"qt "+m)
    h=ctx(None); h.goto(W+"index.html"); ck(h,"index"); h.goto(W+f"t.html?id={id}&g={ma}"); h.wait_for_timeout(1500); ck(h,"thiệp"); h.goto(W+f"t.html?id={id}&k="+__import__('urllib.parse').parse.quote(X)); ck(h,"thiệp k")
    g.goto(W+"editor.html?id="+id); g.wait_for_timeout(1500); ck(g,"editor"); print("KẾT QUẢ XSS",hit or "ĐẠT")
    sys.exit(1 if hit else 0)
