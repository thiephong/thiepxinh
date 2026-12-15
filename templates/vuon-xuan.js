/* Mẫu: Vườn Xuân — lãng mạn, nhiều hình ảnh và hoa.
   Mở thiệp: cổng hoa hai cánh xoay mở, cánh hoa bay.
   Bố cục: hai dải hoa vẽ SVG lắc nhẹ ở hai mép, ảnh trong khung vòm có vòng hoa, polaroid nghiêng có băng dính,
   câu chuyện tình yêu dạng thân cây leo, album polaroid, cánh hoa rơi suốt thiệp.
   Ý tưởng tham khảo: Mộc Lan trắng, Ngày chung đôi, Hoa trang trí hai bên. Mọi hoa lá đều vẽ bằng SVG trong code. */
(function () {
  /* ---------- hoa lá SVG ---------- */
  const flower = (x, y, r, c = "f1", rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">${[0, 72, 144, 216, 288].map(a => `<ellipse class="${c}" cx="0" cy="${-r * .55}" rx="${r * .42}" ry="${r * .6}" transform="rotate(${a})"/>`).join("")}<circle class="fc" r="${r * .26}"/></g>`;
  const bud = (x, y, r, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse class="f2" rx="${r * .45}" ry="${r * .7}"/><path class="lf" d="M0 ${r * .5} q${-r * .5} ${-r * .2} ${-r * .55} ${-r * .8} q${r * .3} ${r * .2} ${r * .55} ${r * .8}z"/></g>`;
  const leaf = (x, y, l, rot) => `<path class="lf" transform="translate(${x} ${y}) rotate(${rot})" d="M0 0 Q${l / 2} ${-l / 3} ${l} 0 Q${l / 2} ${l / 3} 0 0z"/>`;
  /* dải dây hoa dọc cho mép trái/phải */
  const vine = (side) => {
    let g = `<path class="st" d="M30 -10 ${Array.from({ length: 10 }, (_, i) => `Q${i % 2 ? 48 : 12} ${i * 90 + 45} 30 ${i * 90 + 90}`).join(" ")}"/>`;
    for (let i = 0; i < 10; i++) {
      const y = i * 90 + 40, xL = i % 2 ? 40 : 20;
      g += leaf(xL, y, 22, i % 2 ? -20 : 200) + leaf(30, y + 30, 18, i % 2 ? 160 : 20);
      g += i % 3 === 0 ? flower(i % 2 ? 44 : 16, y + 12, 13, i % 2 ? "f1" : "f3", i * 30) : i % 3 === 1 ? bud(i % 2 ? 16 : 44, y + 6, 12, i % 2 ? -25 : 25) : flower(i % 2 ? 18 : 42, y + 20, 8, "f2", i * 17);
    }
    return `<svg class="vine ${side}" viewBox="0 0 60 900" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${g}</svg>`;
  };
  /* vòng hoa ôm đỉnh khung vòm */
  const wreath = `<svg class="wreath" viewBox="0 0 300 150" aria-hidden="true">${(() => { let g = `<path class="st" d="M20 140 Q20 20 150 14 Q280 20 280 140" fill="none"/>`; const pts = [[24, 120, -80], [34, 78, -60], [58, 44, -40], [92, 24, -20], [130, 16, -5], [170, 16, 5], [208, 24, 20], [242, 44, 40], [266, 78, 60], [276, 120, 80]]; pts.forEach(([x, y, r], i) => { g += leaf(x, y, 20, r - 90 + (i % 2 ? 30 : -30)) + leaf(x, y, 16, r + 90); }); g += flower(150, 14, 18, "f1") + flower(118, 20, 11, "f3", 20) + flower(182, 20, 11, "f3", -20) + bud(86, 30, 12, -40) + bud(214, 30, 12, 40) + flower(40, 96, 10, "f2") + flower(260, 96, 10, "f2"); return g; })()}</svg>`;
  const corner = `<svg class="corner" viewBox="0 0 90 90" aria-hidden="true">${leaf(10, 70, 30, -60)}${leaf(18, 60, 26, -20)}${leaf(30, 14, 24, 30)}${flower(24, 40, 14, "f1", 10)}${flower(46, 20, 9, "f3")}${bud(10, 18, 10, -20)}</svg>`;
  const divider = `<svg class="div" viewBox="0 0 160 24" aria-hidden="true" data-a="draw"><path class="st" d="M4 12 H62 M98 12 H156" fill="none"/>${flower(80, 12, 9, "f1")}${leaf(66, 12, 12, 180)}${leaf(94, 12, 12, 0)}</svg>`;
  const head = (t, sub) => `<header class="vh">${sub ? `<p class="sub" data-a="fade">${U.esc(sub)}</p>` : ""}<h2 data-a="fade-up">${U.esc(t)}</h2>${divider}</header>`;
  const W = (k, t, sub) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, head(t, sub)) : ""; };

  TX.add({
    id: "vuon-xuan",
    name: "Vườn Xuân",
    desc: "Lãng mạn và nhiều hoa: mở bằng cổng hoa hai cánh, dây hoa lắc nhẹ hai bên, ảnh trong khung vòm có vòng hoa, album polaroid, cánh hoa rơi suốt thiệp.",
    tags: ["Lãng mạn", "Hoa", "Nhiều ảnh"],
    style: "lang-man",
    color: "Hồng",
    badge: "Mới",
    fonts: "family=Great+Vibes&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Quicksand:wght@500;600;700",
    palette: {
      outer: "#f3e3de", bg: "#fbf1ee", bg2: "#f6e2dc", ink: "#4a3236", soft: "#8b6f73", accent: "#c4697a", "accent-ink": "#fff",
      gold: "#c9a15f", gold2: "#f3dca8", hl: "#fff", block: "#c4697a", "block-ink": "#fff", line: "rgba(255,255,255,.4)", line2: "#efd3cc",
      ph1: "#f6e2dc", ph2: "#e8c5bd", radius: "22px", map0: "#f6e2dc",
      serif: '"Lora",Georgia,serif', sans: '"Quicksand",system-ui,sans-serif', script: '"Great Vibes",cursive',
      fl1: "#eba3b1", fl2: "#f6cdd4", fl3: "#fff5f0", flc: "#e8c46a", leaf: "#8faa82", stem: "#9db590",
      petals: "rgba(235,163,177,.85),rgba(246,205,212,.9),rgba(255,255,255,.95)", confetti: "#c4697a,#eba3b1,#ffffff,#e8c46a,#8faa82"
    },
    anim: { open: "gate", ambient: "petals", gallery: "polaroid", burst: true },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `
.f1{fill:var(--fl1)}.f2{fill:var(--fl2)}.f3{fill:var(--fl3);stroke:var(--fl2);stroke-width:.8}.fc{fill:var(--flc)}.lf{fill:var(--leaf)}.st{stroke:var(--stem);stroke-width:1.6;fill:none}
body{font-family:var(--sans)}
.page{background:var(--bg)}
.vines{position:fixed;top:0;bottom:0;left:50%;width:min(460px,100%);transform:translateX(-50%);pointer-events:none;z-index:6}
.vine{position:absolute;top:-20px;height:calc(100% + 40px);width:46px;transform-origin:50% 0;animation:vx-sway 7s ease-in-out infinite}
.vine.l{left:-8px}.vine.r{right:-8px;transform:scaleX(-1);animation-name:vx-sway-r;animation-delay:-3s}
@keyframes vx-sway{50%{transform:rotate(1.4deg)}}
@keyframes vx-sway-r{0%,100%{transform:scaleX(-1)}50%{transform:scaleX(-1) rotate(1.4deg)}}
.sec{padding:60px 40px}
.vh{text-align:center;margin-bottom:24px}
.vh .sub{font:600 12px var(--sans);letter-spacing:.28em;text-transform:uppercase;color:var(--accent)}
.vh h2,.sec>h2{font:400 46px/1.1 var(--script);color:var(--ink);letter-spacing:0;text-transform:none}
.div{display:block;width:150px;height:24px;margin:6px auto 0}
.btn{border-radius:999px;font:700 14px var(--sans);letter-spacing:.04em;transition:transform .15s}
.btn:active{transform:translateY(2px)}
/* cổng hoa */
.cover{position:fixed;inset:0;z-index:70;background:var(--bg2)}
.cover.gone{display:none}
.gate-l,.gate-r{background:linear-gradient(160deg,#f9e4e0,#f2cfc9);overflow:hidden;box-shadow:inset -1px 0 0 rgba(196,105,122,.35)}
.gate-r{box-shadow:inset 1px 0 0 rgba(196,105,122,.35)}
.gate-l svg,.gate-r svg{position:absolute;inset:0;width:100%;height:100%}
.gate-r svg{transform:scaleX(-1)}
.g-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(78vw,300px);padding:34px 22px 28px;border-radius:200px 200px 22px 22px;background:rgba(255,250,248,.94);text-align:center;box-shadow:0 30px 60px -30px rgba(120,50,60,.45);transition:opacity .5s,transform .6s}
.gate-go .g-card{opacity:0;transform:translate(-50%,-46%) scale(.94)}
.g-card .s{font:600 11.5px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--accent)}
.g-card .n{font:400 44px/1.1 var(--script);color:var(--ink);margin:10px 0 4px;overflow-wrap:anywhere}
.g-card .d{font:500 15px var(--serif);letter-spacing:.3em;color:var(--soft)}
.g-card .open{margin-top:18px;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 24px;border:0;border-radius:999px;background:var(--accent);color:#fff;font:700 14px var(--sans);box-shadow:0 10px 20px -8px rgba(196,105,122,.7);animation:vx-beat 1.8s ease-in-out infinite}
.g-card .open svg{width:16px;height:15px}
@keyframes vx-beat{50%{transform:scale(1.05)}}
/* hero */
.hero{position:relative;padding:56px 40px 30px;text-align:center}
.hero .sub{font:600 12px var(--sans);letter-spacing:.3em;text-transform:uppercase;color:var(--accent)}
.fr{position:relative;width:min(80%,300px);margin:40px auto 0}
.fr .wreath{position:absolute;left:-12%;top:-11%;width:124%;z-index:2;pointer-events:none}
.fr .ph{aspect-ratio:.74;border-radius:999px 999px 24px 24px;border:6px solid #fff;box-shadow:0 26px 40px -24px rgba(120,50,60,.5)}
.hero h1{position:relative;z-index:3;margin-top:-34px;font:400 clamp(48px,14vw,60px)/1.02 var(--script);color:var(--ink);text-shadow:0 2px 0 var(--bg),0 0 18px var(--bg);overflow-wrap:anywhere}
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
.card2 .corner{position:absolute;width:76px;height:76px;left:-14px;top:-16px}
.card2 .corner.b{left:auto;top:auto;right:-14px;bottom:-16px;transform:rotate(180deg)}
.vx-info .fam{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.vx-info .fam small{display:block;font:700 11px var(--sans);letter-spacing:.2em;text-transform:uppercase;color:var(--accent);margin-bottom:4px}
.vx-info .fam b{display:block;font:500 15.5px/1.4 var(--serif)}
.vx-info .fam em{display:block;font-style:normal;font-size:12.5px;color:var(--soft);margin-top:4px}
.vx-info .ann{margin-top:22px;font:600 12.5px/1.8 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--soft)}
.vx-info .who{font:400 clamp(38px,11vw,46px)/1.1 var(--script);color:var(--accent);margin-top:10px;overflow-wrap:anywhere}
.vx-info .role{font:600 11px var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--soft)}
.vx-info .amp{font:italic 400 24px var(--serif);color:var(--gold);margin:4px 0}
/* polaroid đôi */
.pol2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;padding-top:10px}
.pol2 figure{position:relative;margin:0;padding:9px 9px 14px;background:#fff;box-shadow:0 18px 30px -18px rgba(80,30,40,.5)}
.pol2 figure:nth-child(1){transform:rotate(-4deg)}.pol2 figure:nth-child(2){transform:rotate(3deg);margin-top:30px}
.pol2 figure::before{content:"";position:absolute;left:50%;top:-12px;width:62px;height:22px;margin-left:-31px;background:rgba(235,163,177,.55);transform:rotate(-4deg)}
.pol2 .ph{aspect-ratio:.82}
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
.ring{position:relative;width:220px;height:220px;margin:0 auto;display:grid;place-items:center;text-align:center}
.ring svg{position:absolute;inset:0;width:100%;height:100%;animation:spin 60s linear infinite}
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
.tl::before{background:var(--line2)}.tl .fill{background:var(--accent)}.tl b{color:var(--accent);font-family:var(--sans)}.tl .ic{color:var(--accent)}
.s-book{background:linear-gradient(180deg,var(--bg2),var(--bg));color:var(--ink)}.wish{background:#fff;border-color:var(--line2)}.wish b{color:var(--accent);font-family:var(--serif)}
.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.sheet h3{font:400 40px var(--script)}
.thanks{padding:40px 40px 120px}.thanks p{font:italic 400 19px/1.55 var(--serif)}
.thanks .sig{font:400 56px/1.1 var(--script);color:var(--accent)}
.foot{border-radius:50%;aspect-ratio:1;max-width:240px;border:6px solid #fff;box-shadow:0 20px 40px -26px rgba(80,30,40,.5)}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const leafWall = `<svg viewBox="0 0 200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M200 0 V600" stroke="rgba(196,105,122,.25)" stroke-width="2"/>${(() => { let g = ""; for (let i = 0; i < 9; i++) { const y = i * 72 + 20; g += leaf(170, y, 40, 200 + (i % 2) * 30) + leaf(150, y + 30, 32, 160) + flower(178 - (i % 3) * 22, y + 14, 16 + (i % 2) * 6, i % 2 ? "f1" : "f3", i * 23) + bud(120 - (i % 2) * 30, y + 40, 12, -30); } for (let i = 0; i < 7; i++) g += flower(20 + (i % 3) * 30, 40 + i * 90, 7, "f2", i * 40); return g; })()}</svg>`;
      return `<div class="cover" id="cover"><div class="gate"><div class="gate-l">${leafWall}</div><div class="gate-r">${leafWall}</div></div>
        <div class="g-card"><p class="s">Thiệp mời cưới</p><p class="n">${e(a.short)} &amp; ${e(b.short)}</p><p class="d">${p.d} · ${p.m} · ${p.y}</p>${guestLine}
        <button class="open" id="open" type="button">${H.heart()}Mở cổng hoa</button></div></div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="vines">${vine("l")}${vine("r")}</div>
      <section class="hero">
        <p class="sub" data-a="fade">${e(d.title || "Save the date")}</p>
        <div class="fr" data-a="zoom-in" data-t="1300">${wreath}${H.ph(d.photos.cover || o.demoPhotos[0] || "", "Ảnh cưới")}</div>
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
        return `<section class="sec vx-info">${head("Lời mời", "Thân mời đến dự")}<div class="card2" data-a="fade-up">${corner}<svg class="corner b" viewBox="0 0 90 90" aria-hidden="true">${corner.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>
          ${d.show.family ? `<div class="fam">${fam(a)}${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="ann">${e(d.intro)}</p>` : ""}
          <p class="who">${e(a.full)}</p><p class="role">${e(a.role)}</p><p class="amp">cùng</p><p class="who">${e(b.full)}</p><p class="role">${e(b.role)}</p></div></section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure data-a="fall" style="--r:${i ? 3 : -4}deg" data-d="${i * 150}">${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}<figcaption><small>${p === d.groom ? "Chú rể" : "Cô dâu"}</small><b>${e(p.short)}</b></figcaption></figure>`;
        return `<section class="sec">${head("Cô dâu & Chú rể")}<div class="pol2">${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${head("Chuyện tình yêu", "Từng mùa hoa nở")}<ol class="climb">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="${i % 2 ? "slide-r" : "slide-l"}"><span class="y">${e(s.when)}</span><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</li>`).join("")}</ol></section>`,
      party: ({ e, H, d }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        const ring = `<svg viewBox="0 0 220 220" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, x = 110 + Math.cos(a) * 96, y = 110 + Math.sin(a) * 96; return (i % 2 ? flower(x, y, 9, i % 4 === 1 ? "f1" : "f3", i * 25) : leaf(x, y, 18, a * 57.3 + 90)); }).join("")}</svg>`;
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
      album: W("album", "Khoảnh khắc", "Album ảnh cưới"),
      timeline: W("timeline", "Lịch trình", "Ngày vui"),
      dress: W("dress", "Trang phục", "Dress code"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "Sổ lưu bút", "Gửi lời chúc"),
      gift: W("gift", "Hộp mừng cưới", "Gửi yêu thương"),
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks">${d.photos.foot ? `<div class="foot" data-a="zoom-in">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : ""}${divider}<p data-a="fade-up" style="margin-top:14px">${e(d.thanks)}</p><p class="sig" data-a="fade-up">${e(a.short)} &amp; ${e(b.short)}</p></footer>`; }
    }
  });
})();
