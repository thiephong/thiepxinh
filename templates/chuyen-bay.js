/* Mẫu: Chuyến Bay — Hiện đại / Du lịch / Vui tươi.
   Mở thiệp: thẻ lên máy bay (boarding pass) có tên khách. Chạm cuống vé → cuống xé rơi xuống, vé bay lên, máy bay lướt qua.
   Bên trong: bầu trời mây, đường bay chấm vẽ dần, ảnh cưới trong khung cửa sổ máy bay, bảng giờ khởi hành dạng lật số,
   con dấu hộ chiếu cho chuyện tình, mỗi buổi lễ là một tấm vé.
   Nguyên lý học từ khảo sát thieponline.app (mẫu "chuyến bay"), mã và hình vẽ đều viết mới, tài nguyên từ assets/lib.js. */
(function () {
  const A = window.TXL;
  const BASE = {
    outer: "#cfe2ec", bg: "#f8f5ee", bg2: "#edf3f6", ink: "#33404f", soft: "#737c86", accent: "#b0654f", "accent-ink": "#ffffff",
    gold: "#b08d57", gold2: "#f3dfae", hl: "#ffffff", block: "#33404f", "block-ink": "#f8f5ee", line: "rgba(28,43,64,.14)", line2: "#d8dee3",
    ph1: "#dfe8ee", ph2: "#b5c6d2", radius: "14px", map0: "#edf3f6", sky1: "#c3d8e4", sky2: "#f4f3ec", paper: "#ffffff",
    serif: '"Cormorant Garamond",Georgia,serif', sans: '"Be Vietnam Pro",system-ui,sans-serif', script: '"Dancing Script",cursive', mono: '"IBM Plex Mono",ui-monospace,monospace',
    petals: "rgba(255,255,255,.95),rgba(226,87,76,.55),rgba(217,164,65,.6)", confetti: "#e2574c,#1c2b40,#d9a441,#ffffff"
  };
  const VARIANTS = [
    { id: "chuyen-bay", name: "Chuyến Bay", color: "Xanh trời" },
    { id: "chuyen-bay-hoang-hon", name: "Chuyến Bay · Hoàng Hôn", color: "Hồng cam", pal: {
      outer: "#f3d6cc", bg: "#fdf6f1", bg2: "#fbebe4", ink: "#3b2436", soft: "#7c6272", accent: "#d4506a", gold: "#e59a4f", gold2: "#f8dcc0", block: "#3b2436", "block-ink": "#fdf6f1",
      line: "rgba(59,36,54,.14)", line2: "#eed8cf", ph1: "#f3e1d9", ph2: "#dcbcb0", map0: "#fbebe4", sky1: "#f6c3b5", sky2: "#fdeee6",
      petals: "rgba(255,255,255,.95),rgba(212,80,106,.5),rgba(229,154,79,.6)", confetti: "#d4506a,#3b2436,#e59a4f,#ffffff" } }
  ];
  const ascii = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
  const code = p => { const w = ascii(p.full || p.short || "?").trim().split(/\s+/).filter(Boolean); const s = w.length >= 3 ? w.slice(-3).map(x => x[0]).join("") : w.length === 2 ? w[0][0] + w[1].slice(0, 2) : (w[0] || "?").slice(0, 3); return s.toUpperCase(); };
  const bars = `<span class="cb-bars" aria-hidden="true"></span>`;
  const build = v => {
  const P = Object.assign({}, BASE, v.pal || {});
  const head = (t, sub) => `<header class="cb-h">${sub ? `<span class="tag" data-a="fade">${U.esc(sub)}</span>` : ""}<h2 data-a="fade-up">${U.esc(t)}</h2></header>`;
  const W = (k, t, sub) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, head(t, sub)) : ""; };
  const SKY = `radial-gradient(ellipse 60% 18% at 20% 30%,rgba(255,255,255,.95),transparent 70%),radial-gradient(ellipse 50% 14% at 85% 18%,rgba(255,255,255,.85),transparent 70%),radial-gradient(ellipse 70% 16% at 70% 78%,rgba(255,255,255,.9),transparent 70%),linear-gradient(${P.sky1},${P.sky2})`;

  TX.add({
    id: v.id,
    name: v.name,
    desc: "Thiệp như một tấm vé máy bay: xé cuống vé để mở, đường bay vẽ dần, ảnh cưới trong ô cửa sổ máy bay, bảng giờ khởi hành lật số.",
    demo: ["cb-1", "cb-2", "cb-3", "08", "cb-1", "cb-2", "cb-3", "04", "cb-1", "10", "cb-3", "cb-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Hiện đại", "Vui tươi"],
    style: "hien-dai",
    color: v.color,
    badge: v.badge || "Mới",
    fonts: "family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Be+Vietnam+Pro:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500;600&family=Dancing+Script:wght@600",
    palette: P,
    anim: { open: "ticket", ambient: "", gallery: "strip", burst: true },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `${A.css}
body{background:${SKY};background-attachment:fixed;font-weight:300}
.page{background:${A.paper({ tone: P.bg, grain: .04, tint: "40,60,90", vignette: 0 })};box-shadow:0 30px 80px rgba(28,43,64,.25)}
.sec{padding:64px 24px;overflow:clip}
.mono{font-family:var(--mono)}
.cb-h{margin-bottom:28px}
.cb-h .tag{display:inline-block;padding:5px 12px;border-radius:99px;background:var(--ink);color:var(--bg);font:500 10.5px var(--mono);letter-spacing:.2em;text-transform:uppercase}
.cb-h h2{margin-top:12px;font:800 30px/1.15 var(--sans);letter-spacing:-.01em;text-transform:none;color:var(--ink)}
.btn{border-radius:99px;font:600 12.5px var(--mono);letter-spacing:.12em;text-transform:uppercase;border:1.5px solid var(--ink);color:var(--ink);min-height:46px;background:transparent}
.btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.cb-bars{display:block;height:34px;background:repeating-linear-gradient(90deg,var(--ink) 0 2px,transparent 2px 4px,var(--ink) 4px 5px,transparent 5px 8px,var(--ink) 8px 11px,transparent 11px 12px,var(--ink) 12px 13px,transparent 13px 16px)}
/* ===== bìa: boarding pass ===== */
.cover{position:fixed;inset:0;z-index:70;display:grid;place-items:center;align-content:center;gap:18px;padding:20px;text-align:center;background:${SKY};overflow:hidden}
.cover.gone{display:none}
.cover{--mcn:linear-gradient(180deg,#c27460,#97503c);--mcc:#fffaf2;--mcf:var(--sans);padding-bottom:9vh}.cover .tk{z-index:2;width:min(88vw,400px)}.cover .tk-plane{z-index:8}
.cover .tk-main,.cover .tk-stub{position:relative;z-index:1;background:linear-gradient(120deg,rgba(255,255,255,.55),rgba(255,255,255,0) 60%),url("assets/lib/img/backgrounds/ivory-cotton-paper.webp") center/cover;box-shadow:0 2px 2px rgba(40,40,50,.1),0 26px 34px -16px rgba(40,46,60,.5)}
/* hộ chiếu bìa xanh chữ vàng kẹp sau vé */
.tk-hc{position:absolute;z-index:0;left:7%;right:7%;top:-92px;height:86%;padding-top:24px;border-radius:12px 16px 16px 12px;color:#e6c987;text-align:center;transform:rotate(-4deg);background:linear-gradient(90deg,rgba(0,0,0,.35),transparent 5%,rgba(255,255,255,.1) 7%,transparent 12%),radial-gradient(90% 60% at 25% 0,rgba(255,255,255,.18),transparent 60%),linear-gradient(160deg,rgba(255,255,255,.1),rgba(0,0,0,.3)),var(--ink);box-shadow:0 26px 36px -14px rgba(30,36,52,.6),inset 0 0 0 1px rgba(230,201,135,.3);transition:transform .9s cubic-bezier(.5,0,.3,1) .1s,opacity .6s .3s}
.tk-hc b{display:block;font:600 21px/1.2 var(--serif);letter-spacing:.03em}.tk-hc svg{position:static;display:block;width:30px;margin:5px auto 0}.cover .mc-nen{transition:opacity 1.1s}.cover.tk-fly .mc-nen{opacity:0}@media (max-height:700px){.cover .mc-khung.truoc{display:none}}.cover.dang-mo .tk-hc{transform:translateY(90px) rotate(-10deg);opacity:0}
.tk-main,.tk-stub{background:var(--paper);box-shadow:0 20px 40px -18px rgba(28,43,64,.45)}
.tk-main{border-radius:18px 18px 6px 6px;overflow:hidden;text-align:left}
.tk-main .band{display:flex;justify-content:space-between;align-items:center;padding:12px 18px;background:var(--ink);color:var(--bg);font:500 10.5px var(--mono);letter-spacing:.18em}
.tk-main .band svg{width:26px;color:var(--gold2)}
.tk-main .route{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;padding:20px 18px 10px;text-align:center}
.tk-main .route b{display:block;font:800 40px/1 var(--sans);color:var(--ink);letter-spacing:.02em}
.tk-main .route small{font:400 10px var(--mono);letter-spacing:.16em;color:var(--soft)}
.tk-main .route .pl{width:48px;color:var(--accent)}
.tk-main .who{padding:4px 18px 0;font:600 26px/1.2 var(--script);color:var(--accent);text-align:center}
.tk-main dl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 8px;margin:0;padding:14px 18px 18px}
.tk-main dt{font:400 9.5px var(--mono);letter-spacing:.16em;color:var(--soft)}
.tk-main dd{margin:2px 0 0;font:700 15px var(--sans);color:var(--ink);overflow-wrap:anywhere}
.tk-stub{position:relative;display:grid;grid-template-columns:1fr auto;align-items:center;gap:14px;width:100%;margin-top:0;padding:16px 18px;border:0;border-radius:6px 6px 18px 18px;text-align:left;cursor:pointer}
.tk-stub::before{content:"";position:absolute;left:14px;right:14px;top:-1px;border-top:2px dashed var(--line2)}
.tk-stub .sb{font:600 12px var(--mono);letter-spacing:.18em;color:var(--accent)}
.tk-stub .sb small{display:block;font:400 10px var(--mono);letter-spacing:.12em;color:var(--soft);margin-top:4px}
.tk-stub .cb-bars{width:120px;height:38px}
.tk-stub .tear{position:absolute;right:16px;top:-14px;padding:3px 9px;border-radius:99px;background:var(--accent);color:#fff;font:600 9.5px var(--mono);letter-spacing:.16em;animation:cbP 1.6s ease-in-out infinite}
@keyframes cbP{50%{transform:translateY(-3px)}}
.tk-plane{color:var(--ink)}
.cover .hint{font:500 12.5px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--ink);opacity:.9;transition:opacity .4s}
.tk-tear .hint{opacity:0}
/* ===== hero ===== */
.hero{position:relative;padding:54px 22px 50px;text-align:center;background:${SKY};overflow:clip}
.hero .tag{position:relative;display:inline-block;padding:5px 12px;border-radius:99px;background:rgba(255,255,255,.75);font:500 10.5px var(--mono);letter-spacing:.2em;color:var(--ink)}
.cb-path{position:relative;margin:22px auto 0;max-width:340px}
.cb-path svg.arc{display:block;width:100%;overflow:visible}
.cb-path .pt{position:absolute;bottom:-30px;font:800 22px var(--sans);color:var(--ink)}.cb-path .pt small{display:block;font:400 9.5px var(--mono);letter-spacing:.14em;color:var(--soft)}
.cb-path .pt.a{left:0}.cb-path .pt.b{right:0}
.cb-path .tx-plane-w{position:absolute;left:50%;top:3px;width:46px;margin-left:-23px;color:var(--accent)}.cb-path .tx-plane-w svg{transform:rotate(-4deg)}
.cb-win{position:relative;width:70%;margin:26px auto 0;aspect-ratio:.72;border-radius:46%/36%;padding:14px;background:linear-gradient(145deg,#f4f6f8,#d6dde3);box-shadow:0 20px 40px -18px rgba(28,43,64,.55),inset 0 2px 3px rgba(255,255,255,.9)}
.cb-win .in{position:relative;width:100%;height:100%;border-radius:44%/34%;overflow:hidden;box-shadow:inset 0 0 0 6px #e8edf1,inset 0 6px 14px rgba(0,0,0,.35)}
.cb-win .in .ph{position:absolute;inset:0}
.cb-win .in::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(120deg,rgba(255,255,255,.35),transparent 40%);box-shadow:inset 0 0 0 6px #e8edf1,inset 0 8px 16px rgba(0,0,0,.3)}
.cb-names{margin-top:28px;font:800 clamp(38px,11.5vw,50px)/1.02 var(--sans);letter-spacing:-.02em;color:var(--ink);overflow-wrap:anywhere}
.cb-names em{display:block;margin:2px 0;font:600 34px/1 var(--script);letter-spacing:0;color:var(--accent)}
.hero .when{margin-top:14px;font:500 13px var(--mono);letter-spacing:.2em;color:var(--ink)}
.hero .lun{margin-top:4px;font:400 14px var(--sans);color:var(--soft)}
.count{display:flex;justify-content:center;gap:8px;margin:24px auto 0;max-width:320px}
.count div{flex:1;padding:10px 0 8px;border-radius:10px;background:var(--ink);position:relative}
.count div::after{content:"";position:absolute;left:0;right:0;top:38%;border-top:1px solid rgba(0,0,0,.45)}
.count b{display:block;font:600 26px/1.1 var(--mono);color:#fff}
.count span{font:400 9px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.6)}
/* bưu thiếp */
.s-note{padding:40px 26px 10px}
.cb-post{position:relative;padding:26px 22px 22px;background:var(--paper);border-radius:6px;box-shadow:0 14px 30px -18px rgba(28,43,64,.5);transform:rotate(-1deg);text-align:left}
.cb-post::before{content:"";position:absolute;right:16px;top:16px;width:54px;height:62px;background:var(--accent);opacity:.9;--sr:4px;-webkit-mask:radial-gradient(4px at 4px 4px,#0000 97%,#000) -4px -4px/10px 10px round,linear-gradient(#000 0 0) 50%/calc(100% - 10px) calc(100% - 10px) no-repeat;mask:radial-gradient(4px at 4px 4px,#0000 97%,#000) -4px -4px/10px 10px round,linear-gradient(#000 0 0) 50%/calc(100% - 10px) calc(100% - 10px) no-repeat}
.cb-post::after{content:"";position:absolute;right:52px;top:48px;width:70px;height:26px;background:repeating-linear-gradient(transparent 0 5px,rgba(28,43,64,.35) 5px 6px);border-radius:50%;transform:rotate(-12deg)}
.cb-post p{padding-right:70px;font:600 22px/1.5 var(--script);color:var(--ink)}
/* lời mời */
.cb-fam{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}
.cb-fam>div{border-radius:14px;background:var(--paper);box-shadow:0 10px 24px -16px rgba(28,43,64,.5);overflow:hidden}
.cb-fam small{display:block;padding:8px 6px;background:var(--ink);color:var(--bg);font:500 10px var(--mono);letter-spacing:.18em}
.cb-fam b{display:block;padding:0 8px;font:500 15px/1.45 var(--sans)}.cb-fam b:first-of-type{margin-top:12px}
.cb-fam em{display:block;padding:6px 8px 14px;font-style:normal;font-size:12px;color:var(--soft)}
.cb-ann{margin:28px auto 0;max-width:30ch;color:var(--soft)}
.cb-who{margin-top:20px;font:800 clamp(28px,8.5vw,34px)/1.15 var(--sans);color:var(--ink)}
.cb-role{font:400 10.5px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--soft)}
.cb-amp{margin:10px auto 0;width:46px;color:var(--accent)}
/* cô dâu chú rể: trang hộ chiếu */
.cb-pass{display:grid;gap:18px}
.cb-pass figure{position:relative;display:grid;grid-template-columns:42% minmax(0,1fr);gap:14px;margin:0;padding:14px;border-radius:14px;background:var(--paper);box-shadow:0 12px 26px -18px rgba(28,43,64,.55);text-align:left;align-items:center}
.cb-pass .ph{aspect-ratio:.8;border-radius:8px}
.cb-pass dt{font:400 9.5px var(--mono);letter-spacing:.16em;color:var(--soft)}
.cb-pass dd{margin:2px 0 8px;font:700 16px/1.3 var(--sans);color:var(--ink)}
.cb-pass .st{position:absolute;right:10px;bottom:10px;padding:6px 10px;border:2px solid var(--accent);border-radius:8px;color:var(--accent);font:600 10px var(--mono);letter-spacing:.14em;transform:rotate(-10deg);opacity:.85}
/* chuyện tình: dấu hộ chiếu */
.cb-stamps{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.cb-stamps li{list-style:none;padding:18px 12px;border:2px dashed var(--c,var(--accent));border-radius:var(--rr,14px);color:var(--ink);transform:rotate(var(--r,0deg))}
.cb-stamps ol{margin:0;padding:0}
.cb-stamps .y{display:block;font:700 30px/1 var(--mono);color:var(--c,var(--accent))}
.cb-stamps b{display:block;margin-top:8px;font:700 15px/1.3 var(--sans)}
.cb-stamps p{margin-top:4px;font-size:13px;color:var(--soft);line-height:1.5}
/* bảng khởi hành */
.cb-sd{background:var(--ink);color:var(--bg)}
.cb-sd .cb-h h2{color:var(--bg)}.cb-sd .cb-h .tag{background:var(--accent);color:#fff}
.cb-board{max-width:340px;margin:0 auto;padding:16px;border-radius:16px;background:#111a27;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.cb-board .row{display:flex;justify-content:center;gap:6px}
.cb-board .fl{position:relative;display:grid;place-items:center;width:44px;height:62px;border-radius:6px;background:linear-gradient(#26324a 50%,#1f2a40 50%);font:600 38px/1 var(--mono);color:#fff}
.cb-board .fl::after{content:"";position:absolute;left:0;right:0;top:50%;border-top:1.5px solid #0b111b}
.cb-board .sep{align-self:center;font:600 30px var(--mono);color:var(--gold)}
.cb-board .lb{margin-top:12px;display:flex;justify-content:space-between;font:500 10.5px var(--mono);letter-spacing:.18em;color:var(--gold2)}
.cb-sd .lunar{margin-top:16px;color:rgba(248,245,238,.7);font-size:14px}
.cb-sd .when2{margin-top:6px;font:500 12px var(--mono);letter-spacing:.2em;color:var(--gold2)}
.cb-sd .cal{margin:24px auto 0;max-width:330px;background:var(--bg);color:var(--ink);border-radius:16px;padding:16px 12px}
.cb-sd .cal p{font:700 18px var(--sans)}
.grid .h{color:var(--soft);font:500 10px var(--mono)}.grid .wd{color:#fff}.grid .wd svg{color:var(--accent)}
.cb-sd .btn{color:var(--bg);border-color:rgba(255,255,255,.5)}
.cb-sd .envp{max-width:330px;height:200px;margin:0 auto 26px;border-radius:16px}
/* vé từng buổi lễ */
.cb-tix{display:grid;gap:22px}
.cb-tix article{border-radius:18px;background:var(--paper);box-shadow:0 14px 30px -18px rgba(28,43,64,.5);overflow:hidden;text-align:left}
.cb-tix .band{display:flex;justify-content:space-between;padding:10px 16px;background:var(--accent);color:#fff;font:600 11px var(--mono);letter-spacing:.16em}
.cb-tix .bd{padding:16px 16px 18px}
.cb-tix .tt{font:800 22px/1.2 var(--sans);color:var(--ink)}
.cb-tix dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 0}
.cb-tix dt{font:400 9.5px var(--mono);letter-spacing:.16em;color:var(--soft)}.cb-tix dd{margin:0;font:600 14px var(--sans);color:var(--ink)}
.cb-tix .ad{margin-top:10px;font-size:13.5px;color:var(--soft)}
.cb-tix .gmap,.cb-tix .map{margin:14px 0 0;border-radius:12px;max-width:none}
.cb-tix .btns{justify-content:flex-start;margin-top:14px}
.cb-tix .foot2{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-top:2px dashed var(--line2)}.cb-tix .foot2 .cb-bars{width:110px;height:26px}
.cb-tix .foot2 span{font:500 10px var(--mono);letter-spacing:.16em;color:var(--soft)}
/* phần chung */
.g-strip .gsi{border-radius:18px}.slide .ph,.g-grid .gi .ph{border-radius:14px}
.tl::before,.tl .fill{left:66px}.tl b{font:600 13px var(--mono);color:var(--accent)}.tl .dot{border-color:var(--accent)}.tl .fill{background:var(--accent)}.tl .ic{color:var(--ink)}
.s-book{background:var(--bg2)}.wish{border-radius:14px;background:var(--paper);border:0}.wish b{font:700 15px var(--sans);color:var(--accent)}
.sheet{border-radius:20px}.sheet h3{font:800 26px var(--sans);color:var(--ink)}
.box .base,.box .lid{background:var(--accent)}.box .rib{background:var(--gold2)}
.thanks{position:relative;padding:70px 26px 120px;background:${SKY};overflow:clip}
.thanks .pw{width:70px;margin:0 auto 10px;color:var(--accent)}
.thanks p{font:400 17px/1.7 var(--sans);color:var(--ink)}
.thanks .sig{margin-top:10px;font:600 42px/1.2 var(--script);color:var(--accent)}
.thanks .end{margin-top:18px;font:500 11px var(--mono);letter-spacing:.22em;color:var(--ink)}
.foot{max-width:240px;aspect-ratio:.72;margin:0 auto 26px;border-radius:46%/36%;overflow:hidden;box-shadow:0 0 0 12px #eef2f5,0 20px 40px -18px rgba(28,43,64,.55)}
.music{background:var(--accent)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.wish{color:var(--ink)}.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.cb-sd{${TXL.nen("var(--ink)","van-vai",.1)}}${TXL.catMep(".cb-sd","song",3,50)}
.s-book{${TXL.nen("var(--bg2)","van-giay",.4)}}${TXL.catMep(".s-book","song",6,48)}
.hero{-webkit-mask:linear-gradient(#000 88%,transparent);mask:linear-gradient(#000 88%,transparent);padding-bottom:90px}
.cb-win{box-shadow:0 34px 60px -30px rgba(28,43,64,.5),inset 0 2px 3px rgba(255,255,255,.9)}
.cb-post{background:url('${TXL.lib("backgrounds","ivory-cotton-paper")}') center/cover}
.cb-post::before{background:url('${TXL.lib("decorations","stamp-2")}') center/contain no-repeat;-webkit-mask:none;mask:none;width:62px;height:80px;opacity:1;filter:drop-shadow(0 3px 5px rgba(28,43,64,.25));transform:rotate(4deg)}
.cb-post p{padding-right:78px}
.cb-stamps li{border-style:solid;border-width:1.5px;opacity:.94}
${TXL.quaCss("qua", "cb")}${TXL.icoCss}
.cb-h h2{font:500 38px/1.15 var(--serif);letter-spacing:0}.cb-h .tag,.cb-sd .cb-h .tag{background:none;padding:0;color:var(--accent);letter-spacing:.3em}.cb-sd .cb-h .tag{color:#e0b9a4}
.hero h1,.hero .nm,.cb-names{font:500 clamp(48px,14vw,60px)/1.05 var(--serif)!important;letter-spacing:0!important}
.hero{background:url('${TXL.lib("nga","suong")}') -70px 40px/150% auto no-repeat,url('${TXL.lib("nga","suong")}') 60px 520px/150% auto no-repeat,linear-gradient(${P.sky1},#eae9e2 70%,${P.bg})}.thanks{background:url('${TXL.lib("nga","suong")}') -60px 20px/150% auto no-repeat,linear-gradient(${P.bg},${P.sky1} 60%,#e7ebe9)}
.count div{background:rgba(255,255,255,.55)!important;color:var(--ink)!important;box-shadow:0 0 0 1px rgba(51,64,79,.12)!important;border-radius:4px!important}.count b{font:500 30px/1 var(--serif)!important;color:var(--ink)!important}.count div::after,.count div::before{display:none!important}
.page b{font-weight:600}
.count span{color:var(--soft)!important}.cb-who{font:500 clamp(34px,10vw,42px)/1.15 var(--serif)}.cb-tix .tt{font:500 27px/1.2 var(--serif)}
.cb-fam small{background:none;color:var(--accent);padding-top:14px}.cb-fam>div,.cb-pass figure,.cb-tix article{background:linear-gradient(rgba(255,254,251,.7),rgba(255,254,251,.7)),url('${TXL.lib("backgrounds","ivory-pearl-paper")}') center/cover;box-shadow:0 22px 40px -30px rgba(51,64,79,.45)}.cb-fam>div,.cb-pass figure,.cb-tix article{border-radius:6px}.cb-pass .ph{border-radius:3px}
.cb-stamps li{background:rgba(255,254,250,.4)}.cb-stamps .y{font:500 34px/1 var(--serif)}
.cb-board{background:rgba(16,24,34,.35);box-shadow:none;border-radius:6px}.cb-board .fl{background:linear-gradient(#f6f1e6 50%,#ece5d6 50%);color:#33404f;font:500 40px/1 var(--serif);border-radius:3px}.cb-board .fl::after{border-top:1px solid rgba(51,64,79,.18)}
.cb-sd .cal{border-radius:6px}.gsi .ph,.g-strip .gsi{border-radius:4px}`,
    cover: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover">
        ${A.mc.nen({ src: "backgrounds/ivory-linen-table", sang: "rgba(255,252,240,.7)", toi: "rgba(60,72,88,.34)" })}
        <div class="mc-khung sau">${A.mc.vat("flowers/dried-blue-bundle", "width:min(48vw,230px);left:-10%;top:-1vh;filter:drop-shadow(0 14px 12px rgba(50,50,60,.3))", "-130px -130px", "--so:0% 0%;--sa:1.2deg;--sw:7s")}</div>
        <div class="tk">
          <div class="tk-hc" aria-hidden="true"><b>Hộ chiếu hạnh phúc</b>${A.plane()}</div>
          <div class="tk-main">
            <div class="band"><span>BOARDING PASS · THẺ LÊN TÀU</span>${A.plane()}</div>
            <div class="route"><div><b>${e(code(a))}</b><small>${e(a.short)}</small></div><span class="pl">${A.plane()}</span><div><b>${e(code(b))}</b><small>${e(b.short)}</small></div></div>
            <p class="who">${o.guest ? e(o.guest) : "Quý khách"}</p>
            <dl><div><dt>CHUYẾN</dt><dd>TX${p.d}${p.m}</dd></div><div><dt>NGÀY</dt><dd>${p.d}.${p.m}.${String(p.y).slice(-2)}</dd></div><div><dt>GIỜ</dt><dd>${e(H.t(d, d.party.time) || "--:--")}</dd></div>
            <div><dt>CỬA</dt><dd>Hạnh phúc</dd></div><div><dt>GHẾ</dt><dd>VIP</dd></div><div><dt>HẠNG</dt><dd>Thân mời</dd></div></dl>
          </div>
          <div class="tk-stub"><span class="tear">XÉ VÉ</span><span class="sb">MỞ THIỆP ✈<small>Chạm để xé cuống vé</small></span>${bars}</div>
        </div>
        <div class="tk-plane">${A.plane()}</div>
        <div class="mc-khung truoc">${A.mc.vat("nhoe/hoa-nga", "width:min(86vw,410px);left:-44%;bottom:-13vh", "-160px 110px")}${A.mc.vat("nhoe/hoa-nga", "width:min(70vw,336px);right:-52%;top:-13vh", "150px -100px")}</div>
        ${A.mc.nut("Xé vé, lên tàu")}
      </div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const pic = d.photos.cover || o.demoPhotos[0] || "";
      return `<section class="hero">
        <span class="tag" data-a="fade">${e(d.title || "Save the date")}</span>
        <div class="cb-path"><svg class="arc" viewBox="0 0 340 90" data-a="draw" data-t="1800"><path d="M14 80Q170 -40 326 80" fill="none" stroke="${P.ink}" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/></svg>
          <span class="tx-plane-w" data-a="fly" style="--fx:-150px;--fy:60px;--fr:-30deg" data-t="1800">${A.plane()}</span>
          <span class="pt a" data-a="fade">${e(code(a))}<small>${e(a.short)}</small></span><span class="pt b" data-a="fade" data-d="300">${e(code(b))}<small>${e(b.short)}</small></span></div>
        <div class="cb-win" data-a="zoom-in" data-t="1200"><div class="in">${H.ph(pic, "Ảnh cưới")}</div></div>
        <h1 class="cb-names"><span data-a="fade-up" data-d="300">${e(a.short)}</span><em data-a="zoom-in" data-d="550">&amp;</em><span data-a="fade-up" data-d="650">${e(b.short)}</span></h1>
        <p class="when" data-a="fade">${p.d}.${p.m}.${p.y} · ${e(H.t(d, d.party.time))}</p>
        <p class="lun" data-a="fade">${e(U.lunarText(d.party.date))}</p>
        <div data-a="fade-up">${H.count()}</div>
      </section>`;
    },
    sections: {
      note: ({ e, d }) => `<section class="sec s-note"><div class="cb-post" data-a="fade-up"><p>${e(d.coverNote).replace(/\n/g, "<br>")}</p></div></section>`,
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d);
        const fam = p => `<div data-a="fade-up"><small>${p === d.groom ? "NHÀ TRAI" : "NHÀ GÁI"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec">${head("Trân trọng kính mời", "Thông tin chuyến bay")}
          ${d.show.family ? `<div class="cb-fam" data-stagger="150">${fam(a)}${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="cb-ann" data-a="fade">${e(d.intro).replace(/\n/g, "<br>")}</p>` : ""}
          <p class="cb-who" data-a="fade-up">${e(a.full)}</p><p class="cb-role">${e(a.role)}</p>
          <div class="cb-amp" data-a="zoom-in">${A.plane()}</div>
          <p class="cb-who" data-a="fade-up">${e(b.full)}</p><p class="cb-role">${e(b.role)}</p>
        </section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure data-a="${i ? "slide-r" : "slide-l"}">${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}<dl><dt>HÀNH KHÁCH</dt><dd>${e(p.full)}</dd><dt>VAI TRÒ</dt><dd>${p === d.groom ? "Chú rể" : "Cô dâu"}</dd><dt>MÃ</dt><dd>${e(code(p))}</dd></dl><span class="st">ĐÃ CHECK-IN</span></figure>`;
        return `<section class="sec">${head("Hai hành khách", "Hộ chiếu")}<div class="cb-pass">${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${head("Hành trình yêu", "Dấu hộ chiếu")}<ol class="cb-stamps" style="padding:0;margin:0">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="pin" style="--r:${[-3, 2, 3, -2][i % 4]}deg;--rr:${["14px", "50%/40%", "4px", "22px"][i % 4]};--c:${[P.accent, P.ink, P.gold, P.accent][i % 4]}"><span class="y">${e(s.when)}</span><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</li>`).join("")}</ol></section>`,
      party: ({ e, H, d }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        const fl = s => [...String(s)].map(c => `<span class="fl">${c}</span>`).join("");
        return `<section class="sec cb-sd">${head(d.title || "Giờ khởi hành", "Departures")}
          ${d.sd.envPhoto ? `<div class="envp" data-a="zoom-out">${H.ph(d.sd.envPhoto, "Ảnh cưới")}</div>` : ""}
          <div class="cb-board" data-a="flip"><div class="row">${fl(p.d)}<span class="sep">.</span>${fl(p.m)}</div><div class="row" style="margin-top:8px">${fl(p.y)}</div><div class="lb"><span>${e(p.dow).toUpperCase()}</span><span>${e(H.t(d, d.party.time))}</span></div></div>
          <p class="when2">${e(m.title || "Tiệc cưới")}</p><p class="lunar">${e(U.lunarText(d.party.date))}</p>
          <div class="cal" data-a="fade-up"><p>Tháng ${p.mn} · ${p.y}</p><div class="grid" id="grid"></div></div>
          <div class="btns" data-a="fade"><a class="btn" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div>
        </section>`;
      },
      venue: ({ e, H, d, o }) => {
        const places = d.events.filter(p => p.venue || p.address);
        if (!places.length) return "";
        return `<section class="sec">${head(places.length > 1 ? "Các chặng bay" : "Điểm đến", "Địa điểm")}<div class="cb-tix">${places.map((p, i) => { const src = p.showMap !== false ? H.embed(p, o) : ""; return `<article data-a="fade-up" data-d="${i * 120}">
            <div class="band"><span>CHẶNG ${String(i + 1).padStart(2, "0")}</span><span>✈</span></div>
            <div class="bd"><p class="tt">${e(p.title || "")}</p><dl><div><dt>GIỜ</dt><dd>${e(H.t(d, p.time))}</dd></div><div><dt>NGÀY</dt><dd>${e(H.dm(p.date))}</dd></div><div style="grid-column:span 2"><dt>NHÀ GA</dt><dd>${e(p.venue)}</dd></div></dl>
            <p class="ad">${e(p.address)}</p>
            ${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? H.MAP : "")}
            ${p.map || p.address ? `<div class="btns"><a class="btn" href="${e(H.mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>` : ""}</div>
            <div class="foot2"><span>TX${String(i + 1).padStart(2, "0")} · THÂN MỜI</span>${bars}</div></article>`; }).join("")}</div></section>`;
      },
      album: W("album", "Khoảnh khắc", "Album"),
      timeline: c => TXL.icoLich(W("timeline", "Lịch trình chuyến bay", "Lịch trình")(c), c, "ivory"),
      dress: W("dress", "Trang phục", "Dress code"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "Gửi lời chúc", "Sổ lưu bút"),
      gift: W("gift", "Hành lý yêu thương", "Mừng cưới"),
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks">${d.photos.foot ? `<div class="foot" data-a="zoom-in">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : ""}<div class="pw" data-a="fly" style="--fx:-120px;--fy:40px">${A.plane()}</div><p data-a="words">${e(d.thanks)}</p><p class="sig" data-a="fade-up">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p><p class="end">HẠ CÁNH AN TOÀN · CẢM ƠN</p></footer>`; }
    }
  });
  };
  VARIANTS.forEach(build);
})();
