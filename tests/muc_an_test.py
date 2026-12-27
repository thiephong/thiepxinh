"""Mục bị ẩn: dữ liệu gửi khách đã bỏ mục đó phải cho ra thiệp giống hệt (trừ phần dữ liệu nhúng). Chạy: python3 -m http.server 8801 & python3 tests/muc_an_test.py"""
import re, sys
from playwright.sync_api import sync_playwright
src = open("backend/Code.gs").read(); fn = src[src.index("function bocMucAn"):src.index("function pub(c, extra)")]; bad = []
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); g.route(re.compile("fonts|google|vietqr"), lambda r: r.abort()); g.goto("http://localhost:8801/t.html?demo=thu-tay"); g.wait_for_timeout(500); g.evaluate("TX.loadAll()")
    r = g.evaluate("""fn=>{const boc=(0,eval)('('+fn+')'),ra=[];let n=0;for(const t of TX_DM){for(const k of ['gift','story','timeline','note','dress','rsvp','family']){const mk=()=>{const d=TX.sample();d.photos.cover='c.jpg';d.photos.groom='g.jpg';d.photos.bride='b.jpg';d.photos.album=['1.jpg','2.jpg','3.jpg'];d.coverNote='Lời ngỏ';d.show=Object.assign({},d.show,{dress:true,[k]:false});d.rsvp.questions=['Ăn chay?'];return JSON.parse(JSON.stringify(d))};
      const f=x=>{const doc=new DOMParser().parseFromString(TX.doc(t.id,x,{mode:'live',cover:true,guest:'A'}),'text/html');doc.querySelectorAll('script,#giftM').forEach(s=>s.remove());return doc.documentElement.outerHTML.replace(/(id=\"|url\\(#|href=\"#)\\w+/g,'')};n++;if(f(mk())!==f(boc(mk())))ra.push(t.id+':'+k)}}return [n,ra]}""", fn)
    b.close()
print(r[0], "cặp"); print("\nKẾT QUẢ MỤC ẨN:", "ĐẠT HẾT" if not r[1] else r[1]); sys.exit(1 if r[1] else 0)
