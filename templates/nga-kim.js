/* Mẫu: Ngà Kim — Elegant / Minimalism / Sang trọng (art-deco tối giản).
   Mở thiệp: thiệp ngà viền vàng có chuỗi ngọc trai vắt ngang → chạm: chuỗi ngọc rơi, thiệp lật 180° cho thấy mặt sau, rồi "bước vào" thiệp.
   Bên trong: khung vòm art-deco vẽ dần, chữ ánh kim có vệt sáng chạy, chuỗi ngọc rủ, nhiều khoảng trắng, khối mực đậm cho ngày cưới.
   Nguyên lý học từ khảo sát thieponline.app (research/thieponline/06-selected-3.md). Mã và hình vẽ đều viết mới, tài nguyên từ assets/lib.js. */
(function () {
  const A = window.TXL;
  const L = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  const img = (g, n, cls, extra = "") => `<img class="${cls}" src="${L(g, n)}" alt="" aria-hidden="true" loading="lazy"${extra}>`;
  const ICON = { rings: "rings", camera: "camera", cake: "cake", cheers: "cheers", dinner: "cheers", dance: "cheers", car: "car", music: "cheers" };
  const BASE = {
    outer: "#e6dac4", bg: "#f7f2e8", bg2: "#efe7d8", ink: "#23211d", soft: "#7b7466", accent: "#8c6c3a", "accent-ink": "#f7f2e8",
    gold: "#a8844c", gold2: "#e9d29c", hl: "#f7f2e8", block: "#22201c", "block-ink": "#efe7d8", line: "rgba(233,210,156,.3)", line2: "#dccfb6",
    ph1: "#ece4d6", ph2: "#d4c6ae", radius: "0px", map0: "#efe7d8", f1: "#93703c", f2: "#efdaa6", f3: "#b38b4e",
    serif: '"Playfair Display",Georgia,serif', sans: '"Be Vietnam Pro",system-ui,sans-serif', script: '"Pinyon Script",cursive',
    x: { cov1: "#f3eadb", cov2: "#dccdb2", card: "#fbf8f1", tint: "120,95,60" },
    petals: "rgba(233,210,156,.95),rgba(255,255,255,.95),rgba(179,139,78,.85)", confetti: "#e9d29c,#ffffff,#b38b4e,#f3ece0"
  };
  const VARIANTS = [
    { id: "nga-kim", name: "Ngà Kim", color: "Ngà", im: { cho: { src: "backgrounds/ivory-satin", sang: "rgba(255,246,226,.6)", toi: "rgba(120,92,50,.34)" }, paper: "ivory-cotton-paper", spray: "ivory-corner-spray", cluster: "ivory-corner-spray", icons: "ivory", gift: "ivory-gift", corner: 1 } },
    { id: "nga-kim-den", name: "Ngà Kim · Đen Ánh Kim", color: "Đen", im: { cho: { src: "backgrounds/charcoal-gold-paper", sang: "rgba(233,210,156,.16)", toi: "rgba(0,0,0,.55)" }, paper: "charcoal-gold-paper", spray: "champagne-spray", cluster: "champagne-cluster", icons: "gold", gift: "black-gold-gift", dark: 1 }, pal: {
      outer: "#121110", bg: "#1b1a18", bg2: "#232120", ink: "#efe6d4", soft: "#a69b87", accent: "#d8bb84", "accent-ink": "#1b1a18", block: "#f1e8d6", "block-ink": "#1b1a18", sdgold: "#8a6a35",
      line: "rgba(168,132,76,.35)", line2: "#3b3730", ph1: "#2b2825", ph2: "#45403a", map0: "#232120" },
      x: { cov1: "#2a2724", cov2: "#0d0c0b", card: "#201e1b", tint: "0,0,0" } },
    { id: "nga-kim-navy", name: "Ngà Kim · Xanh Navy", color: "Xanh navy", im: { cho: { src: "backgrounds/navy-gold-paper", sang: "rgba(200,214,240,.22)", toi: "rgba(6,12,28,.5)" }, paper: "ivory-linen-paper", spray: "champagne-spray", cluster: "champagne-cluster", icons: "gold", gift: "pearl-gift", sd: "navy-gold-paper" }, pal: {
      outer: "#d6dbe2", bg: "#f6f4ef", bg2: "#eceae4", ink: "#1d2a44", soft: "#67708a", block: "#1d2a44", "block-ink": "#eef0f4", line2: "#d5d8de", ph1: "#e4e6ea", ph2: "#c3c9d3" },
      x: { cov1: "#eff1f4", cov2: "#c8cfda" } }
  ];
  const build = v => {
  const P = Object.assign({}, BASE, v.pal || {});
  const X = Object.assign({}, BASE.x || {}, v.x || {});
  const M = v.im;
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const ARCH = img("frames", "gold-deco-arch", "ng-af", ' loading="eager"');
  const CORN = (cls) => img("frames", "gold-deco-corner", "ng-cn " + cls);
  const ini = s => (String(s || "").trim().split(/\s+/).pop() || "?").charAt(0).toUpperCase();
  const rule = (cls = "") => `<div class="ng-rule ${cls}" data-a="draw">${A.diamondRule({ c: "var(--gold)" })}</div>`;
  const head = (t, sub) => `<header class="ng-h">${sub ? `<span class="lbl" data-a="fade">${U.esc(sub)}</span>` : ""}<h2 data-a="fade-up">${U.esc(t)}</h2>${rule()}</header>`;
  const W = (k, t, sub) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, head(t, sub)) : ""; };

  TX.add({
    id: v.id,
    name: v.name,
    desc: "Art-deco tối giản trên giấy ngà: chữ ánh kim có vệt sáng chạy, chuỗi ngọc trai rủ, khung vòm vàng vẽ dần. Mở bằng thiệp lật.",
    tags: ["Sang trọng", "Tối giản"],
    style: "sang-trong",
    color: v.color,
    badge: v.badge || "Mới",
    fonts: "family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Be+Vietnam+Pro:wght@200;300;400&family=Pinyon+Script",
    palette: Object.fromEntries(Object.entries(P).filter(([k, x]) => typeof x === "string")),
    anim: { open: "flipcard", ambient: "", gallery: "strip", burst: false },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `${A.css}
body{background:${A.paper({ tone: P.outer, grain: .05, tint: "90,70,40", vignette: 0 })};font-weight:300}
.page{background:linear-gradient(${rgba(P.bg, M.dark ? .35 : .62)},${rgba(P.bg, M.dark ? .35 : .62)}),url('${L("backgrounds", M.paper)}') center top/100% auto repeat-y,${P.bg};box-shadow:0 0 0 1px rgba(168,132,76,.18),0 30px 80px rgba(70,55,30,.25)}
.sec{padding:76px 30px;overflow:clip}
.lbl{display:block;font:300 10.5px var(--sans);letter-spacing:.42em;padding-left:.42em;text-transform:uppercase;color:var(--gold)}
.ng-h{margin-bottom:34px}
.ng-h h2{margin-top:10px;font:400 34px/1.15 var(--serif);color:var(--ink);letter-spacing:.01em;text-transform:none}
.ng-rule{width:210px;margin:16px auto 0}
.btn{border-radius:0;font:400 12px var(--sans);letter-spacing:.28em;text-transform:uppercase;border:1px solid var(--gold);color:var(--ink);min-height:48px;background:transparent}
.btn.solid{background:var(--ink);color:var(--gold2);border-color:var(--ink)}
.tx-foil{--f1:${P.f1};--f2:${P.f2};--f3:${P.f3}}
/* ===== bìa: thiệp lật ===== */
.cover{overflow:hidden;--mcn:linear-gradient(180deg,${M.dark ? "#e9d29c,#b8925a" : "#b08a52,#87683a"});--mcc:${M.dark ? "#1b1a18" : "#fffaf0"};--mcv:rgba(255,244,214,.7);--mcf:var(--serif);--mcp:${M.dark ? "#f0dfb8" : v.id === "nga-kim-navy" ? "#eef0f4" : "#4a3a22"};position:fixed;inset:0;z-index:70;display:grid;place-items:center;align-content:center;gap:26px;padding:24px 24px 15vh;text-align:center;background:radial-gradient(ellipse at 50% 40%,${X.cov1},${X.cov2} 80%)}
.cover.gone{display:none}
.fc-f,.fc-b{background:${A.paper({ tone: X.card, grain: .045, tint: X.tint, vignette: .04 })};box-shadow:0 2px 2px rgba(0,0,0,.05),0 40px 70px -30px rgba(70,50,20,.55);display:grid;place-items:center;align-content:center;gap:12px;padding:30px}
.fc-f::before,.fc-b::before{content:"";position:absolute;inset:12px;border:1px solid var(--gold)}
.fc-f::after,.fc-b::after{content:"";position:absolute;inset:17px;border:.5px solid var(--gold2)}
.fc .mono{position:relative;font:400 86px/1 var(--serif);display:flex;align-items:center;gap:14px}
.fc .mono i{width:1px;height:70px;background:var(--gold);transform:rotate(20deg)}
.fc .k{font:300 10px var(--sans);letter-spacing:.42em;padding-left:.42em;color:var(--gold)}
.fc .nm{font:400 36px/1.12 var(--serif);color:var(--ink);overflow-wrap:anywhere}
.fc .nm em{display:block;font:400 34px/1 var(--script);margin:6px 0}
.fc .dt{font:400 13px var(--sans);letter-spacing:.36em;color:var(--soft);padding-left:.36em}
.fc .tx-pearls{position:absolute;left:-14%;width:128%;top:5%;z-index:4;pointer-events:none;filter:drop-shadow(0 3px 2px rgba(80,60,40,.25))}
.cover .fc{z-index:2;width:min(82vw,372px,calc(58vh*.7))}.cover .fc-f,.cover .fc-b{box-shadow:0 1px 1px rgba(0,0,0,.08),0 10px 14px -4px rgba(70,50,20,.22),0 46px 60px -22px rgba(60,42,18,.5)}
.cover .fc .mono{font-size:28cqw}.cover .fc .mono span{padding:.06em .04em .2em}.cover .fc{container-type:inline-size}.cover .fc .k{margin-top:13cqw}.cover .fc-b .k{margin-top:0}.cover .clasp svg{width:10.5cqw;height:auto}
.fc-hit{position:absolute;inset:0;z-index:5;pointer-events:none}
.fc-hit .clasp{position:absolute;left:50%;top:22.5%;transform:translate(-50%,-50%);display:grid;place-items:center;animation:ngP 2.4s ease-in-out infinite;filter:drop-shadow(0 4px 4px rgba(80,60,40,.3))}
.fc-hit .clasp::after{content:"";position:absolute;inset:-10px;border-radius:50%;border:1px solid var(--gold);animation:ngR 2.4s ease-out infinite}
@keyframes ngP{50%{transform:translate(-50%,-50%) scale(1.08)}}@keyframes ngR{0%{transform:scale(.7);opacity:.9}100%{transform:scale(1.7);opacity:0}}
.fc-drop .fc-hit .clasp{opacity:0;transition:opacity .3s}
.cover .hint{font:500 12.5px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:#6b5a40;transition:opacity .4s}
.cover .guest{margin:0;font-family:var(--serif)}.cover .guest b{color:var(--accent)}
.fc-drop .hint,.fc-drop .guest{opacity:0}
/* ===== hero ===== */
.hero{position:relative;padding:132px 26px 60px;text-align:center;overflow:clip}
.hero .drape{position:absolute;left:-4%;right:-4%;top:-6px;z-index:3;pointer-events:none;filter:drop-shadow(0 3px 2px rgba(80,60,40,.2))}
.hero .drape img{display:block;width:100%;height:auto}
.hero .drape.two{top:6px;opacity:.9}
.ng-arch{position:relative;width:72%;margin:28px auto 0;aspect-ratio:436/700}
.ng-af{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(70,50,20,.25))}
.ng-arch .ng-fl{position:absolute;z-index:3;left:-17%;bottom:-6%;width:52%;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(60,40,20,.25))}
.ng-arch .ph{position:absolute;inset:5.5% 6.5% 3.2%;width:auto;height:auto;border-radius:999px 999px 0 0;-webkit-mask:linear-gradient(#000,#000);mask:linear-gradient(#000,#000)}
.ng-arch .tx-deco{position:absolute;inset:0;width:100%;height:100%;color:var(--gold)}
.ng-names{position:relative;z-index:2;margin-top:-34px;font:400 clamp(46px,14vw,62px)/1 var(--serif);letter-spacing:-.01em;overflow-wrap:anywhere}
.ng-names>span{display:block;padding:0 4px}
.ng-names em{display:block;margin:6px 0 2px;font:400 46px/1 var(--script);color:var(--gold)}
.ng-names .bg{display:inline;background:var(--bg);box-shadow:0 0 0 10px var(--bg);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.hero .ng-rule{margin-top:26px}
.ng-date{display:flex;justify-content:center;align-items:baseline;gap:18px;margin-top:22px;font:400 30px/1 var(--serif);color:var(--ink)}
.ng-date small{font:300 10.5px var(--sans);letter-spacing:.38em;color:var(--gold)}
.hero .lun{margin-top:10px;font:italic 400 15px var(--serif);color:var(--soft)}
.count{display:flex;justify-content:center;margin:30px auto 0;max-width:320px;border-top:1px solid var(--line2);border-bottom:1px solid var(--line2)}
.count div{flex:1;padding:14px 0}.count div+div{border-left:1px solid var(--line2)}
.count b{display:block;font:400 26px/1 var(--serif);color:var(--ink)}
.count span{font:300 9.5px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--gold)}
/* ghi chú */
.s-note{padding:20px 40px 40px}
.s-note p{font:italic 400 21px/1.65 var(--serif);color:var(--soft)}
/* lời mời */
.ng-fam{display:grid;grid-template-columns:minmax(0,1fr) 1px minmax(0,1fr);gap:16px;text-align:center}
.ng-fam .bar{background:linear-gradient(transparent,var(--gold),transparent)}
.ng-fam small{display:block;margin-bottom:8px}
.ng-fam b{display:block;font:400 16.5px/1.45 var(--serif)}
.ng-fam em{display:block;font-style:normal;font-size:12.5px;color:var(--soft);margin-top:6px}
.ng-ann{margin:36px auto 0;max-width:30ch;font:300 12px/2 var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--soft)}
.ng-who{margin-top:24px;font:400 clamp(30px,9vw,38px)/1.15 var(--serif);color:var(--ink)}
.ng-role{margin-top:6px}
.ng-amp{font:400 58px/1 var(--script);margin:14px 0 0}
/* cô dâu chú rể */
.ng-duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.ng-duo figure{margin:0}.ng-duo figure:nth-child(2){margin-top:56px}
.ng-duo .fr{padding:10px;background:var(--bg2);outline:1px solid var(--gold);outline-offset:-5px}
.ng-duo .ph{aspect-ratio:.78}
.ng-duo figcaption{margin-top:14px}.ng-duo b{display:block;margin-top:4px;font:400 19px/1.25 var(--serif)}
/* chuyện tình */
.ng-st{list-style:none;margin:0 auto;padding:0;max-width:340px;position:relative}
.ng-st::before{content:"";position:absolute;left:50%;top:6px;bottom:6px;width:1px;background:linear-gradient(var(--gold),var(--gold2))}
.ng-st li{position:relative;padding:0 0 34px}
.ng-st li::before{content:"";position:relative;display:block;width:9px;height:9px;margin:0 auto 12px;background:var(--bg);border:1px solid var(--gold);transform:rotate(45deg)}
.ng-st .y{display:inline-block;padding:0 10px;background:var(--bg);font:400 13px var(--sans);letter-spacing:.32em;color:var(--gold)}
.ng-st b{display:block;margin-top:6px;padding:0 6px;background:var(--bg);font:400 22px/1.25 var(--serif);color:var(--ink)}
.ng-st p{margin:6px auto 0;padding:4px 10px;background:var(--bg);color:var(--soft);font-size:14.5px;max-width:32ch}
/* ngày cưới: khối mực */
.ng-sd{background:var(--block);color:var(--block-ink)}
.ng-sd .ng-h h2{color:var(--block-ink)}
.ng-sd .big{font:400 clamp(130px,42vw,190px)/.9 var(--serif);letter-spacing:-.04em}
.ng-sd .mo{margin-top:6px;font:400 12px var(--sans);letter-spacing:.5em;padding-left:.5em;color:var(--sdgold,var(--gold2))}
.ng-sd .dow{margin-top:18px;font:italic 400 22px var(--serif);color:var(--block-ink)}
.ng-sd .lunar{margin-top:4px;font:italic 400 15px var(--serif);color:var(--block-ink);opacity:.7}
.ng-sd .when{margin-top:26px;font:400 11.5px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--sdgold,var(--gold2))}
.ng-sd .cal{margin:28px auto 0;max-width:320px;background:transparent;border:1px solid color-mix(in srgb,var(--sdgold,var(--gold2)) 45%,transparent);padding:16px 12px}
.ng-sd .cal p{font:italic 400 20px var(--serif);color:var(--block-ink)}
.ng-sd .grid span{color:var(--block-ink);font-family:var(--serif)}.ng-sd .grid .h{color:var(--sdgold,var(--gold2));font:400 10px var(--sans)}
.ng-sd .grid .wd{color:var(--block)}.ng-sd .grid .wd svg{color:var(--sdgold,var(--gold2))}
.ng-sd .btn{color:var(--sdgold,var(--gold2));border-color:var(--gold)}.ng-sd .btn.solid{background:var(--sdgold,var(--gold2));color:var(--block);border-color:var(--sdgold,var(--gold2))}
.ng-sd .envp{margin:0 auto 30px;height:220px;max-width:330px;outline:1px solid var(--gold);outline-offset:6px}
/* địa điểm */
.ng-pl{display:grid;gap:26px}
.ng-pl article{position:relative;padding:34px 22px 26px;background:var(--bg);border:1px solid var(--line2)}
.ng-pl article::before{content:"";position:absolute;inset:6px;border:1px solid var(--gold);clip-path:polygon(0 0,34px 0,34px 1px,1px 1px,1px 34px,0 34px,0 100%,34px 100%,34px calc(100% - 1px),1px calc(100% - 1px),1px calc(100% - 34px),0 calc(100% - 34px),0 0,100% 0,100% 34px,calc(100% - 1px) 34px,calc(100% - 1px) 1px,calc(100% - 34px) 1px,calc(100% - 34px) 0,100% 0,100% 100%,calc(100% - 34px) 100%,calc(100% - 34px) calc(100% - 1px),calc(100% - 1px) calc(100% - 1px),calc(100% - 1px) calc(100% - 34px),100% calc(100% - 34px),100% 100%,0 100%);pointer-events:none}
.ng-pl .tt{font:400 26px/1.2 var(--serif);color:var(--ink)}
.ng-pl .tm{margin:10px 0 14px;font:300 12px var(--sans);letter-spacing:.3em;color:var(--gold)}
.ng-pl .vn{font:400 18px var(--serif)}.ng-pl .ad{color:var(--soft);font-size:14px;margin-top:2px}
.ng-pl .gmap,.ng-pl .map{margin:16px 0 0;border-radius:0;max-width:none;filter:grayscale(.55) sepia(.15)}
/* phần chung */
.g-strip .gsi{border-radius:0;outline:1px solid var(--gold);outline-offset:5px}
.slide .ph,.g-grid .gi .ph,.g-pola .gp .ph{border-radius:0}
.tl::before,.tl .fill{left:66px}.tl b{font:400 14px var(--sans);letter-spacing:.1em;color:var(--gold)}.tl .dot{border-color:var(--gold);border-radius:0;transform:rotate(45deg)}.tl .fill{background:var(--gold)}.tl .ic{color:var(--gold)}.tl span{font-family:var(--serif)}
.sw span{border-radius:0;transform:rotate(45deg);box-shadow:0 0 0 4px var(--bg),0 0 0 5px var(--gold)}
.s-book{background:var(--bg2)}.wish{background:var(--bg);border:1px solid var(--line2);border-radius:0}.wish b{font:400 17px var(--serif);color:var(--accent)}
.s-rsvp{background:var(--bg2)}.s-rsvp .sheet{border-radius:0;background:var(--bg);outline:1px solid var(--gold);outline-offset:-7px}
.sheet h3{font:400 30px var(--serif);color:var(--ink)}
.box .base,.box .lid{background:var(--ink)}.box .rib{background:var(--gold2)}
.thanks{position:relative;padding:64px 30px 120px;overflow:clip}
.thanks p{font:italic 400 19px/1.65 var(--serif);color:var(--soft)}
.thanks .sig{margin-top:14px;font:400 clamp(40px,12vw,52px)/1.1 var(--serif)}
.thanks .sig em{font:400 1em var(--script);color:var(--gold)}
.foot{position:relative;width:58%;margin:0 auto 30px;aspect-ratio:436/700}
.foot .ph{position:absolute;inset:6.5% 8% 4.5%;width:auto;height:auto;border-radius:999px 999px 0 0}
.foot .tx-deco{position:absolute;inset:0;width:100%;height:100%;color:var(--gold)}
.foot .ng-af{z-index:2}.foot .ph{inset:5.5% 6.5% 3.2%}
.fc-f .ng-cn,.fc-b .ng-cn{position:absolute;width:62px;z-index:1;pointer-events:none}.ng-cn.tl1{left:8px;top:8px}.ng-cn.br1{right:8px;bottom:8px;transform:rotate(180deg)}
.ng-pl article::before{border:0;clip-path:none;inset:6px auto auto 6px;width:60px;height:60px;background:url('${L("frames", "gold-deco-corner")}') 0 0/contain no-repeat}
.ng-pl article::after{content:"";position:absolute;right:6px;bottom:6px;width:60px;height:60px;background:url('${L("frames", "gold-deco-corner")}') 0 0/contain no-repeat;transform:rotate(180deg);pointer-events:none}
.ng-duo{position:relative}.ng-duo .ng-fl2{position:absolute;z-index:3;width:110px;right:-24px;top:-38px;pointer-events:none;filter:drop-shadow(0 5px 6px rgba(60,40,20,.22))}
.ng-sd{position:relative${M.sd ? `;background:url('${L("backgrounds", M.sd)}') center/cover,var(--block)` : ""}}
.ng-sd .ng-cl{display:block;width:78%;max-width:300px;margin:-34px auto 8px;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.25))}
.tl .ic{width:44px;height:44px;margin:-8px 8px -8px 0}.tl .ic img{width:44px;height:44px;object-fit:contain}
.box{width:170px;height:186px;background:url('${L("decorations", M.gift)}') center 4px/contain no-repeat}.box .base,.box .lid,.box .rib,.box .bow{display:none}.box .shadow{left:32px;right:32px}
.ng-names{margin-top:20px}.ng-names .bg{background:none;box-shadow:none}
.ng-st::before{display:none}.ng-st .y,.ng-st b,.ng-st p{background:none}
${M.corner ? `.ng-sd .ng-cl{position:absolute;left:-14px;top:-10px;width:150px;margin:0}.thanks img.ng-cl{width:200px}` : ""}
.thanks .ng-cl{display:block;width:70%;max-width:280px;margin:0 auto 18px}
.music{background:var(--ink)}.music .disc{border-color:var(--gold2)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.wish{color:var(--ink)}.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.ng-sd{background:linear-gradient(rgba(24,22,18,.12),rgba(24,22,18,.12)),url('${TXL.lib("backgrounds","charcoal-gold-paper")}') center/cover}${TXL.catMep(".ng-sd","vom",1,54)}
.s-book{${TXL.nen("var(--bg2)","van-giay",.3)}}${TXL.catMep(".s-book","song",8,44)}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover">
        ${A.mc.nen(M.cho)}
        <div class="mc-khung sau">${A.mc.vat("flowers/champagne-spray", "width:min(52vw,250px);left:-9%;top:max(1vh,2px);--r:-14deg", "-120px -90px")}</div>
        <div class="fc">
          <div class="fc-in">
            <div class="fc-f">${CORN("tl1")}${CORN("br1")}<p class="k">Thiệp mời cưới</p><p class="mono"><span class="tx-foil">${e(ini(a.short))}</span><i></i><span class="tx-foil">${e(ini(b.short))}</span></p><p class="dt">${p.d} . ${p.m} . ${p.y}</p></div>
            <div class="fc-b">${CORN("tl1")}${CORN("br1")}<p class="k">Trân trọng kính mời</p><p class="nm">${e(a.short)}<em class="tx-foil">&amp;</em>${e(b.short)}</p><p class="dt">${p.d} . ${p.m} . ${p.y}</p></div>
          </div>
          ${A.pearls({ W: 360, Hh: 150, x0: 0, y0: 8, x1: 360, y1: 30, sag: 52, r: 6, seed: 9 })}
          <span class="fc-hit"><span class="clasp">${A.pearl(17)}</span></span>
        </div>
        <div class="mc-khung truoc">
          ${A.mc.vat("flowers/champagne-cluster", "width:min(76vw,365px);right:-23%;top:calc(46% + min(19vw,90px));filter:drop-shadow(0 16px 14px rgba(70,45,20,.32))", "150px 60px", "--so:80% 60%;--sa:1.2deg;--sw:7s")}
          ${A.mc.vat("nhoe/hong-champagne", "width:min(92vw,440px);left:-46%;bottom:-6vh", "-160px 90px")}
          ${A.mc.vat("nhoe/hong-champagne", "width:min(66vw,320px);right:-34%;top:-7vh", "140px -90px")}
        </div>
        ${A.mc.nut("Mở thiệp", guestLine)}
      </div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const pic = d.photos.cover || o.demoPhotos[0] || "";
      return `<section class="hero">
        <div class="drape" data-a="fade-down" data-t="1400">${img("decorations", "pearl-swag", "", ' loading="eager"')}</div>
        <div class="drape two" data-a="fade-down" data-t="1400" data-d="250">${img("decorations", "pearl-swag", "", ' loading="eager"')}</div>
        <span class="lbl" data-a="fade" data-d="300">Lễ thành hôn</span>
        <div class="ng-arch"><div data-a="zoom-out" data-t="1600" style="position:absolute;inset:0">${H.ph(pic, "Ảnh cưới")}</div><div data-a="fade" data-t="1400" style="position:absolute;inset:0">${ARCH}</div>${img("flowers", M.spray, "ng-fl", ' loading="eager"')}</div>
        <h1 class="ng-names"><span data-a="fade-up" data-d="500"><span class="bg"><span class="tx-foil">${e(a.short)}</span></span></span><em data-a="zoom-in" data-d="800">&amp;</em><span data-a="fade-up" data-d="900"><span class="tx-foil">${e(b.short)}</span></span></h1>
        ${rule()}
        <div class="ng-date" data-a="fade-up"><small>${e(p.dow)}</small><span>${p.d} . ${p.m} . ${p.y}</span></div>
        <p class="lun" data-a="fade">${e(U.lunarText(d.party.date))}</p>
        <div data-a="fade-up">${H.count()}</div>
      </section>`;
    },
    sections: {
      note: ({ e, d }) => `<section class="sec s-note">${rule()}<p data-a="words" style="margin:22px 0">${e(d.coverNote)}</p>${rule()}</section>`,
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d);
        const fam = p => `<div><small class="lbl">${p === d.groom ? "Nhà trai" : "Nhà gái"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec">${head("Trân trọng kính mời", "Thư mời")}
          ${d.show.family ? `<div class="ng-fam" data-a="fade-up">${fam(a)}<span class="bar"></span>${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="ng-ann" data-a="fade">${e(d.intro)}</p>` : ""}
          <p class="ng-who" data-a="fade-up">${e(a.full)}</p><span class="lbl ng-role">${e(a.role)}</span>
          <p class="ng-amp tx-foil" data-a="zoom-in">&amp;</p>
          <p class="ng-who" data-a="fade-up">${e(b.full)}</p><span class="lbl ng-role">${e(b.role)}</span>
        </section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure data-a="fade-up" data-d="${i * 200}"><div class="fr">${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}</div><figcaption><span class="lbl">${p === d.groom ? "Chú rể" : "Cô dâu"}</span><b>${e(p.full)}</b></figcaption></figure>`;
        return `<section class="sec">${head("Cô dâu & Chú rể")}<div class="ng-duo">${img("flowers", M.spray, "ng-fl2")}${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${head("Chuyện của chúng tôi")}<ol class="ng-st">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="fade-up" data-d="${i * 60}"><span class="y">${e(s.when)}</span><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</li>`).join("")}</ol></section>`,
      party: ({ e, H, d }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        return `<section class="sec ng-sd">${img("flowers", M.cluster, "ng-cl")}${head(d.title || "Save the date", "Ngày trọng đại")}
          ${d.sd.envPhoto ? `<div class="envp" data-a="zoom-out">${H.ph(d.sd.envPhoto, "Ảnh cưới")}</div>` : ""}
          <p class="big tx-foil" data-a="mask-up" data-t="1300">${p.d}</p>
          <p class="mo" data-a="fade">Tháng ${p.m} · ${p.y}</p>
          <p class="dow" data-a="fade">${e(p.dow)}</p><p class="lunar">${e(U.lunarText(d.party.date))}</p>
          <p class="when">${e(m.title || "Tiệc cưới")} · ${e(H.t(d, d.party.time))}</p>
          <div class="cal" data-a="fade-up"><p>Tháng ${p.mn} · ${p.y}</p><div class="grid" id="grid"></div></div>
          <div class="btns" data-a="fade"><a class="btn" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div>
        </section>`;
      },
      venue: ({ e, H, d, o }) => {
        const places = d.events.filter(p => p.venue || p.address);
        if (!places.length) return "";
        return `<section class="sec">${head(places.length > 1 ? "Các buổi lễ" : "Địa điểm", "Hân hạnh đón tiếp")}<div class="ng-pl">${places.map((p, i) => { const src = p.showMap !== false ? H.embed(p, o) : ""; return `<article data-a="fade-up" data-d="${i * 120}">
            <p class="tt">${e(p.title || "")}</p><p class="tm">${e(H.t(d, p.time))} · ${e(H.dm(p.date))}</p>
            <p class="vn">${e(p.venue)}</p><p class="ad">${e(p.address)}</p>
            ${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? H.MAP : "")}
            ${p.map || p.address ? `<div class="btns"><a class="btn" href="${e(H.mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>` : ""}</article>`; }).join("")}</div></section>`;
      },
      album: W("album", "Khoảnh khắc", "Album"),
      timeline: c => { const h = W("timeline", "Lịch trình", "Chương trình")(c); let k = 0; const keys = c.d.timeline.filter(r => (r[0] || r[1]) && c.H.icons[r[2]]).map(r => r[2]); return h.replace(/<em class="ic">[\s\S]*?<\/em>/g, () => { const n = ICON[keys[k++]]; return n ? `<em class="ic">${img("illustrations", M.icons + "-" + n, "")}</em>` : ""; }); },
      dress: W("dress", "Trang phục", "Dress code"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "Lời chúc", "Sổ lưu bút"),
      gift: W("gift", "Mừng cưới", "Gửi quà"),
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks">${d.photos.foot ? `<div class="foot"><div data-a="zoom-out" style="position:absolute;inset:0">${H.ph(d.photos.foot, "Ảnh cưới")}</div><div data-a="fade" style="position:absolute;inset:0">${ARCH}</div></div>` : ""}${img("flowers", M.cluster, "ng-cl")}<p data-a="words">${e(d.thanks)}</p><p class="sig" data-a="fade-up"><span class="tx-foil">${e(a.short)}</span> <em>&amp;</em> <span class="tx-foil">${e(b.short)}</span></p>${rule()}</footer>`; }
    }
  });
  };
  VARIANTS.forEach(build);
})();
