/* Mẫu: Thước Phim — hiện đại, điện ảnh, nhiều chuyển động.
   Mở thiệp: poster phim, bấm "Chiếu" → đếm ngược 3-2-1 có kim quét, chớp trắng, cửa chớp mở trên dưới.
   Bố cục: ảnh tràn viền có Ken Burns và parallax, chữ khổng lồ hoà trộn với ảnh, dải chữ chạy ngang,
   section "Save the date" dính khi cuộn (số ngày phóng to theo tiến độ), cảnh phim đánh số, lịch chiếu, album dải phim, thanh tiến độ đỏ.
   Ý tưởng tham khảo: Parallax ấm áp, Overlay magazine, Parallax lãng mạn. Mã viết mới. */
(function () {
  const holes = `<i class="holes" aria-hidden="true"></i>`;
  const head = (n, t) => `<header class="fh"><span class="sc" data-a="fade">${U.esc(n)}</span><h2 data-a="mask-up">${U.esc(t)}</h2></header>`;
  const W = (k, n, t) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, head(n, t)) : ""; };
  const pad = n => String(n).padStart(2, "0");

  TX.add({
    id: "thuoc-phim",
    name: "Thước Phim",
    desc: "Hiện đại như một bộ phim: mở bằng đếm ngược 3-2-1 và cửa chớp, ảnh tràn viền có parallax, chữ khổng lồ, section dính khi cuộn, album dạng dải phim.",
    demo: ["tp-1", "tp-2", "tp-3", "09", "tp-1", "tp-2", "tp-3", "09", "tp-1", "10", "tp-3", "tp-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Hiện đại", "Điện ảnh", "Nền tối"],
    style: "hien-dai",
    color: "Đen",
    badge: "Mới",
    fonts: "family=Anton&family=Playfair+Display:ital,wght@0,400;0,600;1,400;1,500&family=Inter:wght@300;400;500;600",
    palette: {
      outer: "#0b0a0b", bg: "#121112", bg2: "#1c1a1b", ink: "#f2ede6", soft: "#a39a91", accent: "#e2463b", "accent-ink": "#fff",
      gold: "#e9d8bd", gold2: "#e9d8bd", hl: "#e9d8bd", block: "#1c1a1b", "block-ink": "#f2ede6", line: "rgba(242,237,230,.16)", line2: "rgba(242,237,230,.18)",
      ph1: "#2a2627", ph2: "#1a1718", radius: "0px", map0: "#2a2627",
      serif: '"Playfair Display",Georgia,serif', sans: '"Inter",system-ui,sans-serif', script: '"Playfair Display",Georgia,serif', display: '"Anton",Impact,sans-serif',
      petals: "rgba(233,216,189,.75),rgba(255,255,255,.6)", confetti: "#e2463b,#e9d8bd,#ffffff"
    },
    anim: { open: "film", ambient: "dust", gallery: "strip", burst: false },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `${TXL.mc.css}
body{font-weight:300}
.page{box-shadow:0 0 120px rgba(0,0,0,.8);overflow:clip}
[data-progress]{background:var(--accent)}
.sec{padding:76px 26px;text-align:left}
.fh{margin-bottom:28px}
.fh .sc{display:block;font:500 11px var(--sans);letter-spacing:.34em;color:var(--accent)}
.fh h2,.sec>h2{font:400 clamp(44px,13vw,60px)/1.08 var(--display);text-transform:uppercase;letter-spacing:.01em;color:var(--ink);margin-top:8px}
.btn{border-radius:0;font:600 12.5px var(--sans);letter-spacing:.2em;text-transform:uppercase;border-color:var(--ink);color:var(--ink)}
.btn.solid{background:var(--accent);border-color:var(--accent);color:#fff}
/* bìa: poster + phim */
.cover{position:fixed;inset:0;z-index:70;background:transparent;color:var(--ink)}
.cover.gone{display:none}
.shut{background:#0d0c0d}
.shut::before{content:"";position:absolute;inset:0 0 0 0;background:repeating-linear-gradient(90deg,transparent 0 30px,rgba(255,255,255,.025) 30px 31px)}
.poster{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:7vh 26px 8vh;text-align:center;transition:opacity .35s}
.cover{--mcn:linear-gradient(180deg,#e2463b,#a92820);--mcc:#fff6ea;--mcv:rgba(255,220,200,.35);--mcp:#f3e6cf;--mcb:rgba(0,0,0,.7);--mcf:var(--sans)}
/* áp phích: ảnh phủ kín, hạ sáng, tia máy chiếu từ góc trên, hai dải lỗ phim */
.poster{justify-content:flex-start;padding:5vh 34px 0}.poster>*{position:relative;z-index:2}.poster .pt-anh{position:absolute;inset:0;z-index:0}.poster .pt-anh .ph{position:absolute;inset:0;height:100%;aspect-ratio:auto}.poster .pt-anh img{filter:grayscale(.85) contrast(1.06) brightness(.82) sepia(.18)}
.poster .pt-anh::after{content:"";position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,222,170,.34),rgba(255,214,160,.08) 34%,transparent 52%),linear-gradient(180deg,rgba(13,12,13,.62),transparent 24%,rgba(13,12,13,.12) 40%,rgba(13,12,13,.86) 68%,#0d0c0d 88%)}
.poster .pt-lo{position:absolute;z-index:1;top:0;bottom:0;width:22px;background:#0b0a0b url("assets/lib/img/rap/lo.webp") center top/22px auto repeat-y}.poster .pt-lo.l{left:0}.poster .pt-lo.r{right:0}
.poster .top{color:#efe2cb}.poster>div:not(.pt-anh):not(.mc-nut){position:absolute;left:34px;right:34px;bottom:calc(max(11vh,64px) + 78px)}.poster .mc-nut.mc-nut{position:absolute;left:0;right:0;z-index:3}.poster>div:not(.pt-anh):has(+.co-khach){bottom:calc(max(5vh,24px) + 146px)!important}.poster h1{font-size:clamp(42px,min(16.5vw,9.4vh),88px);text-shadow:0 4px 24px rgba(0,0,0,.6)}.poster h1 em{margin:2px 0}
@media (min-width:700px){.poster .pt-anh,.poster .pt-lo.l{left:max(0px,calc(50% - 260px))}.poster .pt-anh,.poster .pt-lo.r{right:max(0px,calc(50% - 260px))}}
.film-flash{background:#cdbfa8}
.film-on .poster,.film-flashing .poster,.film-open .poster{opacity:0;pointer-events:none}
.poster .top{font:500 11px var(--sans);letter-spacing:.4em;color:var(--soft)}
.poster h1{font:400 clamp(56px,18vw,96px)/.9 var(--display);text-transform:uppercase;letter-spacing:.01em;overflow-wrap:anywhere}
.poster h1 em{display:block;font:italic 400 26px var(--serif);text-transform:none;color:var(--accent);margin:8px 0}
.poster .meta{margin-top:14px;font:500 12px var(--sans);letter-spacing:.3em;color:var(--gold)}
.poster .play{margin:18px auto 0;display:inline-flex;align-items:center;gap:12px;min-height:52px;padding:0 26px;border:1px solid var(--ink);background:transparent;color:var(--ink);font:600 13px var(--sans);letter-spacing:.24em;text-transform:uppercase}
.poster .play::before{content:"";width:0;height:0;border-left:11px solid var(--accent);border-top:7px solid transparent;border-bottom:7px solid transparent}
.poster .guest{color:var(--soft)}.poster .guest b{color:var(--gold)}
.poster .rate{display:inline-block;margin-top:14px;border:1px solid var(--soft);padding:3px 8px;font:500 10px var(--sans);letter-spacing:.2em;color:var(--soft)}
.film-count{color:var(--ink);background:radial-gradient(circle,#2b2829,#0d0c0d 70%)}
.film-count svg{color:var(--soft)}
.film-count b{color:var(--ink)}
/* hero */
.hero{position:relative;height:100svh;min-height:560px;overflow:hidden;color:#fff}
.hero .bgw{position:absolute;inset:0 0 -16%}
.hero .bgw .ph{height:100%;animation:fp-kb 9s ease-out both}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45),transparent 30%,transparent 55%,rgba(0,0,0,.75))}
@keyframes fp-kb{from{transform:scale(1.14)}to{transform:scale(1)}}
.hero .cr{position:absolute;z-index:2;top:22px;left:20px;right:20px;display:flex;justify-content:space-between;font:500 11px var(--sans);letter-spacing:.3em;text-transform:uppercase}
.hero .cr span{max-width:46%}
.hero .fv{position:absolute;z-index:2;left:0;right:0;bottom:84px;text-align:center;font:400 clamp(86px,27vw,124px)/.85 var(--display);letter-spacing:-.01em;mix-blend-mode:difference;color:#fff}
.hero .bt{position:absolute;z-index:2;left:20px;right:20px;bottom:26px;display:flex;justify-content:space-between;align-items:flex-end;font:500 12px var(--sans);letter-spacing:.26em}
.hero .bt i{font:italic 400 20px var(--serif);letter-spacing:0}
.mq{overflow:hidden;border-block:1px solid var(--line);padding:14px 0;background:var(--bg2)}
.mq div{display:flex;width:max-content;animation:fp-mq 26s linear infinite}
.mq span{font:400 26px var(--display);letter-spacing:.04em;text-transform:uppercase;padding-right:28px;white-space:nowrap}
.mq span b{color:var(--accent);font-weight:400;padding-right:28px}
@keyframes fp-mq{to{transform:translateX(-50%)}}
.s-note{padding:70px 26px 30px}.note{font:italic 400 clamp(24px,7vw,30px)/1.35 var(--serif);color:var(--ink)}
/* lời mời */
.fp-info .fam{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;border-top:1px solid var(--line);padding-top:18px}
.fp-info small{display:block;font:500 10.5px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--accent);margin-bottom:6px}
.fp-info .fam b{display:block;font:400 15px/1.45 var(--sans);color:var(--ink)}
.fp-info .fam em{display:block;font-style:normal;font-size:12.5px;color:var(--soft);margin-top:4px}
.fp-info .ann{margin-top:34px;font:500 12px/1.8 var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--soft)}
.fp-info .who{margin-top:16px;font:400 clamp(46px,14vw,64px)/1.08 var(--display);text-transform:uppercase;overflow-wrap:anywhere}
.fp-info .role{font:italic 400 18px var(--serif);color:var(--gold);margin-top:6px}
.fp-info .x{font:italic 400 34px var(--serif);color:var(--accent);margin:12px 0 4px}
/* hai nhân vật */
.cast{position:relative;height:560px}
.cast figure{position:absolute;margin:0;width:62%}
.cast figure:nth-child(1){left:0;top:0}.cast figure:nth-child(2){right:0;top:200px}
.cast .ph{aspect-ratio:.72}
.cast figcaption{position:absolute;bottom:-26px;font:400 34px/1 var(--display);text-transform:uppercase;color:var(--ink)}
.cast figure:nth-child(1) figcaption{right:-18px;text-align:right}.cast figure:nth-child(2) figcaption{left:-18px}
.cast small{display:block;font:500 10px var(--sans);letter-spacing:.3em;color:var(--accent);margin-bottom:4px}
/* cảnh phim */
.scenes{list-style:none;margin:0;padding:0;counter-reset:sc}
.scenes li{display:grid;grid-template-columns:76px minmax(0,1fr);gap:16px;padding:20px 0;border-top:1px solid var(--line)}
.scenes .n{font:400 46px/1 var(--display);color:transparent;-webkit-text-stroke:1px var(--soft)}
.scenes .y{font:500 11px var(--sans);letter-spacing:.3em;color:var(--accent)}
.scenes b{display:block;font:italic 400 22px/1.2 var(--serif);margin-top:4px}
.scenes p{font-size:14.5px;color:var(--soft);margin-top:6px}
/* save the date dính */
.fp-sd{padding:0;height:190vh;position:relative}
.fp-sd .stk{position:sticky;top:0;height:100svh;overflow:hidden;display:grid;place-items:center;text-align:center}
.fp-sd .stk .bg{position:absolute;inset:0;opacity:calc(.15 + var(--p,1) * .3)}
.fp-sd .stk .bg .ph{height:100%;filter:grayscale(1) contrast(1.1)}
.fp-sd .in{position:relative;transform:scale(calc(.72 + var(--p,1) * .38))}
.fp-sd .lb{font:500 11px var(--sans);letter-spacing:.4em;color:var(--accent)}
.fp-sd .dd{font:400 clamp(130px,44vw,200px)/.85 var(--display);letter-spacing:-.02em}
.fp-sd .dd span{color:var(--accent)}
.fp-sd .yy{font:400 30px var(--display);letter-spacing:.3em;padding-left:.3em}
.fp-sd .lu{font:italic 400 17px var(--serif);color:var(--gold);margin-top:10px;opacity:var(--p,1)}
.fp-cal{padding:30px 26px 70px;text-align:center}
.fp-cal .when{font:500 12px var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--soft)}
.count{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:22px auto 0;max-width:360px;border:1px solid var(--line)}
.count div{padding:14px 0}.count div+div{border-left:1px solid var(--line)}
.count b{display:block;font:400 34px/1 var(--display)}.count span{font:500 9.5px var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--soft)}
.cal{background:var(--bg2);color:var(--ink);border-radius:0;margin-top:22px}
.cal p{font:400 26px var(--display);letter-spacing:.04em;color:var(--ink)}
.grid .h{color:var(--accent)}.grid .wd{color:#fff}.grid .wd svg{color:var(--accent)}
.envp{display:none}
/* lịch chiếu */
.show{border-top:1px solid var(--line)}
.show article{display:grid;grid-template-columns:96px minmax(0,1fr);gap:16px;padding:22px 0;border-bottom:1px solid var(--line)}
.show .tm{font:400 34px/1 var(--display)}.show .dt{display:block;font:500 11px var(--sans);letter-spacing:.2em;color:var(--soft);margin-top:6px}
.show .tt{font:500 11px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--accent)}
.show .vn{font:italic 400 22px/1.2 var(--serif);margin-top:4px}.show .ad{color:var(--soft);font-size:14px;margin-top:4px}
.show .gmap,.show .map{grid-column:1/-1;margin:4px 0 0;max-width:none;border-radius:0;filter:grayscale(.6) invert(.9) hue-rotate(180deg)}
.show .btns{justify-content:flex-start;margin-top:12px}
/* section chung trên nền tối */
.s-album{padding-inline:0}.s-album .fh{padding:0 26px}
.g-strip{margin:0;padding:30px 18% 30px;background:#0a090a;position:relative;gap:10px}
.g-strip::before,.g-strip::after{content:"";position:sticky;left:0}
.s-album .g-strip{background:#0a090a radial-gradient(circle,#2a2627 3px,transparent 3.5px) 0 8px/22px 22px repeat-x,#0a090a radial-gradient(circle,#2a2627 3px,transparent 3.5px) 0 calc(100% - 8px)/22px 22px repeat-x}
.gsi .ph{border-radius:0}
.tl::before{background:var(--line)}.tl .fill{background:var(--accent)}.tl .dot{background:var(--bg);border-color:var(--accent)}.tl b{font-family:var(--display);font-weight:400;color:var(--ink)}.tl .ic{color:var(--accent)}
.s-tl,.s-dress,.s-book,.s-gift{text-align:center}.s-tl .fh,.s-dress .fh,.s-book .fh,.s-gift .fh{text-align:left}
.s-dress{background:var(--bg2)}.sw span{box-shadow:0 0 0 3px var(--bg2),0 0 0 4px var(--line)}
.s-book{background:var(--bg2)}.wish{background:rgba(255,255,255,.04);border-color:var(--line)}.wish b{color:var(--gold);font-family:var(--serif);font-style:italic}
.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.box .base,.box .lid{background:var(--accent)}.hint{color:var(--soft)}
.sheet{background:#1c1a1b;color:var(--ink)}.sheet h3{font:400 34px var(--display);text-transform:uppercase;color:var(--ink)}
.sheet .bank{background:#fff;color:#222}
.seg span{border-color:var(--line)}
.s-rsvp{background:var(--bg2)}
.thanks{padding:90px 26px 130px;text-align:center}
.thanks .end{font:400 clamp(90px,30vw,140px)/.85 var(--display);letter-spacing:-.01em}
.thanks p{font:italic 400 20px/1.5 var(--serif);color:var(--soft);margin-top:24px}
.thanks .sig{font:500 12px var(--sans);letter-spacing:.34em;text-transform:uppercase;color:var(--gold);margin-top:24px}
.thanks .foot{max-width:none;margin:0 -26px 40px;aspect-ratio:1.2;border-radius:0}
.music{background:var(--accent)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.fh .sc{position:static;width:auto;height:auto;display:block}
.page{background:${TXL.paper({ tone: "#141213", grain: .1, tint: "150,135,120", vignette: 0 })}}.sec{padding-block:62px}
.ph img{filter:sepia(.14) saturate(.88) contrast(1.03)}
.hero::after{background:linear-gradient(180deg,rgba(12,10,9,.4),transparent 30%,transparent 50%,rgba(18,16,16,.9) 96%)}
.cast{height:620px}.cast figure:nth-child(1) figcaption{right:auto;left:0;top:calc(100% + 14px);bottom:auto;width:56%;font-size:28px;line-height:1.12;text-align:left}.cast figure:nth-child(2) figcaption{left:auto;right:0;bottom:-52px;text-align:right}.cast .ph{box-shadow:0 30px 60px -20px rgba(0,0,0,.7)}
.s-book{${TXL.nen("#211d1d","van-giay",.07)}}.cal{${TXL.nen("#1f1c1c","van-giay",.07)}}
${TXL.quaCss("qua", "tp")}`,
    cover: ({ e, H, d, o, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover"><div class="shut t"></div><div class="shut b"></div>
        <div class="poster"><div class="pt-anh" aria-hidden="true">${H.ph(d.photos.cover || o.demoPhotos[0] || "", "Áp phích")}</div><i class="pt-lo l"></i><i class="pt-lo r"></i><p class="top">Một bộ phim về tình yêu</p>
          <div><h1>${e(a.short)}<em>&amp;</em>${e(b.short)}</h1><p class="meta">KHỞI CHIẾU ${pad(p.d)}.${pad(p.m)}.${p.y}</p></div>
          ${TXL.mc.nut("Bấm để chiếu", guestLine)}</div>
        <div class="film-count"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="100" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="110" cy="110" r="80" fill="none" stroke="currentColor" stroke-width=".8"/><path d="M110 0V220M0 110H220" stroke="currentColor" stroke-width=".8"/><circle class="sweep" cx="110" cy="110" r="100" fill="none" stroke="#e2463b" stroke-width="3" transform="rotate(-90 110 110)"/></svg><b>3</b></div>
        <div class="film-flash"></div></div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const line = `<span>${e(a.short)} <b>&amp;</b></span><span>${e(b.short)} <b>·</b></span><span>${pad(p.d)}.${pad(p.m)}.${p.y} <b>·</b></span>`;
      return `<i data-progress aria-hidden="true"></i>
      <section class="hero"><div class="bgw" data-px="-0.18">${H.ph(d.photos.cover || o.demoPhotos[0] || "", "Ảnh cưới")}</div>
        <div class="cr"><span data-a="fade">${e(a.full)}</span><span data-a="fade" data-d="150" style="text-align:right">${e(b.full)}</span></div>
        <p class="fv" data-a="mask-up" data-t="1200" aria-label="Forever">FOREVER.</p>
        <div class="bt"><span data-a="fade" data-d="300">${pad(p.d)}.${pad(p.m)}.${p.y}</span><i data-a="fade" data-d="400">${e(d.title || "Save the date")}</i></div></section>
      <div class="mq" aria-hidden="true"><div>${line.repeat(4)}</div></div>`;
    },
    sections: {
      note: ({ e, d }) => `<section class="sec s-note"><p class="note" data-a="words">“${e(d.coverNote)}”</p></section>`,
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d);
        const fam = p => `<div><small>${p === d.groom ? "Nhà trai" : "Nhà gái"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec fp-info">${head("THE INVITATION", "Lời mời")}
          ${d.show.family ? `<div class="fam" data-a="fade-up">${fam(a)}${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="ann" data-a="fade">${e(d.intro)}</p>` : ""}
          <p class="who" data-a="mask-up">${e(a.full)}</p><p class="role">${e(a.role)}</p>
          <p class="x" data-a="fade">và</p>
          <p class="who" data-a="mask-up">${e(b.full)}</p><p class="role">${e(b.role)}</p></section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure><div data-px="${i ? -0.08 : 0.08}"><div data-a="mask-up">${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}</div></div><figcaption data-a="fade"><small>${p === d.groom ? "CHÚ RỂ" : "CÔ DÂU"}</small>${e(p.short)}</figcaption></figure>`;
        return `<section class="sec">${head("STARRING", "Diễn viên chính")}<div class="cast">${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${head("THE STORY", "Chuyện tình")}<ol class="scenes">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="slide-r" data-d="${i * 60}"><span class="n">${pad(i + 1)}</span><div><span class="y">CẢNH ${pad(i + 1)}${s.when ? " · " + e(s.when) : ""}</span><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</div></li>`).join("")}</ol></section>`,
      party: ({ e, H, d, o }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        const bg = d.sd.envPhoto || d.photos.album.filter(Boolean)[0] || o.demoPhotos[3] || "";
        return `<section class="sec fp-sd" data-scene><div class="stk">${bg ? `<div class="bg">${H.ph(bg, "")}</div>` : ""}<div class="in"><p class="lb">${e(d.title || "SAVE THE DATE")}</p><p class="dd">${pad(p.d)}<span>.</span>${pad(p.m)}</p><p class="yy">${p.y}</p><p class="lu">${e(U.lunarText(d.party.date))}</p></div></div></section>
        <section class="fp-cal"><p class="when" data-a="fade">${e(m.title || "Tiệc cưới")} · ${e(p.dow)} · ${e(H.t(d, d.party.time))}</p>${d.sd.countdown !== false ? `<div data-a="fade-up">${H.count()}</div>` : ""}
          <div class="cal" data-a="fade-up"${d.sd.calBg ? ` style="background:linear-gradient(rgba(28,26,27,.86),rgba(28,26,27,.86)),url('${e(d.sd.calBg)}') center/cover"` : ""}><p>Tháng ${p.mn} / ${p.y}</p><div class="grid" id="grid"></div></div>
          <div class="btns"><a class="btn" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div></section>`;
      },
      venue: ({ e, H, d, o }) => {
        const places = d.events.filter(p => p.venue || p.address);
        if (!places.length) return "";
        return `<section class="sec">${head("SHOWTIMES", "Lịch chiếu")}<div class="show">${places.map((p, i) => { const src = p.showMap !== false ? H.embed(p, o) : ""; return `<article data-a="fade-up" data-d="${i * 80}"><div><span class="tm">${e(H.t(d, p.time) || "--:--")}</span><span class="dt">${e(H.dm(p.date))}</span></div>
            <div><p class="tt">${e(p.title || "")}</p><p class="vn">${e(p.venue)}</p><p class="ad">${e(p.address)}</p>${p.map || p.address ? `<div class="btns"><a class="btn" href="${e(H.mapHref(p))}" target="_blank" rel="noopener">Chỉ đường →</a></div>` : ""}</div>
            ${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? H.MAP : "")}</article>`; }).join("")}</div></section>`;
      },
      album: W("album", "BEHIND THE SCENES", "Hậu trường"),
      timeline: W("timeline", "RUNTIME", "Lịch trình"),
      dress: W("dress", "WARDROBE", "Trang phục"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "REVIEWS", "Lời chúc"),
      gift: W("gift", "SUPPORT", "Mừng cưới"),
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks">${d.photos.foot ? `<div class="foot" data-a="zoom-out">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : ""}<p class="end" data-a="mask-up">THE END</p><p data-a="words">${e(d.thanks)}</p><p class="sig" data-a="fade">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p></footer>`; }
    }
  });
})();
