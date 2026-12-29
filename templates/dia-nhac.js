/* Mẫu: Đĩa Than — Retro / Âm nhạc / Vintage.
   Mở thiệp: bìa album đĩa than. Chạm → đĩa trượt khỏi bìa và quay, bìa trượt đi, đĩa phóng to.
   Bên trong: mâm đĩa quay với ảnh cưới làm nhãn đĩa, cần đọc đặt xuống, chuyện tình là danh sách bài hát (tracklist),
   ngày cưới là poster "Live – One night only", mỗi buổi lễ là một vé concert.
   Nguyên lý học từ khảo sát thieponline.app (mẫu "đĩa than"), mã và hình vẽ đều viết mới, tài nguyên từ assets/lib.js. */
(function () {
  const A = window.TXL;
  const BASE = {
    outer: "#241c18", bg: "#f3ead9", bg2: "#eadcc3", ink: "#2b211c", soft: "#76665a", accent: "#a9583f", "accent-ink": "#fff6ea",
    gold: "#d8a44a", gold2: "#f0d9a6", hl: "#fff6ea", block: "#2b211c", "block-ink": "#f3ead9", line: "rgba(43,33,28,.18)", line2: "#dccbb0",
    ph1: "#e6d7bd", ph2: "#c9b08c", radius: "4px", map0: "#eadcc3", sun: "#e7b25a",
    serif: '"Playfair Display",Georgia,serif', sans: '"Be Vietnam Pro",system-ui,sans-serif', script: '"Playfair Display",Georgia,serif', mono: '"IBM Plex Mono",ui-monospace,monospace',
    petals: "rgba(200,85,61,.5),rgba(216,164,74,.6),rgba(243,234,217,.8)", confetti: "#c8553d,#d8a44a,#2b211c,#f3ead9"
  };
  const VARIANTS = [
    { id: "dia-nhac", name: "Đĩa Than", color: "Cam đất" },
    { id: "dia-nhac-xanh", name: "Đĩa Than · Xanh Rêu", color: "Xanh rêu", pal: {
      outer: "#1b2422", accent: "#2f7a6c", gold: "#e0b04f", sun: "#e7c36a", ink: "#1f2a27", block: "#1f2a27", soft: "#5f6e69",
      petals: "rgba(47,122,108,.5),rgba(224,176,79,.6),rgba(243,234,217,.8)", confetti: "#2f7a6c,#e0b04f,#1f2a27,#f3ead9" } }
  ];
  const build = v => {
  const P = Object.assign({}, BASE, v.pal || {});
  const head = (t, sub) => `<header class="dn-h">${sub ? `<span class="tag" data-a="fade">${U.esc(sub)}</span>` : ""}<h2 data-a="fade-up">${U.esc(t)}</h2></header>`;
  const W = (k, t, sub) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, head(t, sub)) : ""; };
  /* bìa album: nắng retro sọc */
  const SUN = `repeating-radial-gradient(circle at 50% 115%,${P.accent} 0 22px,${P.sun} 22px 40px,${P.gold2} 40px 56px,${P.accent} 56px 70px)`;
  const DARK = `${A.grain(.07, "0,0,0")},radial-gradient(ellipse at 50% 30%,${P.block},#120d0b)`;

  TX.add({
    id: v.id,
    name: v.name,
    desc: "Thiệp như một album đĩa than: đĩa trượt khỏi bìa và quay, ảnh cưới làm nhãn đĩa, chuyện tình thành danh sách bài hát, vé concert cho từng buổi lễ.",
    demo: ["dn-1", "dn-2", "dn-3", "05", "dn-1", "dn-2", "dn-3", "04", "dn-1", "10", "dn-3", "dn-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Vintage", "Hiện đại"],
    style: "vintage",
    color: v.color,
    badge: v.badge || "Mới",
    fonts: "family=Playfair+Display:ital,wght@0,500;0,700;0,800;1,500;1,700&family=Be+Vietnam+Pro:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500",
    palette: P,
    anim: { open: "vinyl", ambient: "dust", gallery: "strip", burst: false },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `${A.css}
body{background:${DARK};font-weight:300}
.page{background:${A.paper({ tone: P.bg, grain: .08, tint: "80,50,20", vignette: .05 })};box-shadow:0 30px 90px rgba(0,0,0,.6)}
.sec{padding:64px 24px;overflow:clip}
.tag{display:inline-block;font:500 10.5px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--accent)}
.dn-h{margin-bottom:28px}
.dn-h h2{margin-top:6px;font:italic 700 34px/1.1 var(--serif);letter-spacing:-.01em;text-transform:none;color:var(--ink)}
.btn{border-radius:99px;font:500 12px var(--mono);letter-spacing:.16em;text-transform:uppercase;border:1.5px solid var(--ink);color:var(--ink);min-height:46px;background:transparent}
.btn.solid{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
/* ===== bìa: album ===== */
.cover{position:fixed;inset:0;z-index:70;display:grid;place-items:center;align-content:center;gap:24px;padding:20px;text-align:center;background:radial-gradient(86% 50% at 62% 40%,rgba(236,172,108,.62),rgba(160,96,52,.3) 52%,transparent 82%),${DARK};overflow:hidden}
.cover.gone{display:none}
.cover{--mcn:linear-gradient(180deg,#f0d3a0,#c18f52);--mcc:#3a2214;--mcv:rgba(255,240,210,.7);--mcp:#f5e3c0;--mcb:rgba(0,0,0,.6);--mcf:var(--mono);padding-bottom:15vh!important}.cover .vn:not(p){width:min(80vw,370px,46vh);z-index:2}.cover .vn{left:-4vw}.cover .vn-sleeve{container-type:inline-size;padding:5.6%}.cover .vn-sleeve .top,.cover .vn-sleeve .ttl small{font-size:max(9px,3.1cqw)}.cover .vn-disc{transform:translateX(24%)}.cover.vn-out .vn-disc{transform:translateX(52%)}.cover.vn-go .vn{left:0}.cover.vn-go .vn-disc{transform:translate(var(--vx,0),var(--vy,0)) scale(var(--vs,1.2))}.cover .vn-sleeve .ttl{font-size:14.2cqw}.cover .vn-sleeve .stk{width:27cqw;height:27cqw;top:34%;font-size:max(9px,3.4cqw)}.cover .vn-sleeve .stk b{font-size:1.25em}
.vn-sleeve{border-radius:4px;overflow:hidden;background:${SUN};box-shadow:0 30px 60px -20px rgba(0,0,0,.8),inset 0 0 0 1px rgba(255,255,255,.15);display:flex;flex-direction:column;justify-content:space-between;padding:18px;text-align:left;color:var(--ink)}
.vn-sleeve::after{content:"";position:absolute;inset:0;background:${A.grain(.18, "60,30,10")};mix-blend-mode:multiply;pointer-events:none}
.vn-sleeve .top{display:flex;justify-content:space-between;font:500 10px var(--mono);letter-spacing:.2em}
.vn-sleeve .ttl{font:italic 800 clamp(30px,10vw,40px)/.98 var(--serif);color:var(--ink);overflow-wrap:anywhere}
.vn-sleeve .ttl small{display:block;margin-bottom:6px;font:500 10px var(--mono);font-style:normal;letter-spacing:.24em}
.vn-sleeve .stk{position:absolute;right:14px;top:38%;width:78px;height:78px;border-radius:50%;background:var(--bg);display:grid;place-items:center;text-align:center;font:500 9.5px/1.3 var(--mono);letter-spacing:.06em;transform:rotate(12deg);box-shadow:0 4px 10px rgba(0,0,0,.25);padding:8px}
.vn-sleeve .stk b{display:block;font:italic 700 12px var(--serif);letter-spacing:0;color:var(--accent)}
.vn-disc .tx-vinyl{width:100%;--vl:${P.accent}}
.vn-disc .tx-vl{color:var(--accent-ink);font:italic 700 11px/1.2 var(--serif);padding:8%}
.dn-hit{position:absolute;inset:0;z-index:3;border:0;background:transparent;padding:0}
.cover .hint{font:500 13px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:#ecd3a8;transition:opacity .4s}
.cover .hint i{display:inline-block;width:9px;height:9px;margin-right:8px;border-radius:50%;background:var(--accent);animation:dnB 1.2s ease-in-out infinite}
@keyframes dnB{50%{opacity:.25}}
.cover .guest{margin:0;color:var(--bg);font-family:var(--serif)}.cover .guest b{color:var(--gold2)}
.vn-out .hint,.vn-out .guest{opacity:0}
/* ===== hero: mâm đĩa ===== */
.hero{position:relative;padding:56px 22px 54px;text-align:center;background:${DARK};color:var(--bg);overflow:clip}
.hero .tag{color:var(--gold2)}
.dn-deck{position:relative;width:84%;margin:26px auto 0;aspect-ratio:1}
.dn-deck .plat{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,#3a302b 60%,#1a1412 61%);box-shadow:0 0 0 8px #2f2622,0 30px 50px -20px rgba(0,0,0,.8)}
.dn-deck .spin{position:absolute;inset:4%;animation:txa-spin 6s linear infinite}
.dn-deck .tx-vinyl{width:100%;--vl:${P.accent}}
.dn-deck .tx-vl{inset:30%}.dn-deck .tx-vl .ph{position:absolute;inset:0;border-radius:50%}
.dn-deck .arm{position:absolute;right:-8%;top:-6%;width:22%;transform-origin:66% 10%;transform:rotate(18deg)}
.dn-names{margin-top:30px;font:italic 800 clamp(40px,12.5vw,54px)/1 var(--serif);color:var(--bg);overflow-wrap:anywhere}
.dn-names em{display:block;margin:4px 0;font:italic 500 26px var(--serif);color:var(--gold)}
.hero .trk{margin-top:16px;font:500 11px var(--mono);letter-spacing:.24em;color:var(--gold2)}
.hero .lun{margin-top:6px;font:italic 400 15px var(--serif);color:rgba(243,234,217,.7)}
.dn-eq{display:flex;justify-content:center;align-items:flex-end;gap:4px;height:26px;margin-top:18px}
.dn-eq i{width:4px;background:var(--accent);border-radius:2px;animation:dnE .9s ease-in-out infinite alternate}
.dn-eq i:nth-child(2n){animation-duration:.7s;background:var(--gold)}.dn-eq i:nth-child(3n){animation-duration:1.1s}
@keyframes dnE{from{height:4px}to{height:26px}}
.count{display:flex;justify-content:center;gap:0;margin:24px auto 0;max-width:320px;border:1px solid rgba(243,234,217,.25);border-radius:99px;overflow:hidden}
.count div{flex:1;padding:10px 0}.count div+div{border-left:1px solid rgba(243,234,217,.2)}
.count b{display:block;font:500 22px/1 var(--mono);color:var(--bg)}
.count span{font:400 9px var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--gold2)}
@media (prefers-reduced-motion:reduce){.dn-deck .spin,.dn-eq i{animation:none}}
/* liner notes */
.s-note{padding:44px 26px 10px}
.dn-liner{padding:24px 22px;border:1.5px solid var(--ink);border-radius:4px;text-align:left}
.dn-liner .tag{display:block;margin-bottom:10px}
.dn-liner p{font:italic 500 19px/1.6 var(--serif);color:var(--ink)}
/* lời mời */
.dn-fam{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.dn-fam>div{padding:16px 8px;border-top:3px solid var(--accent);background:var(--bg2)}
.dn-fam small{display:block;margin-bottom:8px;font:500 10px var(--mono);letter-spacing:.2em;color:var(--accent)}
.dn-fam b{display:block;font:500 16px/1.45 var(--serif)}
.dn-fam em{display:block;font-style:normal;font-size:12.5px;color:var(--soft);margin-top:6px}
.dn-ann{margin:28px auto 0;max-width:30ch;font:italic 400 17px/1.7 var(--serif);color:var(--soft)}
.dn-who{margin-top:20px;font:italic 700 clamp(30px,9vw,38px)/1.1 var(--serif);color:var(--ink)}
.dn-role{font:400 10.5px var(--mono);letter-spacing:.22em;text-transform:uppercase;color:var(--soft);margin-top:4px}
.dn-ft{margin:14px 0 0;font:500 11px var(--mono);letter-spacing:.3em;color:var(--accent)}
/* cô dâu chú rể: bìa đĩa đơn */
.dn-singles{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.dn-singles figure{margin:0;text-align:left}.dn-singles figure:nth-child(2){margin-top:44px}
.dn-singles .cv{position:relative;aspect-ratio:1;border-radius:3px;overflow:hidden;box-shadow:0 14px 26px -14px rgba(0,0,0,.6)}
.dn-singles .cv .ph{position:absolute;inset:0;border-radius:0}
.dn-singles .cv span{position:absolute;left:0;right:0;bottom:0;padding:6px 8px;background:var(--accent);color:var(--accent-ink);font:500 9.5px var(--mono);letter-spacing:.18em}
.dn-singles b{display:block;margin-top:10px;font:italic 700 18px/1.2 var(--serif)}
.dn-singles small{font:400 10px var(--mono);letter-spacing:.18em;color:var(--soft)}
/* tracklist */
.dn-tracks{list-style:none;margin:0;padding:0;text-align:left;border-top:1.5px solid var(--ink)}
.dn-tracks li{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:12px;padding:16px 0;border-bottom:1px solid var(--line)}
.dn-tracks .n{font:500 13px var(--mono);color:var(--accent);padding-top:3px}
.dn-tracks b{display:block;font:italic 700 20px/1.25 var(--serif);color:var(--ink)}
.dn-tracks p{margin-top:4px;font-size:14px;color:var(--soft);line-height:1.55}
.dn-tracks .y{font:500 13px var(--mono);color:var(--soft);padding-top:3px}
/* poster ngày cưới */
.dn-sd{background:${SUN};color:var(--ink)}
.dn-sd::before{content:"";position:absolute;inset:0;background:${A.grain(.18, "60,30,10")};mix-blend-mode:multiply;pointer-events:none}
.dn-post{position:relative;max-width:330px;margin:0 auto;padding:26px 20px 22px;background:var(--bg);border-radius:4px;box-shadow:0 24px 40px -20px rgba(0,0,0,.6)}
.dn-post .live{display:inline-block;padding:4px 12px;border-radius:99px;background:var(--accent);color:var(--accent-ink);font:500 10.5px var(--mono);letter-spacing:.24em}
.dn-post .dd{margin-top:10px;font:italic 800 110px/.9 var(--serif);color:var(--ink)}
.dn-post .mo{font:500 13px var(--mono);letter-spacing:.3em}
.dn-post .dw{margin-top:8px;font:italic 500 20px var(--serif);color:var(--accent)}
.dn-post .lunar{margin-top:4px;font-size:13.5px;color:var(--soft)}
.dn-post .one{margin-top:14px;padding-top:12px;border-top:1px dashed var(--line2);font:500 11px var(--mono);letter-spacing:.2em;color:var(--soft)}
.dn-sd .cal{position:relative;margin:22px auto 0;max-width:330px;background:var(--bg);padding:16px 12px;border-radius:4px}
.dn-sd .cal p{font:italic 700 20px var(--serif)}
.grid .h{color:var(--accent);font:500 10px var(--mono)}.grid span{font-family:var(--mono);font-size:14px}.grid .wd{color:var(--accent-ink)}.grid .wd svg{color:var(--accent)}
.dn-sd .btns{position:relative}.dn-sd .btn{background:var(--bg)}.dn-sd .btn.solid{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.dn-sd .envp{position:relative;max-width:330px;height:200px;margin:0 auto 24px;border-radius:4px}
/* vé concert */
.dn-tix{display:grid;gap:20px}
.dn-tix article{display:grid;grid-template-columns:minmax(0,1fr) 58px;background:var(--ink);color:var(--bg);border-radius:6px;overflow:hidden;text-align:left;box-shadow:0 16px 30px -18px rgba(0,0,0,.6)}
.dn-tix .bd{padding:18px 16px}
.dn-tix .tt{font:italic 700 24px/1.15 var(--serif);color:var(--gold2)}
.dn-tix .tm{margin:6px 0 10px;font:500 12px var(--mono);letter-spacing:.16em;color:var(--accent)}
.dn-tix .vn{font:600 16px var(--sans)}.dn-tix .ad{font-size:13.5px;color:rgba(243,234,217,.7)}
.dn-tix .gmap,.dn-tix .map{margin:12px 0 0;border-radius:4px;max-width:none}
.dn-tix .btns{justify-content:flex-start;margin-top:12px}.dn-tix .btn{color:var(--bg);border-color:rgba(243,234,217,.5)}
.dn-tix .stub{display:grid;place-items:center;background:var(--accent);border-left:2px dashed var(--ink)}
.dn-tix .stub span{writing-mode:vertical-rl;font:500 11px var(--mono);letter-spacing:.3em;color:var(--accent-ink)}
/* phần chung */
.g-strip .gsi{border-radius:4px}.slide .ph,.g-grid .gi .ph{border-radius:4px}
.tl::before,.tl .fill{left:66px}.tl b{font:500 13px var(--mono);color:var(--accent)}.tl .dot{border-color:var(--accent)}.tl .fill{background:var(--accent)}.tl .ic{color:var(--ink)}.tl span{font-family:var(--serif);font-style:italic;font-size:17px}
.s-book{background:var(--bg2)}.wish{background:var(--bg);border:1px solid var(--line2);border-radius:4px}.wish b{font:italic 700 17px var(--serif);color:var(--accent)}
.sheet h3{font:italic 700 28px var(--serif);color:var(--ink)}
.box .base,.box .lid{background:var(--accent)}.box .rib{background:var(--gold2)}
.thanks{position:relative;padding:64px 26px 120px;background:${DARK};color:var(--bg);overflow:clip}
.thanks .tx-vinyl{width:120px;margin:0 auto 22px;--vl:${P.accent};animation:txa-spin 5s linear infinite}
.thanks p{font:italic 400 18px/1.7 var(--serif);color:rgba(243,234,217,.85)}
.thanks .sig{margin-top:10px;font:italic 800 40px/1.15 var(--serif);color:var(--gold2)}
.thanks .end{margin-top:18px;font:500 11px var(--mono);letter-spacing:.24em;color:var(--accent)}
.foot{max-width:250px;aspect-ratio:1;margin:0 auto 26px;border-radius:4px;overflow:hidden}
.music{background:var(--accent)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.wish{color:var(--ink)}.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.dn-sd::before{background:radial-gradient(90% 60% at 50% 40%,rgba(255,240,210,.3),transparent 70%),url('${TXL.lib("textures","van-giay")}') 0 0/430px auto;mix-blend-mode:soft-light}
${TXL.catMep(".dn-sd","song",4,50)}
.s-book{${TXL.nen("var(--bg2)","van-giay",.3)}}${TXL.catMep(".s-book","song",12,46)}
${TXL.catMep(".thanks","song",21,50,"t")}.thanks{padding-bottom:120px;margin-bottom:0}
${TXL.quaCss("qua", "dn")}${TXL.icoCss}
.dn-h h2{font-weight:500;font-size:36px}.dn-names,.hero h1{font-weight:500!important}
.dn-sd{background:linear-gradient(180deg,#8a5a41,#6d4431)}.dn-sd .dn-h h2,.dn-sd .tag{color:#f3e4cb}.dn-sd .dn-h h2{color:#f7ead6}
.hero::before{content:"";position:absolute;right:-70px;top:205px;width:270px;height:270px;background:url('${TXL.lib("flowers","dried-neutral-spray")}') center/contain no-repeat;transform:rotate(-34deg);z-index:2;pointer-events:none;filter:drop-shadow(0 12px 16px rgba(0,0,0,.45))}
.hero::after{content:"";position:absolute;left:-62px;top:220px;width:220px;height:220px;background:url('${TXL.lib("flowers","champagne-spray")}') center/contain no-repeat;transform:rotate(-24deg);z-index:2;pointer-events:none;filter:drop-shadow(0 12px 16px rgba(0,0,0,.45))}
.thanks::after{content:"";display:block;width:260px;height:120px;margin:22px auto 0;background:url('${TXL.lib("flowers","dried-neutral-spray")}') center/contain no-repeat;opacity:.95}
.dn-who,.dn-singles b,.dn-tracks b{font-weight:500}.dn-post .dd{font-weight:500}.thanks .sig{font-weight:500!important}
.dn-post,.cal{${TXL.nen("var(--bg)","van-giay",.3)}}
.vn-sleeve{background:radial-gradient(90% 70% at 40% 10%,rgba(255,250,238,.75),transparent 70%),linear-gradient(165deg,#ecd6b4,#cfa57a)}.vn-sleeve .ttl{font-weight:500}.vn-sleeve::before{content:"";position:absolute;right:-34px;top:-26px;width:210px;height:210px;background:url('${TXL.lib("flowers","dried-neutral-spray")}') center/contain no-repeat;transform:rotate(38deg);pointer-events:none}`,
    cover: ({ e, H, d, o, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover">
        <div class="vn">
          <div class="vn-disc">${A.vinyl(`${e(a.short)}<br>&amp;<br>${e(b.short)}`)}</div>
          <div class="vn-sleeve"><div class="top"><span>SIDE A</span><span>${p.d}.${p.m}.${p.y}</span></div>
            <div class="ttl"><small>LOVE ALBUM · VOL. 1</small>${e(a.short)}<br>&amp; ${e(b.short)}</div>
            <span class="stk">Bản<b>duy nhất</b></span></div>
        </div>
        <div class="mc-khung truoc">${A.mc.vat("flowers/champagne-spray", "width:min(44vw,212px);right:-13%;bottom:0;filter:drop-shadow(0 16px 14px rgba(0,0,0,.45))", "130px 80px", "--so:80% 100%;--sa:1.4deg;--sw:7s")}${A.mc.vat("nhoe/hong-champagne", "width:min(92vw,440px);left:-48%;bottom:-8vh;opacity:.85", "-160px 100px")}${A.mc.vat("nhoe/hong-champagne", "width:min(70vw,336px);left:-24%;top:-9vh;opacity:.7", "-120px -100px")}</div>
        ${A.mc.nut("Phát đĩa", guestLine)}
      </div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const pic = d.photos.cover || o.demoPhotos[0] || "";
      return `<section class="hero">
        <span class="tag" data-a="fade">${e(d.title || "Now playing")}</span>
        <div class="dn-deck" data-a="zoom-in" data-t="1200"><span class="plat"></span><div class="spin">${A.vinyl(H.ph(pic, "Ảnh cưới"))}</div>
          <div class="arm" data-a="fly" style="--fx:40px;--fy:-40px;--fr:-30deg" data-d="700">${A.tonearm()}</div></div>
        <h1 class="dn-names"><span data-a="fade-up" data-d="300">${e(a.short)}</span><em data-a="zoom-in" data-d="550">&amp;</em><span data-a="fade-up" data-d="650">${e(b.short)}</span></h1>
        <div class="dn-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <p class="trk" data-a="fade">TRACK 01 · ${p.d}.${p.m}.${p.y} · ${e(H.t(d, d.party.time))}</p>
        <p class="lun" data-a="fade">${e(U.lunarText(d.party.date))}</p>
        <div data-a="fade-up">${H.count()}</div>
      </section>`;
    },
    sections: {
      note: ({ e, d }) => `<section class="sec s-note"><div class="dn-liner" data-a="fade-up"><span class="tag">Liner notes</span><p>${e(d.coverNote).replace(/\n/g, "<br>")}</p></div></section>`,
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d);
        const fam = p => `<div data-a="fade-up"><small>${p === d.groom ? "NHÀ TRAI" : "NHÀ GÁI"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec">${head("Trân trọng kính mời", "Produced by")}
          ${d.show.family ? `<div class="dn-fam" data-stagger="150">${fam(a)}${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="dn-ann" data-a="fade">${e(d.intro).replace(/\n/g, "<br>")}</p>` : ""}
          <p class="dn-who" data-a="fade-up">${e(a.full)}</p><p class="dn-role">${e(a.role)}</p>
          <p class="dn-ft" data-a="zoom-in">— FEAT. —</p>
          <p class="dn-who" data-a="fade-up">${e(b.full)}</p><p class="dn-role">${e(b.role)}</p>
        </section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure data-a="fade-up" data-d="${i * 200}"><div class="cv">${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}<span>SINGLE · ${p === d.groom ? "CHÚ RỂ" : "CÔ DÂU"}</span></div><b>${e(p.full)}</b><small>${p === d.groom ? "Giọng ca chính" : "Giọng ca chính"}</small></figure>`;
        return `<section class="sec">${head("Hai giọng ca", "Artists")}<div class="dn-singles">${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${head("Danh sách bài hát", "Tracklist")}<ol class="dn-tracks">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="fade-up" data-d="${i * 80}"><span class="n">A${i + 1}</span><div><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</div><span class="y">${e(s.when)}</span></li>`).join("")}</ol></section>`,
      party: ({ e, H, d }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        return `<section class="sec dn-sd">
          ${d.sd.envPhoto ? `<div class="envp" data-a="zoom-out">${H.ph(d.sd.envPhoto, "Ảnh cưới")}</div>` : ""}
          <div class="dn-post" data-a="flip"><span class="live">LIVE · ${e(d.title || "Save the date").toUpperCase()}</span><p class="dd">${p.d}</p><p class="mo">THÁNG ${p.m} · ${p.y}</p><p class="dw">${e(p.dow)}</p><p class="lunar">${e(U.lunarText(d.party.date))}</p><p class="one">${e(m.title || "Tiệc cưới")} · ${e(H.t(d, d.party.time))} · ONE NIGHT ONLY</p></div>
          <div class="cal" data-a="fade-up"><p>Tháng ${p.mn} · ${p.y}</p><div class="grid" id="grid"></div></div>
          <div class="btns" data-a="fade"><a class="btn" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div>
        </section>`;
      },
      venue: ({ e, H, d, o }) => {
        const places = d.events.filter(p => p.venue || p.address);
        if (!places.length) return "";
        return `<section class="sec">${head(places.length > 1 ? "Các đêm diễn" : "Sân khấu", "Địa điểm")}<div class="dn-tix">${places.map((p, i) => { const src = p.showMap !== false ? H.embed(p, o) : ""; return `<article data-a="fade-up" data-d="${i * 120}">
            <div class="bd"><p class="tt">${e(p.title || "")}</p><p class="tm">${e(H.t(d, p.time))} · ${e(H.dm(p.date))}</p>
            <p class="vn">${e(p.venue)}</p><p class="ad">${e(p.address)}</p>
            ${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? H.MAP : "")}
            ${p.map || p.address ? `<div class="btns"><a class="btn" href="${e(H.mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>` : ""}</div>
            <div class="stub"><span>ADMIT ONE · Nº ${String(i + 1).padStart(2, "0")}</span></div></article>`; }).join("")}</div></section>`;
      },
      album: W("album", "Bộ ảnh", "Photo book"),
      timeline: c => TXL.icoLich(W("timeline", "Mặt B · Lịch trình", "Side B")(c), c, "gold"),
      dress: W("dress", "Trang phục", "Dress code"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "Lời nhắn gửi", "Fan mail"),
      gift: W("gift", "Mừng cưới", "Support the artists"),
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks">${d.photos.foot ? `<div class="foot" data-a="zoom-in">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : A.vinyl("")}<p data-a="words">${e(d.thanks)}</p><p class="sig" data-a="fade-up">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p><p class="end">CẢM ƠN ĐÃ LẮNG NGHE</p></footer>`; }
    }
  });
  };
  VARIANTS.forEach(build);
})();
