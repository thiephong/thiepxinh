/* Mẫu 1: Nhung Đỏ — phong bì đỏ đô, dấu sáp vỡ khi mở, hoa hồng góc */
(function () {
  const POSY = `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="#7d8a62"><path d="M60 30C70 12 92 8 104 14C94 26 76 34 60 30z"/><path d="M40 70C26 60 8 62 2 72C16 80 32 78 40 70z" fill="#93a079"/><path d="M80 82C92 92 98 106 96 116C84 108 78 96 80 82z" fill="#6c7a55"/></g>
  <g><circle cx="46" cy="50" r="24" fill="#7a1826"/><g fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.3" stroke-linecap="round"><path d="M46 36c8 2 11 9 8 15"/><path d="M35 43c1-7 11-10 17-5"/><path d="M33 54c-3-7 3-13 9-13"/><path d="M41 63c-7-2-10-8-7-13"/><path d="M57 60c-5 5-13 5-16 1"/><path d="M46 46c3 1 4 4 3 7c-2 3-6 2-6-2"/></g></g>
  <g><circle cx="80" cy="66" r="17" fill="#e9d7bb"/><g fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.1" stroke-linecap="round"><path d="M80 56c6 1 8 6 6 11"/><path d="M72 61c1-5 8-7 12-4"/><path d="M74 72c-4-2-5-7-2-10"/><path d="M80 64c2 1 2 3 1 5"/></g></g>
  <circle cx="30" cy="82" r="13" fill="#8a1f2d"/><g fill="#a8323f"><circle cx="92" cy="26" r="3"/><circle cx="100" cy="34" r="2.4"/><circle cx="86" cy="16" r="2"/><circle cx="16" cy="22" r="2.4"/></g></svg>`;
  TX.add({
    id: "nhung-do",
    name: "Nhung Đỏ",
    desc: "Phong bì đỏ đô đựng ảnh cưới, dấu sáp vỡ khi mở thiệp, hoa hồng và cánh hoa rơi.",
    tags: ["Tối giản", "Đỏ đô", "Có ảnh"],
    color: "Đỏ",
    badge: "Hot",
    fonts: "family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600",
    css: `
body{--outer:radial-gradient(ellipse at 50% 0,#8a2232,#4a0c15 70%) fixed #4a0c15;--bg:#f7efe4;--bg2:#efe2d0;--ink:#3a1d1a;--soft:#86665a;--accent:#6b1420;--accent-ink:#f7efe4;--hl:#ecd3a0;--gold:#c59a55;--gold2:#ecd3a0;--block:#6b1420;--block-ink:#f7efe4;--line:rgba(236,211,160,.4);--line2:#dcc8ab;--ph1:#e9dccb;--ph2:#cdb59a;--script:"Great Vibes",cursive;--serif:"Cormorant Garamond",Georgia,serif;--sans:"Be Vietnam Pro",system-ui,sans-serif;--petals:rgba(138,34,50,.75),rgba(197,154,85,.75),rgba(239,226,208,.9);--confetti:#6b1420,#c59a55,#ecd3a0,#a8323f,#f7efe4}
.posy{display:block}.posy svg{width:100%;height:100%}
.cover{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 50% 20%,#8a2232,#4a0c15 75%);transition:opacity .8s .9s}
.cover.go{opacity:0;pointer-events:none}.cover.gone{display:none}
.card{position:relative;width:min(340px,100%);padding:44px 24px 40px;background:var(--bg);border-radius:10px;text-align:center;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);display:flex;flex-direction:column;align-items:center;gap:12px;animation:cardIn 1s cubic-bezier(.2,.7,.2,1) both}
.card .posy{position:absolute;width:88px;height:88px}.card .pa{top:-16px;left:-16px}.card .pb{bottom:-16px;right:-16px;transform:rotate(180deg)}
.seal{position:relative;width:76px;height:76px;display:grid;place-items:center;animation:pulse 2.4s ease-in-out infinite}
.seal .half{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a8323f,#6b1420 55%,#4a0c15);box-shadow:0 8px 18px rgba(74,12,21,.45)}
.seal .l{clip-path:polygon(0 0,52% 0,44% 30%,56% 52%,46% 74%,52% 100%,0 100%)}.seal .r{clip-path:polygon(52% 0,100% 0,100% 100%,52% 100%,46% 74%,56% 52%,44% 30%)}
.seal svg{position:relative;width:30px;height:28px;color:var(--gold2);transition:opacity .3s}
.seal .ring{position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--gold);opacity:0}
.bits{position:absolute;left:50%;top:50%}.bits i{position:absolute;width:8px;height:8px;margin:-4px;border-radius:50%;background:var(--gold2);animation:burst 1s cubic-bezier(.1,.7,.3,1) forwards}
.card .nm{font:500 38px/1.05 var(--serif);color:var(--accent)}
.card .amp{font:italic 500 24px var(--serif);color:var(--gold);line-height:1}
.card .rule{display:flex;align-items:center;gap:10px;color:var(--gold);width:70%}.card .rule::before,.card .rule::after{content:"";flex:1;height:1px;background:currentColor}.card .rule svg{width:12px;height:11px}
.card .dt{font:500 20px var(--serif);color:var(--soft)}
.card .guest{margin:0}
.open{margin-top:6px;border:0;border-radius:999px;padding:15px 40px;background:var(--accent);color:var(--accent-ink)!important;font:600 16px var(--sans);box-shadow:0 12px 24px -8px rgba(74,12,21,.6);animation:bob 2.2s ease-in-out infinite}
.cover.go .seal{animation:none}.cover.go .seal .l{transition:transform .7s;transform:translateX(-22px) rotate(-28deg)}.cover.go .seal .r{transition:transform .7s;transform:translateX(22px) rotate(28deg)}
.cover.go .seal svg{opacity:0}.cover.go .seal .ring{animation:ring .8s ease-out forwards}
.cover.go .card{animation:cardAway 1s .55s cubic-bezier(.6,0,.4,1) forwards}
@keyframes cardIn{from{opacity:0;transform:translateY(30px) scale(.95)}}
@keyframes ring{from{opacity:1;transform:scale(.8)}to{opacity:0;transform:scale(2.2)}}
@keyframes burst{to{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}
@keyframes cardAway{to{transform:translateY(-120%) rotate(-6deg) scale(.9);opacity:0}}
.hero{padding:48px 20px 40px;text-align:center;background:linear-gradient(var(--bg),var(--bg2))}
.hero .cap{font:600 13px var(--serif);letter-spacing:.3em;color:var(--accent);text-transform:uppercase;margin-bottom:22px}
.env{position:relative;width:min(330px,92%);aspect-ratio:1.18;margin:0 auto}
.env .back{position:absolute;inset:18% 0 0;background:#4a0c15;border-radius:6px}
.env .photo{position:absolute;left:30%;top:-6%;width:60%;aspect-ratio:.82;background:#fff;padding:7px 7px 22px;border-radius:3px;box-shadow:0 14px 28px -10px rgba(0,0,0,.45);--fr:rotate(5deg);transform:rotate(5deg);animation:float 5s ease-in-out infinite;z-index:2}
.env .front{position:absolute;inset:18% 0 0;z-index:3;background:linear-gradient(160deg,#8a2232,#6b1420 60%);clip-path:polygon(0 30%,50% 66%,100% 30%,100% 100%,0 100%);border-radius:6px}
.env .wax{position:absolute;left:50%;top:62%;z-index:4;width:52px;height:52px;margin:-26px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#f2d9a6,#c59a55 55%,#8f6a30);box-shadow:0 6px 14px rgba(0,0,0,.4);animation:pulse 3s ease-in-out infinite}
.env .wax svg{width:22px;height:20px;color:#7a5521}
.env .posy{position:absolute;z-index:4;width:116px;height:116px;left:-30px;top:2%;animation:sway 6s ease-in-out infinite;transform-origin:70% 70%}
.env .spark{z-index:5}
.hero h1{margin-top:34px;font:500 46px/1.05 var(--serif);color:var(--accent)}
.hero h1 .amp{display:block;font:400 44px/.9 var(--script);color:var(--gold)}
.hero .when{margin-top:14px;font:600 18px var(--serif);letter-spacing:.2em;color:var(--soft)}
.count{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:330px;margin:24px auto 0}
.count div{background:var(--accent);color:var(--accent-ink);border-radius:8px;padding:10px 0 8px}
.count b{display:block;font:700 28px/1 var(--serif);font-variant-numeric:tabular-nums;color:var(--gold2)}
.count span{font-size:11px;letter-spacing:.12em;text-transform:uppercase}
.block{box-shadow:0 24px 40px -24px rgba(74,12,21,.8)}
.dB{width:96px;height:96px;right:-22px;top:42%;animation:sway 7s ease-in-out infinite}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d);
      return `<div class="cover" id="cover"><div class="card">
        <span class="posy pa">${POSY}</span><span class="posy pb">${POSY}</span>
        <div class="seal" aria-hidden="true"><span class="ring"></span><span class="half l"></span><span class="half r"></span>${H.heart()}<span class="bits" id="bits"></span></div>
        <p class="nm">${e(a.short)}</p><p class="amp">&amp;</p><p class="nm">${e(b.short)}</p>
        <p class="rule">${H.heart()}</p>
        <p class="dt">${U.parts(d.party.date).dn} tháng ${U.parts(d.party.date).mn}, ${U.parts(d.party.date).y}</p>
        ${guestLine || `<p class="guest">Thân mời quý khách</p>`}
        <button class="open" id="open" type="button">Mở thiệp</button></div></div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<section class="hero">
        <p class="cap rv">${e(d.title)}</p>
        <div class="env rv"><span class="back"></span><figure class="photo">${H.ph(d.photos.cover, "Ảnh bìa")}</figure><span class="front"></span><span class="wax">${H.heart()}</span><span class="posy">${POSY}</span>
          <i class="spark" style="left:88%;top:6%"></i><i class="spark" style="left:6%;top:70%;animation-delay:.8s"></i><i class="spark" style="left:94%;top:62%;animation-delay:1.5s"></i></div>
        <h1 class="rv">${e(a.short)}<span class="amp">&amp;</span>${e(b.short)}</h1>
        <p class="when rv">${p.d} · ${p.m} · ${p.y}</p>
        <div class="count rv" aria-live="polite"><div><b id="cdD">–</b><span>Ngày</span></div><div><b id="cdH">–</b><span>Giờ</span></div><div><b id="cdM">–</b><span>Phút</span></div><div><b id="cdS">–</b><span>Giây</span></div></div>
      </section>`.replace('<span class="decor dB"></span>', "");
    },
    script: `window.TPL_OPEN=function(){var b=document.getElementById("bits");if(!b)return;var h="";for(var i=0;i<14;i++){var a=i/14*Math.PI*2,r=50+Math.random()*40;h+='<i style="--x:'+Math.cos(a)*r+'px;--y:'+Math.sin(a)*r+'px"></i>'}b.innerHTML=h};
document.addEventListener("DOMContentLoaded",function(){var p=document.querySelector(".posy");document.querySelectorAll(".dB").forEach(function(x){x.className="decor dB posy";x.innerHTML=p?p.innerHTML:""})});`
  });
})();
