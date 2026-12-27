/* Mẫu 1: Nhung Đỏ — phong bì nhung đỏ đô, dấu sáp thật vỡ đôi khi mở, hoa hồng đỏ rượu (bộ ảnh Burgundy Rose).
   Ảnh trang trí tự tạo bằng AI, nằm ở assets/lib/img/ (bộ burgundy). */
(function () {
  const L = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  const img = (g, n, cls, extra = "") => `<img class="${cls}" src="${L(g, n)}" alt="" aria-hidden="true" loading="lazy" decoding="async"${extra}>`;
  const POSY = img("flowers", "burgundy-posy", "pimg", ' loading="eager"');
  const ICON = { rings: "rings", camera: "camera", cake: "cake", cheers: "cheers", dinner: "cheers", dance: "cheers", car: "car", music: "cheers" };
  TX.add({
    id: "nhung-do",
    name: "Nhung Đỏ",
    desc: "Phong bì nhung đỏ đô đựng ảnh cưới, dấu sáp thật vỡ đôi khi mở thiệp, hoa hồng đỏ rượu, góc hoa văn vàng và cánh hồng rơi.",
    demo: ["nhung-1", "nhung-2", "nhung-3", "09", "nhung-1", "nhung-2", "nhung-3", "09", "nhung-1", "10", "nhung-3", "nhung-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Tối giản", "Đỏ đô", "Có ảnh"],
    color: "Đỏ",
    badge: "Hot",
    anim: { ambient: "fall", sprites: [1, 2, 3, 4, 5].map(i => L("flowers", "burgundy-petal-" + i)) },
    order: ["hero", "note", "info", "couple", "story", "album", "party", "venue", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    sections: {
      timeline: c => { const h = c.sec.timeline(c.d); let k = 0; const keys = c.d.timeline.filter(r => (r[0] || r[1]) && c.H.icons[r[2]]).map(r => r[2]); return h.replace(/<em class="ic">[\s\S]*?<\/em>/g, () => { const n = ICON[keys[k++]]; return n ? `<em class="ic">${img("illustrations", "burgundy-" + n, "")}</em>` : ""; }); }
    },
    fonts: "family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600",
    css: `
body{--outer:#4a0c15 url('${L("backgrounds", "burgundy-velvet")}') center/cover fixed;--bg:#f7efe4;--bg2:#efe2d0;--ink:#3a1d1a;--soft:#86665a;--accent:#6b1420;--accent-ink:#f7efe4;--hl:#ecd3a0;--gold:#c59a55;--gold2:#ecd3a0;--block:#6b1420;--block-ink:#f7efe4;--line:rgba(236,211,160,.4);--line2:#dcc8ab;--ph1:#e9dccb;--ph2:#cdb59a;--script:"Great Vibes",cursive;--serif:"Cormorant Garamond",Georgia,serif;--sans:"Be Vietnam Pro",system-ui,sans-serif;--petals:rgba(138,34,50,.75),rgba(197,154,85,.75),rgba(239,226,208,.9);--confetti:#6b1420,#c59a55,#ecd3a0,#a8323f,#f7efe4}
.posy{display:block}.posy .pimg{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 8px 10px rgba(40,5,10,.35))}
.page{background:linear-gradient(rgba(247,239,228,.55),rgba(247,239,228,.55)),url('${L("backgrounds", "ivory-linen-paper")}') center top/100% auto repeat-y}
.block{background:var(--block) url('${L("backgrounds", "burgundy-velvet")}') center/cover}
.block>.gc{position:absolute;width:64px;height:64px;pointer-events:none;opacity:.9;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
.block>.gc.a{left:6px;top:6px}.block>.gc.b{right:6px;bottom:6px;transform:rotate(180deg)}
.sec>h2::after,.block>h2::after{content:"";display:block;width:150px;height:46px;margin:6px auto 0;background:url('${L("flowers", "burgundy-sprig")}') center/contain no-repeat}
.block>h2::after,.s-book h2::after{filter:brightness(1.15)}
.tl .ic{width:44px;height:44px;margin:-8px 8px -8px 0}.tl .ic img{width:44px;height:44px;object-fit:contain}
.box{width:170px;height:186px;background:url('${L("decorations", "burgundy-gift")}') center 4px/contain no-repeat}
.box .base,.box .lid,.box .rib,.box .bow{display:none}.box .shadow{left:32px;right:32px}
.dB.posy{width:92px;height:92px;top:-30px!important;right:-24px!important;animation:none}
.thanks{position:relative}.thanks::after{content:"";display:block;width:min(88%,360px);aspect-ratio:860/277;margin:22px auto 0;background:url('${L("flowers", "burgundy-cluster-bottom")}') center/contain no-repeat}
.cover{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:24px;background:#4a0c15 url('${L("backgrounds", "burgundy-velvet")}') center/cover;transition:opacity .8s .9s}
.cover.go{opacity:0;pointer-events:none}.cover.gone{display:none}
.card{position:relative;width:min(340px,100%);padding:44px 24px 40px;background:var(--bg) url('${L("backgrounds", "ivory-linen-paper")}') center/cover;border-radius:10px;text-align:center;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);display:flex;flex-direction:column;align-items:center;gap:12px;animation:cardIn 1s cubic-bezier(.2,.7,.2,1) both}
.card .posy{position:absolute;width:104px;height:104px}.card .pa{top:-30px;left:-30px}.card .pb{bottom:-30px;right:-30px;transform:rotate(160deg)}
.card::before{content:"";position:absolute;inset:10px;border:1px solid rgba(197,154,85,.55);border-radius:6px;pointer-events:none}
.seal{position:relative;width:76px;height:76px;display:grid;place-items:center;animation:pulse 2.4s ease-in-out infinite}
.cover .seal{position:relative;left:auto;top:auto;margin:0;z-index:auto;width:92px;height:92px;border-radius:0;background:none;box-shadow:none;animation:pulse 2.4s ease-in-out infinite}.cover .seal::after{display:none}.seal .half{position:absolute;inset:0;background:url('${L("decorations", "seal-burgundy")}') center/contain no-repeat;filter:drop-shadow(0 8px 10px rgba(74,12,21,.45))}
.seal .l{clip-path:polygon(0 0,52% 0,44% 30%,56% 52%,46% 74%,52% 100%,0 100%)}.seal .r{clip-path:polygon(52% 0,100% 0,100% 100%,52% 100%,46% 74%,56% 52%,44% 30%)}
.seal svg{display:none}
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
.hero{position:relative;padding:58px 20px 40px;text-align:center;background:linear-gradient(rgba(247,239,228,.2),var(--bg2))}
.hero .bowtop{display:block;width:92px;margin:-26px auto 6px;filter:drop-shadow(0 6px 8px rgba(74,12,21,.3))}
.hero .cap{font:600 13px var(--serif);letter-spacing:.3em;color:var(--accent);text-transform:uppercase;margin-bottom:22px}
.env{position:relative;width:min(330px,92%);aspect-ratio:1.18;margin:0 auto}
.env .back{position:absolute;inset:18% 0 0;background:#3c0910 url('${L("backgrounds", "burgundy-velvet")}') center/cover;filter:brightness(.7);border-radius:6px}
.env .photo{position:absolute;left:30%;top:-6%;width:60%;aspect-ratio:.82;background:#fff;padding:7px 7px 22px;border-radius:3px;box-shadow:0 14px 28px -10px rgba(0,0,0,.45);--fr:rotate(5deg);transform:rotate(5deg);animation:float 5s ease-in-out infinite;z-index:2}
.env .front{position:absolute;inset:18% 0 0;z-index:3;background:linear-gradient(160deg,rgba(150,40,55,.35),rgba(60,8,16,.2)),#6b1420 url('${L("backgrounds", "burgundy-velvet")}') center/cover;clip-path:polygon(0 30%,50% 66%,100% 30%,100% 100%,0 100%);border-radius:6px}
.env .wax{position:absolute;left:50%;top:62%;z-index:4;width:66px;height:66px;margin:-33px;display:grid;place-items:center;background:url('${L("decorations", "seal-burgundy")}') center/contain no-repeat;filter:drop-shadow(0 6px 8px rgba(0,0,0,.45));animation:pulse 3s ease-in-out infinite}
.env .wax svg{display:none}
.env .posy{position:absolute;z-index:4;width:138px;height:138px;left:-40px;top:-4%;animation:sway 6s ease-in-out infinite;transform-origin:70% 70%}
.env .spark{z-index:5}
.hero h1{margin-top:34px;font:500 46px/1.05 var(--serif);color:var(--accent)}
.hero h1 .amp{display:block;font:400 44px/.9 var(--script);color:var(--gold)}
.hero .when{margin-top:14px;font:600 18px var(--serif);letter-spacing:.2em;color:var(--soft)}
.count{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:330px;margin:24px auto 0}
.count div{background:var(--accent) url('${L("backgrounds", "burgundy-velvet")}') center/cover;color:var(--accent-ink);border-radius:8px;padding:10px 0 8px;box-shadow:inset 0 0 0 1px rgba(236,211,160,.35)}
.count b{display:block;font:700 28px/1 var(--serif);font-variant-numeric:tabular-nums;color:var(--gold2)}
.count span{font-size:11px;letter-spacing:.12em;text-transform:uppercase}
.block{box-shadow:0 24px 40px -24px rgba(74,12,21,.8)}
.dB{width:96px;height:96px;right:-22px;top:42%;animation:sway 7s ease-in-out infinite}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.s-book{background:linear-gradient(rgba(74,12,21,.28),rgba(74,12,21,.28)),url('${TXL.lib("backgrounds","burgundy-velvet")}') center/cover}${TXL.catMep(".s-book","song",5,46)}
.s-couple>h2::after,.s-venue>h2::after,.s-tl>h2::after{display:none}.sec{padding-block:48px}
.block{box-shadow:0 30px 60px -34px rgba(60,8,16,.7)}.gmap{border:0;box-shadow:0 0 0 6px rgba(255,251,244,.8),0 22px 40px -26px rgba(74,12,21,.5)}.cp small,.plabel{color:#94682a!important}`,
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
        ${img("decorations", "burgundy-bow", "bowtop", ' loading="eager"')}<p class="cap rv">${e(d.title)}</p>
        <div class="env rv"><span class="back"></span><figure class="photo">${H.ph(d.photos.cover, "Ảnh bìa")}</figure><span class="front"></span><span class="wax">${H.heart()}</span><span class="posy">${POSY}</span>
          <i class="spark" style="left:88%;top:6%"></i><i class="spark" style="left:6%;top:70%;animation-delay:.8s"></i><i class="spark" style="left:94%;top:62%;animation-delay:1.5s"></i></div>
        <h1 class="rv">${e(a.short)}<span class="amp">&amp;</span>${e(b.short)}</h1>
        <p class="when rv">${p.d} · ${p.m} · ${p.y}</p>
        <div class="count rv" aria-live="polite"><div><b id="cdD">–</b><span>Ngày</span></div><div><b id="cdH">–</b><span>Giờ</span></div><div><b id="cdM">–</b><span>Phút</span></div><div><b id="cdS">–</b><span>Giây</span></div></div>
      </section>`.replace('<span class="decor dB"></span>', "");
    },
    script: `window.TPL_OPEN=function(){var b=document.getElementById("bits");if(!b)return;var h="";for(var i=0;i<14;i++){var a=i/14*Math.PI*2,r=50+Math.random()*40;h+='<i style="--x:'+Math.cos(a)*r+'px;--y:'+Math.sin(a)*r+'px"></i>'}b.innerHTML=h};
document.addEventListener("DOMContentLoaded",function(){var p=document.querySelector(".posy");document.querySelectorAll(".dB").forEach(function(x){x.className="decor dB posy";x.innerHTML=p?p.innerHTML:""});var G=\'<img class="gc a" src="${L("frames", "gold-filigree-corner")}" alt="" aria-hidden="true" loading="lazy"><img class="gc b" src="${L("frames", "gold-filigree-corner")}" alt="" aria-hidden="true" loading="lazy">\';document.querySelectorAll(".block").forEach(function(b){b.insertAdjacentHTML("afterbegin",G)})});`
  });
})();
