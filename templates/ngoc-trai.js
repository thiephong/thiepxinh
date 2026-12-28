/* Mẫu: Ngọc Trai — dựng quanh ảnh cưới thật. Tông trắng ngà, hồng phấn, vàng champagne.
   Màn mở: ảnh tràn màn hình, chạm để mở thì lớp voan trắng kéo lên.
   Phần đầu: tên kiểu tạp chí, ảnh lớn trong khung vòm có viền lệch, câu trích dẫn, cặp ảnh so le, đếm ngược trong hạt ngọc. */
(function () {
  /* bộ ảnh ngọc trai + Romantic Pink (assets/lib/img), tự tạo bằng AI */
  const L = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  const img = (g, n, cls, extra = "") => `<img class="${cls}" src="${L(g, n)}" alt="" aria-hidden="true" loading="lazy" decoding="async"${extra}>`;
  const PEARLS = img("decorations", "pearl-swag", "pearls", ' loading="eager"');
  const ICON = { rings: "rings", camera: "camera", cake: "cake", cheers: "cheers", dinner: "cheers", dance: "cheers", car: "car", music: "cheers" };
  TX.add({
    id: "ngoc-trai",
    name: "Ngọc Trai",
    desc: "Dựng quanh ảnh cưới thật: ảnh tràn màn hình, mở thiệp bằng lớp voan hồng, khung vòm kết ngọc trai thật, mẫu đơn quấn ngọc, đếm ngược trong hạt ngọc, tông trắng ngà hồng phấn.",
    demo: ["ngoc-1", "ngoc-2", "ngoc-3", "02", "ngoc-1", "ngoc-2", "ngoc-3", "03", "ngoc-1", "10", "ngoc-3", "ngoc-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Có ảnh", "Hồng phấn", "Sang trọng"],
    color: "Hồng",
    badge: "Mới",
    anim: { ambient: "fall", sprites: [1, 2, 3, 4, 5].map(i => L("flowers", "romantic-pink-petal-" + i)) },
    order: ["hero", "note", "info", "couple", "story", "album", "party", "venue", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    sections: {
      timeline: c => { const h = c.sec.timeline(c.d); let k = 0; const keys = c.d.timeline.filter(r => (r[0] || r[1]) && c.H.icons[r[2]]).map(r => r[2]); return h.replace(/<em class="ic">[\s\S]*?<\/em>/g, () => { const n = ICON[keys[k++]]; return n ? `<em class="ic">${img("illustrations", "romantic-pink-" + n, "")}</em>` : ""; }); }
    },
    fonts: "family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Be+Vietnam+Pro:wght@300;400;500;600",
    css: `
body{--outer:linear-gradient(180deg,#f3ece9,#e8dedb) fixed #eee6e3;--bg:#fbf8f6;--bg2:#f5edea;--ink:#4a3f42;--soft:#8d8184;--accent:#b4637a;--accent-ink:#fff;--hl:#fff;--gold:#c8a97e;--gold2:#f0dcc0;--block:#8a2f50;--block-ink:#fff;--line:rgba(240,214,170,.45);--line2:#ecdcd8;--ph1:#f1e6e3;--ph2:#dccbc7;--radius:18px;--map0:#f5edea;--script:"Great Vibes",cursive;--serif:"Playfair Display",Georgia,serif;--sans:"Be Vietnam Pro",system-ui,sans-serif;--petals:rgba(244,190,204,.85),rgba(255,255,255,.95),rgba(236,214,190,.85);--confetti:#b4637a,#f4bccb,#ffffff,#c8a97e,#f0dcc0}
.pearls{display:block;width:200px;height:auto;aspect-ratio:860/276;margin:0 auto;object-fit:contain;filter:drop-shadow(0 4px 4px rgba(120,80,80,.18))}
.sec>h2::after,.block>h2::after{content:"";display:block;width:150px;height:48px;margin:2px auto 0;background:url('${L("decorations", "pearl-swag")}') center/contain no-repeat}
.block>.np{position:absolute;pointer-events:none;filter:drop-shadow(0 8px 10px rgba(60,10,30,.35))}
.block>.np.pk{width:84px;right:-30px;top:-42px}
.block>.np.sw{width:78%;left:11%;top:-14px;opacity:.95}
.tl .ic{width:44px;height:44px;margin:-8px 8px -8px 0}.tl .ic img{width:44px;height:44px;object-fit:contain}
.box{width:170px;height:186px;background:url('${L("nt2", "qua")}') center 4px/contain no-repeat}.box .base,.box .lid,.box .rib,.box .bow{display:none}.box .shadow{left:32px;right:32px}
.thanks::after{content:"";display:block;width:min(80%,320px);aspect-ratio:860/276;margin:20px auto 0;background:url('${L("decorations", "pearl-swag")}') center/contain no-repeat}
/* màn mở */
.cover{position:fixed;inset:0;z-index:60;overflow:hidden;background:#fff}
.cover .ph{position:absolute;inset:0;animation:kb 16s ease-out both}
.cover::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.55) 0,rgba(255,255,255,0) 22%,rgba(255,255,255,0) 52%,rgba(251,248,246,.92) 80%,#fbf8f6 100%)}
.cover .in{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center;padding:44px 22px calc(34px + env(safe-area-inset-bottom))}
.cover .top{margin-bottom:8px;font:500 11.5px var(--sans);letter-spacing:.42em;text-transform:uppercase;color:#6d5f62}
.cover .nm{font:400 clamp(50px,15vw,68px)/1 var(--script);color:var(--accent)}
.cover .amp{font:italic 400 26px var(--serif);color:var(--gold);margin:2px 0}
.cover .dt{margin-top:12px;font:500 14px var(--sans);letter-spacing:.38em;color:#6d5f62}
.cover .guest{margin-top:8px}
.cover .open{margin-top:20px;border:0;border-radius:999px;padding:15px 34px;background:#fff;color:var(--accent);font:500 13px var(--sans);letter-spacing:.24em;text-transform:uppercase;box-shadow:0 0 0 1px #ecd5d0,0 14px 30px -12px rgba(180,99,122,.55);animation:bob 2.4s ease-in-out infinite}
.veil{position:absolute;inset:-6% -10%;z-index:5;background:url('${L("decorations", "blush-tulle")}') center top/100% 100% no-repeat,linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.35) 70%,rgba(255,255,255,0));transform:translateY(100%);pointer-events:none}
.cover .cv-sw{position:absolute;left:-4%;right:-4%;top:-8px;width:108%;z-index:3;pointer-events:none;filter:drop-shadow(0 8px 8px rgba(0,0,0,.25))}
.cover.go .veil{animation:veil 1.5s cubic-bezier(.6,0,.3,1) forwards}
.cover.go{pointer-events:none;animation:nt-trong .3s .68s forwards}.cover.go .ph,.cover.go .in,.cover.go .cv-sw,.cover.go::after{animation:nt-an .3s .68s forwards}@keyframes nt-an{to{opacity:0;visibility:hidden}}@keyframes nt-trong{to{background:transparent}}
.cover.gone{display:none}
@keyframes veil{55%{transform:translateY(0)}100%{transform:translateY(-110%)}}
@keyframes fadeC{to{opacity:0}}
@keyframes kb{from{transform:scale(1.12)}}
/* phần đầu */
.hero{padding:54px 22px 20px;text-align:center;background:var(--bg)}
.hero .ey{font:500 11px var(--sans);letter-spacing:.42em;text-transform:uppercase;color:var(--soft)}
.hero h1{margin-top:18px;font:400 clamp(40px,11.5vw,54px)/1.05 var(--serif);color:var(--ink);letter-spacing:-.01em}
.hero h1 i{display:block;font:400 .95em var(--script);color:var(--accent);margin:.05em 0}
.hero .when{margin-top:18px;font:400 15px var(--sans);letter-spacing:.42em;color:var(--soft)}
.hero .pearls{margin-top:18px}
.archp{position:relative;width:min(320px,84%);margin:40px auto 0}
.archp .pa{position:absolute;left:-9%;top:-6%;width:118%;height:112%;object-fit:fill;z-index:1;pointer-events:none;filter:drop-shadow(0 6px 6px rgba(120,80,80,.25))}
.archp .pk{position:absolute;left:-22%;bottom:-8%;width:52%;z-index:3;pointer-events:none;filter:drop-shadow(0 10px 12px rgba(120,60,70,.3))}
.archp .ph{position:relative;aspect-ratio:2/3;border-radius:999px 999px 0 0;box-shadow:0 30px 50px -30px rgba(74,63,66,.55)}
.archp .tag{position:absolute;right:-10px;bottom:22px;z-index:4;background:#fff;padding:10px 16px;font:400 26px var(--script);color:var(--accent);box-shadow:0 12px 24px -12px rgba(0,0,0,.3);transform:rotate(-4deg)}
.qt{margin:54px auto 0;max-width:30ch}
.qt b{display:block;font:italic 400 26px/1.3 var(--serif);color:var(--ink)}
.qt p{margin-top:12px;color:var(--soft);font-size:15px;line-height:1.75}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:40px 0 0}
.duo .ph{aspect-ratio:3/4.4;border-radius:4px;box-shadow:0 22px 36px -24px rgba(74,63,66,.6)}
.duo .ph:nth-child(2){margin-top:46px}
.count{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;max-width:320px;margin:46px auto 10px}
.count div{aspect-ratio:1;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 52%,rgba(255,255,255,.7),rgba(255,255,255,.15) 62%,rgba(255,255,255,0) 72%),url('${L("decorations", "pearl-4")}') center/108% no-repeat,radial-gradient(circle at 35% 30%,#fff,#f6ecea 60%,#ead9d6);box-shadow:0 10px 20px -12px rgba(180,99,122,.6),inset 0 -3px 6px rgba(0,0,0,.05)}
.count b{font:600 24px/1 var(--serif);color:#9c4a63;text-shadow:0 1px 0 rgba(255,255,255,.8);font-variant-numeric:tabular-nums}
.count span{font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:#6d5f62;font-weight:500;margin-top:3px}
/* tinh chỉnh khối dùng chung */
.block{background:radial-gradient(ellipse at 20% 0,rgba(255,255,255,.14),transparent 55%),linear-gradient(160deg,#a8466a 0%,#8a2f50 55%,#6f2140 100%);box-shadow:0 30px 50px -30px rgba(111,33,64,.75)}
.block::before{border-color:rgba(240,214,170,.55)}
.block h2{color:#f3d9a8}
.block .fam small,.block .role{color:#f3d9a8;opacity:1}
.block .ann{color:#fff}
.block .datebox .s{border-color:rgba(240,214,170,.6)}
.block .split div{border-color:rgba(240,214,170,.55);background:rgba(255,255,255,.06)}
.block .split small{color:#f3d9a8;opacity:1}
.block .lunar{color:#f8e6cf;opacity:1}
.s-book{background:linear-gradient(160deg,#8a2f50,#6f2140)}
.s-book>h2{color:#f3d9a8}
/* album lớn hơn */
.track{padding:26px 11% 10px}
.slide{flex:0 0 78%;aspect-ratio:.68}
.block h2,.sec>h2{font:400 40px/1.1 var(--script);letter-spacing:0;text-transform:none}
.who{font-size:clamp(34px,10vw,44px)}
.and{color:#fff;opacity:.8}
.slide .ph{border-radius:999px 999px 10px 10px}
.thanks .sig{color:var(--accent)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.page{background:linear-gradient(rgba(252,248,245,.5),rgba(252,248,245,.5)),url('${TXL.lib("backgrounds","ivory-pearl-paper")}') center top/100% auto repeat-y}.hero{background:none}
.block{--hl:#a24c69;--gold:#b08d5c;--line:rgba(176,141,92,.32);color:#6b4853;background:radial-gradient(90% 60% at 50% 42%,rgba(255,252,249,.94),rgba(255,250,246,.72) 70%,rgba(255,250,246,.5)),url('${TXL.lib("backgrounds","ivory-satin")}') center/cover;box-shadow:0 26px 60px -34px rgba(150,100,110,.55),0 2px 10px rgba(150,100,110,.08);border-radius:150px 150px 22px 22px;padding-top:74px}
.block::before{border-radius:142px 142px 16px 16px;border-color:rgba(176,141,92,.38)}
.block .btn{border-color:var(--accent);color:var(--accent)}.block .btn.solid{background:var(--accent);color:#fff}.block .cal{background:rgba(255,255,255,.72)}.block .split div{border-color:rgba(176,141,92,.4);background:rgba(255,255,255,.4)}
.s-book{--hl:#a24c69;color:#6b4853;background:linear-gradient(rgba(255,248,246,.66),rgba(255,248,246,.66)),url('${TXL.lib("backgrounds","romantic-pink-silk")}') center/cover}${TXL.catMep(".s-book","song",3,46)}
.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}.wish{background:rgba(255,255,255,.62);border-color:rgba(180,99,122,.2)}
.s-couple>h2::after,.s-album>h2::after,.s-venue>h2::after,.s-tl>h2::after{display:none}
.sec{padding-block:48px}.duo .ph{border-radius:90px 90px 6px 6px}
.block h2,.s-book>h2{color:#a24c69!important}.block .ann{color:#6b4853!important}.block .and{color:#b08d5c!important;opacity:1}.block small,.block .role,.block .fam small{color:#9a7647!important;opacity:1}.block .lunar{color:#7d5a63!important}.block .yr,.block .datebox .s{color:#6b4853}.cp small,.plabel{color:#94713f!important}`,
    script: `document.addEventListener("DOMContentLoaded",function(){var I=function(n,c){return '<img class="np '+c+'" src="assets/lib/img/'+n+'.webp" alt="" aria-hidden="true" loading="lazy">'};document.querySelectorAll(".block").forEach(function(b,i){if(i%2==0)b.insertAdjacentHTML("afterbegin",I("flowers/blush-peony-pearl","pk"))})});`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover">${H.ph(d.photos.cover, "Ảnh bìa")}<div class="in">
        <div><p class="top">Wedding Invitation</p><p class="nm">${e(a.short)}</p><p class="amp">&amp;</p><p class="nm">${e(b.short)}</p>
        <p class="dt">${p.d} · ${p.m} · ${p.y}</p>${guestLine}
        <button class="open" id="open" type="button">Chạm để mở thiệp</button></div></div><span class="veil"></span></div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const al = d.photos.album.filter(Boolean);
      const pic = k => al[k] || o.demoPhotos[k + 1] || "";
      return `<section class="hero">
        <p class="ey rv">${e(d.title)}</p>
        <h1 class="rv">${e(a.short)}<i>&amp;</i>${e(b.short)}</h1>
        <p class="when rv">${p.d} . ${p.m} . ${p.y}</p>
        <div class="rv">${PEARLS}</div>
        <div class="archp rv">${img("frames", "pearl-arch", "pa", ' loading="eager"')}${H.ph(pic(0) || d.photos.cover, "Ảnh cưới")}${img("flowers", "blush-peony-pearl", "pk")}<span class="tag">Forever</span></div>
        <div class="qt rv"><b>Hai trái tim, một hành trình</b><p>Từ hôm nay, chúng mình chính thức về chung một nhà. Thật vui nếu được bạn đến chung vui trong ngày đặc biệt này.</p></div>
        <div class="duo rv">${H.ph(pic(1), "Ảnh 2")}${H.ph(pic(2), "Ảnh 3")}</div>
        <div class="count rv" aria-live="polite"><div><b id="cdD">–</b><span>Ngày</span></div><div><b id="cdH">–</b><span>Giờ</span></div><div><b id="cdM">–</b><span>Phút</span></div><div><b id="cdS">–</b><span>Giây</span></div></div>
      </section>`;
    }
  });
})();
