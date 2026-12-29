/* Mẫu: Thư Tay — thanh lịch, tối giản, sang trọng.
   Mở thiệp: phong bì giấy, chạm dấu sáp → dấu vỡ, nắp lật, lá thư trồi lên.
   Bố cục: một cột hẹp chia "chương" đánh số La Mã, đường kẻ vẽ dần, số ngày khổng lồ, thẻ vé có răng cưa cho từng buổi lễ.
   Ý tưởng tham khảo: Save The Date tối giản, Mộc Lan trắng (xem research/template-catalog.md). Mã và hình vẽ đều viết mới. */
(function () {
  const L = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  const img = (g, n, cls, extra = "") => `<img class="${cls}" src="${L(g, n)}" alt="" aria-hidden="true" loading="lazy" decoding="async"${extra}>`;
  const ICON = { rings: "rings", camera: "camera", cake: "cake", cheers: "cheers", dinner: "cheers", dance: "cheers", car: "car", music: "cheers" };
  const RULE_OLD = `<svg class="rule" viewBox="0 0 240 12" aria-hidden="true" data-a="draw"><path d="M2 6H104" stroke="currentColor" stroke-width=".8" fill="none"/><path d="M114 6c3-5 9-5 6 0s3 5 6 0" stroke="currentColor" stroke-width=".9" fill="none"/><circle cx="120" cy="6" r="1.6" fill="currentColor" stroke="none"/><path d="M136 6H238" stroke="currentColor" stroke-width=".8" fill="none"/></svg>`;
  const RULE = img("flowers", "olive-pressed-sprig", "rule", ' data-a="fade"');
  const chap = title => `<header class="chap"><span class="no" aria-hidden="true"></span>${RULE}<h2 data-a="blur">${U.esc(title)}</h2></header>`;
  /* dùng section chung nhưng thay tiêu đề bằng tiêu đề chương */
  const W = (k, title) => c => { const h = c.sec[k](c.d, c.o); return h ? h.replace(/<h2 class="rv">[\s\S]*?<\/h2>/, chap(title)) : ""; };
  const ini = s => (String(s || "").trim().split(/\s+/).pop() || "?").charAt(0).toUpperCase();

  TX.add({
    id: "thu-tay",
    name: "Thư Tay",
    desc: "Tối giản và sang trọng như một lá thư viết tay: phong bì giấy cotton có dấu sáp olive thật, tem thư, bút máy, nhánh olive ép khô, chia chương đánh số, số ngày cỡ lớn.",
    tags: ["Tối giản", "Sang trọng", "Mở phong bì"],
    style: "toi-gian",
    color: "Kem",
    badge: "Mới",
    fonts: "family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Be+Vietnam+Pro:wght@300;400;500&family=Great+Vibes",
    palette: {
      outer: "#ebe4d8 url('assets/lib/img/backgrounds/ivory-linen-table.webp') center/cover fixed", bg: "#f7f3ec", bg2: "#efe8dc", ink: "#2b2722", soft: "#7a7166", accent: "#4a5a3a", "accent-ink": "#f7f3ec",
      gold: "#a8895a", gold2: "#e7d6b5", hl: "#f7f3ec", block: "#2f3527", "block-ink": "#f2ede4", line: "rgba(242,237,228,.28)", line2: "#d8cfc0",
      ph1: "#ece5d8", ph2: "#d6cbb9", radius: "4px", map0: "#efe8dc",
      serif: '"Cormorant Garamond",Georgia,serif', sans: '"Be Vietnam Pro",system-ui,sans-serif', script: '"Great Vibes",cursive',
      env: "#efe6d6", env2: "#e4d8c4", env3: "#e9dfcd", paper: "#fffdf8", seal: "#4a5a3a", seal2: "#6b7a55",
      petals: "rgba(74,90,58,.5),rgba(168,137,90,.6),rgba(255,255,255,.9)", confetti: "#4a5a3a,#a8895a,#e7d6b5,#ffffff"
    },
    anim: { open: "envelope", ambient: "", gallery: "grid", burst: true },
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `${TXL.mc.css}
body{background:var(--outer);counter-reset:chap;font-weight:300}
.page{box-shadow:0 0 60px rgba(60,40,20,.12);background:linear-gradient(rgba(247,243,236,.62),rgba(247,243,236,.62)),url('${L("backgrounds", "ivory-cotton-paper")}') center top/100% auto repeat-y}
.tt-pen,.tt-bundle,.tt-stamp,.tt-bow,.tt-spray{position:absolute;pointer-events:none;filter:drop-shadow(0 8px 10px rgba(60,40,20,.2))}
.sec{padding:64px 30px}
.sec>h2,.block h2{font:500 30px/1.15 var(--serif);letter-spacing:.02em;text-transform:none;color:var(--ink)}
.chap{text-align:center;margin-bottom:26px;color:var(--gold)}
.chap .no{display:block;font:500 13px var(--sans);letter-spacing:.4em;padding-left:.4em;color:var(--gold)}
.chap .no::before{counter-increment:chap;content:counter(chap,upper-roman)}
.chap .rule{display:block;width:180px;height:auto;aspect-ratio:520/108;margin:6px auto 10px;object-fit:contain}
.chap h2{font:italic 500 30px/1.15 var(--serif);color:var(--ink);letter-spacing:.01em;text-transform:none}
.lbl{font:400 11.5px var(--sans);letter-spacing:.32em;text-transform:uppercase;color:var(--soft)}
.btn{border-radius:2px;font:400 13px var(--sans);letter-spacing:.18em;text-transform:uppercase;border-color:var(--ink);color:var(--ink);min-height:46px}
.btn.solid{background:var(--ink);color:var(--bg);border-color:var(--ink)}
/* bìa: phong bì */
.cover{position:fixed;inset:0;z-index:70;display:grid;place-items:center;align-content:center;gap:26px;background:#ebe4d8 url('${L("backgrounds", "ivory-linen-table")}') center/cover;text-align:center;padding:24px}
.env-back,.env-front,.env-flap{background-image:url('${L("backgrounds", "ivory-cotton-paper")}');background-size:cover;background-position:center}
.env-letter{background:linear-gradient(rgba(255,254,250,.78),rgba(255,254,250,.78)),url('${L("backgrounds", "ivory-cotton-paper")}') center/cover}
.cover .seal{width:78px;height:78px;margin:-39px 0 0 -39px;border-radius:0;background:url('${L("decorations", "seal-olive-leaf")}') center/contain no-repeat;box-shadow:none;color:transparent;filter:drop-shadow(0 6px 8px rgba(40,50,30,.4))}.cover .seal::after{border-color:#6b7a55;border-radius:50%}
.tt-stamp{width:58px;right:7%;top:6%;z-index:4;transform:rotate(6deg)}
.tt-bundle{width:130px;left:-40px;bottom:-26px;z-index:5;transform:rotate(-8deg)}
.tt-pen{width:150px;right:-18px;bottom:-12px;z-index:5;transform:rotate(-14deg)}
.env-go .tt-stamp,.env-go .tt-bundle,.env-go .tt-pen{opacity:0;transition:opacity .4s}
.cover.gone{display:none}
.cover{overflow:hidden;--mcn:linear-gradient(180deg,#75824f,#525e34);--mcc:#fffbea;--mcp:#4a4230;--mcf:var(--serif);padding:24px 0 10vh!important}
/* nắp phong bì có bóng đổ xuống thân, nhìn ra nếp gấp */
.cover .env-wrap::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;transition:opacity .3s;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 142 100' preserveAspectRatio='none'%3E%3Cfilter id='b' x='-10%25' y='-10%25' width='120%25' height='130%25'%3E%3CfeGaussianBlur stdDeviation='1.7'/%3E%3C/filter%3E%3Cpath d='M0 0H142L71 62Z' fill='%23553a14' fill-opacity='.5' filter='url(%23b)'/%3E%3Cpath d='M0 100L58 47M142 100L84 47' stroke='%23876a3c' stroke-opacity='.35' stroke-width='.5'/%3E%3C/svg%3E") center/100% 100%}.env-go .env-wrap::after{opacity:0}
.cover .env-flap{background-image:linear-gradient(180deg,rgba(255,252,244,.35),rgba(150,116,66,.16)),url('${L("backgrounds", "ivory-cotton-paper")}')}
.cover .env-front{box-shadow:none}.cover .env-back{box-shadow:0 34px 44px -18px rgba(80,58,26,.55)}.cover .env-wrap{z-index:2;width:min(96vw,440px)}.cover .to{position:relative;z-index:2}.cover .seal{width:96px!important;height:96px!important;margin:-48px 0 0 -48px!important}.env-go .mc-vat{opacity:0}
.cover .to{font:italic 400 19px var(--serif);color:var(--soft)}
.cover .to b{display:block;font:400 34px/1.2 var(--script);color:var(--ink);margin-top:4px}
.env-letter .lt{font:400 13px var(--sans);letter-spacing:.28em;text-transform:uppercase;color:var(--soft)}
.env-letter .nm{font:400 34px/1.15 var(--script);color:var(--ink);margin:6px 0}
.env-letter .dt{font:500 14px var(--serif);letter-spacing:.3em;color:var(--gold)}
.cover .hint{position:relative;z-index:6;font:500 13px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:#6a5d47;animation:hintP 2.2s ease-in-out infinite}
.cover .guest{margin-top:-6px}
.cover .to,.cover .hint,.cover .guest{transition:opacity .4s}.env-go .to,.env-go .hint,.env-go .guest{opacity:0}
/* hero */
.hero{position:relative;padding:74px 30px 40px;text-align:center}
.tt-spray{width:170px;left:-22px;top:-8px}
.archw{position:relative;width:62%;margin:70px auto 0}.archw .arch{width:100%;margin:0}
.tt-bow{width:92px;left:50%;top:-70px;margin-left:-46px;z-index:3}
.hero .lbl{display:block}
.big{display:flex;justify-content:center;align-items:center;gap:16px;margin:22px 0 8px;font:400 clamp(92px,30vw,132px)/.82 var(--serif);color:var(--ink);font-variant-numeric:lining-nums}
.big i{display:block;width:1px;height:.9em;background:var(--line2);transform:rotate(18deg)}
.hero .yr2{font:500 15px var(--sans);letter-spacing:.6em;padding-left:.6em;color:var(--gold)}
.hero h1{margin-top:34px;font:400 clamp(40px,12vw,52px)/1.08 var(--serif);color:var(--ink);overflow-wrap:anywhere}
.hero h1 em{display:block;font:italic 400 22px var(--serif);color:var(--gold);margin:4px 0}
.arch{width:62%;margin:34px auto 0;aspect-ratio:.74;border-radius:999px 999px 4px 4px;overflow:hidden;outline:1px solid var(--line2);outline-offset:8px}
.arch .ph{height:100%}
.hero .lun{margin-top:22px;font:italic 400 17px var(--serif);color:var(--soft)}
.count{display:flex;justify-content:center;gap:0;margin:26px auto 0;max-width:300px;border-top:1px solid var(--line2);border-bottom:1px solid var(--line2)}
.count div{flex:1;padding:12px 0}.count div+div{border-left:1px solid var(--line2)}
.count b{display:block;font:500 26px/1 var(--serif);font-variant-numeric:tabular-nums;color:var(--ink)}
.count span{font:400 10px var(--sans);letter-spacing:.24em;text-transform:uppercase;color:var(--soft)}
.s-note{padding:20px 40px 30px}.note{font:italic 400 21px/1.6 var(--serif);color:var(--soft)}
/* lời mời */
.tt-info .card3{position:relative;margin:0 -10px;padding:66px 32px 48px;background:url('${L("frames", "ivory-deckle-card")}') center/100% 100% no-repeat;filter:drop-shadow(0 10px 14px rgba(60,40,20,.12))}
.tt-info .card3 .sealx{position:absolute;left:50%;top:-26px;width:62px;margin-left:-31px;filter:drop-shadow(0 6px 8px rgba(40,50,30,.35))}
.tt-info .fam{display:grid;grid-template-columns:minmax(0,1fr) 1px minmax(0,1fr);gap:14px;font-size:14px;text-align:center}
.tt-info .fam .bar{background:var(--line2)}
.tt-info .fam small{display:block;margin-bottom:6px;color:var(--gold)}
.tt-info .fam b{display:block;font:500 18px/1.35 var(--serif)}
.tt-info .fam em{display:block;font-style:normal;color:var(--soft);font-size:12.5px;margin-top:6px}
.tt-info .ann{margin:30px auto 0;max-width:28ch;font:400 13px/1.8 var(--sans);letter-spacing:.2em;text-transform:uppercase;color:var(--soft)}
.tt-info .who{margin-top:22px;font:400 clamp(34px,10vw,42px)/1.15 var(--serif);color:var(--ink)}
.tt-info .role{font:400 11px var(--sans);letter-spacing:.32em;text-transform:uppercase;color:var(--gold);margin-top:6px}
.tt-info .amp{font:400 46px/1 var(--script);color:var(--gold);margin:8px 0}
/* cô dâu chú rể */
.duo2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.duo2 figure{margin:0}.duo2 figure:nth-child(2){margin-top:46px}
.duo2 .ph{aspect-ratio:.72;border-radius:999px 999px 3px 3px}
.duo2 figcaption{margin-top:12px}.duo2 b{display:block;font:500 21px/1.2 var(--serif);color:var(--ink)}
/* chuyện tình */
.tl2{list-style:none;margin:0;padding:0;text-align:left}
.tl2 li{display:grid;grid-template-columns:86px minmax(0,1fr);gap:16px;padding:18px 0;border-top:1px solid var(--line2)}
.tl2 li:last-child{border-bottom:1px solid var(--line2)}
.tl2 .y{font:400 38px/1 var(--serif);color:transparent;-webkit-text-stroke:1px var(--gold)}
.tl2 b{display:block;font:500 19px/1.3 var(--serif);color:var(--ink)}
.tl2 p{margin-top:4px;color:var(--soft);font-size:14.5px}
/* save the date */
.tt-sd .dbx{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:14px;max-width:320px;margin:0 auto}
.tt-sd .dbx span{font:400 12px var(--sans);letter-spacing:.24em;text-transform:uppercase;border-top:1px solid var(--line2);border-bottom:1px solid var(--line2);padding:8px 0}
.tt-sd .dbx b{font:400 74px/1 var(--serif);color:var(--ink)}
.tt-sd .yr{font:500 16px var(--sans);letter-spacing:.5em;margin-top:6px;padding-left:.5em;color:var(--gold)}
.tt-sd .lunar{margin-top:6px;font:italic 400 17px var(--serif);color:var(--soft)}
.tt-sd .when{margin-top:18px;font:400 13px var(--sans);letter-spacing:.2em;text-transform:uppercase;color:var(--soft)}
.cal{margin:26px auto 0;max-width:330px;background:transparent;padding:0}
.cal p{font:italic 400 22px var(--serif);color:var(--ink)}
.grid .h{color:var(--gold);font-family:var(--sans);font-weight:400}
.grid span{font-family:var(--serif);font-size:16px}
.grid .wd{color:var(--bg)}.grid .wd svg{color:var(--seal,#4a5a3a)}
.envp{margin:0 0 26px;border-radius:2px;height:200px}
/* các buổi lễ: thẻ vé */
.tix{display:grid;gap:22px}
.tix .t .stp{position:absolute;right:12px;top:12px;width:44px;transform:rotate(5deg);filter:drop-shadow(0 3px 4px rgba(60,40,20,.2))}
.tix .t{position:relative;background:var(--paper,#fffdf8) url('${L("backgrounds", "ivory-cotton-paper")}') center/cover;border:1px solid var(--line2);padding:24px 22px 20px;text-align:center}
.tix .t::before,.tix .t::after{content:"";position:absolute;top:50%;width:22px;height:22px;margin-top:-11px;border-radius:50%;background:var(--bg);border:1px solid var(--line2)}
.tix .t::before{left:-12px;clip-path:inset(0 0 0 50%)}.tix .t::after{right:-12px;clip-path:inset(0 50% 0 0)}
.tix .tt{font:italic 500 24px var(--serif);color:var(--ink)}
.tix .tm{display:flex;justify-content:center;gap:12px;margin:10px 0 12px;font:400 13px var(--sans);letter-spacing:.2em;color:var(--gold)}
.tix .cut{border:0;border-top:1px dashed var(--line2);margin:14px 0}
.tix .vn{font:500 18px var(--serif);color:var(--ink)}.tix .ad{color:var(--soft);font-size:14px;margin-top:2px}
.tix .gmap,.tix .map{margin:14px 0 0;border-radius:2px;max-width:none}
.tix .btns{margin-top:14px}
/* section chung */
.track{padding-inline:20%}.slide .ph,.g-grid .gi .ph{border-radius:2px}
.g-grid .gi:first-child{grid-column:span 2}.g-grid .gi:first-child .ph{aspect-ratio:1.4}.g-grid .gi:nth-child(even):last-child{grid-column:span 2}.g-grid .gi:nth-child(even):last-child .ph{aspect-ratio:1.4}
.tl::before,.tl .fill{left:66px}.tl b{font-family:var(--serif);font-weight:500;color:var(--ink)}.tl .dot{border-color:var(--gold)}.tl .fill{background:var(--gold)}.tl .ic{color:var(--gold)}
.s-book{background:var(--bg2);color:var(--ink)}.wish{background:var(--paper,#fffdf8);border-color:var(--line2)}.wish b{color:var(--ink)}
.s-book .btn.solid{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.box{width:170px;height:186px;background:url('${L("decorations", "ivory-gift")}') center 4px/contain no-repeat}.box .base,.box .lid,.box .rib,.box .bow{display:none}.box .shadow{left:32px;right:32px}
.tl .ic{width:44px;height:44px;margin:-8px 8px -8px 0}.tl .ic img{width:44px;height:44px;object-fit:contain}
.sheet h3{font:italic 500 28px var(--serif);color:var(--ink)}
.s-rsvp{background:var(--bg2)}
.thanks{padding:40px 30px 110px}
.thanks p{font:italic 400 20px/1.55 var(--serif)}
.thanks .sig{font:400 50px/1.2 var(--script);color:var(--ink)}
.thanks .end{margin-top:24px;font:400 11px var(--sans);letter-spacing:.4em;color:var(--gold)}
.thanks .still{position:relative;height:150px;max-width:320px;margin:26px auto 0}
.thanks .still .tt-bundle{left:8%;bottom:0;width:150px;transform:rotate(-14deg)}.thanks .still .tt-pen{right:2%;bottom:20px;width:200px;transform:rotate(-18deg)}
.foot{aspect-ratio:.8;max-width:260px;border-radius:999px 999px 2px 2px}
.music{background:var(--ink)}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.wish{color:var(--ink)}.s-book .btn.solid{background:var(--accent);color:#fff;border-color:var(--accent)}
.s-book{${TXL.nen("var(--bg2)","van-giay",.3)}}${TXL.catMep(".s-book","xe",4,36)}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover">
        <p class="to">Bạn có một lá thư từ<b>${e(a.short)} &amp; ${e(b.short)}</b></p>
        <div class="env-wrap">
          <div class="env-back"></div>
          <div class="env-letter"><div><p class="lt">Thiệp mời</p><p class="nm">${e(a.short)} &amp; ${e(b.short)}</p><p class="dt">${p.d} · ${p.m} · ${p.y}</p></div></div>
          <div class="env-front"></div><div class="env-flap"></div>${img("decorations", "vintage-stamp", "tt-stamp", ' loading="eager"')}${img("flowers", "ivory-dried-bundle", "tt-bundle", ' loading="eager"')}${img("decorations", "fountain-pen", "tt-pen", ' loading="eager"')}
          <span class="seal">${e(ini(a.short))}</span>
        </div>
        <div class="mc-khung truoc">${TXL.mc.vat("flowers/ivory-corner-spray", "width:min(50vw,240px);left:-6%;top:-1vh;filter:drop-shadow(0 12px 10px rgba(70,55,30,.3))", "-130px -120px", "--so:0% 0%;--sa:1.2deg;--sw:7s")}${TXL.mc.vat("nhoe/hoa-nga", "width:min(84vw,400px);right:-48%;bottom:-15vh;transform-origin:center", "160px 110px")}</div>
        ${TXL.mc.nut("Mở thư", guestLine)}
      </div>`;
    },
    hero: ({ e, H, d, o }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const pic = d.photos.cover || o.demoPhotos[0] || "";
      return `<section class="hero">${img("flowers", "ivory-corner-spray", "tt-spray", ' loading="eager"')}
        <span class="lbl" data-a="fade">${e(d.title || "Save the date")}</span>
        <div class="big" aria-label="Ngày ${p.d} tháng ${p.m}"><span data-a="mask-up">${String(p.d).padStart(2, "0")}</span><i data-a="fade" data-d="300"></i><span data-a="mask-up" data-d="200">${String(p.m).padStart(2, "0")}</span></div>
        <p class="yr2" data-a="fade" data-d="400">${p.y}</p>
        <h1><span data-a="chars" data-d="300">${e(a.short)}</span><em data-a="fade" data-d="700">cùng</em><span data-a="chars" data-d="800">${e(b.short)}</span></h1>
        <div class="archw">${img("decorations", "ivory-silk-bow", "tt-bow", ' loading="eager"')}<div class="arch" data-a="zoom-out" data-t="1400">${H.ph(pic, "Ảnh cưới")}</div></div>
        <p class="lun" data-a="fade">${e(U.lunarText(d.party.date))}</p>
        <div data-a="fade-up">${H.count()}</div>
      </section>`;
    },
    sections: {
      note: ({ e, d }) => `<section class="sec s-note"><p class="note" data-a="words">${e(d.coverNote)}</p></section>`,
      info: ({ e, H, d }) => {
        const [a, b] = H.names(d);
        const fam = (p, lab) => `<div><small class="lbl">${lab}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
        return `<section class="sec tt-info">${chap("Lời mời")}<div class="card3">${img("decorations", "seal-olive-leaf", "sealx")}
          ${d.show.family ? `<div class="fam" data-a="fade-up">${fam(a, a === d.groom ? "Nhà trai" : "Nhà gái")}<span class="bar"></span>${fam(b, b === d.groom ? "Nhà trai" : "Nhà gái")}</div>` : ""}
          ${d.intro ? `<p class="ann" data-a="fade">${e(d.intro)}</p>` : ""}
          <p class="who" data-a="fade-up">${e(a.full)}</p><p class="role">${e(a.role)}</p>
          <p class="amp" data-a="zoom-in">&amp;</p>
          <p class="who" data-a="fade-up">${e(b.full)}</p><p class="role">${e(b.role)}</p>
        </div></section>`;
      },
      couple: ({ e, H, d, o }) => {
        const [a, b] = H.names(d), src = p => (p === d.groom ? d.photos.groom : d.photos.bride) || "";
        const f = (p, i) => `<figure data-a="${i ? "slide-r" : "slide-l"}">${H.ph(src(p) || o.demoPhotos[9 + i] || "", p.short)}<figcaption><small class="lbl">${p === d.groom ? "Chú rể" : "Cô dâu"}</small><b>${e(p.full)}</b></figcaption></figure>`;
        return `<section class="sec">${chap("Hai chúng mình")}<div class="duo2">${f(a, 0)}${f(b, 1)}</div></section>`;
      },
      story: ({ e, d }) => `<section class="sec">${chap("Chuyện của chúng mình")}<ol class="tl2">${d.story.filter(s => s.title || s.text).map((s, i) => `<li data-a="fade-up" data-d="${i * 80}"><span class="y">${e(s.when)}</span><div><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</div></li>`).join("")}</ol></section>`,
      party: ({ e, H, d }) => {
        const p = U.parts(d.party.date), m = d.events[d.sd.event] || {};
        const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
        return `<section class="sec tt-sd">${chap(d.title || "Ngày trọng đại")}
          ${d.sd.envPhoto ? `<div class="envp" data-a="zoom-out">${H.ph(d.sd.envPhoto, "Ảnh cưới")}</div>` : ""}
          <div class="dbx" data-a="fade-up"><span>${e(p.dow)}</span><b>${p.d}</b><span>Tháng ${p.m}</span></div>
          <p class="yr">${p.y}</p><p class="lunar">${e(U.lunarText(d.party.date))}</p>
          <p class="when">${e(m.title || "Tiệc cưới")} · ${e(H.t(d, d.party.time))}</p>
          <div class="cal" data-a="fade-up"${d.sd.calBg ? ` style="background:linear-gradient(rgba(247,243,236,.86),rgba(247,243,236,.86)),url('${e(d.sd.calBg)}') center/cover;padding:14px"` : ""}><p>Tháng ${p.mn} · ${p.y}</p><div class="grid" id="grid"></div></div>
          <div class="btns" data-a="fade"><a class="btn" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div>
        </section>`;
      },
      venue: ({ e, H, d, o }) => {
        const places = d.events.filter(p => p.venue || p.address);
        if (!places.length) return "";
        return `<section class="sec">${chap(places.length > 1 ? "Các buổi lễ" : "Địa điểm")}<div class="tix">${places.map((p, i) => { const src = p.showMap !== false ? H.embed(p, o) : ""; return `<article class="t" data-a="fade-up" data-d="${i * 100}">${img("decorations", "vintage-stamp", "stp")}
            <p class="tt">${e(p.title || "")}</p><p class="tm"><span>${e(H.t(d, p.time))}</span><span>·</span><span>${e(H.dm(p.date))}</span></p>
            <hr class="cut"><p class="vn">${e(p.venue)}</p><p class="ad">${e(p.address)}</p>
            ${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? H.MAP : "")}
            ${p.map || p.address ? `<div class="btns"><a class="btn" href="${e(H.mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>` : ""}</article>`; }).join("")}</div></section>`;
      },
      album: W("album", "Khoảnh khắc"),
      timeline: c => { const h = W("timeline", "Lịch trình")(c); if (!h) return ""; let k = 0; const keys = c.d.timeline.filter(r => (r[0] || r[1]) && c.H.icons[r[2]]).map(r => r[2]); return h.replace(/<em class="ic">[\s\S]*?<\/em>/g, () => { const n = ICON[keys[k++]]; return n ? `<em class="ic">${img("illustrations", "ivory-" + n, "")}</em>` : ""; }); },
      dress: W("dress", "Trang phục"),
      rsvp: c => c.sec.rsvp(c.d),
      wishes: W("wishes", "Sổ lưu bút"),
      gift: W("gift", "Hộp mừng cưới"),
      thanks: ({ e, H, d }) => { const [a, b] = H.names(d); return `<footer class="thanks">${d.photos.foot ? `<div class="foot" data-a="zoom-out">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : ""}<p data-a="words">${e(d.thanks)}</p><p class="sig" data-a="fade-up">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p><p class="end">— THƯ HẾT —</p><div class="still">${img("flowers", "ivory-dried-bundle", "tt-bundle")}${img("decorations", "fountain-pen", "tt-pen")}</div></footer>`; }
    }
  });
})();
