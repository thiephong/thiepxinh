/* Mẫu: Vườn Xuân — lãng mạn, nhiều hoa (bộ ảnh Romantic Pink).
   Mở thiệp: cổng hoa hai cánh xoay mở trên nền lụa hồng.
   Bố cục: vòm hoa thật ôm ảnh cưới, cụm hoa đầu trang lắc nhẹ, vòng hoa quanh ngày cưới, sáp hồng trên thẻ lời mời,
   polaroid có nơ satin, biểu tượng lịch trình màu nước, hộp quà thật, cánh hoa hồng thật rơi suốt thiệp.
   Ảnh trang trí tự tạo bằng AI, nằm ở assets/lib/img/ (bộ romantic-pink). */
(function () {
  const L = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  const img = (g, n, cls, extra = "") => `<img class="${cls}" src="${L(g, n)}" alt="" aria-hidden="true" loading="lazy" decoding="async"${extra}>`;
  const divider = img("flowers", "romantic-pink-sprig", "div", ' data-a="fade"');
  const corner = img("flowers", "romantic-pink-spray", "corner");
  const cornerB = img("flowers", "romantic-pink-spray", "corner b");
  const head = (t, sub, div = true) => `<header class="vh">${sub ? `<p class="sub" data-a="fade">${U.esc(sub)}</p>` : ""}<h2 data-a="fade-up">${U.esc(t)}</h2>${div ? divider : ""}</header>`;
  const W = (k, t, sub) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, head(t, sub)) : ""; };
  /* biểu tượng lịch trình màu nước (khoá icon của dữ liệu → ảnh) */
  const ICON = { rings: "rings", camera: "camera", cake: "cake", cheers: "cheers", dinner: "cheers", dance: "cheers", car: "car", music: "cheers" };

  TX.add({
    id: "vuon-xuan",
    name: "Vườn Xuân",
    desc: "Lãng mạn và nhiều hoa thật: hồng vườn, mẫu đơn hồng phấn, hoa baby. Mở bằng cổng hoa trên nền lụa, vòm hoa ôm ảnh cưới, sáp hồng, nơ satin, cánh hoa hồng rơi suốt thiệp.",
    tags: ["Lãng mạn", "Hoa", "Nhiều ảnh"],
    style: "lang-man",
    color: "Hồng",
    badge: "Mới",
    fonts: "family=Great+Vibes&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Quicksand:wght@500;600;700",
    palette: {
      outer: "#f1dcd6 url('assets/lib/img/backgrounds/romantic-pink-silk.webp') center/cover fixed", bg: "#fbf1ee", bg2: "#f6e2dc", ink: "#4a3236", soft: "#8b6f73", accent: "#c4697a", "accent-ink": "#fff",
      gold: "#c9a15f", gold2: "#f3dca8", hl: "#fff", block: "#c4697a", "block-ink": "#fff", line: "rgba(255,255,255,.4)", line2: "#efd3cc",
      ph1: "#f6e2dc", ph2: "#e8c5bd", radius: "22px", map0: "#f6e2dc",
      serif: '"Lora",Georgia,serif', sans: '"Quicksand",system-ui,sans-serif', script: '"Great Vibes",cursive',
      fl1: "#eba3b1", fl2: "#f6cdd4", fl3: "#fff5f0", flc: "#e8c46a", leaf: "#8faa82", stem: "#9db590",
      petals: "rgba(235,163,177,.85),rgba(246,205,212,.9),rgba(255,255,255,.95)", confetti: "#c4697a,#eba3b1,#ffffff,#e8c46a,#8faa82"
    },
    anim: { open: "gate", ambient: "fall", sprites: [1, 2, 3, 4, 5].map(i => L("flowers", "romantic-pink-petal-" + i)), gallery: "polaroid", burst: true },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `
body{font-family:var(--sans)}
.page{background:linear-gradient(rgba(251,241,238,.62),rgba(251,241,238,.62)),url('${L("backgrounds", "romantic-pink-paper")}') center top/100% auto repeat-y}
@keyframes vx-sway{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}
@keyframes vx-sway2{0%,100%{transform:scaleY(-1) rotate(1deg)}50%{transform:scaleY(-1) rotate(-1deg)}}
@media (prefers-reduced-motion:reduce){.vx-top,.fr .arch,.ring .wr,.g-cl{animation:none!important}}
.sec{padding:60px 40px}
.vh{text-align:center;margin-bottom:24px}
.vh .sub{font:600 12px var(--sans);letter-spacing:.28em;text-transform:uppercase;color:var(--accent)}
.vh h2,.sec>h2{font:400 46px/1.1 var(--script);color:var(--ink);letter-spacing:0;text-transform:none}
.div{display:block;width:170px;height:auto;aspect-ratio:560/155;margin:4px auto 0;filter:drop-shadow(0 3px 4px rgba(120,50,60,.12))}
.btn{border-radius:999px;font:700 14px var(--sans);letter-spacing:.04em;transition:transform .15s}
.btn:active{transform:translateY(2px)}
/* cổng hoa */
.cover{position:fixed;inset:0;z-index:70;background:var(--bg2)}
.cover.gone{display:none}
.gate-l,.gate-r{background:#f2d6cf url('${L("backgrounds", "romantic-pink-silk")}') center/cover;overflow:hidden;box-shadow:inset -1px 0 0 rgba(196,105,122,.35)}
.gate-r{box-shadow:inset 1px 0 0 rgba(196,105,122,.35)}
.gate-l img,.gate-r img{position:absolute;pointer-events:none;filter:drop-shadow(0 8px 12px rgba(120,50,60,.22))}
.g-sp1{right:-18px;top:-20px;width:min(46vw,210px);transform:rotate(14deg)}
.g-sp2{right:-30px;bottom:-30px;width:min(52vw,240px);transform:rotate(200deg)}
.gate-r .g-sp1,.gate-r .g-sp2{right:auto;left:-18px}.gate-r .g-sp1{transform:scaleX(-1) rotate(14deg)}.gate-r .g-sp2{left:-30px;transform:scaleX(-1) rotate(200deg)}
.g-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(78vw,300px);padding:40px 22px 30px;margin-top:20px;border-radius:200px 200px 22px 22px;background:rgba(255,250,248,.94);text-align:center;box-shadow:0 30px 60px -30px rgba(120,50,60,.45);transition:opacity .5s,transform .6s}
.gate-go .g-card{opacity:0;transform:translate(-50%,-46%) scale(.94)}
.g-cl{position:absolute;left:-10%;width:120%;top:-104px;pointer-events:none;transform-origin:50% 30%;animation:vx-sway 7s ease-in-out infinite;filter:drop-shadow(0 8px 10px rgba(120,50,60,.2))}
.g-bow{position:absolute;left:50%;bottom:-62px;width:76px;margin-left:-38px;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(120,50,60,.25))}
.g-card .s{font:600 11.5px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--accent)}
.g-card .n{font:400 44px/1.1 var(--script);color:var(--ink);margin:10px 0 4px;overflow-wrap:anywhere}
.g-card .d{font:500 15px var(--serif);letter-spacing:.3em;color:var(--soft)}
.g-card .open{margin-top:18px;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 24px;border:0;border-radius:999px;background:var(--accent);color:#fff;font:700 14px var(--sans);box-shadow:0 10px 20px -8px rgba(196,105,122,.7);animation:vx-beat 1.8s ease-in-out infinite}
.g-card .open svg{width:16px;height:15px}
@keyframes vx-beat{50%{transform:scale(1.05)}}
/* hero */
.hero{position:relative;isolation:isolate;padding:118px 40px 30px;text-align:center}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background:url('${L("backgrounds", "romantic-pink-silk")}') center top/cover;-webkit-mask:linear-gradient(#000 40%,transparent 92%);mask:linear-gradient(#000 40%,transparent 92%)}
.vx-top{position:absolute;right:-18%;top:-46px;width:70%;z-index:3;transform-origin:80% 0;pointer-events:none;transform-origin:50% 0;animation:vx-sway 8s ease-in-out infinite;filter:drop-shadow(0 10px 12px rgba(120,50,60,.18))}
.hero .sub{font:600 12px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--accent)}
.fr{position:relative;width:min(62%,240px);margin:58px auto 0}
.fr .arch{position:absolute;left:-30%;top:-16%;width:160%;z-index:2;pointer-events:none;transform-origin:50% 100%;animation:vx-sway 9s ease-in-out infinite;filter:drop-shadow(0 10px 14px rgba(120,50,60,.22))}
.fr .ph{aspect-ratio:.74;border-radius:999px 999px 24px 24px;border:6px solid #fff;box-shadow:0 26px 40px -24px rgba(120,50,60,.5)}
.hero h1{position:relative;z-index:3;margin-top:14px;font:400 clamp(48px,14vw,60px)/1.02 var(--script);color:var(--ink);text-shadow:0 2px 0 var(--bg),0 0 18px var(--bg);overflow-wrap:anywhere}
.hero h1 i{display:block;font:italic 400 20px var(--serif);color:var(--accent);margin:2px 0}
.hero .dt{margin-top:14px;font:600 16px var(--sans);letter-spacing:.32em;color:var(--soft)}
.hero .lun{font:italic 400 15px var(--serif);color:var(--soft);margin-top:4px}
.count{display:flex;justify-content:center;gap:10px;margin:24px auto 0}
.count div{width:64px;height:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;clip-path:path("M32 58C14 46 2 36 2 20A14 14 0 0 1 32 12A14 14 0 0 1 62 20C62 36 50 46 32 58Z")}
.count b{font:600 18px/1 var(--sans);color:var(--accent);margin-top:-6px}
.count span{font:600 8.5px var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--soft)}
.s-note .note{font:italic 400 19px/1.6 var(--serif);color:var(--soft)}
/* thẻ hoa */
.card2{position:relative;background:#fff;border-radius:24px;padding:34px 22px 28px;box-shadow:0 20px 40px -30px rgba(120,50,60,.5);text-align:center}
.card2 .corner{position:absolute;width:64px;height:auto;left:-18px;top:-26px;transform:rotate(-24deg);pointer-events:none;filter:drop-shadow(0 6px 8px rgba(120,50,60,.2))}
.card2 .corner.b{left:auto;top:auto;right:-16px;bottom:-24px;transform:rotate(156deg)}
.card2 .seal{position:absolute;left:50%;top:-34px;width:64px;margin-left:-32px;filter:drop-shadow(0 6px 8px rgba(120,50,60,.3))}
.vx-info .card2{padding-top:44px;margin-top:66px}
.vx-info .fam{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.vx-info .fam small{display:block;font:700 11px var(--sans);letter-spacing:.2em;text-transform:uppercase;color:var(--accent);margin-bottom:4px}
.vx-info .fam b{display:block;font:500 15.5px/1.4 var(--serif)}
.vx-info .fam em{display:block;font-style:normal;font-size:12.5px;color:var(--soft);margin-top:4px}
.vx-info .ann{margin-top:22px;font:600 12.5px/1.8 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--soft)}
.vx-info .who{font:400 clamp(38px,11vw,46px)/1.1 var(--script);color:var(--accent);margin-top:10px;overflow-wrap:anywhere}
.vx-info .role{font:600 11px var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--soft)}
.vx-info .amp{font:italic 400 24px var(--serif);color:var(--gold);margin:4px 0}
/* polaroid đôi */
.pol2{display:grid;align-items:start;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;padding-top:10px}
.pol2 figure{position:relative;margin:0;padding:9px 9px 14px;background:#fff;box-shadow:0 18px 30px -18px rgba(80,30,40,.5)}
.pol2 figure:nth-child(1){transform:rotate(-4deg)}.pol2 figure:nth-child(2){transform:rotate(3deg);margin-top:30px}
.pol2 figure::before{content:"";position:absolute;left:50%;top:-12px;width:62px;height:22px;margin-left:-31px;background:rgba(235,163,177,.55);transform:rotate(-4deg)}
.pol2 .ph{aspect-ratio:.82;height:auto}
.pol2 .bow{position:absolute;left:-22px;top:-30px;width:72px;z-index:2;transform:rotate(-18deg);pointer-events:none;filter:drop-shadow(0 6px 8px rgba(120,50,60,.25))}
.pol2 figure:nth-child(2) .bow{left:auto;right:-20px;transform:scaleX(-1) rotate(-18deg)}
.pol2 figcaption{margin-top:8px;text-align:center}.pol2 small{display:block;font:700 10.5px var(--sans);letter-spacing:.2em;text-transform:uppercase;color:var(--accent)}
.pol2 b{display:block;font:400 26px/1.15 var(--script);color:var(--ink)}
/* thân cây leo */
.climb{position:relative;margin:10px 0 0;padding:0 0 0 34px;list-style:none}
.climb::before{content:"";position:absolute;left:12px;top:6px;bottom:6px;width:2px;background:linear-gradient(var(--stem),var(--leaf))}
.climb li{position:relative;margin-bottom:18px;background:#fff;border-radius:18px;padding:14px 16px 12px;box-shadow:0 14px 24px -20px rgba(80,30,40,.5);text-align:left}
.climb li:nth-child(even){margin-left:14px}
.climb li::after{content:"";position:absolute;top:18px;left:-28px;width:18px;height:12px;background:var(--leaf);border-radius:0 100% 0 100%;transform:scaleX(-1)}
.climb li:nth-child(even)::after{left:-42px}
.climb .y{font:700 13px var(--sans);letter-spacing:.14em;color:var(--accent)}
.climb b{display:block;font:600 15.5px/1.3 var(--serif);margin-top:2px}
.climb p{font-size:13.5px;color:var(--soft);margin-top:4px}
/* save the date */
.ring{position:relative;width:210px;height:210px;margin:30px auto 26px;display:grid;place-items:center;text-align:center}
.ring .wr{position:absolute;inset:-26px;width:calc(100% + 52px);height:calc(100% + 52px);object-fit:contain;animation:vx-sway 10s ease-in-out infinite;filter:drop-shadow(0 8px 10px rgba(120,50,60,.15))}
.ring>div{position:relative}
.ring .dw{font:600 12px var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--soft)}
.ring b{display:block;font:500 70px/1 var(--serif);color:var(--accent)}
.ring .my{font:600 13px var(--sans);letter-spacing:.24em;color:var(--soft)}
.vx-sd .lunar{margin-top:12px;font:italic 400 16px var(--serif);color:var(--soft);text-align:center}
.vx-sd .when{text-align:center;margin-top:8px;font:600 13px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
.cal{background:#fff;border-radius:22px;margin-top:22px;box-shadow:0 18px 30px -26px rgba(80,30,40,.5)}
.cal p{color:var(--accent)}
.envp{margin:0 0 24px;border-radius:999px 999px 22px 22px;height:220px;overflow:hidden;border:6px solid #fff}
/* buổi tiệc */
.evs{display:grid;gap:22px}
.evs .card2{padding-top:30px}
.evs .tt{font:400 34px/1.1 var(--script);color:var(--accent)}
.evs .tm{margin-top:6px;font:700 13px var(--sans);letter-spacing:.14em;color:var(--soft)}
.evs .vn{margin-top:12px;font:600 17px var(--serif)}.evs .ad{font-size:14px;color:var(--soft);margin-top:2px}
.evs .gmap,.evs .map{border-radius:18px;margin-top:14px}
/* section chung */
.tl::before{background:var(--line2)}.tl .fill{background:var(--accent)}.tl b{color:var(--accent);font-family:var(--sans)}
.tl .ic{width:46px;height:46px;margin:-8px 8px -8px 0}.tl .ic img{width:46px;height:46px;object-fit:contain}
.box{width:172px;height:190px;background:url('${L("decorations", "romantic-pink-gift")}') center 4px/contain no-repeat}
.box .base,.box .lid,.box .rib,.box .bow{display:none}.box .shadow{left:34px;right:34px}
.s-album,.s-gift{position:relative}
.vx-end{display:block;width:min(92%,380px);margin:10px auto -14px;pointer-events:none;filter:drop-shadow(0 8px 10px rgba(120,50,60,.15))}
.s-book{background:linear-gradient(180deg,var(--bg2),var(--bg));color:var(--ink)}.wish{background:#fff;border-color:var(--line2)}.wish b{color:var(--accent);font-family:var(--serif)}
.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.sheet h3{font:400 40px var(--script)}
.thanks{padding:40px 40px 120px}.thanks p{font:italic 400 19px/1.55 var(--serif)}
.thanks .sig{font:400 56px/1.1 var(--script);color:var(--accent)}
.thanks .vx-end{margin:18px auto 0}
.foot{border-radius:50%;aspect-ratio:1;max-width:240px;border:6px solid #fff;box-shadow:0 20px 40px -26px rgba(80,30,40,.5)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.wish{color:var(--ink)}.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.s-book{${TXL.nen("#f7dcd8","van-giay",.34)}}${TXL.catMep(".s-book","song",6,48)}
.vh .sub{margin-bottom:12px}.vh h2{line-height:1.25}
.card2,.cal,.vx-tl .card2{background:linear-gradient(rgba(255,253,251,.62),rgba(255,253,251,.62)),url('${TXL.lib("backgrounds","ivory-pearl-paper")}') center/cover;box-shadow:0 26px 48px -36px rgba(130,60,75,.5),0 1px 6px rgba(130,60,75,.05)}
.cps figcaption,.vx-duo figcaption,figure figcaption{position:relative;z-index:2}figure figcaption small{display:block;margin-bottom:2px}.hero .sub{color:#8f3548;font-weight:700}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const panel = `${img("flowers", "romantic-pink-spray", "g-sp1")}${img("flowers", "romantic-pink-spray", "g-sp2")}`;
      return `<div class="cover" id="cover"><div class="gate"><div class="gate-l">${panel}</div><div class="gate-r">${panel}</div></div>
        <div class="g-card">${img("flowers", "romantic-pink-cluster-top", "g-cl", ' loading="eager"')}<p class="s">Thiệp mời cưới</p><p class="n">${e(a.short)} &amp; ${e(b.short)}</p><p class="d">${p.d} · ${p.m} · ${p.y}</p>${guestLine}
        <button class="open" id="open" type="button">${H.heart()}Mở cổng hoa</button>${img("decorations", "romantic-pink-bow", "g-bow")}</div></div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<section class="hero">${img("flowers", "romantic-pink-cluster-top", "vx-top", ' loading="eager"')}
        <p class="sub" data-a="fade">${e(d.title || "Save the date")}</p>
        <div class="fr" data-a="zoom-in" data-t="1300">${img("flowers", "romantic-pink-arch", "arch", ' loading="eager"')}${H.ph(d.photos.cover || o.demoPhotos[0] || "", "Ảnh cưới")}</div>
        <h1><span data-a="fade-up" data-d="200">${e(a.short)}</span><i data-a="fade" data-d="400">và</i><span data-a="fade-up" data-d="500">${e(b.short)}</span></h1>
        <p class="dt" data-a="fade" data-d="600">${p.d} . ${p.m} . ${p.y}</p>
        <p class="lun">${e(U.lunarText(d.party.date))}</p>
        <div data-a="zoom-in" data-d="200">${H.count()}</div>
      </section>`;
    },
    sections: {
      note: ({ e, d }) => `<section class="sec s-note" style="text-align:center">${divider}<p class="note" data-a="fade-up" style="margin-top:12px">${e(d.coverNote)}</p></section>`,
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d);
        const fam = p => `<div><small>${p === d.groom ? "Nhà trai" : "Nhà gái"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec vx-info">${head("Lời mời", "Thân mời đến dự", false)}<div class="card2" data-a="fade-up">${img("decorations", "seal-pink-rose", "seal")}${corner}${cornerB}
          ${d.show.family ? `<div class="fam">${fam(a)}${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="ann">${e(d.intro)}</p>` : ""}
          <p class="who">${e(a.full)}</p><p class="role">${e(a.role)}</p><p class="amp">cùng</p><p class="who">${e(b.full)}</p><p class="role">${e(b.role)}</p></div></section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure data-a="fall" style="--r:${i ? 3 : -4}deg" data-d="${i * 150}">${img("decorations", "romantic-pink-bow", "bow")}${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}<figcaption><small>${p === d.groom ? "Chú rể" : "Cô dâu"}</small><b>${e(p.short)}</b></figcaption></figure>`;
        return `<section class="sec">${head("Cô dâu & Chú rể")}<div class="pol2">${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${head("Chuyện tình yêu", "Từng mùa hoa nở")}<ol class="climb">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="${i % 2 ? "slide-r" : "slide-l"}"><span class="y">${e(s.when)}</span><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</li>`).join("")}</ol></section>`,
      party: ({ e, H, d }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        const ring = img("frames", "romantic-pink-wreath", "wr");
        return `<section class="sec vx-sd">${head(d.title || "Save the date", "Ngày chung đôi")}
          ${d.sd.envPhoto ? `<div class="envp" data-a="zoom-in">${H.ph(d.sd.envPhoto, "Ảnh cưới")}</div>` : ""}
          <div class="ring" data-a="zoom-in">${ring}<div><span class="dw">${e(p.dow)}</span><b>${p.d}</b><span class="my">THÁNG ${p.m} · ${p.y}</span></div></div>
          <p class="lunar">${e(U.lunarText(d.party.date))}</p><p class="when">${e(m.title || "Tiệc cưới")} · ${e(H.t(d, d.party.time))}</p>
          <div class="cal" data-a="fade-up"${d.sd.calBg ? ` style="background:linear-gradient(rgba(255,255,255,.85),rgba(255,255,255,.85)),url('${e(d.sd.calBg)}') center/cover"` : ""}><p>Tháng ${p.mn} / ${p.y}</p><div class="grid" id="grid"></div></div>
          <div class="btns"><a class="btn line" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div></section>`;
      },
      venue: ({ e, H, d, o }) => {
        const places = d.events.filter(p => p.venue || p.address);
        if (!places.length) return "";
        return `<section class="sec">${head(places.length > 1 ? "Các buổi tiệc" : "Địa điểm", "Hẹn gặp bạn tại")}<div class="evs">${places.map((p, i) => { const src = p.showMap !== false ? H.embed(p, o) : ""; return `<article class="card2" data-a="fade-up" data-d="${i * 100}">${corner}
            <p class="tt">${e(p.title || "")}</p><p class="tm">${e(H.t(d, p.time))} · ${e(H.dm(p.date))}</p><p class="vn">${e(p.venue)}</p><p class="ad">${e(p.address)}</p>
            ${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? H.MAP : "")}
            ${p.map || p.address ? `<div class="btns"><a class="btn solid" href="${e(H.mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>` : ""}</article>`; }).join("")}</div></section>`;
      },
      album: c => { const h = W("album", "Khoảnh khắc", "Album ảnh cưới")(c); return h ? h.replace(/<\/section>\s*$/, img("flowers", "romantic-pink-cluster-bottom", "vx-end") + "</section>") : ""; },
      timeline: c => { const h = W("timeline", "Lịch trình", "Ngày vui")(c); if (!h) return ""; let k = 0; const keys = c.d.timeline.filter(r => (r[0] || r[1]) && c.H.icons[r[2]]).map(r => r[2]); return h.replace(/<em class="ic">[\s\S]*?<\/em>/g, () => { const n = ICON[keys[k++]]; return n ? `<em class="ic">${img("illustrations", "romantic-pink-" + n, "")}</em>` : ""; }); },
      dress: W("dress", "Trang phục", "Dress code"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "Sổ lưu bút", "Gửi lời chúc"),
      gift: W("gift", "Hộp mừng cưới", "Gửi yêu thương"),
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks">${d.photos.foot ? `<div class="foot" data-a="zoom-in">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : ""}${divider}<p data-a="fade-up" style="margin-top:14px">${e(d.thanks)}</p><p class="sig" data-a="fade-up">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p>${img("flowers", "romantic-pink-cluster-bottom", "vx-end")}</footer>`; }
    }
  });
})();
