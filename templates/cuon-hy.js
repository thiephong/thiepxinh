/* Mẫu: Cuộn Thư Hỷ — Truyền thống / Nghệ thuật / Hiệu ứng mở thiệp độc đáo.
   Mở thiệp: cuộn thư lụa đỏ cuộn kín giữa màn hình, buộc dây và đóng triện. Chạm triện → dây buông,
   hai trục gỗ tách lên/xuống, tấm lụa mở dần, chữ Hỷ (囍) tự vẽ nét, đèn lồng đung đưa.
   Bên trong: nền đỏ son hoạ tiết mây tường vân, cổng trăng ôm ảnh cưới, khung ảnh hình quạt, triện đỏ khoanh ngày cưới.
   Nguyên lý học từ khảo sát thieponline.app (research/thieponline/06-selected-3.md). Mã và hình vẽ đều viết mới, tài nguyên từ assets/lib.js. */
(function () {
  const A = window.TXL;
  const L = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  const img = (g, n, cls, extra = "") => `<img class="${cls}" src="${L(g, n)}" alt="" aria-hidden="true" loading="lazy"${extra}>`;
  const ICON = { rings: "rings", camera: "camera", cake: "cake", cheers: "cheers", dinner: "cheers", dance: "cheers", car: "car", music: "cheers" };
  const LT = (ex = ' loading="eager"') => img("decorations", "red-silk-lantern", "ltim", ex);
  const BASE = {
    outer: "#6e120d", bg: "#f6ecd6", bg2: "#efe1c4", ink: "#3a1a10", soft: "#7d5a48", accent: "#a8231b", "accent-ink": "#f8ecd2",
    gold: "#c49a4a", gold2: "#ead08f", hl: "#f8ecd2", block: "#a8231b", "block-ink": "#f8ecd2", line: "rgba(234,208,143,.45)", line2: "#e2cfa6",
    ph1: "#ead8b6", ph2: "#cdb089", radius: "4px", map0: "#efe1c4", red2: "#7a150f",
    serif: '"Noto Serif Display","Noto Serif",Georgia,serif', sans: '"Be Vietnam Pro",system-ui,sans-serif', script: '"Charm",cursive', body: '"Lora",Georgia,serif',
    x: { r1: "#b52a20", r2: "#8d1912", r3: "#6e120d" },
    petals: "rgba(234,208,143,.85),rgba(255,214,190,.75),rgba(196,154,74,.8)", confetti: "#ead08f,#a8231b,#c49a4a,#fff4dc"
  };
  const VARIANTS = [
    { id: "cuon-hy", name: "Cuộn Thư Hỷ", color: "Đỏ son", im: { silk: "red-silk-cloud", cl: "red-peony-cluster", sp: "red-peony-spray", cw: 86, nut: 1, goc: "hy/peony", nhoe: "nhoe/mau-don-do" } },
    { id: "cuon-hy-xanh", name: "Cuộn Thư Hỷ · Xanh Ngọc", color: "Xanh ngọc", im: { silk: "jade-silk-cloud", cl: "pink-lotus", sp: "pink-lotus", cw: 60, nut: 1, vang: 1, goc: "flowers/pink-lotus", gw: 58, nhoe: "nhoe/sen-hong" }, pal: {
      outer: "#123629", accent: "#1f5a45", "accent-ink": "#f3ecd6", block: "#1f5a45", red2: "#123629", ink: "#1d2a22", soft: "#5d6b60", confetti: "#ead08f,#1f5a45,#c49a4a,#fff4dc" },
      x: { r1: "#2d7358", r2: "#1d4f3e", r3: "#123629", cloud: "#e8c98a" } },
    { id: "cuon-hy-lam", name: "Cuộn Thư Hỷ · Lam Ngọc", color: "Lam", im: { silk: "blue-silk-cloud", cl: "plum-blossom-branch", sp: "plum-blossom-branch", cw: 104, nut: 1, vang: 1, goc: "flowers/plum-blossom-branch", gw: 92, nhoe: "nhoe/mai" }, pal: {
      outer: "#132a4f", accent: "#1f4078", "accent-ink": "#f2edde", block: "#1f4078", red2: "#132a4f", ink: "#1b2333", soft: "#5f6678", confetti: "#ead08f,#1f4078,#c49a4a,#fff4dc" },
      x: { r1: "#2c5596", r2: "#1f4078", r3: "#132a4f", cloud: "#e8c98a" } }
  ];
  const build = v => {
  const P = Object.assign({}, BASE, v.pal || {});
  const X = Object.assign({}, BASE.x || {}, v.x || {});
  const M = v.im;
  const ini = s => (String(s || "").trim().split(/\s+/).pop() || "?").charAt(0).toUpperCase();
  /* nền đỏ có mây chìm */
  const CLOUDS = A.svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='180' height='120' viewBox='0 0 180 120'><g fill='none' stroke='#e8c98a' stroke-opacity='.13' stroke-width='1.4' stroke-linecap='round'><path d='M10 40c-10 0-12-14-2-16 1-9 14-10 18-2 4-11 21-11 24 1 6-7 20-4 18 6 10-2 15 10 6 11'/><path d='M100 100c-10 0-12-14-2-16 1-9 14-10 18-2 4-11 21-11 24 1 6-7 20-4 18 6 10-2 15 10 6 11'/><path d='M20 34c3-4 9-4 10 1s-5 8-8 4M110 94c3-4 9-4 10 1s-5 8-8 4'/></g></svg>`);
  const RED = `radial-gradient(ellipse at 50% 30%,rgba(255,220,170,.10),rgba(0,0,0,.28) 75%),url('${L("backgrounds", M.silk)}') center top/560px auto repeat,${X.r2}`;
  const PAPER = A.paper({ tone: P.bg, grain: .08, tint: "110,70,30", vignette: .06 });
  const cloud = (cls = "") => `<div class="ch-cloud ${cls}" data-a="fade">${A.cloud({ c: "var(--gold)", sw: 1.6 })}</div>`;
  const trien = (txt, cls = "") => `<span class="ch-trien ${cls}">${txt}</span>`;
  const head = (t, sub) => `<header class="ch-h">${sub ? `<span class="lbl" data-a="fade">${U.esc(sub)}</span>` : ""}<h2 data-a="fade-up">${U.esc(t)}</h2>${cloud("sm")}</header>`;
  const W = (k, t, sub) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, head(t, sub)) : ""; };

  TX.add({
    id: v.id,
    name: v.name,
    desc: "Cuộn thư lụa đỏ mở ra theo hai trục gỗ, chữ Hỷ tự vẽ nét, đèn lồng đung đưa, cổng trăng ôm ảnh cưới và khung ảnh hình quạt.",
    demo: ["ch-1", "ch-2", "ch-3", "06", "ch-1", "ch-2", "ch-3", "07", "ch-1", "10", "ch-3", "ch-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Truyền thống", "Đỏ đô"],
    style: "truyen-thong",
    color: v.color,
    badge: v.badge || "Mới",
    fonts: "family=Noto+Serif+Display:wght@400;500;600&family=Lora:ital,wght@0,400;0,500;1,400&family=Charm:wght@400;700&family=Be+Vietnam+Pro:wght@300;400;500",
    palette: Object.fromEntries(Object.entries(P).filter(([k, x]) => typeof x === "string")),
    anim: { open: "scroll", ambient: "rise", burst: true },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `${A.css}
body{background:${RED};font-family:var(--body)}
.page{background:${PAPER};box-shadow:0 0 0 1px rgba(196,154,74,.4),0 30px 90px rgba(30,0,0,.55)}
.sec{padding:66px 26px;overflow:clip}
.lbl{display:block;font:400 11px var(--sans);letter-spacing:.36em;padding-left:.36em;text-transform:uppercase;color:var(--gold)}
.ch-h{margin-bottom:30px}
.ch-h h2{margin-top:6px;font:500 28px/1.2 var(--serif);letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}
.ch-cloud{width:150px;margin:10px auto 0;color:var(--gold)}.ch-cloud.sm{width:110px}.ch-cloud svg{width:100%}
.ch-trien{display:inline-grid;place-items:center;min-width:44px;height:44px;padding:0 6px;background:var(--accent);color:var(--accent-ink);font:600 15px/1 var(--serif);letter-spacing:.04em;border-radius:3px;box-shadow:inset 0 0 0 2px var(--accent),inset 0 0 0 3.5px rgba(248,236,210,.7);transform:rotate(-4deg);filter:url(#chRough)}
.btn{border-radius:2px;font:500 12.5px var(--sans);letter-spacing:.2em;text-transform:uppercase;border:1px solid var(--accent);color:var(--accent);min-height:46px;background:transparent}
.btn.solid{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
/* ===== bìa: cuộn thư ===== */
.cover{position:fixed;inset:0;z-index:70;display:grid;place-items:center;align-content:center;gap:14px;padding:20px 20px 6vh;text-align:center;background:${RED};overflow:hidden;--mcn:linear-gradient(180deg,#f2d998,#c8993f);--mcc:#5a1a10;--mcv:rgba(255,243,206,.85);--mcf:var(--body);--mcp:#fbeac2;--mcm:${P.outer}ee;--mcb:rgba(20,0,0,.6)}
.cover.gone{display:none}
.cover .lt{position:absolute;top:-18px;width:74px;z-index:3}
.cover .lt.l{left:6%}.cover .lt.r{right:6%;width:62px;top:-34px}
.sc-silk{background:${PAPER};box-shadow:0 0 0 6px var(--accent),0 0 0 7.5px var(--gold),0 30px 60px rgba(30,0,0,.5);display:grid;place-items:center;align-content:center;gap:8px;padding:40px 22px}
.sc-silk::before{content:"";position:absolute;inset:12px;border:1px solid var(--gold);pointer-events:none}
.sc-silk .k{font:400 11px var(--sans);letter-spacing:.4em;color:var(--accent);padding-left:.4em}
.sc-silk .tx-xi{width:min(36vw,150px);color:var(--accent);margin:8px 0}
.sc-silk .nm{font:700 34px/1.2 var(--script);color:var(--ink);overflow-wrap:anywhere}
.sc-silk .nm em{display:block;font:400 22px/1 var(--script);color:var(--accent)}
.sc-silk .dt{font:500 13px var(--sans);letter-spacing:.3em;color:var(--soft);padding-left:.3em}
.sc-silk .ch-cloud{width:120px;margin:4px auto 0}
.sc-rod{background:linear-gradient(#5a2a14,#a2633a 30%,#d49a66 45%,#7a3d1d 75%,#4a200d);border-radius:11px;box-shadow:0 6px 12px rgba(20,0,0,.45)}
.sc-rod::before,.sc-rod::after{content:"";position:absolute;top:-4px;width:20px;height:30px;border-radius:6px;background:linear-gradient(90deg,#8f6a2a,#f0d48c 45%,#a8823a)}
.sc-rod::before{left:-10px}.sc-rod::after{right:-10px}
.cover .sc{z-index:2;width:min(92vw,420px)}
.sc-rod{height:24px;margin-top:-12px}.sc-rod.t{transform:translateY(-50px)}.sc-rod.b{transform:translateY(50px)}
/* thân cuộn: giấy lụa cuốn tròn, hai đầu viền gấm */
.sc-roll{position:absolute;z-index:1;left:6%;right:6%;top:50%;height:96px;margin-top:-48px;background:linear-gradient(180deg,rgba(50,18,0,.62),rgba(80,40,5,.12) 24%,rgba(255,255,255,.5) 42%,rgba(110,66,20,.1) 62%,rgba(40,14,0,.66)),linear-gradient(90deg,var(--accent) 0 5%,var(--gold2) 5% 6.2%,transparent 6.2% 93.8%,var(--gold2) 93.8% 95%,var(--accent) 95%),${PAPER};box-shadow:0 26px 34px -8px rgba(20,0,0,.6);transition:opacity .5s .1s,transform .9s cubic-bezier(.6,0,.2,1)}
.sc-open .sc-roll{opacity:0;transform:scaleY(2.4)}
.ch-ten{position:absolute;z-index:2;left:0;right:0;top:calc(47vh - 176px);color:#f6e0a8;transition:opacity .4s}
.ch-ten span{display:block;font:400 13px var(--sans);letter-spacing:.3em;padding-left:.3em}.ch-ten b{display:block;margin-top:4px;font:700 min(9vw,38px)/1.25 var(--script);text-shadow:0 2px 10px rgba(40,0,0,.5)}.ch-ten em{font:400 .8em var(--script);margin:0 .28em;color:#eec97a}
.sc-untie .ch-ten{opacity:0}
.sc-tie{position:absolute;left:50%;top:50%;z-index:4;width:84px;height:84px;margin:-42px 0 0 -42px;display:grid;place-items:center}
.sc-tie img{position:absolute;left:50%;top:-66px;width:128px;transform:translateX(-50%);filter:${M.vang ? "sepia(1) saturate(1.9) hue-rotate(-6deg) brightness(1.45) " : ""}drop-shadow(0 12px 10px rgba(20,0,0,.5))}
.sc-tie::before{display:${M.nut ? 'none' : 'block'};content:"";position:absolute;left:50%;top:-10px;bottom:-10px;width:9px;margin-left:-4.5px;background:linear-gradient(90deg,#6f100b,#d23a2c 45%,#7d130d);border-radius:2px}
.sc-tie .ch-trien{${M.nut ? 'display:none;' : ''}position:relative;width:64px;height:64px;font-size:22px;animation:chP 2.4s ease-in-out infinite;box-shadow:inset 0 0 0 2px var(--accent),inset 0 0 0 4px rgba(248,236,210,.75),0 6px 12px rgba(20,0,0,.4)}
@keyframes chP{50%{transform:rotate(-4deg) scale(1.07)}}@keyframes chR{0%{transform:scale(.8);opacity:.9}100%{transform:scale(1.6);opacity:0}}
.cover .hint{position:relative;z-index:3;font:500 13px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:#f3d9a4;transition:opacity .4s}
.cover .guest{position:relative;z-index:3;margin:0;color:var(--accent-ink);font-family:var(--body)}.cover .guest b{color:var(--gold2)}
.sc-untie .hint,.sc-untie .guest{opacity:0}
/* ===== hero: nền đỏ, cổng trăng ===== */
.hero{position:relative;padding:70px 24px 56px;text-align:center;background:${RED};color:var(--accent-ink);overflow:clip}
.hero::after{content:"";position:absolute;inset:10px;border:1px solid rgba(234,208,143,.5);pointer-events:none}
.hero .tx-fret{position:absolute;color:var(--gold2);opacity:.85}
.hero .f1{left:16px;top:16px}.hero .f2{right:16px;top:16px;transform:scaleX(-1)}.hero .f3{left:16px;bottom:16px;transform:scaleY(-1)}.hero .f4{right:16px;bottom:16px;transform:scale(-1)}
.hero .lt{position:absolute;top:-2px;width:46px;z-index:2}.hero .lt.l{left:7%}.hero .lt.r{right:7%;width:40px;top:-14px}
.hero .bgxi{position:absolute;left:50%;top:150px;width:96%;transform:translateX(-50%);color:var(--gold2);opacity:.08;pointer-events:none;display:none}
.hero .lbl{color:var(--gold2);position:relative}
.ch-moon{position:relative;width:80%;aspect-ratio:742/760;margin:26px auto 0}
.ch-moon .ph{position:absolute;inset:11.5%;width:auto;height:auto;border-radius:50%}
.ch-moon .ring{position:absolute;inset:0;background:url('${L("frames", "moon-gate")}') center/contain no-repeat;filter:drop-shadow(0 10px 18px rgba(30,0,0,.45))}
.ch-moon .cl{position:absolute;left:50%;width:${M.cw}%;margin-left:-${M.cw / 2}%;bottom:-12%;z-index:2}
.ch-moon .cl img{display:block;width:100%;filter:drop-shadow(0 8px 10px rgba(20,0,0,.45))}
.ch-names{position:relative;margin-top:56px;font:500 clamp(34px,10.5vw,44px)/1.12 var(--serif);letter-spacing:.06em;text-transform:uppercase;color:var(--gold2);overflow-wrap:anywhere}
.ch-names em{display:block;margin:4px 0;font:700 34px/1 var(--script);text-transform:none;letter-spacing:0;color:var(--accent-ink)}
.ch-date{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:14px;max-width:310px;margin:26px auto 0}
.ch-date span{padding:8px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);font:400 11.5px var(--sans);letter-spacing:.22em;text-transform:uppercase}
.ch-date b{font:500 64px/1 var(--serif);color:var(--gold2)}
.hero .lun{position:relative;margin-top:10px;font:italic 400 16px var(--body);color:rgba(248,236,210,.8)}
.count{position:relative;display:flex;justify-content:center;gap:8px;margin:26px auto 0;max-width:320px}
.count div{flex:1;padding:10px 0;border:1px solid var(--line);border-radius:3px}
.count b{display:block;font:500 24px/1 var(--serif);color:var(--gold2)}
.count span{font:400 9.5px var(--sans);letter-spacing:.2em;text-transform:uppercase;color:rgba(248,236,210,.75)}
/* ghi chú */
.s-note{padding:44px 36px 10px}.s-note p{font:400 22px/1.6 var(--script);color:var(--ink)}
/* lời mời */
.ch-fam{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.ch-fam>div{padding:16px 8px;border:1px solid var(--line2);border-radius:4px;background:rgba(255,250,238,.5)}
.ch-fam .ch-trien{min-width:0;height:auto;padding:6px 10px;font:500 11px var(--sans);letter-spacing:.2em;margin-bottom:10px}
.ch-fam b{display:block;font:500 16px/1.45 var(--body)}
.ch-fam em{display:block;font-style:normal;font-size:12.5px;color:var(--soft);margin-top:6px}
.ch-ann{margin:30px auto 0;max-width:30ch;font:italic 400 17px/1.7 var(--body);color:var(--soft)}
.ch-who{margin-top:20px;font:500 clamp(26px,8vw,32px)/1.2 var(--serif);letter-spacing:.05em;text-transform:uppercase;color:var(--accent)}
.ch-role{margin-top:4px;font:400 11px var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--soft)}
.ch-mid{width:64px;margin:18px auto 0;color:var(--gold)}
/* cô dâu chú rể: khung quạt */
.ch-fans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;padding-top:12px}
/* cổng tròn viền vàng đôi: ảnh chân dung nào cũng thấy trọn đầu và vai */
.ch-fan{position:relative;margin:0}
.ch-fan .ph{aspect-ratio:1;height:auto;border-radius:50%;box-shadow:0 0 0 1.5px var(--gold),0 0 0 6px var(--bg),0 0 0 7px var(--gold),0 16px 24px -12px rgba(90,20,10,.4)}
.ch-fan .ph img{object-position:50% 0!important}
.ch-fan figcaption{margin-top:20px}
.ch-fan figcaption small{display:block;font:400 10.5px var(--sans);letter-spacing:.26em;text-transform:uppercase;color:var(--gold)}
.ch-fan figcaption b{display:block;font:500 19px/1.2 var(--serif);color:var(--accent)}
/* chuyện tình */
.ch-st{list-style:none;margin:0;padding:0 0 0 30px;position:relative;text-align:left}
.ch-st::before{content:"";position:absolute;left:9px;top:8px;bottom:8px;width:1.5px;background:linear-gradient(var(--accent),var(--gold))}
.ch-st li{position:relative;padding:0 0 26px}
.ch-st li::before{content:"";position:absolute;left:-27px;top:5px;width:14px;height:14px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px var(--bg),0 0 0 4px var(--gold)}
.ch-st .y{font:500 13px var(--sans);letter-spacing:.2em;color:var(--gold)}
.ch-st b{display:block;font:500 20px/1.3 var(--serif);color:var(--accent)}
.ch-st p{margin-top:4px;color:var(--soft);font-size:15px}
/* ngày cưới */
.ch-sd{background:${RED};color:var(--accent-ink)}
.ch-sd .ch-h h2{color:var(--gold2)}.ch-sd .lbl{color:var(--gold2)}
.ch-card{position:relative;max-width:320px;margin:0 auto;padding:26px 20px 24px;background:${PAPER};color:var(--ink);border-radius:4px;box-shadow:0 0 0 5px var(--accent),0 0 0 6px var(--gold2),0 24px 40px -20px rgba(0,0,0,.6)}
.ch-card .dw{font:400 12px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--accent)}
.ch-card .dd{font:500 104px/1 var(--serif);color:var(--accent);margin:4px 0}
.ch-card .mo{font:500 14px var(--sans);letter-spacing:.3em;color:var(--ink)}
.ch-card .lunar{margin-top:6px;font:italic 400 15.5px var(--body);color:var(--soft)}
.ch-sd .when{margin-top:30px;font:400 12px var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--gold2)}
.ch-sd .cal{margin:18px auto 0;max-width:320px;background:${PAPER};padding:16px 12px;border-radius:4px;color:var(--ink)}
.ch-sd .cal p{font:700 22px var(--script);color:var(--accent)}
.grid .h{color:var(--accent);font:500 10.5px var(--sans)}.grid span{font-family:var(--serif)}
.grid .wd{color:var(--accent-ink)}.grid .wd svg{color:var(--accent)}
.ch-sd .btn{color:var(--gold2);border-color:var(--gold2)}.ch-sd .btn.solid{background:var(--gold2);color:var(--accent);border-color:var(--gold2)}
.ch-sd .envp{max-width:320px;height:210px;margin:0 auto 30px;border-radius:4px;box-shadow:0 0 0 5px var(--accent),0 0 0 6px var(--gold2)}
/* địa điểm */
.ch-pl{display:grid;gap:26px}
.ch-pl article{position:relative;background:rgba(255,250,238,.65);border:1px solid var(--line2);border-radius:4px;overflow:hidden}
.ch-pl .bar{padding:12px 14px;background:var(--accent);color:var(--accent-ink);font:500 15px var(--serif);letter-spacing:.18em;text-transform:uppercase}
.ch-pl .bd{padding:18px 18px 20px}
.ch-pl .tm{font:500 13px var(--sans);letter-spacing:.2em;color:var(--gold)}
.ch-pl .vn{margin-top:8px;font:500 18px var(--serif);color:var(--ink)}.ch-pl .ad{color:var(--soft);font-size:14px}
.ch-pl .gmap,.ch-pl .map{margin:14px 0 0;border-radius:3px;max-width:none}
/* phần chung */
.slide .ph{border-radius:4px;box-shadow:0 0 0 4px var(--bg),0 0 0 5px var(--gold)}.g-grid .gi .ph,.g-pola .gp .ph{border-radius:3px}
.dots button.on{background:var(--accent)}
.tl::before,.tl .fill{left:66px}.tl b{font:500 14px var(--sans);color:var(--accent)}.tl .dot{border-color:var(--accent)}.tl .fill{background:var(--accent)}.tl .ic{color:var(--gold)}
.sw span{box-shadow:0 0 0 4px var(--bg),0 0 0 5px var(--gold)}
.s-book{background:${RED};color:var(--accent-ink)}.s-book .ch-h h2,.s-book .lbl{color:var(--gold2)}
.wish{background:${PAPER};border:0;border-radius:4px}.wish b{font:700 19px var(--script);color:var(--accent)}
.s-book .btn.solid{background:var(--gold2);color:var(--accent);border-color:var(--gold2)}
.s-rsvp .sheet{background:${PAPER};border-radius:4px;box-shadow:0 0 0 1px var(--line2)}
.sheet h3{font:500 26px var(--serif);letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}
.box .base,.box .lid{background:var(--accent)}.box .rib{background:var(--gold2)}
.thanks{position:relative;padding:60px 30px 120px;background:${RED};color:var(--accent-ink);overflow:clip}
.thanks .tx-xi{width:110px;margin:0 auto 18px;color:var(--gold2)}
.thanks p{font:italic 400 18px/1.7 var(--body);color:rgba(248,236,210,.88)}
.thanks .sig{margin-top:14px;font:700 40px/1.2 var(--script);color:var(--gold2)}
.thanks .lt{position:absolute;top:-14px;width:50px}.thanks .lt.l{left:8%}.thanks .lt.r{right:8%;top:-28px;width:44px}
.foot{max-width:250px;aspect-ratio:1;margin:0 auto 26px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 6px var(--accent),0 0 0 7.5px var(--gold2)}
.foot .ph{border-radius:50%}
.ltim{display:block;width:100%;height:auto;filter:drop-shadow(0 8px 10px rgba(20,0,0,.4))}
.s-note .drape{display:block;width:86%;max-width:340px;margin:18px auto 0}
.ch-fans{position:relative}.ch-fans .fsp{position:absolute;z-index:3;width:78px;right:-28px;top:-44px;pointer-events:none;filter:drop-shadow(0 5px 6px rgba(60,20,10,.25))}
.ch-pl article .psp{position:absolute;z-index:2;width:96px;right:-14px;top:-14px;pointer-events:none}
.tl .ic{width:44px;height:44px;margin:-8px 8px -8px 0}.tl .ic img{width:44px;height:44px;object-fit:contain}
.box{width:170px;height:186px;background:url('${L("decorations", "red-gift")}') center 4px/contain no-repeat}.box .base,.box .lid,.box .rib,.box .bow{display:none}.box .shadow{left:32px;right:32px}
.music{background:var(--accent)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.ch-sd,.s-book{margin-block:-14px}${TXL.catMep(".ch-sd","song",11,50)}${TXL.catMep(".s-book","song",14,50)}${TXL.catMep(".thanks","song",17,50,"t")}.thanks{padding-top:96px;padding-bottom:120px;margin-bottom:0}
.wish{color:var(--ink)}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="chRough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter></svg>
      <div class="cover" id="cover">
        <div class="mc-nen" aria-hidden="true" style="background-image:radial-gradient(80% 46% at 50% 44%,${X.anh || "rgba(255,176,96,.34)"},transparent 72%),radial-gradient(120% 80% at 50% 45%,transparent 50%,rgba(20,0,0,.5))"></div>
        <div class="mc-khung sau">
          ${A.mc.vat("decorations/red-silk-lantern", "width:min(43vw,206px);left:-11%;top:calc(47vh - 180px - min(43vw,206px)*2.12)", "-70px -260px", "--so:50% 0;--sa:2deg")}
          ${A.mc.vat("decorations/red-silk-lantern", "width:min(29vw,140px);right:2%;top:calc(47vh - 214px - min(29vw,140px)*2.12)", "60px -240px", "--so:50% 0;--sa:2.6deg;--sw:4.6s")}
        </div>
        <div class="ch-ten"><span>Thiệp hỷ</span><b>${e(a.short)}<em>&amp;</em>${e(b.short)}</b></div>
        <div class="sc">
          <div class="sc-silk"><p class="k">THIỆP HỶ</p><div class="sc-draw">${A.xi({ c: "var(--accent)", sw: 5 })}</div><p class="nm">${e(a.short)}<em>&amp;</em>${e(b.short)}</p><p class="dt">${p.d} . ${p.m} . ${p.y}</p><div class="ch-cloud">${A.cloud({ c: "var(--gold)", sw: 1.6 })}</div></div>
          <div class="sc-roll"></div><div class="sc-rod t"></div><div class="sc-rod b"></div>
          <span class="sc-tie">${M.nut ? `<img src="assets/lib/img/phung/knot.webp" alt="" loading="eager">` : ""}${trien(e(ini(a.short)) + "·" + e(ini(b.short)))}</span>
        </div>
        <div class="mc-khung truoc">
          ${A.mc.vat(M.goc, `width:min(${M.gw || 78}vw,${(M.gw || 78) * 4.8}px);right:-16%;bottom:-3vh;filter:drop-shadow(0 14px 12px rgba(20,0,0,.4))`, "150px 120px", "--so:100% 100%;--sa:1deg;--sw:7s")}
          ${A.mc.vat(M.nhoe, "width:min(84vw,400px);left:-40%;bottom:-9vh", "-160px 110px")}
        </div>
        ${A.mc.nut("Mở cuộn thư", guestLine)}
      </div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const pic = d.photos.cover || o.demoPhotos[0] || "";
      return `<section class="hero">
        ${A.cornerFret({ cls: "f1", s: 52 })}${A.cornerFret({ cls: "f2", s: 52 })}${A.cornerFret({ cls: "f3", s: 52 })}${A.cornerFret({ cls: "f4", s: 52 })}
        <div class="lt l" data-a="fly" style="--fy:-160px" data-t="1300"><div data-sway style="--so:50% 0;--sa:3deg">${LT()}</div></div>
        <div class="lt r" data-a="fly" style="--fy:-180px" data-t="1400" data-d="200"><div data-sway style="--so:50% 0;--sa:4deg">${LT()}</div></div>
        <div class="bgxi" data-a="draw" data-t="2000">${A.xi({ c: "currentColor", sw: 3 })}</div>
        <span class="lbl" data-a="fade" data-d="200">${e(d.title || "Thiệp báo hỷ")}</span>
        <div class="ch-moon"><div data-a="zoom-out" data-t="1500" style="position:absolute;inset:0">${H.ph(pic, "Ảnh cưới")}</div><span class="ring" data-a="zoom-in" data-d="300"></span><div class="cl" data-a="fade-up" data-t="1400" data-d="500">${img("flowers", M.cl, "", ' loading="eager"')}</div></div>
        <h1 class="ch-names"><span data-a="fade-up" data-d="400">${e(a.short)}</span><em data-a="zoom-in" data-d="650">&amp;</em><span data-a="fade-up" data-d="800">${e(b.short)}</span></h1>
        <div class="ch-date" data-a="fade-up"><span>${e(p.dow)}</span><b>${p.d}</b><span>Tháng ${p.m}<br>${p.y}</span></div>
        <p class="lun" data-a="fade">${e(U.lunarText(d.party.date))}</p>
        <div data-a="fade-up">${H.count()}</div>
      </section>`;
    },
    sections: {
      note: ({ e, d }) => `<section class="sec s-note"><p data-a="words">${e(d.coverNote)}</p>${img("decorations", "red-silk-drape", "drape")}</section>`,
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d);
        const fam = p => `<div data-a="fade-up">${trien(p === d.groom ? "NHÀ TRAI" : "NHÀ GÁI")}<b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec">${head("Trân trọng báo tin", "Thư mời")}
          ${d.show.family ? `<div class="ch-fam" data-stagger="160">${fam(a)}${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="ch-ann" data-a="fade">${e(d.intro).replace(/\n/g, "<br>")}</p>` : ""}
          <p class="ch-who" data-a="fade-up">${e(a.full)}</p><p class="ch-role">${e(a.role)}</p>
          <div class="ch-mid" data-a="draw">${A.xi({ c: "currentColor", sw: 5 })}</div>
          <p class="ch-who" data-a="fade-up">${e(b.full)}</p><p class="ch-role">${e(b.role)}</p>
        </section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure class="ch-fan" data-a="${i ? "slide-r" : "slide-l"}">${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}<figcaption><small>${p === d.groom ? "Chú rể" : "Cô dâu"}</small><b>${e(p.full)}</b></figcaption></figure>`;
        return `<section class="sec">${head("Tân lang · Tân nương")}<div class="ch-fans">${img("flowers", M.sp, "fsp")}${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${head("Duyên lành")}<ol class="ch-st">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="fade-up" data-d="${i * 80}"><span class="y">${e(s.when)}</span><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</li>`).join("")}</ol></section>`,
      party: ({ e, H, d }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        return `<section class="sec ch-sd">${head(d.title || "Ngày lành tháng tốt", "Ngày trọng đại")}
          ${d.sd.envPhoto ? `<div class="envp" data-a="zoom-out">${H.ph(d.sd.envPhoto, "Ảnh cưới")}</div>` : ""}
          <div class="ch-card" data-a="flip"><p class="dw">${e(p.dow)}</p><p class="dd">${p.d}</p><p class="mo">THÁNG ${p.m} · ${p.y}</p><p class="lunar">${e(U.lunarText(d.party.date))}</p></div>
          <p class="when">${e(m.title || "Tiệc cưới")} · ${e(H.t(d, d.party.time))}</p>
          <div class="cal" data-a="fade-up"><p>Tháng ${p.mn} năm ${p.y}</p><div class="grid" id="grid"></div></div>
          <div class="btns" data-a="fade"><a class="btn" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div>
        </section>`;
      },
      venue: ({ e, H, d, o }) => {
        const places = d.events.filter(p => p.venue || p.address);
        if (!places.length) return "";
        return `<section class="sec">${head(places.length > 1 ? "Các buổi lễ" : "Địa điểm", "Kính mời")}<div class="ch-pl">${places.map((p, i) => { const src = p.showMap !== false ? H.embed(p, o) : ""; return `<article data-a="fade-up" data-d="${i * 120}">${i === 0 ? img("flowers", M.sp, "psp") : ""}
            <p class="bar">${e(p.title || "")}</p><div class="bd"><p class="tm">${e(H.t(d, p.time))} · ${e(H.dm(p.date))}</p>
            <p class="vn">${e(p.venue)}</p><p class="ad">${e(p.address)}</p>
            ${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? H.MAP : "")}
            ${p.map || p.address ? `<div class="btns"><a class="btn" href="${e(H.mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>` : ""}</div></article>`; }).join("")}</div></section>`;
      },
      album: W("album", "Khoảnh khắc", "Album cưới"),
      timeline: c => { const h = W("timeline", "Trình tự hôn lễ", "Lịch trình")(c); let k = 0; const keys = c.d.timeline.filter(r => (r[0] || r[1]) && c.H.icons[r[2]]).map(r => r[2]); return h.replace(/<em class="ic">[\s\S]*?<\/em>/g, () => { const n = ICON[keys[k++]]; return n ? `<em class="ic">${img("illustrations", "gold-" + n, "")}</em>` : ""; }); },
      dress: W("dress", "Trang phục", "Gợi ý"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "Lời chúc phúc", "Sổ lưu bút"),
      gift: W("gift", "Mừng cưới", "Gửi quà"),
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks"><div class="lt l" data-sway style="--so:50% 0">${LT()}</div><div class="lt r" data-sway style="--so:50% 0">${LT()}</div>${d.photos.foot ? `<div class="foot" data-a="zoom-out">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : ""}<div data-a="draw" data-t="1600">${A.xi({ c: "currentColor", sw: 4.5 })}</div><p data-a="words">${e(d.thanks)}</p><p class="sig" data-a="fade-up">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p></footer>`; }
    }
  });
  };
  VARIANTS.forEach(build);
})();
