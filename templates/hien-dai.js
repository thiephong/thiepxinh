/* Mẫu 3: Hiện Đại — ảnh tràn màn hình, chữ viết tay lớn, màn mở kéo lên như rèm, tông than chì và vàng */
(function () {
  TX.add({
    id: "hien-dai",
    name: "Ảnh Tràn Viền",
    desc: "Ảnh cưới phủ kín màn hình, dòng chữ viết tay lớn, mở thiệp bằng hiệu ứng kéo rèm.",
    demo: ["hd-1", "hd-2", "hd-3", "02", "hd-1", "hd-2", "hd-3", "01", "hd-1", "10", "hd-3", "hd-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Hiện đại", "Có ảnh", "Than chì"],
    color: "Đen",
    badge: "Hot",
    order: ["hero", "note", "info", "couple", "story", "album", "party", "venue", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    sections: { timeline: c => TXL.icoLich(c.sec.timeline(c.d), c, "gold") },
    fonts: "family=Allura&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@300;400;500;600",
    css: `
body{--outer:#121212;--bg:#f6f3ee;--bg2:#ece7df;--ink:#1f1d1b;--soft:#6e6860;--accent:#1f1d1b;--accent-ink:#f6f3ee;--hl:#d8b878;--gold:#b08d57;--gold2:#e7cf9d;--block:#1f1d1b;--block-ink:#f6f3ee;--line:rgba(216,184,120,.35);--line2:#d6cfc3;--ph1:#d9d2c6;--ph2:#9d958a;--radius:4px;--map0:#ece7df;--script:"Allura",cursive;--serif:"Playfair Display",Georgia,serif;--sans:"Be Vietnam Pro",system-ui,sans-serif;--petals:rgba(255,255,255,.85),rgba(216,184,120,.8);--confetti:#1f1d1b,#b08d57,#e7cf9d,#ffffff}
.cover{position:fixed;inset:0;z-index:60;overflow:hidden;transition:transform 1.4s cubic-bezier(.7,0,.25,1),filter 1.4s}
.cover.go{transform:translateY(-100%);filter:blur(4px)}.cover.gone{display:none}
.cover .ph{position:absolute;inset:0;animation:kb 14s ease-out both}
.cover::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,.05) 40%,rgba(0,0,0,.7))}
.cover .in{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:14px;padding:56px 22px 34px;text-align:center;color:#fff}
.cover .big{font:400 clamp(44px,13vw,62px)/1.02 var(--script);text-shadow:0 2px 18px rgba(0,0,0,.4);animation:write 1.6s .3s both}
.cover .nm{font:500 15px var(--serif);letter-spacing:.32em;text-transform:uppercase}
.cover .dt{font:500 15px var(--serif);letter-spacing:.3em;margin-top:6px;opacity:.9}
.cover .guest{color:#fff;margin-top:10px}.cover .guest b{color:var(--gold2)}
.cover .open{margin-top:22px;border:1px solid rgba(255,255,255,.8);border-radius:999px;padding:14px 38px;background:rgba(255,255,255,.12);backdrop-filter:blur(6px);color:#fff;font:500 15px var(--sans);letter-spacing:.1em;animation:bob 2.2s ease-in-out infinite}
.cover .chev{display:block;margin:10px auto 0;width:22px;height:22px;border-right:1.5px solid #fff;border-bottom:1.5px solid #fff;transform:rotate(45deg);animation:bob 1.6s ease-in-out infinite;opacity:.8}
@keyframes kb{from{transform:scale(1.15)}}
@keyframes write{from{clip-path:inset(0 100% 0 0);opacity:.3}to{clip-path:inset(0 0 0 0)}}
.hero{position:relative;height:min(92vh,760px);min-height:560px;color:#fff;text-align:center}
.hero .ph{position:absolute;inset:0}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 35%,transparent 55%,rgba(0,0,0,.75))}
.hero .in{position:absolute;inset:auto 0 0;z-index:1;padding:0 22px 36px}
.hero .cap{font:400 52px/1 var(--script);color:#fff}
.hero h1{margin-top:10px;font:500 17px var(--serif);letter-spacing:.3em;text-transform:uppercase}
.hero h1 span{color:var(--gold2)}
.hero .when{margin-top:6px;font:500 15px var(--serif);letter-spacing:.3em;opacity:.9}
.count{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;max-width:320px;margin:20px auto 0;border-top:1px solid rgba(255,255,255,.4)}
.count div{padding:10px 0 0}.count div+div{border-left:1px solid rgba(255,255,255,.25)}
.count b{display:block;font:500 26px/1 var(--serif);font-variant-numeric:tabular-nums}
.count span{font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;opacity:.8}
.sec>h2{font:400 44px/1.1 var(--script);letter-spacing:0;text-transform:none}
.block h2{font:400 42px/1.1 var(--script);letter-spacing:0;text-transform:none}
.block{margin:0;border-radius:0}.block::before{inset:12px;border-radius:0}
.who{font-size:clamp(36px,10vw,46px)}
.datebox .d{font-weight:500}
.slide .ph{border-radius:2px}
.music{background:#1f1d1b}
.thanks .sig{font-size:54px}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.page{background:linear-gradient(rgba(248,245,240,.35),rgba(248,245,240,.35)),url('${TXL.lib("backgrounds","ivory-pearl-paper")}') center top/100% auto repeat-y}
.hero{-webkit-mask:linear-gradient(#000 86%,transparent);mask:linear-gradient(#000 86%,transparent);margin-bottom:-14px}.hero .in{padding-bottom:92px}
.hero::after{background:linear-gradient(180deg,rgba(20,18,16,.28),transparent 32%,transparent 46%,rgba(20,18,16,.62) 82%)}
.block{background:linear-gradient(rgba(24,22,20,.2),rgba(24,22,20,.2)),url('${TXL.lib("backgrounds","charcoal-gold-paper")}') center/cover;margin:0;padding-block:78px 84px}.block::before{inset:46px 16px;border-color:rgba(216,184,120,.28)}
${TXL.catMep(".block","xe",2,40).replace(/margin-block[^}]*/,"")}
.block .cal{border-radius:3px;background:#f8f4ec}.split div{border-radius:3px}
.s-book{background:url('${TXL.lib("backgrounds","charcoal-gold-paper")}') center/cover}${TXL.catMep(".s-book","xe",9,40)}
.cp .ph{border-radius:3px!important;filter:saturate(.92)}.cph{opacity:.65}
.sec{padding-block:50px}.gmap{border-radius:3px;border:0;box-shadow:0 0 0 7px #fffdf8,0 24px 44px -28px rgba(0,0,0,.45)}
${TXL.quaCss("black-gold-gift")}${TXL.icoCss}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover" id="cover">${H.ph(d.photos.cover, "Ảnh bìa")}<div class="in">
        <p class="big">We're getting married</p>
        <div><p class="nm">${e(a.short)} &amp; ${e(b.short)}</p><p class="dt">${p.d}.${p.m}.${p.y}</p>${guestLine}
        <button class="open" id="open" type="button">Mở thiệp</button><span class="chev"></span></div></div></div>`;
    },
    hero: ({ e, H, d }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<section class="hero">${H.ph(d.photos.album[0] || d.photos.cover, "Ảnh bìa")}<div class="in">
        <p class="cap rv">${e(d.title)}</p>
        <h1 class="rv">${e(a.short)} <span>&amp;</span> ${e(b.short)}</h1>
        <p class="when rv">${p.dow} · ${p.d}.${p.m}.${p.y}</p>
        <div class="count rv" aria-live="polite"><div><b id="cdD">–</b><span>Ngày</span></div><div><b id="cdH">–</b><span>Giờ</span></div><div><b id="cdM">–</b><span>Phút</span></div><div><b id="cdS">–</b><span>Giây</span></div></div>
      </div></section>`;
    }
  });
})();
