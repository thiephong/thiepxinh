/* Mẫu: Tulip Trắng — bộ ảnh "White Tulip & Olive"
   Lớp: nền lụa / giấy kem (ảnh) → khung giấy dập nổi (ảnh) → cụm tulip thật (PNG trong suốt, lắc nhẹ + parallax)
        → ảnh cưới trong khung polaroid (ảnh) → phụ kiện: sáp olive, chuỗi ngọc, tim ngọc, giấy xé → chữ HTML.
   Tài nguyên: assets/lib/img/{backgrounds,frames,flowers,decorations,illustrations}/tulip-olive-* (tạo bằng AI, xem research/nang-cap-thu-vien). */
(function () {
  const A = window.TXL;
  const U_ = (g, n) => A.lib(g, n);
  const L = (g, n, cls = "", style = "", lazy = true) => A.limg(g, n, cls, style, lazy);
  const OL = "#5a622d", OL2 = "#454c20", INK = "#2f3424", CREAM = "#f6f0e4";
  const SILK = U_("backgrounds", "tulip-olive-silk"), PAPER = U_("backgrounds", "tulip-olive-paper");
  const TORN = U_("decorations", "tulip-olive-torn"), HEART = U_("decorations", "pearl-heart");
  /* khung polaroid: ô ảnh nằm ở 5.89% / 5.93%, rộng 87.89%, cao 73.38% (đo từ ảnh khung) */
  const pola = (src, label, cap, r, extra = "", an = "drop", d = 0) => `<figure class="tt-pola" style="--r:${r}deg" data-a="${an}" data-d="${d}">
      <div class="win">${src}</div>${L("frames", "polaroid-cream", "fr")}${cap ? `<figcaption>${cap}</figcaption>` : ""}${extra}</figure>`;
  const icon = n => `<img class="tx-lib tx-ico" src="${U_("illustrations", "tulip-olive-icon-" + n)}" alt="" aria-hidden="true">`;
  const ICONS = { rings: "rings", cheers: "cheers", dinner: "cheers", cake: "cake", camera: "camera", car: "car", dance: "cheers", music: "cheers" };
  const head = (t, sub = "") => `<header class="tt-h" data-a="fade-up"><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ""}</header>`;

  TX.add({
    id: "tulip-trang",
    name: "Tulip Trắng",
    desc: "Tulip trắng thật trên lụa kem và giấy dập nổi, khối xanh rêu mép giấy xé, ảnh polaroid gắn sáp, chuỗi ngọc trai, chữ thư pháp.",
    demo: ["tulip-1", "tulip-2", "tulip-3", "03", "tulip-1", "tulip-2", "tulip-3", "02", "tulip-1", "10", "tulip-3", "tulip-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Hiện đại", "Xanh rêu", "Hoa tulip"],
    color: "Xanh",
    badge: "Mới",
    fonts: "family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Playfair+Display:wght@500;600&family=Be+Vietnam+Pro:wght@400;500;600",
    anim: { open: "lift", ambient: "fall", sprites: [1, 2, 3, 4, 5].map(i => U_("flowers", "tulip-olive-petal-" + i)), gallery: "coverflow", burst: false },
    order: ["hero", "photo", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `
body{--outer:url('${SILK}') center/cover fixed #e6dbcd;--bg:#f4ecdf;--bg2:#efe6d6;--ink:${INK};--soft:#6d705c;--accent:${OL};--accent-ink:${CREAM};--hl:#efe6cf;--gold:#b49a62;--gold2:#e4d4a6;--block:${OL};--block-ink:${CREAM};--line:rgba(246,240,228,.38);--line2:#d8cdb8;--ph1:#ece4d3;--ph2:#d5d2bb;--radius:4px;--map0:#efe6d6;
  --script:"Great Vibes",cursive;--serif:"Cormorant Garamond","Playfair Display",Georgia,serif;--sans:"Be Vietnam Pro",system-ui,sans-serif;--petals:#fffdf6,#f1ead8;--confetti:${OL},#b49a62,#ffffff,#8e9a5a,#e4d4a6}
.page{background:url('${PAPER}') 0 0/480px repeat var(--bg)}
.tx-lib{display:block;width:100%;height:auto;max-width:none;pointer-events:none;user-select:none}
/* ===== chung ===== */
.tt-h{text-align:center;margin-bottom:22px}
.tt-h h2,.sec>h2{font:400 46px/1.05 var(--script);color:var(--accent);letter-spacing:0;text-transform:none}
.tt-h p{margin-top:6px;font:italic 500 17px var(--serif);color:var(--soft)}
.tt-pearls{display:block;width:84%;max-width:360px;margin:26px auto;opacity:.95}
.tt-olive{position:relative;background:${OL};color:${CREAM};margin:70px 0}
.tt-olive::before,.tt-olive::after{content:"";position:absolute;left:0;right:0;aspect-ratio:1400/326;background:url('${TORN}') center top/100% 100% no-repeat;pointer-events:none;z-index:1}
.tt-olive::before{bottom:100%;margin-bottom:-12%}
.tt-olive::after{top:100%;margin-top:-12%;transform:scale(-1,-1)}
.tt-olive>*{position:relative;z-index:2}
.tt-olive .tt-h h2{color:${CREAM}}.tt-olive .tt-h p{color:rgba(246,240,228,.8)}
.sec{position:relative}
/* polaroid */
.tt-pola{position:relative;width:min(70%,280px);aspect-ratio:1/1.1758;margin:0 auto;transform:rotate(var(--r,0deg));filter:drop-shadow(0 14px 16px rgba(40,40,20,.28))}
.tt-pola .win{position:absolute;left:5.89%;top:5.93%;width:87.89%;height:73.38%;overflow:hidden;background:var(--ph1)}
.tt-pola .win .ph{width:100%;height:100%;border-radius:0}.tt-pola .win .ph img{width:100%;height:100%;object-fit:cover}
.tt-pola .fr{position:absolute;inset:0;width:100%;height:100%}
.tt-pola figcaption{position:absolute;left:0;right:0;bottom:4.5%;text-align:center;font:400 30px/1 var(--script);color:${INK}}
.tt-pola .tt-seal{position:absolute;width:26%;right:-9%;top:-7%;transform:rotate(14deg);filter:drop-shadow(0 4px 4px rgba(30,30,10,.35))}
/* ===== bìa ===== */
.cover{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:24px;background:url('${SILK}') center/cover #e8ddcf;overflow:hidden}
.cover.gone{display:none}
.tc-card{position:relative;width:min(300px,76vw,calc((100vh - 60px) * .629));aspect-ratio:800/1272;
  background:url('${U_("frames", "tulip-olive-emboss")}') center/100% 100% no-repeat;filter:drop-shadow(0 26px 30px rgba(70,60,40,.3));animation:tcIn 1.2s cubic-bezier(.2,.7,.2,1) both;transition:transform 1.1s cubic-bezier(.6,0,.3,1),opacity .9s ease .2s}
.tc-in{position:absolute;inset:13% 11% 9%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.tc-card .k{font:600 13px var(--serif);letter-spacing:.42em;color:var(--soft);text-transform:uppercase;margin-right:-.42em}
.tc-card .nm{font:400 clamp(38px,11vw,46px)/1.02 var(--script);color:var(--accent);margin-top:14px}
.tc-card .amp{font:italic 500 22px var(--serif);color:var(--gold);margin:2px 0}
.tc-card .dt{margin-top:14px;font:600 15px var(--serif);letter-spacing:.32em;color:${INK}}
.tc-card .guest{margin-top:10px;font:italic 500 16px var(--serif);color:var(--soft)}.tc-card .guest b{font-style:normal;color:${INK}}
.tc-card .open{margin-top:18px;border:0;border-radius:999px;padding:13px 34px;background:var(--accent);color:var(--accent-ink)!important;font:600 14.5px var(--sans);letter-spacing:.04em;box-shadow:0 12px 22px -10px rgba(60,70,30,.8);animation:bob 2.4s ease-in-out infinite;cursor:pointer}
.tc-bq{position:absolute;width:54%;right:-26%;top:-17%;z-index:3;pointer-events:none}
.tc-bq img{transform:rotate(16deg)}
.tc-ph{position:absolute;width:24%;left:-7%;bottom:9%;z-index:3;transform:rotate(-14deg);pointer-events:none;filter:drop-shadow(0 4px 4px rgba(60,50,30,.25))}
.tc-pt{position:absolute;width:44px;opacity:.9;pointer-events:none;filter:drop-shadow(0 3px 3px rgba(80,70,50,.2))}
.cover.lift-open .tc-card{transform:translateY(-38px) scale(1.05);opacity:0}
.cover.lift-open .tc-bq{transition:transform 1.1s cubic-bezier(.6,0,.3,1);transform:translate(40%,-30%) rotate(18deg)}
.cover.lift-open .tc-ph{transition:transform 1.1s cubic-bezier(.6,0,.3,1);transform:translate(-60%,40%) rotate(-30deg)}
@keyframes tcIn{from{opacity:0;transform:translateY(36px) scale(.95)}}
/* ===== hero ===== */
.tt-hero{position:relative;padding:92px 0 96px;background:url('${SILK}') center/cover;overflow:hidden}
.tt-card{position:relative;width:min(340px,86%);aspect-ratio:800/1272;margin:0 auto}
.tt-card>.fr{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 22px 26px rgba(70,60,40,.25))}
.tt-card .tx{position:absolute;inset:23% 12% 21%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.tt-card .sv{font:600 30px/1 var(--serif);letter-spacing:.2em;margin-right:-.2em;color:${INK}}
.tt-card .sv i{display:block;font:400 36px/1 var(--script);letter-spacing:0;margin:-2px 0 2px;color:var(--accent)}
.tt-card .nm{font:400 clamp(36px,10.6vw,46px)/1 var(--script);color:var(--accent)}
.tt-card .hh{width:34px;margin:6px auto}
.tt-card .dt{margin-top:10px;font:600 15px var(--serif);letter-spacing:.34em;margin-right:-.34em;color:${INK}}
.tt-fl{position:absolute;left:-10%;width:120%;z-index:2;pointer-events:none}
.tt-fl.top{top:-11%}.tt-fl.bot{bottom:-12%}
.tt-fl .tx-lib{width:100%}
.tt-hero .lun{margin-top:92px;text-align:center;font:italic 500 17px var(--serif);color:var(--soft)}
/* ===== ảnh + đếm ngược ===== */
.tt-photo{padding:44px 22px 56px;text-align:center}
.tt-photo .wrap{position:relative;max-width:300px;margin:44px auto 0}
.tt-photo .tt-h{margin-bottom:0}
.tt-photo .tt-pola{width:100%}
.tt-photo .spray{position:absolute;width:44%;left:-26%;bottom:-6%;z-index:3;pointer-events:none}
.tt-photo .spray img{transform:rotate(-14deg)}
.tt-photo .count{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:330px;margin:36px auto 0}
.tt-photo .count div{border:1px solid rgba(246,240,228,.45);border-radius:2px;padding:10px 0 8px}
.tt-photo .count b{display:block;font:600 30px/1 var(--serif);color:${CREAM};font-variant-numeric:tabular-nums}
.tt-photo .count span{font:500 11px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:rgba(246,240,228,.75)}
/* ===== thông tin ===== */
.tt-info{padding:30px 26px 40px;text-align:center}
.tt-fam{display:grid;grid-template-columns:1fr 1px 1fr;gap:14px;margin:6px 0 20px}
.tt-fam .bar{background:var(--line2)}
.tt-fam small{display:block;font:600 12px var(--sans);letter-spacing:.18em;color:var(--accent);text-transform:uppercase;margin-bottom:4px}
.tt-fam b{display:block;font:600 17px/1.35 var(--serif);color:${INK}}
.tt-fam em{display:block;font:italic 500 14.5px/1.4 var(--serif);color:var(--soft);margin-top:4px}
.tt-info .ann{font:italic 500 18px/1.55 var(--serif);color:var(--soft);margin:6px 0 16px}
.tt-info .who{font:400 44px/1.1 var(--script);color:var(--accent)}
.tt-info .role{font:600 12px var(--sans);letter-spacing:.2em;text-transform:uppercase;color:var(--soft)}
.tt-info .amp{width:38px;margin:10px auto}
.tt-info .side{position:absolute;width:30%;max-width:130px;right:-12%;bottom:40px;pointer-events:none;z-index:0;opacity:.95}
.tt-info>*:not(.side){position:relative;z-index:1}
.tt-info .side img{transform:rotate(12deg)}
.tt-info .datebox{margin-top:16px}
/* ===== cô dâu chú rể ===== */
.tt-couple{padding:70px 18px 80px;overflow:hidden;background:url('${SILK}') center/cover;text-align:center}
.tt-duo{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start;margin-top:40px}
.tt-duo .tt-pola{width:100%}
.tt-duo>div:last-child{margin-top:42px}
.tt-duo .who{margin-top:14px;font:400 30px/1.1 var(--script);color:var(--accent)}
.tt-duo .who small{display:block;font:600 11px var(--sans);letter-spacing:.2em;color:var(--soft);text-transform:uppercase}
.tt-couple .hh{position:relative;width:70px;margin:-10px auto 0;z-index:3}
/* ===== section chung ===== */
.s-party{margin-top:96px;margin-bottom:96px;padding-left:0;padding-right:0}
.s-party .block,.s-book{position:relative;margin:0;border-radius:0;background:${OL}}
.s-party .block{padding-top:20px;padding-bottom:34px}
.s-party .block::before,.s-party .block::after,.s-book::before,.s-book::after{content:"";position:absolute;left:0;right:0;inset-inline:0;border:0;border-radius:0;aspect-ratio:1400/326;background:url('${TORN}') center top/100% 100% no-repeat;pointer-events:none;z-index:1;display:block}
.s-party .block::before,.s-book::before{top:auto;bottom:calc(100% - 1px);margin-bottom:-11%}
.s-party .block::after,.s-book::after{top:calc(100% - 1px);margin-top:-11%;transform:scale(-1,-1)}
.s-party .block>*,.s-book>*{position:relative;z-index:2}
.s-book{margin:96px 0;padding-top:30px;padding-bottom:40px}
.s-book>h2{color:${CREAM}}
.tt-info .datebox .d{color:var(--accent)}
.s-gift{position:relative;overflow:hidden}
.s-gift .tt-gb{position:absolute;width:150px;right:4%;top:110px;z-index:3;pointer-events:none}
.s-gift .tt-gb img{transform:rotate(22deg)}
.s-party .block h2{font:400 46px var(--script);text-transform:none;letter-spacing:0;color:${CREAM}}
.s-party .datebox .d{font-family:var(--serif)}
.s-party .cal{background:rgba(246,240,228,.97);border-radius:2px}
.grid .wd{color:${INK}!important}
.grid .wd svg{display:none}
.grid .wd::before{content:"";position:absolute;inset:-6px -4px;background:url('${HEART}') center/contain no-repeat;animation:pulse 1.8s ease-in-out infinite}
.btn{border-radius:999px}
.s-album{background:url('${SILK}') center/cover;padding-top:56px;padding-bottom:60px}
.s-album .tt-pearls{margin:0 auto 18px}.s-album .tt-pearls.b{margin:22px auto 0}
.tl .ic{width:42px;height:42px;margin-right:12px;display:inline-grid;place-items:center}.tl .ic .tx-ico{width:42px;height:42px;object-fit:contain}
.thanks{position:relative;padding-bottom:215px;overflow:hidden}
.thanks .sig{font:400 48px var(--script);color:var(--accent)}
.thanks .tt-end{position:absolute;left:-8%;width:116%;bottom:-6%;pointer-events:none}
.music{background:var(--accent)}
@media (prefers-reduced-motion:reduce){.tc-card{animation:none}}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
${TXL.quaCss("ivory-gift")}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover">
        <img class="tc-pt" src="${U_("flowers", "tulip-olive-petal-2")}" alt="" aria-hidden="true" style="left:8%;top:9%;transform:rotate(-30deg)">
        <img class="tc-pt" src="${U_("flowers", "tulip-olive-petal-4")}" alt="" aria-hidden="true" style="right:10%;bottom:8%;transform:rotate(40deg);width:38px">
        <img class="tc-pt" src="${U_("flowers", "tulip-olive-petal-1")}" alt="" aria-hidden="true" style="left:14%;bottom:14%;transform:rotate(110deg);width:30px;opacity:.75">
        <div class="tc-card">
          <div class="tc-bq"><div data-sway style="--sa:1.6deg;--so:30% 90%">${L("flowers", "tulip-olive-bouquet", "", "", false)}</div></div>
          ${L("decorations", "pearl-heart", "tc-ph", "", false)}
          <div class="tc-in"><p class="k">Save the date</p>
          <p class="nm">${e(a.short)}</p><p class="amp">và</p><p class="nm" style="margin-top:0">${e(b.short)}</p>
          <p class="dt">${p.d} · ${p.m} · ${p.y}</p>
          ${guestLine}
          <button class="open" id="open" type="button">Mở thiệp</button></div>
        </div></div>`;
    },
    hero: ({ e, H, d }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const cap = /save the date/i.test(d.title || "Save the date") ? `SAVE<i>the</i>DATE` : e(d.title);
      return `<section class="tt-hero">
        <div class="tt-card">
          ${L("frames", "tulip-olive-emboss", "fr", "", false)}
          <div class="tt-fl top" data-px="-0.06"><div data-sway style="--sa:1.2deg;--so:50% 0%">${L("flowers", "tulip-olive-cluster-top", "", "transform:scaleY(-1) rotate(180deg)", false)}</div></div>
          <div class="tx">
            <p class="sv" data-a="fade-down" data-t="1100">${cap}</p>
            <p class="nm" data-a="fade-up" data-d="350" data-t="1200" style="margin-top:12px">${e(a.short)}</p>
            ${L("decorations", "pearl-heart", "hh", "", false).replace("<img", '<img data-a="zoom-in" data-d="650"')}
            <p class="nm" data-a="fade-up" data-d="800" data-t="1200">${e(b.short)}</p>
            <p class="dt" data-a="fade" data-d="1100">${p.d} · ${p.m} · ${p.y}</p>
          </div>
          <div class="tt-fl bot" data-px="0.05"><div data-sway style="--sa:1deg">${L("flowers", "tulip-olive-cluster-bottom", "", "", false)}</div></div>
        </div>
        <p class="lun" data-a="fade">${e(U.lunarText(d.party.date))}</p>
      </section>`;
    },
    sections: {
      photo: ({ e, H, d }) => {
        const src = d.photos.cover;
        return `<section class="tt-photo tt-olive">
          ${head("Ngày chung đôi", e(U.parts(d.party.date).dow) + " · " + e(H.t(d, d.party.time)))}
          <div class="wrap">
            ${pola(H.ph(src, "Ảnh cưới"), "", "", -3, L("decorations", "seal-olive-tulip", "tt-seal"))}
            <div class="spray" data-a="fade" data-d="500"><div data-sway style="--sa:2deg">${L("flowers", "tulip-olive-spray")}</div></div>
          </div>
          <div data-a="fade-up">${H.count()}</div>
        </section>`;
      },
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d), ev0 = d.events.length > 1 && d.sd.event !== 0 ? d.events[0] : null;
        const fam = p => `<div><small>${p === d.groom ? "Nhà trai" : "Nhà gái"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec tt-info">
          <div class="side" data-a="fade"><div data-sway style="--sa:2deg">${L("flowers", "tulip-olive-spray")}</div></div>
          ${head("Thông tin lễ cưới")}
          ${d.show.family ? `<div class="tt-fam" data-a="fade-up">${fam(a)}<span class="bar"></span>${fam(b)}</div>` : ""}
          ${d.intro ? `<p class="ann" data-a="fade">${e(d.intro).replace(/\n/g, "<br>")}</p>` : ""}
          <p class="who" data-a="fade-up">${e(a.full)}</p><p class="role">${e(a.role)}</p>
          ${L("decorations", "pearl-heart", "amp")}
          <p class="who" data-a="fade-up">${e(b.full)}</p><p class="role">${e(b.role)}</p>
          ${ev0 && ev0.date ? `<p class="ann" style="margin-top:22px">${e(ev0.title || "Lễ thành hôn")} được cử hành${ev0.venue ? " tại " + e(ev0.venue) : ""}<br>vào lúc ${e(H.t(d, ev0.time))}</p>${H.dateBox(ev0.date)}` : ""}
          ${L("decorations", "pearl-string", "tt-pearls")}
        </section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<div>${pola(H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short), "", "", i ? 4 : -4, i ? "" : L("decorations", "seal-olive-tulip", "tt-seal"), "drop", i * 260)}
          <p class="who" data-a="fade-up" data-d="${300 + i * 200}"><small>${p === d.groom ? "Chú rể" : "Cô dâu"}</small>${e(p.full)}</p></div>`;
        return `<section class="sec tt-couple">${head("Cô dâu &amp; Chú rể")}<div class="tt-duo">${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      album: c => {
        const h = c.sec.album(c.d, c.o);
        return h.replace(/(<section class="sec s-album">)/, `$1${L("decorations", "pearl-string", "tt-pearls")}`).replace(/<\/section>$/, `${L("decorations", "pearl-string", "tt-pearls b")}</section>`);
      },
      timeline: c => {
        let h = c.sec.timeline(c.d);
        Object.entries(ICONS).forEach(([k, f]) => { if (c.H.icons[k]) h = h.split(c.H.icons[k]).join(icon(f)); });
        return h;
      },
      gift: c => c.sec.gift(c.d).replace(/(<h2[^>]*>[^<]*<\/h2>)/, `$1<div class="tt-gb" data-a="fade" data-d="300"><div data-sway style="--sa:1.5deg;--so:20% 90%">${L("flowers", "tulip-olive-bouquet")}</div></div>`),
      thanks: c => c.sec.thanks(c.d).replace(/<\/footer>$/, `<div class="tt-end" data-a="fade-up" data-t="1400">${L("flowers", "tulip-olive-cluster-bottom")}</div></footer>`)
    }
  });
})();
