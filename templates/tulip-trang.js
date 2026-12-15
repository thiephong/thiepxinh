/* Mẫu 2: Tulip Trắng — nền lụa kem, khung vòm, tulip trắng lá xanh rêu, chữ viết tay */
(function () {
  const TULIP = (x, y, s, r, c = "#fbfaf5") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <path d="M0 0C-2 30 -1 60 2 96" stroke="#5f7149" stroke-width="3" fill="none"/>
    <path d="M1 70C-20 52 -34 50 -44 58C-30 60 -14 66 1 82z" fill="#6f8457"/>
    <path d="M2 56C18 36 32 34 40 40C28 44 16 54 3 70z" fill="#82976a"/>
    <path d="M0 4C-15 4 -19 -16 -15 -32C-9 -24 -5 -24 0 -36C5 -24 9 -24 15 -32C19 -16 15 4 0 4z" fill="${c}" stroke="#d6d2c2" stroke-width="1.2"/>
    <path d="M0 4C-6 -6 -6 -22 0 -36M0 4C6 -6 6 -22 0 -36" stroke="#e2ddcc" stroke-width="1" fill="none"/></g>`;
  const BED = (w = 360) => `<svg class="bed" viewBox="0 0 ${w} 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${TULIP(30, 60, .9, -18)}${TULIP(80, 40, 1.05, -6)}${TULIP(130, 66, .8, 10)}${TULIP(185, 36, 1.1, -2)}${TULIP(240, 62, .85, 14)}${TULIP(290, 44, 1, 6)}${TULIP(338, 70, .8, 20)}</svg>`;
  const HEARTS = `<svg class="hearts" viewBox="0 0 60 30" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M22 27S4 17 4 9a7 7 0 0 1 18-3a7 7 0 0 1 18 3c0 8-18 18-18 18z"/><path d="M38 27S20 17 20 9a7 7 0 0 1 18-3a7 7 0 0 1 18 3c0 8-18 18-18 18z"/></g></svg>`;
  TX.add({
    id: "tulip-trang",
    name: "Tulip Trắng",
    desc: "Khung vòm trên nền lụa kem, tulip trắng nở khi mở thiệp, chữ viết tay xanh rêu.",
    tags: ["Hiện đại", "Xanh rêu", "Hoa tulip"],
    color: "Xanh",
    badge: "Mới",
    fonts: "family=Dancing+Script:wght@500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600",
    css: `
body{--outer:linear-gradient(160deg,#e9e6da,#d9d6c6) fixed #e3e0d2;--bg:#faf8f2;--bg2:#f1eee3;--ink:#2f3527;--soft:#6c7262;--accent:#4f6340;--accent-ink:#faf8f2;--hl:#f3efe0;--gold:#b9a46a;--gold2:#e6d9a8;--block:#55683f;--block-ink:#faf8f2;--line:rgba(250,248,242,.35);--line2:#d9d5c4;--ph1:#ece9dd;--ph2:#cfd3bd;--radius:22px;--map0:#f1eee3;--script:"Dancing Script",cursive;--serif:"Playfair Display",Georgia,serif;--sans:"Be Vietnam Pro",system-ui,sans-serif;--petals:rgba(255,255,255,.95),rgba(230,226,208,.9),rgba(150,170,120,.6);--confetti:#4f6340,#b9a46a,#ffffff,#82976a,#e6d9a8}
.bed{display:block;width:100%;height:auto}
.hearts{width:46px;height:24px;color:var(--accent)}
.silk{background:radial-gradient(ellipse at 20% 10%,#fff 0,transparent 50%),radial-gradient(ellipse at 80% 60%,#fff 0,transparent 45%),linear-gradient(170deg,#f6f3ea,#ebe6d6)}
.cover{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;transition:opacity .9s .8s}
.cover.go{opacity:0;pointer-events:none}.cover.gone{display:none}
.arch{position:relative;width:min(330px,100%);padding:56px 22px 0;text-align:center;background:#fffdf8;border-radius:170px 170px 16px 16px;box-shadow:0 0 0 8px rgba(255,255,255,.6),0 0 0 9px #d8d2bd,0 30px 60px -24px rgba(60,70,40,.45);overflow:hidden;display:flex;flex-direction:column;align-items:center;gap:6px;animation:archIn 1.1s cubic-bezier(.2,.7,.2,1) both}
.arch .cap{font:600 26px/1.05 var(--serif);color:#2f3527}.arch .cap i{display:block;font:500 34px/1 var(--script);color:var(--accent);font-style:normal}
.arch .nm{font:500 40px/1.1 var(--script);color:var(--accent)}
.arch .dt{font:500 16px var(--serif);letter-spacing:.2em;color:var(--soft)}
.arch .guest{margin:2px 0 0}
.arch .open{margin:12px 0 4px;border:0;border-radius:999px;padding:14px 38px;background:var(--accent);color:var(--accent-ink)!important;font:600 15.5px var(--sans);box-shadow:0 12px 22px -10px rgba(60,80,40,.7);animation:bob 2.2s ease-in-out infinite}
.arch .bed{margin:0 -22px;width:calc(100% + 44px);transform-origin:50% 100%}
.cover.go .arch{animation:archOut 1.3s cubic-bezier(.6,0,.3,1) forwards}
.cover.go .arch .bed g g,.cover.go .arch .bed>g{transition:transform 1s}
@keyframes archIn{from{opacity:0;transform:translateY(40px) scale(.94)}}
@keyframes archOut{30%{transform:scale(1.04)}to{transform:scale(2.6);opacity:0}}
.hero{position:relative;padding:44px 20px 0;text-align:center}
.hero .frame{position:relative;width:min(300px,86%);margin:0 auto;aspect-ratio:.74;padding:10px;background:#fff;border-radius:150px 150px 10px 10px;box-shadow:0 0 0 1px #ddd7c4,0 26px 40px -22px rgba(60,70,40,.5)}
.hero .frame .ph{border-radius:142px 142px 4px 4px}
.hero .cap{font:600 30px/1 var(--serif);color:#2f3527;margin-bottom:18px}.hero .cap i{display:block;font:500 38px/1 var(--script);color:var(--accent);font-style:normal}
.hero h1{margin-top:26px;font:500 48px/1.1 var(--script);color:var(--accent)}
.hero h1 .hearts{display:block;margin:4px auto}
.hero .when{margin-top:10px;font:500 17px var(--serif);letter-spacing:.3em;color:var(--soft)}
.hero .bed{margin:18px -20px 0;width:calc(100% + 40px)}
.count{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;max-width:320px;margin:22px auto 0}
.count div{border:1px solid var(--line2);border-radius:14px;padding:10px 0 8px;background:#fff}
.count b{display:block;font:600 26px/1 var(--serif);color:var(--accent);font-variant-numeric:tabular-nums}
.count span{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--soft)}
.block h2{font:500 34px var(--script);letter-spacing:0;text-transform:none}
.who{font-weight:600}
.sec>h2{font:500 36px var(--script);letter-spacing:0;text-transform:none}
.dB{left:0;right:0;bottom:-2px;opacity:.9}
.dB .bed{transform:scaleY(.7);transform-origin:bottom}
.s-info .block,.s-party .block{padding-bottom:60px;overflow:hidden}`,
    cover: ({ e, H, d, guestLine }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      return `<div class="cover silk" id="cover"><div class="arch">
        <p class="cap">SAVE<i>the</i>DATE</p>
        <p class="nm">${e(a.short)}</p>${HEARTS}<p class="nm">${e(b.short)}</p>
        <p class="dt">${p.d}.${p.m}.${p.y}</p>
        ${guestLine}
        <button class="open" id="open" type="button">Mở thiệp</button>
        ${BED()}</div></div>`;
    },
    hero: ({ e, H, d }) => {
      const [a, b] = H.names(d), p = U.parts(d.party.date);
      const cap = /save the date/i.test(d.title) ? `SAVE<i>the</i>DATE` : e(d.title);
      return `<section class="hero silk">
        <p class="cap rv">${cap}</p>
        <div class="frame rv">${H.ph(d.photos.cover, "Ảnh bìa")}</div>
        <h1 class="rv">${e(a.short)}${HEARTS}${e(b.short)}</h1>
        <p class="when rv">${p.d} · ${p.m} · ${p.y}</p>
        <div class="count rv" aria-live="polite"><div><b id="cdD">–</b><span>Ngày</span></div><div><b id="cdH">–</b><span>Giờ</span></div><div><b id="cdM">–</b><span>Phút</span></div><div><b id="cdS">–</b><span>Giây</span></div></div>
        ${BED()}
      </section>`;
    },
    script: `document.addEventListener("DOMContentLoaded",function(){var b=document.querySelector(".hero .bed");document.querySelectorAll(".dB").forEach(function(x){if(b)x.innerHTML=b.outerHTML})});`
  });
})();
