/* Mẫu: Rèm Nhung — Sân khấu / Cổ điển / Lãng mạn.
   Mở thiệp: tấm rèm nhung đỏ khép kín, bảng đèn bóng tròn "Đêm hạnh phúc" ở giữa. Chạm → hai cánh rèm kéo sang hai bên, diềm rèm kéo lên.
   Bên trong: sân khấu có rèm buộc hai bên, đèn rọi chiếu vào khung ảnh oval mạ vàng, tờ chương trình (playbill), chuyện tình chia thành các hồi.
   Nguyên lý học từ khảo sát thieponline.app (mẫu "rèm lụa", "cổ tích"), mã và hình vẽ đều viết mới, tài nguyên từ assets/lib.js. */
(function () {
  const A = window.TXL;
  const L = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  const img = (g, n, cls, extra = "") => `<img class="${cls}" src="${L(g, n)}" alt="" aria-hidden="true" loading="lazy"${extra}>`;
  const ICON = { rings: "rings", camera: "camera", cake: "cake", cheers: "cheers", dinner: "cheers", dance: "cheers", car: "car", music: "cheers" };
  const OVAL = (ex = "") => img("frames", "gold-baroque-oval", "rn-of", ex);
  const BASE = {
    outer: "#1a0709", bg: "#f7efe2", bg2: "#efe3cf", ink: "#2a1416", soft: "#7a6260", accent: "#8e1523", "accent-ink": "#fbf1df",
    gold: "#c99a4b", gold2: "#ecd29a", hl: "#fbf1df", block: "#5e0c17", "block-ink": "#fbf1df", line: "rgba(236,210,154,.4)", line2: "#e3d2b6",
    ph1: "#eadbc4", ph2: "#cfb595", radius: "4px", map0: "#efe3cf", v1: "#7d0f1c", v2: "#b3202f", v3: "#4a0811",
    serif: '"Cormorant Garamond",Georgia,serif', sans: '"Be Vietnam Pro",system-ui,sans-serif', script: '"Great Vibes",cursive',
    petals: "rgba(179,32,47,.6),rgba(236,210,154,.8),rgba(255,255,255,.85)", confetti: "#b3202f,#ecd29a,#c99a4b,#fbf1df"
  };
  const VARIANTS = [
    { id: "rem-nhung", name: "Rèm Nhung", color: "Đỏ nhung" },
    { id: "rem-nhung-luc", name: "Rèm Nhung · Lục Bảo", color: "Lục bảo", pal: {
      outer: "#06170f", accent: "#145a43", block: "#0d3a2c", v1: "#0f4a37", v2: "#1f7a5c", v3: "#072a1f", ink: "#14231d", soft: "#5f6e66",
      petals: "rgba(31,122,92,.5),rgba(236,210,154,.85),rgba(255,255,255,.85)", confetti: "#1f7a5c,#ecd29a,#c99a4b,#fbf1df" } }
  ];
  const build = v => {
  const P = Object.assign({}, BASE, v.pal || {});
  const rule = () => `<div class="rn-rule" data-a="draw">${A.diamondRule({ c: "var(--gold)" })}</div>`;
  const head = (t, sub) => `<header class="rn-h">${sub ? `<span class="lbl" data-a="fade">${U.esc(sub)}</span>` : ""}<h2 data-a="fade-up">${U.esc(t)}</h2>${rule()}</header>`;
  const W = (k, t, sub) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, head(t, sub)) : ""; };
  const VEL = `--v1:${P.v1};--v2:${P.v2};--v3:${P.v3}`;
  const STAGE = `radial-gradient(ellipse 60% 45% at 50% 38%,rgba(255,226,160,.35),transparent 70%),linear-gradient(#1c0a0c 62%,#3a2116 62%,#5a3a24 100%)`;
  const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

  TX.add({
    id: v.id,
    name: v.name,
    desc: "Một đêm diễn của riêng hai bạn: rèm nhung kéo mở, đèn rọi vào khung ảnh oval mạ vàng, bảng đèn bóng tròn và tờ chương trình cổ điển.",
    demo: ["rn-1", "rn-2", "rn-3", "09", "rn-1", "rn-2", "rn-3", "09", "rn-1", "10", "rn-3", "rn-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Sang trọng", "Lãng mạn"],
    style: "sang-trong",
    color: v.color,
    badge: v.badge || "Mới",
    fonts: "family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Great+Vibes&family=Be+Vietnam+Pro:wght@300;400;500",
    palette: P,
    anim: { open: "curtain", ambient: "", burst: true },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `${A.css}
body{background:${A.grain(.08, "0,0,0")},radial-gradient(ellipse at 50% 30%,${P.v3},${P.outer});font-weight:300}
.page{background:${A.paper({ tone: P.bg, grain: .07, tint: "90,50,30", vignette: .06 })};box-shadow:0 30px 90px rgba(0,0,0,.6)}
.sec{padding:66px 26px;overflow:clip}
.lbl{display:block;font:400 10.5px var(--sans);letter-spacing:.36em;padding-left:.36em;text-transform:uppercase;color:var(--gold)}
.rn-h{margin-bottom:30px}.rn-h h2{margin-top:8px;font:italic 600 34px/1.12 var(--serif);text-transform:none;letter-spacing:0;color:var(--accent)}
.rn-rule{width:200px;margin:14px auto 0}
.btn{border-radius:2px;font:500 12px var(--sans);letter-spacing:.22em;text-transform:uppercase;border:1px solid var(--accent);color:var(--accent);min-height:46px;background:transparent}
.btn.solid{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.rn-bulbs{position:relative}
.rn-bulbs::before{content:"";position:absolute;inset:-17px -10px;background:url('${L("decorations", "marquee-bulb")}') 0 0/19px auto space no-repeat,url('${L("decorations", "marquee-bulb")}') 0 100%/19px auto space no-repeat;background-repeat:space no-repeat;filter:drop-shadow(0 0 6px rgba(255,190,80,.85));animation:rnB 1.4s steps(2) infinite;pointer-events:none}
@keyframes rnB{50%{opacity:.55}}
.tx-velvet{${VEL}}
/* ===== bìa: rèm ===== */
.cover{position:fixed;inset:0;z-index:70;display:grid;place-items:center;align-content:center;padding:24px;text-align:center;background:${STAGE};overflow:hidden}
.cover.gone{display:none}
.ct-l,.ct-r{overflow:hidden}
.ct-l::after,.ct-r::after{content:"";position:absolute;left:0;right:0;bottom:0;height:26px;background:repeating-linear-gradient(90deg,${P.gold} 0 3px,#8a6526 3px 5px);-webkit-mask:linear-gradient(#000 30%,transparent);mask:linear-gradient(#000 30%,transparent)}
.ct-l{box-shadow:inset -18px 0 30px rgba(0,0,0,.45)}.ct-r{box-shadow:inset 18px 0 30px rgba(0,0,0,.45)}
.ct-top{height:92px;${VEL};background:radial-gradient(circle at 50% 0,var(--v2),var(--v1) 60%,var(--v3)) 0 0/25% 100%;border-bottom:none;-webkit-mask:radial-gradient(60% 100% at 50% 0,#000 98%,transparent) 0 0/25% 100%;mask:radial-gradient(60% 100% at 50% 0,#000 98%,transparent) 0 0/25% 100%}
.ct-top::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 70%,${P.gold} 70% 74%,transparent 74%)}
.ct-mid{position:relative;z-index:5;display:grid;justify-items:center;gap:16px}
.rn-sign{padding:22px 26px 20px;background:radial-gradient(ellipse at 50% 40%,#3a0e14,#1a0508);border-radius:10px;box-shadow:0 0 0 2px ${P.gold},0 20px 40px rgba(0,0,0,.6);color:var(--gold2);min-width:240px}
.rn-sign .k{font:400 10px var(--sans);letter-spacing:.4em;padding-left:.4em}
.rn-sign .nm{margin:8px 0 4px;font:400 44px/1.1 var(--script);color:#fff3d1;text-shadow:0 0 12px rgba(255,200,90,.6);overflow-wrap:anywhere}
.rn-sign .dt{font:600 14px var(--serif);letter-spacing:.3em}
.cover .guest{margin:6px 0 0;color:#fbe9c6;font-family:var(--serif);font-size:18px}.cover .guest b{color:var(--gold2)}
.rn-open{padding:12px 26px;border:1px solid var(--gold2);border-radius:99px;background:rgba(0,0,0,.35);color:var(--gold2);font:500 12px var(--sans);letter-spacing:.26em;text-transform:uppercase;animation:rnP 2s ease-in-out infinite}
@keyframes rnP{50%{box-shadow:0 0 0 8px rgba(236,210,154,.15)}}
/* ===== hero: sân khấu ===== */
.hero{position:relative;padding:118px 20px 56px;text-align:center;background:${STAGE};color:var(--accent-ink);overflow:clip}
.hero .val{position:absolute;left:0;right:0;top:0;height:70px;z-index:3;${VEL};background:radial-gradient(circle at 50% 0,var(--v2),var(--v1) 60%,var(--v3)) 0 0/20% 100%;-webkit-mask:radial-gradient(60% 100% at 50% 0,#000 98%,transparent) 0 0/20% 100%;mask:radial-gradient(60% 100% at 50% 0,#000 98%,transparent) 0 0/20% 100%}
.hero .side{position:absolute;top:0;bottom:0;width:17%;z-index:2;overflow:hidden}
.hero .side.l{left:0;clip-path:polygon(0 0,100% 0,62% 46%,30% 58%,46% 100%,0 100%)}
.hero .side.r{right:0;clip-path:polygon(0 0,100% 0,100% 100%,54% 100%,70% 58%,38% 46%)}
.hero .tie{position:absolute;top:44%;width:10%;height:8px;z-index:3;background:${P.gold};border-radius:4px}.hero .tie.l{left:1%;transform:rotate(-18deg)}.hero .tie.r{right:1%;transform:rotate(18deg)}
.hero .beam{position:absolute;left:50%;top:0;width:140%;height:72%;transform:translateX(-50%);background:conic-gradient(from 166deg at 50% 0,transparent 0,rgba(255,236,190,.28) 10deg 18deg,transparent 28deg);pointer-events:none}
.hero .lbl{position:relative;color:var(--gold2)}
.rn-oval{position:relative;width:72%;margin:18px auto 34px;aspect-ratio:478/640}
.rn-oval .ph{position:absolute;inset:14.5% 15% 17.5% 14.3%;width:auto;height:auto;border-radius:50%}
.rn-of{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 14px 22px rgba(0,0,0,.55))}
.rn-oval .rn-cl{position:absolute;left:6%;bottom:-13%;width:88%;z-index:2;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.45))}
.rn-names{position:relative;margin-top:26px;font:400 clamp(48px,15vw,64px)/1 var(--script);color:#fff2cf;text-shadow:0 0 18px rgba(255,200,90,.45);overflow-wrap:anywhere}
.rn-names em{display:block;margin:4px 0;font:italic 500 26px var(--serif);color:var(--gold2)}
.rn-date{position:relative;display:inline-block;margin-top:30px;padding:12px 22px;background:#1a0508;border-radius:8px;box-shadow:0 0 0 1px ${P.gold}}
.rn-date b{display:block;font:600 26px var(--serif);letter-spacing:.2em;color:var(--gold2)}
.rn-date small{font:400 10.5px var(--sans);letter-spacing:.3em;color:#fbe9c6}
.hero .lun{position:relative;margin-top:22px;font:italic 500 16px var(--serif);color:rgba(251,241,223,.75)}
.count{position:relative;display:flex;justify-content:center;gap:8px;margin:22px auto 0;max-width:320px}
.count div{flex:1;padding:10px 0;border:1px solid var(--line);border-radius:4px;background:rgba(0,0,0,.25)}
.count b{display:block;font:600 24px/1 var(--serif);color:var(--gold2)}
.count span{font:400 9px var(--sans);letter-spacing:.2em;text-transform:uppercase;color:rgba(251,241,223,.75)}
/* chương trình */
.s-note{padding:40px 32px 6px}.s-note p{margin:18px 0;font:italic 500 21px/1.6 var(--serif);color:var(--soft)}
.rn-fam{display:grid;grid-template-columns:minmax(0,1fr) 1px minmax(0,1fr);gap:16px}
.rn-fam .bar{background:var(--gold)}
.rn-fam small{display:block;margin-bottom:8px}
.rn-fam b{display:block;font:600 17px/1.4 var(--serif)}
.rn-fam em{display:block;font-style:normal;font-size:12.5px;color:var(--soft);margin-top:6px}
.rn-ann{margin:30px auto 0;max-width:30ch;font:italic 500 18px/1.6 var(--serif);color:var(--soft)}
.rn-who{margin-top:16px;font:400 clamp(40px,12vw,50px)/1.1 var(--script);color:var(--accent)}
.rn-role{font:400 10.5px var(--sans);letter-spacing:.26em;text-transform:uppercase;color:var(--soft)}
.rn-amp{margin:10px 0 0;font:italic 600 26px var(--serif);color:var(--gold)}
.rn-cast{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px}
.rn-cast figure{margin:0}.rn-cast figure:nth-child(2){margin-top:40px}
.rn-cast .fr{position:relative;aspect-ratio:478/640}
.rn-cast .fr .ph{position:absolute;inset:14.5% 15% 17.5% 14.3%;width:auto;height:auto;border-radius:50%}
.rn-cast .rn-of{filter:drop-shadow(0 8px 12px rgba(60,30,10,.35))}
.rn-cast{position:relative}.rn-cast .rn-sp{position:absolute;z-index:3;width:96px;left:-22px;top:-44px;pointer-events:none;filter:drop-shadow(0 5px 6px rgba(60,40,20,.25))}
.rn-cast figcaption{margin-top:12px}.rn-cast b{display:block;font:600 18px/1.25 var(--serif);color:var(--ink)}
.rn-acts{list-style:none;margin:0;padding:0;display:grid;gap:26px}
.rn-acts .no{display:block;font:italic 600 15px var(--serif);color:var(--gold)}
.rn-acts .no::before,.rn-acts .no::after{content:"";display:inline-block;width:26px;height:1px;margin:0 10px;vertical-align:middle;background:var(--gold)}
.rn-acts b{display:block;margin-top:4px;font:italic 600 24px/1.2 var(--serif);color:var(--accent)}
.rn-acts .y{font:400 11px var(--sans);letter-spacing:.3em;color:var(--soft)}
.rn-acts p{margin:6px auto 0;max-width:32ch;font-size:15px;color:var(--soft)}
/* vé xem: ngày cưới */
.rn-sd{background:${STAGE};color:var(--accent-ink)}
.rn-sd .rn-h h2{color:var(--gold2)}
.rn-tk{position:relative;max-width:320px;margin:10px auto 0;padding:26px 20px 22px;background:linear-gradient(135deg,#a57b33,${P.gold2} 35%,#c99a4b 60%,${P.gold2});color:#2a1406;border-radius:6px;box-shadow:0 20px 40px rgba(0,0,0,.6)}
.rn-tk::before,.rn-tk::after{content:"";position:absolute;top:50%;width:24px;height:24px;margin-top:-12px;border-radius:50%;background:#1c0a0c}
.rn-tk::before{left:-12px}.rn-tk::after{right:-12px}
.rn-tk .k{font:500 10.5px var(--sans);letter-spacing:.34em}
.rn-tk .dd{font:600 96px/1 var(--serif)}
.rn-tk .mo{font:600 14px var(--serif);letter-spacing:.3em}
.rn-tk .dw{margin-top:6px;font:italic 600 20px var(--serif)}
.rn-tk .ln{font-size:13.5px;opacity:.85}
.rn-sd .when{position:relative;margin-top:24px;font:400 11.5px var(--sans);letter-spacing:.26em;text-transform:uppercase;color:var(--gold2)}
.rn-sd .cal{position:relative;margin:20px auto 0;max-width:320px;background:var(--bg);color:var(--ink);padding:16px 12px;border-radius:4px}
.rn-sd .cal p{font:italic 600 21px var(--serif);color:var(--accent)}
.grid .h{color:var(--accent);font:500 10px var(--sans)}.grid span{font-family:var(--serif);font-size:16px}.grid .wd{color:var(--accent-ink)}.grid .wd svg{color:var(--accent)}
.rn-sd .btns{position:relative}.rn-sd .btn{color:var(--gold2);border-color:var(--gold2)}.rn-sd .btn.solid{background:var(--gold2);color:var(--accent)}
.rn-sd .envp{position:relative;max-width:320px;height:200px;margin:0 auto 24px;border-radius:4px;box-shadow:0 0 0 2px ${P.gold}}
/* địa điểm */
.rn-pl{display:grid;gap:24px}
.rn-pl article{position:relative;padding:28px 20px 22px;background:var(--bg);border:1px solid var(--gold);outline:4px double var(--gold);outline-offset:4px}
.rn-pl .tt{font:italic 600 26px/1.2 var(--serif);color:var(--accent)}
.rn-pl .tm{margin:8px 0 12px;font:400 12px var(--sans);letter-spacing:.24em;color:var(--gold)}
.rn-pl .vn{font:600 18px var(--serif)}.rn-pl .ad{color:var(--soft);font-size:14px}
.rn-pl .gmap,.rn-pl .map{margin:14px 0 0;border-radius:2px;max-width:none}
/* phần chung */
.slide .ph{border-radius:4px;box-shadow:0 0 0 3px var(--gold2)}.g-strip .gsi{border-radius:4px}.g-grid .gi .ph{border-radius:3px}
.tl::before,.tl .fill{left:66px}.tl b{font:600 15px var(--serif);color:var(--accent)}.tl .dot{border-color:var(--gold)}.tl .fill{background:var(--gold)}.tl .ic{color:var(--accent)}.tl span{font-family:var(--serif);font-size:17px}
.s-book{background:var(--bg2)}.wish{background:var(--bg);border:1px solid var(--line2);border-radius:2px}.wish b{font:italic 600 18px var(--serif);color:var(--accent)}
.sheet h3{font:italic 600 30px var(--serif);color:var(--accent)}
.box .base,.box .lid{background:var(--accent)}.box .rib{background:var(--gold2)}
.rn-pl article::before,.rn-pl article::after{content:"";position:absolute;width:54px;height:54px;background:url('${L("frames", "gold-deco-corner")}') 0 0/contain no-repeat;pointer-events:none;z-index:1}
.rn-pl article::before{left:5px;top:5px}.rn-pl article::after{right:5px;bottom:5px;transform:rotate(180deg)}
.tl .ic{width:44px;height:44px;margin:-8px 8px -8px 0}.tl .ic img{width:44px;height:44px;object-fit:contain}
.box{width:170px;height:186px;background:url('${L("decorations", "black-gold-gift")}') center 4px/contain no-repeat}.box .base,.box .lid,.box .rib,.box .bow{display:none}.box .shadow{left:32px;right:32px}
.thanks .rn-cl{display:block;position:relative;width:76%;max-width:300px;margin:0 auto 14px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}
.thanks{position:relative;padding:110px 26px 120px;background:${STAGE};color:var(--accent-ink);overflow:clip}
.thanks .val{position:absolute;left:0;right:0;top:0;height:60px;${VEL};background:radial-gradient(circle at 50% 0,var(--v2),var(--v1) 60%,var(--v3)) 0 0/20% 100%;-webkit-mask:radial-gradient(60% 100% at 50% 0,#000 98%,transparent) 0 0/20% 100%;mask:radial-gradient(60% 100% at 50% 0,#000 98%,transparent) 0 0/20% 100%}
.thanks p{font:italic 500 19px/1.65 var(--serif);color:rgba(251,241,223,.88)}
.thanks .sig{margin-top:10px;font:400 50px/1.1 var(--script);color:#fff2cf;text-shadow:0 0 14px rgba(255,200,90,.4)}
.thanks .end{margin-top:18px;font:400 11px var(--sans);letter-spacing:.4em;color:var(--gold2)}
.foot{width:60%;aspect-ratio:.78;margin:0 auto 26px;border-radius:50%;padding:8px;background:linear-gradient(135deg,#8a6526,${P.gold2} 30%,#a57b33 55%,${P.gold2})}.foot .ph{border-radius:50%}
.music{background:var(--accent)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.wish{color:var(--ink)}.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.page{background:linear-gradient(rgba(251,244,231,.4),rgba(251,244,231,.4)),url('${TXL.lib("backgrounds","ivory-cotton-paper")}') center top/100% auto repeat-y}
.hero .val,.thanks .val,.ct-top{height:112px;background:url('${TXL.lib("rn","man")}') 50% 100%/auto 100%;-webkit-mask:none;mask:none;filter:saturate(.82) brightness(.86) drop-shadow(0 12px 14px rgba(0,0,0,.5))}
.ct-top::after{display:none}
.hero .side,.ct-l,.ct-r{background:linear-gradient(90deg,rgba(0,0,0,.25),transparent 40%,rgba(0,0,0,.4)),url('${TXL.lib("mn","man")}') 30% 0/auto 128%}.hero .side>*,.ct-l>*,.ct-r>*{display:none}.hero .side{filter:saturate(.8) brightness(.78)}
.hero .tie{background:linear-gradient(180deg,#e9cd8c,#9c742f);height:6px;opacity:.9}
.hero,.thanks{background:radial-gradient(70% 50% at 50% 36%,rgba(255,214,150,.2),transparent 75%),#1b080b}.rn-sd{background:radial-gradient(70% 40% at 50% 30%,rgba(255,214,150,.16),transparent 75%),#1f0a0d}
${TXL.catMep(".rn-sd","vom",2,56)}
.rn-tk{background:url('${TXL.lib("decorations","gold-ticket")}') center/100% 100% no-repeat;box-shadow:none;filter:drop-shadow(0 18px 24px rgba(0,0,0,.5));max-width:344px;padding:58px 54px 54px}.rn-tk .k{display:none}.rn-tk::before,.rn-tk::after{display:none}.rn-tk .dd{font-size:70px}.rn-tk .dw{margin-top:2px;font-size:18px}.rn-tk .ln{font-size:12.5px;line-height:1.35;text-wrap:balance}
.s-book{${TXL.nen("var(--bg2)","van-giay",.3)}}${TXL.catMep(".s-book","song",15,46)}
.rn-pl article{background:url('${TXL.lib("backgrounds","ivory-cotton-paper")}') center/cover;outline:0;border-color:rgba(176,133,66,.45);box-shadow:0 24px 44px -34px rgba(80,40,10,.55)}.sec:not(.rn-sd) .lbl,.rn-pl .tm{color:#94692b!important}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover">
        <div class="ct-l">${A.velvet()}</div><div class="ct-r">${A.velvet()}</div><div class="ct-top"></div>
        <div class="ct-mid">
          <div class="rn-sign rn-bulbs"><p class="k">ĐÊM HẠNH PHÚC</p><p class="nm"><span style="white-space:nowrap">${e(a.short)} &amp;</span> <span style="white-space:nowrap">${e(b.short)}</span></p><p class="dt">${p.d} · ${p.m} · ${p.y}</p></div>
          ${guestLine}
          <button class="rn-open" id="open" type="button">Kéo rèm</button>
        </div>
      </div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const pic = d.photos.cover || o.demoPhotos[0] || "";
      return `<section class="hero">
        <span class="beam" data-a="fade" data-t="1600"></span>
        <div class="val"></div><div class="side l">${A.velvet()}</div><div class="side r">${A.velvet()}</div><span class="tie l"></span><span class="tie r"></span>
        <span class="lbl" data-a="fade">Trân trọng giới thiệu</span>
        <div class="rn-oval" data-a="zoom-in" data-t="1300">${H.ph(pic, "Ảnh cưới")}${OVAL(' loading="eager"')}${img("flowers", "champagne-cluster", "rn-cl", ' loading="eager"')}</div>
        <h1 class="rn-names"><span data-a="fade-up" data-d="300">${e(a.short)}</span><em data-a="fade" data-d="550">cùng</em><span data-a="fade-up" data-d="650">${e(b.short)}</span></h1>
        <div class="rn-date rn-bulbs" data-a="zoom-in" data-d="300"><small>${e(p.dow).toUpperCase()}</small><b>${p.d} · ${p.m} · ${p.y}</b></div>
        <p class="lun" data-a="fade">${e(U.lunarText(d.party.date))}</p>
        <div data-a="fade-up">${H.count()}</div>
      </section>`;
    },
    sections: {
      note: ({ e, d }) => `<section class="sec s-note">${rule()}<p data-a="words">${e(d.coverNote)}</p>${rule()}</section>`,
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d);
        const fam = p => `<div><small class="lbl">${p === d.groom ? "Nhà trai" : "Nhà gái"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec">${head("Tờ chương trình", "Playbill")}
          ${d.show.family ? `<div class="rn-fam" data-a="fade-up">${fam(a)}<span class="bar"></span>${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="rn-ann" data-a="fade">${e(d.intro).replace(/\n/g, "<br>")}</p>` : ""}
          <p class="rn-who" data-a="fade-up">${e(a.full)}</p><p class="rn-role">${e(a.role)}</p>
          <p class="rn-amp" data-a="zoom-in">cùng</p>
          <p class="rn-who" data-a="fade-up">${e(b.full)}</p><p class="rn-role">${e(b.role)}</p>
        </section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure data-a="fade-up" data-d="${i * 200}"><div class="fr">${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}${OVAL()}</div><figcaption><span class="lbl">${p === d.groom ? "Vai nam chính" : "Vai nữ chính"}</span><b>${e(p.full)}</b></figcaption></figure>`;
        return `<section class="sec">${head("Hai diễn viên chính", "Dàn diễn viên")}<div class="rn-cast">${img("flowers", "champagne-spray", "rn-sp")}${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${head("Các hồi của chuyện tình", "Kịch bản")}<ol class="rn-acts">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="fade-up"><span class="no">Hồi ${ROMAN[i] || i + 1}</span><b>${e(s.title)}</b><span class="y">${e(s.when)}</span>${s.text ? `<p>${e(s.text)}</p>` : ""}</li>`).join("")}</ol></section>`,
      party: ({ e, H, d }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        return `<section class="sec rn-sd">${head(d.title || "Đêm công diễn", "Vé mời")}
          ${d.sd.envPhoto ? `<div class="envp" data-a="zoom-out">${H.ph(d.sd.envPhoto, "Ảnh cưới")}</div>` : ""}
          <div class="rn-tk" data-a="flip"><p class="k">VÉ MỜI · HẠNG NHẤT</p><p class="dd">${p.d}</p><p class="mo">THÁNG ${p.m} · ${p.y}</p><p class="dw">${e(p.dow)}</p><p class="ln">${e(U.lunarText(d.party.date))}</p></div>
          <p class="when">${e(m.title || "Tiệc cưới")} · Mở màn ${e(H.t(d, d.party.time))}</p>
          <div class="cal" data-a="fade-up"><p>Tháng ${p.mn} · ${p.y}</p><div class="grid" id="grid"></div></div>
          <div class="btns" data-a="fade"><a class="btn" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div>
        </section>`;
      },
      venue: ({ e, H, d, o }) => {
        const places = d.events.filter(p => p.venue || p.address);
        if (!places.length) return "";
        return `<section class="sec">${head(places.length > 1 ? "Các buổi diễn" : "Nhà hát", "Địa điểm")}<div class="rn-pl">${places.map((p, i) => { const src = p.showMap !== false ? H.embed(p, o) : ""; return `<article data-a="fade-up" data-d="${i * 120}">
            <p class="tt">${e(p.title || "")}</p><p class="tm">${e(H.t(d, p.time))} · ${e(H.dm(p.date))}</p>
            <p class="vn">${e(p.venue)}</p><p class="ad">${e(p.address)}</p>
            ${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? H.MAP : "")}
            ${p.map || p.address ? `<div class="btns"><a class="btn" href="${e(H.mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>` : ""}</article>`; }).join("")}</div></section>`;
      },
      album: W("album", "Hậu trường", "Album"),
      timeline: c => { const h = W("timeline", "Trình tự buổi diễn", "Lịch trình")(c); let k = 0; const keys = c.d.timeline.filter(r => (r[0] || r[1]) && c.H.icons[r[2]]).map(r => r[2]); return h.replace(/<em class="ic">[\s\S]*?<\/em>/g, () => { const n = ICON[keys[k++]]; return n ? `<em class="ic">${img("illustrations", "gold-" + n, "")}</em>` : ""; }); },
      dress: W("dress", "Trang phục", "Dress code"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "Lời chúc từ khán giả", "Sổ lưu bút"),
      gift: W("gift", "Mừng cưới", "Gửi quà"),
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks"><div class="val"></div>${img("flowers", "champagne-cluster", "rn-cl")}${d.photos.foot ? `<div class="foot" data-a="zoom-in">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : ""}<p data-a="words">${e(d.thanks)}</p><p class="sig" data-a="fade-up">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p><p class="end">— HẠ MÀN · CẢM ƠN —</p></footer>`; }
    }
  });
  };
  VARIANTS.forEach(build);
})();
