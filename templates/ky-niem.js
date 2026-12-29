/* Mẫu: Hộp Kỷ Niệm — Scrapbook / Vintage / Hoa khô.
   Thiệp là một cuốn sổ kỷ niệm bìa kraft buộc dây gai. Mở thiệp: chạm nút buộc → dây tuột → bìa lật → bước vào trang sổ.
   Trong sổ: polaroid dán băng keo, tem răng cưa, dấu sáp, hoa khô line-art lắc nhẹ, vé mời có cuống xé, ghi chú viết tay.
   Nguyên lý học từ khảo sát thieponline.app (research/thieponline/06-selected-3.md). Mã và hình vẽ đều viết mới, tài nguyên từ assets/lib.js. */
(function () {
  const A = window.TXL;
  const BASE = {
    outer: "#cdb48f", bg: "#f4ecdd", bg2: "#ece1cc", ink: "#3b2a1e", soft: "#7a6450", accent: "#9c4a2b", "accent-ink": "#fbf4e8",
    gold: "#a07a4f", gold2: "#e6d3b3", hl: "#fbf4e8", block: "#c8a77e", "block-ink": "#3b2a1e", line: "rgba(59,42,30,.22)", line2: "#d6c4a5",
    ph1: "#e7d9c0", ph2: "#cdb896", radius: "3px", map0: "#ece1cc", kraft: "#c4a27a", kraft2: "#b08c62", sage: "#7f8f73", paper: "#fbf7ee",
    serif: '"Cormorant Garamond",Georgia,serif', sans: '"Be Vietnam Pro",system-ui,sans-serif', script: '"Dancing Script",cursive', mono: '"IBM Plex Mono",ui-monospace,monospace',
    x: { seal2: "#5c2412", kraftIn: "#d9c09b", spray: { stem: "#8a6e4f", plume: "#d6bd98", leaf: "#a7b098", leafEdge: "#7c8a6d", rose: "#c4877a", roseEdge: "#8a4f43", bud: "#b48a63" } },
    petals: "rgba(156,74,43,.45),rgba(160,122,79,.5),rgba(127,143,115,.45),rgba(217,194,160,.7)", confetti: "#9c4a2b,#c4a27a,#7f8f73,#fbf7ee"
  };
  const VARIANTS = [
    { id: "ky-niem", name: "Hộp Kỷ Niệm", color: "Kraft", im: { bundle: "dried-pink-bundle", wax: "gold", tapes: ["mustard", "sage", "pink"] } },
    { id: "ky-niem-hoa", name: "Hộp Kỷ Niệm · Hoa Màu Nước", color: "Kraft", badge: "Ảnh thật", pack: "hoa-kho-nau" },
    { id: "ky-niem-lam", name: "Hộp Kỷ Niệm · Xanh Lam", color: "Xanh lam", im: { bundle: "dried-blue-bundle", wax: "navy", tapes: ["mustard", "sage", "navy"], tint: 1 }, pal: {
      outer: "#c4ccd1", bg: "#f2f0ea", bg2: "#e6e8e4", ink: "#22303d", soft: "#5d6b78", accent: "#3f5d7d", "accent-ink": "#f4f6f7", gold: "#6f87a0", gold2: "#d3dde6",
      line: "rgba(34,48,61,.2)", line2: "#cdd4d8", ph1: "#dde3e6", ph2: "#b8c4cc", map0: "#e6e8e4", kraft: "#8da3b6", kraft2: "#6f879c", paper: "#fbfaf6",
      petals: "rgba(63,93,125,.4),rgba(111,135,160,.45),rgba(160,178,184,.5),rgba(201,211,219,.7)", confetti: "#3f5d7d,#8da3b6,#a0b2b8,#fbfaf6" },
      x: { seal2: "#24384d", kraftIn: "#a9b9c6", spray: { stem: "#6f7f8c", plume: "#c9d3db", leaf: "#9fb2b8", leafEdge: "#6d8189", rose: "#8ea3c4", roseEdge: "#4d6487", bud: "#7f95b3", flower: "#fbfaf6", edge: "#b9c5cf" } } },
    { id: "ky-niem-hong", name: "Hộp Kỷ Niệm · Hồng Đất", color: "Hồng đất", im: { bundle: "dried-pink-bundle", wax: "terracotta", tapes: ["mustard", "sage", "pink"], tint: 1 }, pal: {
      outer: "#d9bfb3", bg: "#f6ece6", bg2: "#efe0d8", ink: "#43292a", soft: "#80605c", accent: "#a9574f", "accent-ink": "#fbf3ef", gold: "#b38072", gold2: "#ecd3c9",
      line: "rgba(67,41,42,.2)", line2: "#e1cbc1", ph1: "#ecdbd2", ph2: "#d4b5a8", map0: "#efe0d8", kraft: "#c99f93", kraft2: "#b0857a", paper: "#fdf8f4",
      petals: "rgba(169,87,79,.4),rgba(201,159,147,.55),rgba(168,177,152,.45),rgba(236,211,201,.8)", confetti: "#a9574f,#c99f93,#a8b198,#fdf8f4" },
      x: { seal2: "#6b2a25", kraftIn: "#dcbcb1", spray: { stem: "#8a6a5f", plume: "#e3c6b9", leaf: "#aab39a", leafEdge: "#7c8a6d", rose: "#d38f86", roseEdge: "#94504a", bud: "#c58f84" } } }
  ];
  const build = v => {
  const P = Object.assign({}, BASE, v.pal || {});
  const X = Object.assign({}, BASE.x || {}, v.x || {});
  const ini = s => (String(s || "").trim().split(/\s+/).pop() || "?").charAt(0).toUpperCase();
  const K = v.pack || "";
  const M = v.im || {};
  const L = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  const img = (g, n, cls, extra = "") => `<img class="${cls}" src="${L(g, n)}" alt="" aria-hidden="true" loading="lazy"${extra}>`;
  const ICON = { rings: "rings", camera: "camera", cake: "cake", cheers: "cheers", dinner: "cheers", dance: "cheers", car: "car", music: "cheers" };
  const wax = (size) => `<img class="kn-wax" src="${L("decorations", "wax-" + M.wax)}" alt="" aria-hidden="true" style="width:${size}px">`;
  const spray = (seed, kinds, cls) => A.spray({ seed, kinds, cls, colors: X.spray });
  /* có bộ ảnh → dùng ảnh màu nước thật, không có → hoa vẽ bằng SVG */
  const deco = (key, seed, kinds, cls = "") => K ? A.pimg(K, key, cls) : img("flowers", key === "bo-hoa" ? M.bundle : "dried-neutral-spray", "kn-fl " + key + " " + cls);
  const sealImg = (size) => `<img class="tx-pk" src="${A.pk(K, "dau-sap")}" alt="" aria-hidden="true" style="width:${size}px">`;
  const tape = (rot, x, y, kind, w) => !K ? `<span class="kn-tp" style="left:${x};top:${y}"><img class="kn-wi" src="${L("decorations", "washi-" + M.tapes[kind || 0])}" alt="" aria-hidden="true" style="width:${w || 92}px;transform:translate(-50%,-50%) rotate(${rot}deg)"></span>` : `<span class="kn-tp" style="left:${x};top:${y}">${A.tape({ rot, w: w || 92, h: 26, c: kind === 1 ? "rgba(166,182,160,.82)" : kind === 2 ? "rgba(214,170,150,.8)" : "rgba(224,206,170,.85)", pat: kind === 1 ? A.tapePat.stripe("rgba(255,255,255,.35)") : kind === 2 ? A.tapePat.dot("rgba(255,255,255,.55)") : "" })}</span>`;
  /* tiêu đề: nhãn giấy dán băng keo */
  let n = 0;
  const head = (t, sub) => `<header class="kn-h" data-a="pin" style="--r:${(n++ % 2 ? 1.5 : -1.5)}deg"><span class="no" aria-hidden="true"></span><h2>${U.esc(t)}</h2>${sub ? `<small>${U.esc(sub)}</small>` : ""}</header>${K ? `<div class="kn-div" data-a="fade">${A.pimg(K, "day-hoa")}</div>` : ""}`;
  const W = (k, t, sub) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, head(t, sub)) : ""; };

  TX.add({
    id: v.id,
    name: v.name,
    desc: "Cuốn sổ kỷ niệm bìa kraft buộc dây gai: mở bìa ra là trang sổ dán polaroid, tem, băng keo, hoa khô và vé mời viết tay.",
    tags: ["Vintage", "Hoa", "Nhiều ảnh"],
    style: "vintage",
    color: v.color,
    badge: v.badge || "Mới",
    fonts: "family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Be+Vietnam+Pro:wght@300;400;500&family=Dancing+Script:wght@500;600&family=IBM+Plex+Mono:wght@400;500",
    palette: Object.fromEntries(Object.entries(P).filter(([k, x]) => typeof x === "string")),
    anim: { open: "book", ambient: "fall", gallery: "polaroid", burst: false, sprites: K ? A.petals(K) : undefined },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `${A.css}
body{background:${A.paper({ tone: P.outer, grain: .1, tint: "70,45,20", fibers: .05, vignette: 0 })};counter-reset:kn;font-weight:300}
.page{background:${K ? `radial-gradient(ellipse at 50% 40%,transparent 55%,rgba(90,60,30,.07)),url("${A.pk(K, "nen-giay")}") 0 0/320px` : A.paper({ tone: P.bg, grain: .07, tint: "90,60,30", vignette: .06 })};box-shadow:0 0 0 1px rgba(80,55,30,.12),0 30px 80px rgba(60,40,20,.35)}
.page::before{content:"";position:absolute;inset:0 0 auto;height:100%;background:repeating-linear-gradient(transparent 0 33px,rgba(120,150,170,.13) 33px 34px);pointer-events:none;-webkit-mask:linear-gradient(#000,transparent 900px);mask:linear-gradient(#000,transparent 900px)}
.mono{font-family:var(--mono);letter-spacing:.14em;text-transform:uppercase}
.sec{padding:60px 26px;overflow:clip}
.kn-tp{position:absolute;z-index:4;width:0;height:0}.kn-tp .tx-tape{left:calc(var(--tw) / -2);top:calc(var(--th) / -2)}
.btn{border-radius:2px;font:500 12.5px var(--mono);letter-spacing:.16em;text-transform:uppercase;border:1.5px solid var(--ink);color:var(--ink);min-height:46px;background:transparent}
.btn.solid{background:var(--ink);color:var(--paper);border-color:var(--ink)}
/* tiêu đề nhãn */
.kn-h{position:relative;display:inline-block;margin:0 auto 30px;padding:14px 26px 12px;background:var(--paper);box-shadow:0 1px 1px rgba(0,0,0,.08),0 8px 16px -10px rgba(60,40,20,.4);transform:rotate(var(--r))}
.kn-h::before,.kn-h::after{content:"";position:absolute;top:-10px;width:66px;height:22px;background:url('${L("decorations", "washi-" + ((M.tapes || [])[0] || "mustard"))}') center/100% 100% no-repeat;transform:rotate(-8deg);filter:drop-shadow(0 1px 1px rgba(60,40,20,.18))}
.kn-h::before{left:-18px}.kn-h::after{right:-18px;transform:rotate(9deg);background-image:url('${L("decorations", "washi-" + ((M.tapes || [])[2] || "sage"))}')}
.kn-h .no{display:block;font:500 10.5px var(--mono);letter-spacing:.3em;color:var(--accent)}
.kn-h .no::before{counter-increment:kn;content:"Trang " counter(kn,decimal-leading-zero)}
.kn-h h2{font:600 31px/1.15 var(--script);color:var(--ink);letter-spacing:0;text-transform:none}
.kn-h small{display:block;font:italic 400 15px var(--serif);color:var(--soft)}
/* ===== bìa: sổ kraft ===== */
.cover{position:fixed;inset:0;z-index:70;display:grid;place-items:center;align-content:center;gap:22px;padding:24px;text-align:center;background:${A.paper({ tone: P.outer, grain: .1, tint: "70,45,20", fibers: .05, vignette: .18 })}}
.cover.gone{display:none}
.cover{overflow:hidden;--mcn:linear-gradient(180deg,#b5613c,#8d4325);--mcc:#fff6ea;--mcp:#3f2c1c;--mcf:var(--serif);padding-bottom:14vh!important}.cover .bk-face{container-type:inline-size}.cover .bk-label .nm{font-size:min(38px,11cqw)}.cover .bk-label .k{font-size:min(10px,3.05cqw);white-space:nowrap}.cover .bk-label{padding:5.5cqw 3cqw 5cqw}.cover .bk-label .dt{font-size:min(12px,3.7cqw)}.cover .bk{z-index:2;width:min(84vw,384px,calc(60vh*.75))}
.bk-page{background:${A.paper({ tone: P.paper, grain: .07, tint: "90,60,30", vignette: .05 })};box-shadow:0 30px 60px -24px rgba(50,30,10,.6),inset 6px 0 12px -6px rgba(0,0,0,.25);display:grid;place-items:center;overflow:hidden}
.bk-page .pg{font:600 30px/1.25 var(--script);color:var(--ink);padding:20px}
.bk-anh{position:relative;width:min(48vw,196px);margin:0 auto 16px;padding:9px 9px 26px;background:#fff;box-shadow:0 12px 22px -12px rgba(50,30,10,.55);transform:rotate(-3deg)}.bk-anh .ph{aspect-ratio:.86;height:auto}
.bk-page .pg small{display:block;margin-top:8px;font:400 11px var(--mono);letter-spacing:.3em;color:var(--soft)}
.bk-face{background:${K ? A.paper({ tone: P.kraft, grain: .16, tint: "60,35,10", fibers: .09, vignette: .22 }) : `radial-gradient(ellipse at 50% 45%,transparent 50%,rgba(40,20,5,.28)),url('${L("backgrounds", "kraft-paper")}') center/cover,${P.kraft}`};${!K && M.tint ? "background-blend-mode:normal,luminosity,normal;" : ""}box-shadow:0 30px 60px -24px rgba(50,30,10,.7),inset -2px 0 0 rgba(255,255,255,.15);overflow:hidden}
.bk-face::before{content:"";position:absolute;left:0;top:0;bottom:0;width:22px;background:linear-gradient(90deg,rgba(40,25,10,.38),rgba(40,25,10,.08) 70%,rgba(255,255,255,.1));border-right:1px dashed rgba(255,240,220,.35)}
.bk-back{background:${A.paper({ tone: X.kraftIn, grain: .12, tint: "60,35,10", vignette: .2 })}}
.bk-label{position:absolute;left:16%;right:10%;top:9%;padding:20px 14px 18px;background:var(--paper);box-shadow:0 2px 3px rgba(0,0,0,.15);transform:rotate(-1.5deg)}
.bk-label::after{content:"";position:absolute;inset:6px;border:1px solid var(--line2)}
.bk-label .k{font:500 10px var(--mono);letter-spacing:.32em;color:var(--accent)}
.bk-label .nm{font:600 34px/1.1 var(--script);color:var(--ink);margin:8px 0 6px;overflow-wrap:anywhere}
.bk-label .nm em{display:block;font:italic 400 18px var(--serif);color:var(--soft)}
.bk-label .dt{font:400 12px var(--mono);letter-spacing:.24em;color:var(--soft)}
.bk-face .tx-spray{position:absolute;right:-10%;bottom:-6%;width:58%;opacity:.95}
.bk-face .kn-tp{z-index:5}
.bk-knot{position:absolute;left:50%;top:62.5%;z-index:4;width:76px;height:76px;margin:-38px 0 0 -38px;border:0;padding:0;background:none;filter:drop-shadow(0 6px 8px rgba(40,10,5,.35));animation:knP 2.4s ease-in-out infinite}
.bk-knot::after{content:"";position:absolute;inset:-8px;border-radius:50%;border:1.5px solid rgba(255,245,230,.8);animation:knR 2.4s ease-out infinite}
@keyframes knP{50%{transform:scale(1.06)}}@keyframes knR{0%{transform:scale(.8);opacity:.8}100%{transform:scale(1.5);opacity:0}}
.cover .hint{font:500 12.5px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:#5b4430;transition:opacity .4s}
.cover .guest{margin:0;color:#4a3626}.cover .guest b{color:var(--accent)}
.bk-untie .hint,.bk-untie .guest{opacity:0}
/* ===== hero: trang sổ ===== */
.hero{position:relative;padding:58px 22px 46px;text-align:center;overflow:clip}
.hero .mono.lb{font-size:11px;color:var(--accent)}
.kn-col{position:relative;height:min(118vw,540px);margin:18px -4px 6px}
.kn-col .tx-pola{position:absolute;margin:0}
.kn-col .p1{left:4%;top:4%;width:58%;z-index:2}
.kn-col .p2{right:3%;top:30%;width:50%;z-index:3}
.kn-col .tx-pola figcaption{position:absolute;left:0;right:0;bottom:4px;font:600 19px var(--script);color:var(--ink)}
.kn-col .sp{position:absolute;left:-14%;bottom:-6%;width:62%;z-index:1}
.kn-col .sp2{position:absolute;right:-10%;top:-8%;width:44%;z-index:1;transform:scaleX(-1) rotate(10deg)}
.kn-col .st{position:absolute;left:8%;bottom:2%;z-index:4;width:44%;--stamp-bg:#fbf6ea}
.kn-col .st .tx-stamp{padding:16px 10px 14px;box-shadow:none;filter:drop-shadow(0 4px 6px rgba(60,40,20,.25));text-align:center}
.kn-col .st .tx-stamp::after{content:"";position:absolute;inset:11px;border:1px solid var(--accent);opacity:.5}
.kn-col .st .d{font:500 50px/1 var(--serif);color:var(--accent)}
.kn-col .st .s{font:500 10px var(--mono);letter-spacing:.2em;color:var(--ink)}
.kn-col .sl{position:absolute;left:52%;top:3%;z-index:5}
.kn-names{margin-top:24px;font:600 clamp(44px,13vw,58px)/1.02 var(--script);color:var(--ink);overflow-wrap:anywhere}
.kn-names em{display:block;margin:2px 0;font:italic 400 24px var(--serif);color:var(--accent)}
.hero .kn-dt{margin-top:14px;font:500 13px var(--mono);letter-spacing:.3em;color:var(--soft)}
.hero .lun{margin-top:4px;font:italic 400 17px var(--serif);color:var(--soft)}
.count{display:flex;justify-content:center;gap:10px;margin:24px auto 0;max-width:330px}
.count div{flex:1;padding:10px 0 8px;background:var(--paper);box-shadow:0 1px 2px rgba(0,0,0,.1);transform:rotate(var(--r,0deg))}
.count div:nth-child(1){--r:-2deg}.count div:nth-child(2){--r:1.5deg}.count div:nth-child(3){--r:-1deg}.count div:nth-child(4){--r:2deg}
.count b{display:block;font:500 26px/1 var(--serif);color:var(--ink)}
.count span{font:400 9.5px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--soft)}
/* ghi chú */
.s-note{padding:26px 34px 10px}
.kn-slip{position:relative;padding:28px 22px 24px;background:var(--paper);box-shadow:0 1px 2px rgba(0,0,0,.08),0 12px 24px -14px rgba(60,40,20,.45);transform:rotate(-1.2deg);background-image:repeating-linear-gradient(transparent 0 31px,rgba(156,74,43,.14) 31px 32px)}
.kn-slip p{font:500 23px/32px var(--script);color:var(--ink)}
/* lời mời */
.kn-fam{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;text-align:center}
.kn-fam>div{position:relative;padding:20px 10px 16px;background:var(--paper);box-shadow:0 1px 2px rgba(0,0,0,.1),0 10px 18px -12px rgba(60,40,20,.4)}
.kn-fam>div:first-child{transform:rotate(-1.6deg)}.kn-fam>div:last-child{transform:rotate(1.4deg)}
.kn-fam small{display:block;font:500 10px var(--mono);letter-spacing:.24em;color:var(--accent);margin-bottom:8px}
.kn-fam b{display:block;font:500 17px/1.35 var(--serif)}
.kn-fam em{display:block;font-style:normal;font-size:12.5px;color:var(--soft);margin-top:6px}
.kn-ann{margin:30px auto 0;max-width:30ch;font:italic 400 18px/1.6 var(--serif);color:var(--soft)}
.kn-who{margin-top:20px;font:600 clamp(36px,11vw,44px)/1.1 var(--script);color:var(--ink)}
.kn-role{font:400 10.5px var(--mono);letter-spacing:.26em;text-transform:uppercase;color:var(--soft);margin-top:4px}
.kn-amp{font:italic 400 30px var(--serif);color:var(--accent);margin:10px 0 0}
.s-inv .tx-spray{position:absolute;width:150px;right:-30px;bottom:-10px;opacity:.9}
/* cô dâu chú rể */
.kn-duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px}
.kn-duo figure{position:relative;margin:0}.kn-duo figure:nth-child(2){margin-top:40px}
.kn-duo .ph{aspect-ratio:.8!important}
.kn-duo figcaption{position:absolute;left:0;right:0;bottom:2px;font:600 18px var(--script);color:var(--ink)}
.kn-duo .who{margin-top:14px;font:500 17px/1.3 var(--serif)}
.kn-duo .who small{display:block;font:400 10px var(--mono);letter-spacing:.22em;color:var(--accent)}
/* chuyện tình: trang nhật ký */
.kn-diary{list-style:none;margin:0;padding:0;display:grid;gap:22px;text-align:left}
.kn-diary li{position:relative;padding:22px 20px 18px;background:var(--paper);box-shadow:0 1px 2px rgba(0,0,0,.08),0 12px 20px -14px rgba(60,40,20,.4);transform:rotate(var(--r))}
.kn-diary .y{display:inline-block;padding:3px 9px;border:1.5px solid var(--accent);color:var(--accent);font:500 11px var(--mono);letter-spacing:.18em;transform:rotate(-3deg)}
.kn-diary b{display:block;margin-top:10px;font:600 24px/1.2 var(--script);color:var(--ink)}
.kn-diary p{margin-top:6px;font:400 16px/1.55 var(--serif);color:var(--soft)}
/* ngày cưới: tờ lịch xé */
.kn-tear{position:relative;max-width:300px;margin:0 auto;background:var(--paper);box-shadow:0 2px 3px rgba(0,0,0,.1),0 18px 30px -16px rgba(60,40,20,.5);transform:rotate(-1deg)}
.kn-tear .top{height:44px;background:var(--accent);position:relative;display:flex;justify-content:space-between;align-items:center;padding:0 16px}
.kn-tear .top i{width:12px;height:12px;border-radius:50%;background:var(--bg);box-shadow:inset 0 2px 2px rgba(0,0,0,.35)}
.kn-tear .top span{position:absolute;inset:0;display:grid;place-items:center;font:500 12px var(--mono);letter-spacing:.3em;color:var(--accent-ink)}
.kn-tear .dd{font:500 120px/1 var(--serif);color:var(--ink);padding:16px 0 0}
.kn-tear .dw{font:500 13px var(--mono);letter-spacing:.28em;text-transform:uppercase;color:var(--accent)}
.kn-tear .ln{padding:6px 0 20px;font:italic 400 16px var(--serif);color:var(--soft)}
.kn-tear .edge{height:12px;background:radial-gradient(circle at 6px 0,transparent 5px,var(--paper) 5.5px) 0 0/12px 12px repeat-x;transform:translateY(11px);position:absolute;left:0;right:0;bottom:0}
.s-sd .when{margin-top:34px;font:500 12px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--soft)}
.cal{margin:22px auto 0;max-width:330px;background:var(--paper);padding:16px 12px;box-shadow:0 1px 2px rgba(0,0,0,.08);transform:rotate(.8deg)}
.cal p{font:600 22px var(--script);color:var(--ink)}
.grid .h{color:var(--accent);font:500 10.5px var(--mono)}
.grid span{font-family:var(--serif);font-size:16px}
.grid .wd{color:var(--paper)}.grid .wd svg{color:var(--accent)}
/* vé mời */
.kn-tix{display:grid;gap:26px}
.kn-tk{position:relative;display:grid;grid-template-columns:64px minmax(0,1fr);background:var(--paper);box-shadow:0 2px 3px rgba(0,0,0,.08),0 14px 24px -14px rgba(60,40,20,.45);text-align:left}
.kn-tk:nth-child(odd){transform:rotate(-.8deg)}.kn-tk:nth-child(even){transform:rotate(.8deg)}
.kn-tk .stub{display:grid;place-items:center;background:var(--accent);color:var(--accent-ink);border-right:2px dashed var(--paper);position:relative}
.kn-tk .stub span{writing-mode:vertical-rl;transform:rotate(180deg);font:500 11px var(--mono);letter-spacing:.3em}
.kn-tk .bd{padding:20px 18px 18px}
.kn-tk .tt{font:600 26px/1.15 var(--script);color:var(--ink)}
.kn-tk .tm{margin:6px 0 10px;font:500 12px var(--mono);letter-spacing:.16em;color:var(--accent)}
.kn-tk .vn{font:600 18px var(--serif)}.kn-tk .ad{font-size:14px;color:var(--soft)}
.kn-tk .gmap,.kn-tk .map{margin:12px 0 0;border-radius:2px;max-width:none;filter:sepia(.25)}
.kn-tk .btns{margin-top:12px;justify-content:flex-start}
/* album polaroid (mặc định) */
.g-pola{gap:18px 14px}.g-pola .gp{background:#fdfbf6;padding:8px 8px 28px;box-shadow:0 1px 1px rgba(0,0,0,.12),0 10px 22px -8px rgba(50,30,10,.35);border-radius:0}
.g-pola .gp .ph{border-radius:0}
.slide .ph,.g-grid .gi .ph{border-radius:2px}
/* phần chung */
.tl::before,.tl .fill{left:66px}.tl b{font:500 13px var(--mono);color:var(--accent)}.tl .dot{border-color:var(--accent);background:var(--paper)}.tl .fill{background:var(--accent)}.tl .ic{color:var(--accent)}.tl span{font-family:var(--serif);font-size:17px}
.sw span{border-radius:50%;box-shadow:0 0 0 4px var(--paper),0 3px 8px rgba(0,0,0,.2)}
.s-book{background:transparent}.wish{background:var(--paper);border:0;box-shadow:0 1px 2px rgba(0,0,0,.08);border-radius:0}.wish b{font:600 19px var(--script);color:var(--accent)}
.s-rsvp .sheet{background:var(--paper);border-radius:0;box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 30px -18px rgba(60,40,20,.5)}
.sheet h3{font:600 30px var(--script);color:var(--ink)}
.box .base,.box .lid{background:var(--accent)}.box .rib{background:var(--gold2)}
.thanks{position:relative;padding:60px 30px 120px;overflow:clip}
.thanks p{font:italic 400 20px/1.6 var(--serif);color:var(--soft)}
.thanks .sig{margin-top:10px;font:600 46px/1.2 var(--script);color:var(--ink)}
.thanks .end{display:inline-block;white-space:nowrap;margin-top:26px;padding:6px 14px;border:1.5px solid var(--accent);color:var(--accent);font:500 11px var(--mono);letter-spacing:.3em;transform:rotate(-4deg)}
.thanks .tx-spray{position:absolute;width:190px;left:-40px;bottom:30px;opacity:.85}
.foot{max-width:260px;margin:0 auto 26px;background:#fdfbf6;padding:9px 9px 34px;box-shadow:0 10px 24px -8px rgba(50,30,10,.4);transform:rotate(2deg)}
.foot .ph{aspect-ratio:1}

/* ===== bộ ảnh màu nước (variant có pack) ===== */
.kn-div{width:78%;max-width:300px;margin:-14px auto 24px;opacity:.95}
.kn-wr{position:relative;width:92%;max-width:360px;margin:6px auto -88%;aspect-ratio:1;pointer-events:none}
.kn-names.in-wr{position:relative;display:flex;flex-direction:column;justify-content:center;min-height:min(84vw,330px);margin-top:0;padding:0 14% 16% 30%;font-size:clamp(30px,8.6vw,38px);line-height:1.05}
.kn-bow{position:absolute;left:-34px;top:-30px;width:118px;transform:rotate(-24deg);z-index:3;filter:drop-shadow(0 3px 3px rgba(60,30,10,.25))}
.tl .ic{width:40px;height:40px;place-items:center}.tl .ic .tx-ico{width:40px;height:40px;object-fit:contain}
.kn-wi{position:absolute;left:0;top:0;max-width:none;height:auto;opacity:.92;filter:drop-shadow(0 1px 1px rgba(60,40,20,.2))}
.kn-wax{display:block;height:auto;filter:drop-shadow(0 4px 6px rgba(50,25,10,.35))}
img.kn-fl{display:block;width:100%;height:auto;filter:drop-shadow(0 4px 6px rgba(60,40,20,.22))}
${K ? "" : `.box{width:170px;height:186px;background:url('${L("decorations", "kraft-gift")}') center 4px/contain no-repeat}.box .base,.box .lid,.box .rib,.box .bow{display:none}.box .shadow{left:32px;right:32px}`}
.kn-gift img{display:block;width:100%;height:auto;filter:drop-shadow(0 8px 10px rgba(60,40,20,.25))}
.tl .ic img{width:40px;height:40px;object-fit:contain}
.kn-gift{width:46%;max-width:180px;margin:-6px auto 6px;transform:rotate(var(--r))}
.thanks .tx-pk.tk-end{position:absolute;width:96px;left:6px;bottom:20px;opacity:.95}
.bk-face .tx-pk.bkf{position:absolute;right:-10%;bottom:-8%;width:74%}
.bk-face img.kn-fl.bkf{position:absolute;left:auto;right:-14%;bottom:4%;width:86%;transform:rotate(-14deg)}
${K ? `.kn-col .sp{left:-8%;bottom:6%;width:42%}.kn-col .sp2{right:-8%;top:-6%;width:50%;transform:scaleX(-1) rotate(6deg)}.s-inv .tx-pk{position:absolute;width:160px;right:-48px;bottom:-56px;opacity:.95}.s-inv{padding-bottom:90px}.hero{padding-bottom:40px}` : ""}
.music{background:var(--accent)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.wish{color:var(--ink)}.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.kn-duo .who{color:var(--ink);opacity:1}
.s-book{${TXL.nen("rgba(255,253,247,.0)","van-giay",0)};background:none}`,
    cover: ({ e, H, d, o, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover">
        <div class="bk">
          <div class="bk-page"><div class="pg"><figure class="bk-anh">${H.ph(d.photos.cover || o.demoPhotos[0] || "", "Ảnh cưới")}${tape(-8, "50%", "0", 0)}</figure>Những trang<br>của chúng mình</div></div>
          <div class="bk-cover"><div class="bk-face">
              <div class="bk-label"><p class="k">SỔ KỶ NIỆM NGÀY CƯỚI</p><p class="nm">${e(a.short)}<em>và</em>${e(b.short)}</p><p class="dt">${p.d} . ${p.m} . ${p.y}</p></div>
              ${deco("goc-duoi", 11, ["pampas", "leaf", "baby", "pampas", "rose", "sprig"], "bkf")}
              ${tape(-35, "14%", "8%", 1, 70)}
            </div><div class="bk-back"></div></div>
          ${A.twine()}
          <span class="bk-knot">${K ? sealImg(80) : wax(84)}</span>
        </div>
        <div class="mc-khung truoc">${A.mc.vat("nhoe/hoa-kho", "width:min(74vw,350px);left:-38%;bottom:-9vh", "-160px 100px")}${A.mc.vat("nhoe/hong-champagne", "width:min(74vw,350px);right:-38%;top:-8vh", "150px -90px")}</div>
        ${A.mc.nut("Mở sổ", guestLine)}
      </div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const p1 = d.photos.cover || o.demoPhotos[0] || "", p2 = (d.photos.album || [])[0] || o.demoPhotos[1] || "";
      n = 0;
      return `<section class="hero">
        <p class="mono lb" data-a="fade">${e(d.title || "Save the date")}</p>
        <div class="kn-col">
          <div class="sp" data-a="fade" data-d="900"><div data-sway style="--sa:2.5deg">${deco("bo-hoa", 21, ["leaf", "pampas", "baby", "rose", "pampas", "sprig", "baby"])}</div></div>
          <div class="sp2" data-a="fade" data-d="1100"><div data-sway style="--sa:2deg">${deco("goc-tren", 5, ["pampas", "baby", "leaf", "pampas"])}</div></div>
          <figure class="tx-pola p1" style="--r:-6deg" data-a="drop">${H.ph(p1, "Ảnh cưới")}${tape(-8, "50%", "0", 0)}<figcaption>chúng mình</figcaption></figure>
          <figure class="tx-pola p2" style="--r:5deg" data-a="drop" data-d="350">${H.ph(p2, "Ảnh cưới")}${tape(12, "78%", "2%", 1, 80)}</figure>
          <div class="st" data-a="pin" data-d="800" style="--r:-7deg"><div class="tx-stamp" style="transform:rotate(-7deg)"><p class="s">${e(p.dow)}</p><p class="d">${p.d}</p><p class="s">THÁNG ${p.m} · ${p.y}</p></div></div>
          <div class="sl" data-a="pin" data-d="1200" style="--r:10deg">${K ? sealImg(66) : wax(66)}</div>
        </div>
        ${K ? `<div class="kn-wr" data-a="zoom-in" data-t="1400">${A.pimg(K, "vong-hoa")}</div>` : ""}<h1 class="kn-names${K ? " in-wr" : ""}"><span data-a="fade-up" data-d="200">${e(a.short)}</span><em data-a="fade" data-d="400">&amp;</em><span data-a="fade-up" data-d="500">${e(b.short)}</span></h1>
        <p class="kn-dt" data-a="fade">${p.d} . ${p.m} . ${p.y}</p>
        <p class="lun" data-a="fade">${e(U.lunarText(d.party.date))}</p>
        <div data-a="fade-up">${H.count()}</div>
      </section>`;
    },
    sections: {
      note: ({ e, d }) => `<section class="sec s-note"><div class="kn-slip" data-a="pin" style="--r:-1.2deg">${tape(-4, "50%", "0", 2, 84)}<p>${e(d.coverNote).replace(/\n/g, "<br>")}</p></div></section>`,
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d);
        const fam = p => `<div data-a="drop">${tape(0, "50%", "0", p === d.groom ? 1 : 0, 56)}<small>${p === d.groom ? "NHÀ TRAI" : "NHÀ GÁI"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec s-inv">${head("Lời mời", "trân trọng báo tin vui")}
          ${d.show.family ? `<div class="kn-fam" data-stagger="180">${fam(a)}${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="kn-ann" data-a="fade">${e(d.intro).replace(/\n/g, "<br>")}</p>` : ""}
          <p class="kn-who" data-a="fade-up">${e(a.full)}</p><p class="kn-role">${e(a.role)}</p>
          <p class="kn-amp" data-a="zoom-in">&amp;</p>
          <p class="kn-who" data-a="fade-up">${e(b.full)}</p><p class="kn-role">${e(b.role)}</p>
          <div data-sway style="--so:100% 100%">${deco("goc-duoi", 33, ["baby", "leaf", "pampas"])}</div>
        </section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure data-a="drop" data-d="${i * 250}"><div class="tx-pola" style="--r:${i ? 3 : -3}deg">${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}<figcaption>${p === d.groom ? "chú rể" : "cô dâu"}</figcaption>${tape(i ? 6 : -6, "50%", "0", i ? 2 : 1, 70)}</div><p class="who"><small>${p === d.groom ? "CHÚ RỂ" : "CÔ DÂU"}</small>${e(p.full)}</p></figure>`;
        return `<section class="sec">${head("Hai đứa mình")}<div class="kn-duo">${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${head("Nhật ký tình yêu")}<ol class="kn-diary">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="drop" style="--r:${[-1.5, 1.2, -.8, 1.6][i % 4]}deg">${tape([-6, 5, -3, 7][i % 4], i % 2 ? "82%" : "18%", "0", i % 3, 64)}<span class="y">${e(s.when)}</span><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</li>`).join("")}</ol></section>`,
      party: ({ e, H, d }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        return `<section class="sec s-sd">${head(d.title || "Ngày trọng đại", "đánh dấu vào lịch nhé")}
          ${d.sd.envPhoto ? `<div class="tx-pola" style="--r:-2deg;max-width:300px;margin:0 auto 30px" data-a="drop">${H.ph(d.sd.envPhoto, "Ảnh cưới")}</div>` : ""}
          <div class="kn-tear" data-a="flip">${K ? `<span class="kn-bow">${A.pimg(K, "no")}</span>` : ""}<div class="top"><i></i><i></i><span>THÁNG ${p.m} · ${p.y}</span></div><p class="dd">${p.d}</p><p class="dw">${e(p.dow)}</p><p class="ln">${e(U.lunarText(d.party.date))}</p><span class="edge"></span></div>
          <p class="when">${e(m.title || "Tiệc cưới")} · ${e(H.t(d, d.party.time))}</p>
          <div class="cal" data-a="fade-up"${d.sd.calBg ? ` style="background:linear-gradient(rgba(251,247,238,.86),rgba(251,247,238,.86)),url('${e(d.sd.calBg)}') center/cover"` : ""}><p>Tháng ${p.mn} năm ${p.y}</p><div class="grid" id="grid"></div></div>
          <div class="btns" data-a="fade"><a class="btn" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div>
        </section>`;
      },
      venue: ({ e, H, d, o }) => {
        const places = d.events.filter(p => p.venue || p.address);
        if (!places.length) return "";
        return `<section class="sec">${head(places.length > 1 ? "Vé mời dự lễ" : "Địa điểm", "mang theo vé này đến nhé")}<div class="kn-tix">${places.map((p, i) => { const src = p.showMap !== false ? H.embed(p, o) : ""; return `<article class="kn-tk" data-a="fade-up" data-d="${i * 120}">
            <div class="stub"><span>VÉ MỜI · Nº ${String(i + 1).padStart(2, "0")}</span></div>
            <div class="bd"><p class="tt">${e(p.title || "")}</p><p class="tm">${e(H.t(d, p.time))} · ${e(H.dm(p.date))}</p>
            <p class="vn">${e(p.venue)}</p><p class="ad">${e(p.address)}</p>
            ${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? H.MAP : "")}
            ${p.map || p.address ? `<div class="btns"><a class="btn" href="${e(H.mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>` : ""}</div></article>`; }).join("")}</div></section>`;
      },
      album: W("album", "Những tấm hình", "chạm vào ảnh để xem lớn"),
      timeline: c => { if (K) return A.packIcons(K, W("timeline", "Lịch trình")(c), c.H.icons); const h = W("timeline", "Lịch trình")(c); let k = 0; const keys = c.d.timeline.filter(r => (r[0] || r[1]) && c.H.icons[r[2]]).map(r => r[2]); return h.replace(/<em class="ic">[\s\S]*?<\/em>/g, () => { const n = ICON[keys[k++]]; return n ? `<em class="ic">${img("illustrations", "ivory-" + n, "tx-ico")}</em>` : ""; }); },
      dress: W("dress", "Trang phục", "gợi ý màu cho bạn"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "Lưu bút", "để lại vài dòng cho tụi mình"),
      gift: c => { const h = W("gift", "Hộp mừng cưới")(c); return K && h ? h.replace(/<\/header>/, `</header><div class="kn-gift" data-a="drop" style="--r:-4deg">${A.pimg(K, "hop-qua")}</div>`) : h; },
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks">${d.photos.foot ? `<div class="foot" data-a="drop" style="--r:2deg">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : ""}<p data-a="words">${e(d.thanks)}</p><p class="sig" data-a="fade-up">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p><p class="end" data-a="pin" style="--r:-4deg">HẾT · CẢM ƠN</p><div data-sway>${deco("canh-doc", 44, ["pampas", "leaf", "baby", "rose"], "tk-end")}</div></footer>`; }
    }
  });
  };
  VARIANTS.forEach(build);
})();
