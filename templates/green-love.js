/* Mẫu: Green Love — tái tạo bố cục và hành vi của mẫu "Green Love" (tham khảo mongmer.com), xem research/green-love/README.md.
   Kiểu "canvas": thiết kế trên khổ 430px, mọi phần tử đặt tuyệt đối theo số đo, cả khung co giãn theo màn hình (CSS zoom).
   Dữ liệu (tên, gia đình, sự kiện, ảnh) lấy từ Wedding Data; số lượng sự kiện thay đổi thì các phần bên dưới tự dời xuống.
   Ảnh trang trí (cửa, dấu sáp, tim, nhẫn) tự tạo bằng AI, lưu ở assets/lib/img/green-love/. Không dùng mã, ảnh hay font của Mộng Mer. */
(function () {
  const A = window.TXL;
  const PK = "green-love";
  const OL = "#5D733F", INK = "#30451C";
  const P = {
    outer: "#eeeeee", bg: "#ffffff", bg2: "#f3f5ef", ink: INK, soft: "#6b7560", accent: OL, "accent-ink": "#ffffff",
    gold: OL, gold2: "#dfe6d4", hl: "#ffffff", block: OL, "block-ink": "#ffffff", line: "rgba(255,255,255,.3)", line2: "#dfe3d8",
    ph1: "#e7ebe0", ph2: "#c5cfb6", radius: "10px", map0: "#f3f5ef",
    serif: '"Lora",Georgia,serif', sans: '"Lora",Georgia,serif', script: '"Great Vibes",cursive',
    petals: "rgba(93,115,63,.5),rgba(255,255,255,.9)", confetti: "#5D733F,#dfe6d4,#ffffff,#9B2A2A"
  };
  const r1 = n => Math.round(n * 10) / 10;
  /* phần tử đặt tuyệt đối trên khổ 430 */
  /* chữ dài hơn n ký tự thì thu nhỏ cho vừa một dòng */
  const co = (px, n, ...t) => +(px * Math.max(.6, Math.min(1, n / Math.max(1, ...t.map(v => String(v || "").length))))).toFixed(2);
  const box = (y, x, w, h, inner, cls = "", an = "", style = "") => `<div class="gb ${cls}" style="top:${r1(y)}px;left:${r1(x)}px;width:${r1(w)}px;${h ? `height:${r1(h)}px;` : ""}${style}"${an}>${inner}</div>`;
  /* hiệu ứng hiện khi cuộn tới (số đo từ mẫu): kiểu, thời lượng ms, trễ ms */
  const an = (k, t = 1500, d = 500) => ` data-a="gl-${k}" data-t="${t}" data-d="${d}"`;
  const up = s => U.esc(String(s || "")).toUpperCase();

  TX.add({
    id: "green-love",
    name: "Green Love",
    desc: "Tối giản xanh olive: ảnh cưới tràn viền, khối olive xen ảnh, hai buổi lễ với ngày lớn, mở thiệp bằng cửa trượt có dấu sáp.",
    demo: ["gl-1", "gl-2", "gl-3", "12", "gl-1", "gl-2", "gl-3", "03", "gl-1", "10", "gl-3", "gl-2"].map(n => `assets/demo/${n}.webp`),
    tags: ["Tối giản", "Hiện đại", "Nhiều ảnh"],
    style: "toi-gian",
    color: "Xanh olive",
    badge: "Mới",
    fonts: "family=Lora:ital,wght@0,400;0,500;0,700;1,400&family=Great+Vibes&family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Monsieur+La+Doulaise",
    palette: P,
    ownBar: true,
    anim: { open: "door", ambient: "", gallery: "strip", burst: false },
    order: ["hero"],
    css: `${A.css}
body{background:#eeeeee;font-family:var(--serif)}
.page{max-width:430px;background:#fff;box-shadow:0 0 40px rgba(0,0,0,.12)}
.gl{position:relative;width:100%;overflow:hidden}
.gl-st{position:relative;width:430px;zoom:var(--k,1)}
.gb{position:absolute;box-sizing:border-box}
.gb p{margin:0}
.gb .ph{position:absolute;inset:0;border-radius:0}
/* ô ảnh ngang / thấp: giữ khuôn mặt (thường ở 1/4 trên ảnh dọc) */
.ft .ph img{object-position:50% 12%}
.t{font-family:Lora,Georgia,serif;color:${OL};text-align:center;line-height:1.5}
.t.up{text-transform:uppercase}.t.b{font-weight:700}.t.dk{color:${INK}}.t.w{color:#fff}
.olive{background:${OL}}
.grad{background:linear-gradient(180deg,rgba(255,255,255,0) 0%,rgba(0,0,0,.6) 100%)}
.btn-map{display:flex;align-items:center;justify-content:center;border-radius:100px;background:${OL};color:#fff;font:400 16.34px/1.8 Lora,serif;text-transform:uppercase;text-decoration:none}
.gb.pulse>*{animation:gl-pulse 4.2s ease-in-out .5s infinite}
@keyframes gl-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}
/* hiện khi cuộn tới — số đo mẫu: dịch 50px, ease */
[data-a^=gl-]{transition-timing-function:cubic-bezier(.22,.61,.24,1)}
.a-pre[data-a=gl-up]{opacity:0;transform:translateY(20px)}
.a-pre[data-a=gl-down]{opacity:0;transform:translateY(-20px)}
.a-pre[data-a=gl-left]{opacity:0;transform:translateX(22px)}
.a-pre[data-a=gl-right]{opacity:0;transform:translateX(-22px)}
.a-pre[data-a=gl-zoom]{opacity:0;transform:scale(.95)}
.a-pre[data-a=gl-flip]{opacity:0;transform:translateY(16px) scale(.98)}
.a-pre[data-a=gl-fade]{opacity:0}
/* bìa: cửa trượt */
.cover.gl-door{position:fixed;inset:0;z-index:70;overflow:hidden;--seal:min(26vw,120px);background:transparent}
.cover.gone{display:none}
.cover.gl-door .dr-inv{top:auto;bottom:calc(50% + var(--seal)/2 + 14px);padding:0 24px}.cover.gl-door .dr-inv b{font-size:clamp(30px,9.4vw,42px);line-height:1.12;text-wrap:balance}.cover.gl-door{--seal:min(31vw,148px,20vh)!important;--mcn:linear-gradient(180deg,#a3303a,#7c1a26);--mcc:#fff4e6;--mcf:"Playfair Display",Georgia,serif}
.dr-l,.dr-r{position:absolute;top:0;width:50%;height:100%;background:#E4D5C0;transition:transform 3s cubic-bezier(.65,0,.35,1);will-change:transform}
.dr-l{left:0;z-index:1}.dr-r{right:0;z-index:2}
.dr-l .tx,.dr-r .tx{position:absolute;inset:0;background:url("${A.pk(PK, "door")}") 50%/cover no-repeat;mix-blend-mode:multiply;opacity:.88}
.dr-l::before,.dr-r::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.16) 0%,transparent 22% 78%,rgba(0,0,0,.16) 100%);z-index:1}
.dr-l::after{content:"";position:absolute;right:0;top:0;width:14px;height:100%;background:linear-gradient(270deg,rgba(0,0,0,.32),transparent);z-index:1}
.dr-r::after{content:"";position:absolute;left:0;top:0;width:14px;height:100%;background:linear-gradient(90deg,rgba(0,0,0,.28),transparent);z-index:1}
.dr-seal{position:absolute;top:50%;left:0;z-index:3;width:var(--seal);transform:translate(-50%,-50%);filter:drop-shadow(0 10px 18px rgba(0,0,0,.38));animation:gl-seal 2.2s ease-in-out infinite}
@keyframes gl-seal{50%{transform:translate(-50%,-50%) scale(1.04)}}
.dr-inv{position:absolute;left:0;right:0;top:calc(50% - var(--seal) / 2 - 92px);z-index:4;text-align:center;color:#9B2A2A;font:400 13px/1.5 Lora,serif;letter-spacing:.22em;text-transform:uppercase;pointer-events:none}
.dr-inv b{display:block;margin-top:6px;font:400 34px/1.2 "Great Vibes",cursive;letter-spacing:0;text-transform:none}
.dr-hint{position:absolute;left:0;right:0;bottom:max(28px,calc(env(safe-area-inset-bottom) + 16px));z-index:4;text-align:center;color:#8a1f1f;font:600 13px Lora,serif;letter-spacing:.2em;text-indent:.2em;animation:gl-hint 2.4s ease-in-out infinite;pointer-events:none}
@keyframes gl-hint{50%{opacity:.35}}
.dr-hit{position:absolute;inset:0;z-index:5;border:0;background:transparent;cursor:pointer}
.dr-open .dr-l{transform:translateX(calc(-100% - var(--seal) / 2 - 24px))}
.dr-open .dr-r{transform:translateX(calc(100% + var(--seal) / 2 + 24px))}
.dr-open .dr-inv,.dr-open .dr-hint{opacity:0;transition:opacity .5s}
/* RSVP + đếm ngược */
.rs-k{font:400 12px Lora,serif;letter-spacing:.3em;color:${OL}}
.rs-t{font:600 19px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#1d1d1d}
.rs-b{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border:0;border-radius:999px;background:${OL};color:#fff;font:500 14px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer}
.rs-b svg{width:15px;height:15px}
.gb .s-rsvp{padding:0;background:transparent}.gb .sheet.inline{margin:0;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.08)}
.gb .count{display:flex;gap:10px;margin:0;max-width:none;height:100%}
.gb .count div{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;border-radius:10px;background:${OL};color:#fff;padding:0}
.gb .count b{font:500 20px/1.2 Lora,serif;color:#fff}.gb .count span{font:400 14.6px Lora,serif;color:#fff;text-transform:none;letter-spacing:0}
.gl-wish{text-align:center}.gl-wish h2{margin:0 0 14px;font:400 34px/1.3 "Great Vibes",cursive;color:${OL}}.gl-wish .wish-list{height:270px;margin:0 0 20px}.gl-wish .wish-list.it{height:auto;max-height:270px;overflow:hidden}.gl-wish .wish{background:none;border:0;border-top:1px solid rgba(95,117,64,.3);border-radius:0;padding:14px 2px}.gl-wish .wish b{color:${OL};font:600 16px Lora,serif}.gl-wish .wish p{color:#2b2b2b;opacity:1;font-size:15px;line-height:1.5}
/* thanh công cụ nổi */
.gl-bar{position:fixed;z-index:55;display:flex;gap:6px;left:50%;bottom:14px;transform:translateX(calc(-50% - 30px));flex-direction:row;padding:5px;border-radius:18px;background:rgba(255,255,255,.9);box-shadow:0 6px 20px rgba(0,0,0,.15)}
.gl-bar button,.gl-bar a{box-shadow:none!important;background:transparent!important}
@media (min-width:700px){.gl-bar{flex-direction:column;left:calc(50% + 215px + 16px);bottom:auto;top:50%;transform:translateY(-50%)}.music{right:auto;left:calc(50% + 215px + 20px);bottom:24px}}
.gl-bar button,.gl-bar a{display:flex;flex-direction:column;align-items:center;gap:2px;width:52px;padding:7px 0 6px;border:0;border-radius:14px;background:rgba(255,255,255,.94);box-shadow:0 4px 14px rgba(0,0,0,.14);color:${INK};font:500 9.5px "Be Vietnam Pro",system-ui,sans-serif;cursor:pointer;text-decoration:none}
.gl-bar svg{width:20px;height:20px;color:${OL}}
.music{background:${OL}}
.btn.solid{background:${OL};border-color:${OL};color:#fff;border-radius:999px}.btn{border-radius:999px;border-color:${OL};color:${OL}}
/* nút phát/dừng tự cuộn + thông báo nhỏ */
.gl-play{position:fixed;right:16px;bottom:82px;z-index:56;width:46px;height:46px;border:0;border-radius:50%;background:rgba(255,255,255,.95);color:${OL};box-shadow:0 6px 18px rgba(0,0,0,.2);display:grid;place-items:center;cursor:pointer}
.gl-play svg{width:22px;height:22px}.gl-play .i-pause{display:none}.gl-play.on .i-pause{display:block}.gl-play.on .i-play{display:none}
@media (min-width:700px){.gl-play{right:auto;left:calc(50% + 215px + 24px);bottom:92px}}
.gl-toast{position:fixed;left:50%;bottom:90px;z-index:80;transform:translate(-50%,20px);padding:10px 16px;border-radius:99px;background:rgba(30,40,20,.9);color:#fff;font:500 13px "Be Vietnam Pro",system-ui,sans-serif;opacity:0;pointer-events:none;transition:.3s}
.gl-toast.on{opacity:1;transform:translate(-50%,0)}
.sheet h3{font:600 22px Lora,serif;color:${INK}}
/* ===== tinh chỉnh thẩm mỹ (design audit 27/12/2026) ===== */
.page{background:linear-gradient(rgba(255,255,255,.42),rgba(255,255,255,.42)),url('${TXL.lib("backgrounds","ivory-pearl-paper")}') center top/100% auto repeat-y}
.gb.olive{${TXL.nen("#5f7540","van-giay",.12)};margin-top:-16px;padding-bottom:32px;box-sizing:content-box;-webkit-mask:${TXL.mep("xe",3)} 0 0/100% 30px no-repeat,linear-gradient(#000,#000) 0 29px/100% calc(100% - 58px) no-repeat,${TXL.mepDuoi("xe",8)} 0 100%/100% 30px no-repeat;mask:${TXL.mep("xe",3)} 0 0/100% 30px no-repeat,linear-gradient(#000,#000) 0 29px/100% calc(100% - 58px) no-repeat,${TXL.mepDuoi("xe",8)} 0 100%/100% 30px no-repeat}
.count>*{${TXL.nen("#5f7540","van-giay",.14)};border-radius:4px!important}`,
    cover: ({ e, H, d, o }) => `<div class="cover gl-door" id="cover">
      <div class="dr-l"><span class="tx"></span></div>
      <div class="dr-r"><span class="tx"></span><img class="dr-seal" src="${A.pk(PK, "seal")}" alt=""></div>
      <p class="dr-inv">Trân trọng kính mời<b>${e(o.guest || "Quý Khách")}</b></p>
      <div class="mc-khung truoc">${TXL.mc.vat("hoa-kho-nau/goc-tren", "width:min(66vw,316px);left:-5%;top:-2vh;filter:drop-shadow(0 12px 10px rgba(70,40,15,.3))", "-160px -140px", "--so:0% 0%;--sa:1deg;--sw:7s")}${TXL.mc.vat("hoa-kho-nau/goc-duoi", "width:min(70vw,336px);right:-7%;bottom:-3vh;filter:drop-shadow(0 12px 10px rgba(70,40,15,.3))", "160px 140px", "--so:100% 100%;--sa:1deg;--sw:8s")}${TXL.mc.vat("nhoe/hoa-kho", "width:min(80vw,384px);left:-44%;bottom:-12vh", "-170px 120px")}</div>
      ${TXL.mc.nut("Mở thiệp")}</div>`,
    hero: ({ e, H, d, o, sec }) => {
      const [a, b] = H.names(d);
      const album = (d.photos.album || []).filter(Boolean), demo = o.demoPhotos || [];
      /* chưa có album riêng → dùng cả bộ ảnh mẫu để các ô không lặp một ảnh */
      const pool = album.length || !demo.length ? [d.photos.cover, ...album].filter(Boolean) : [d.photos.cover || demo[0], ...demo.slice(1)];
      /* thứ tự ô ảnh (ảnh bìa + album): 0 ảnh lớn đầu · 1-2 cặp ảnh khối olive · 3 ảnh giữa, 4 phải, 5 trái (cụm 3) · 6 ảnh ngang Golden Hour ·
         7 ảnh dọc lớn · 8, 9 hai ảnh nhỏ bên phải · 10-11, 12-13 hai hàng ảnh đôi · ảnh cuối = photos.foot */
      const pic = i => pool.length ? pool[i % pool.length] : (demo[i % Math.max(1, demo.length)] || "");
      const ph = (i, label = "Ảnh cưới") => H.ph(pic(i), label);
      const p0 = U.parts(d.party.date);
      const lab = p => p === d.groom ? "nhà trai" : "nhà gái";
      const role = p => p === d.groom ? "chú rể" : "cô dâu";
      const ev = d.events.filter(x => x.date || x.venue);
      const E = [];
      /* ===== hero 0–645 ===== */
      E.push(box(0, 0, 430, 645, ph(0), "", ""));
      E.push(box(400, 0, 430, 245.1, "", "grad"));
      E.push(box(400, 0, 430, 137.6, `<p style="font:400 105.78px/1.3 'Great Vibes',cursive;color:rgba(255,255,255,.6);text-align:center">Wedding</p>`, "", an("up", 1500, 0)));
      E.push(box(510, 0, 430, 86, `<p style="font:500 36.12px/1.2 'Cormorant Garamond',serif;color:#fff;text-align:center;text-transform:uppercase">${e(a.short)}<br>${e(b.short)}</p>`, "", an("up", 1500, 0)));
      E.push(box(595, 0, 430, 24.1, `<p style="font:500 19.78px/1.2 'Cormorant Garamond',serif;color:#fff;text-align:center">${p0.d}.${p0.m}.${p0.y}</p>`, "", an("up", 1500, 0)));
      /* ===== thơ + gia đình ===== */
      E.push(box(680, 0, 430, 66.2, `<p style="font:400 22.36px/1.5 'Pinyon Script',cursive;color:${OL};text-align:center">"Hôn nhân là chuyện cả đời,<br>Yêu người vừa ý, cưới người mình thương..."</p>`, "", an("up")));
      [[a, 0, "right"], [b, 215, "left"]].forEach(([p, x, dir]) => {
        const gd = d.show.family !== false, yn = gd ? 0 : -104;   /* ẩn gia đình: tên hai người dời vào giữa khoảng */
        if (gd) {
        E.push(box(776.3, x, 215, 23.2, `<p class="t b up dk" style="font-size:14.62px">${lab(p)}</p>`, "", an(dir)));
        E.push(box(800.2, x, 215, 0, `<p class="t up dk" style="font-size:${co(13.76, 21, p.father, p.mother)}px">${e(p.father)}<br>${e(p.mother)}</p>`, "", an(dir)));
        E.push(box(845, x, 215, 0, `<p class="t dk" style="font-size:13.76px;padding:0 10px">${e(p.addr)}</p>`, "", an(dir)));
        }
        E.push(box(962.5 + yn, x, 215, 23.2, `<p class="t b up dk" style="font-size:14.62px">${role(p)}</p>`, "", an(dir)));
        E.push(box(986 + yn, x, 215, 37.8, `<p style="font:400 31.82px/1.2 'Great Vibes',cursive;color:${INK};text-align:center">${e(p.short)}</p>`, "", an("up")));
      });
      E.push(box(870, 179, 72.2, 80, A.pimg(PK, "heart"), "pulse", an("fade"), "--pd:1.5s"));
      /* ===== khối olive 2 ảnh ===== */
      E.push(box(1065, 0, 430, 309.6, "", "olive"));
      E.push(box(1077.5, 12.5, 195.2, 284.7, ph(1), "", an("right")));
      E.push(box(1077.5, 222.5, 195.2, 284.7, ph(2), "", an("left")));
      /* ===== lời mời ===== */
      E.push(box(1411, 0, 430, 54, `<p class="t b up" style="font-size:18.06px">Trân trọng kính mời</p>`, "", an("up")));
      E.push(box(1474.5, 0, 430, 36.4, `<p style="font:600 26px/1.4 'Cormorant Garamond',serif;font-style:italic;color:#222;text-align:center">${e(o.guest || "Quý Khách")}</p>`));
      E.push(box(1542, 0, 430, 0, `<p class="t b up" style="font-size:18.06px">Đến dự tiệc mừng<br>chung vui cùng gia đình chúng tôi</p>`, "", an("up")));
      E.push(box(1655.3, 140, 149.6, 229.6, ph(3), "", an("zoom")));
      E.push(box(1685.3, 300, 120.4, 174.6, ph(4), "", an("left")));
      E.push(box(1685.3, 10, 120.4, 174.6, ph(5), "", an("right")));
      /* ===== các buổi lễ: mỗi khối 428px, khối sau dời xuống ===== */
      const B0 = 1915.3, BH = 428;
      ev.forEach((x, i) => {
        const y = B0 + i * BH, q = U.parts(x.date), t = H.t(d, x.time);
        E.push(box(y, 0, 430, 30, `<p class="t b up" style="font-size:19.78px">${e(x.title || "Tiệc cưới")}</p>`, "", an("up")));
        E.push(box(y + 45, 0, 430, 26.7, `<p class="t up" style="font-size:18.06px">Được tổ chức vào lúc ${e(t)}${q.dow ? ", " + up(q.dow) : ""}</p>`, "", an("up")));
        E.push(box(y + 80, 167.5, 94.6, 80, `<p style="font:400 79.98px/1 'Cormorant Garamond',serif;color:${OL};text-align:center">${q.d}</p>`, "", an("zoom")));
        E.push(box(y + 103.1, 30, 120.4, 31.8, `<p class="t up" style="font-size:19.78px">Tháng ${q.m}</p>`, "", an("right")));
        E.push(box(y + 103.1, 280, 120.4, 31.8, `<p class="t up" style="font-size:19.78px">Năm ${q.y}</p>`, "", an("left")));
        E.push(box(y + 165, 0, 430, 24.1, `<p class="t" style="font-size:16.34px">(${e(U.lunarText(x.date).replace(/^Tức /, "Tức "))})</p>`, "", an("up")));
        E.push(box(y + 203, 0, 430, 26.7, `<p class="t b up" style="font-size:${co(18.06, 32, x.venue)}px">Tại ${e(x.venue || "")}</p>`, "", an("up")));
        E.push(box(y + 240, 20, 390, 0, `<p class="t" style="font-size:${co(16.34, 44, x.address)}px">${e(x.address || "")}</p>`, "", an("up")));
        if (x.map || x.address || x.lat) E.push(box(y + 282, 117.5, 195.2, 29.2, `<a class="btn-map" href="${e(H.mapHref(x))}" target="_blank" rel="noopener">Xem chỉ đường</a>`, "pulse", an("fade", 1000, 500), "--pd:1s"));
        if (i < ev.length - 1) E.push(box(y + 349, 188.5, 53.3, 47.3, A.pimg(PK, "rings")));
      });
      const D = (B0 + Math.max(ev.length, 1) * BH - 72) - 2700;   /* hai buổi → khối olive ở y2700 như mẫu */
      const Y = y => y + D;
      /* ===== golden hour ===== */
      E.push(box(Y(2700.3), 0, 430, 1485.2, "", "olive"));
      E.push(box(Y(2734.3), 15, 399.9, 60, `<p style="font:400 42px/1.35 'Great Vibes',cursive;color:#fff;text-align:left">Khoảnh khắc vàng</p>`, "", an("up")));
      E.push(box(Y(2794.7), 15, 399.9, 75.7, `<p class="t w" style="font-size:13.76px;line-height:1.8;text-align:left">${e(d.loveText || "Chuyện của chúng mình đi qua những ngày rất đỗi dịu dàng: nụ cười ấm, vài phút lặng im bên nhau, và những kỷ niệm sẽ còn ở lại thật lâu.")}</p>`, "", an("up")));
      E.push(box(Y(2890.3), 15, 400.2, 265.2, ph(6), "ft", an("flip")));
      E.push(box(Y(3160.3), 15, 250.3, 389.6, ph(7), "", an("left")));
      E.push(box(Y(3160.3), 275, 147.9, 200, ph(8), "ft", an("up")));
      E.push(box(Y(3366), 274.7, 150.8, 183.1, ph(9), "ft", an("down")));
      E.push(box(Y(3560.3), 15, 195.2, 284.7, ph(10), "", an("left")));
      E.push(box(Y(3560.3), 220, 195.2, 284.7, ph(11), "", an("right")));
      E.push(box(Y(3855.3), 15, 195.2, 284.7, ph(12), "", an("left")));
      E.push(box(Y(3855.3), 220, 195.2, 284.7, ph(13), "", an("right")));
      /* ===== xác nhận tham dự ===== */
      E.push(box(Y(4217.8), 0, 430, 0, `<p class="t" style="font-size:16.34px">Hãy xác nhận sự có mặt của Quý Khách để gia đình<br>chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất.<br>Trân trọng!</p>`, "", an("up")));
      if (d.show.rsvp) {
        const heart = `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21S1 14.2 1 7.2A5.6 5.6 0 0 1 12 4.6 5.6 5.6 0 0 1 23 7.2C23 14.2 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
        if (d.rsvp.mode === "inline") E.push(box(Y(4320), 23.5, 382.7, 0, sec.rsvp(d)));
        else E.push(box(Y(4355), 0, 430, 0, `<div style="text-align:center"><p class="rs-k">R.S.V.P.</p><p class="rs-t" style="margin:6px 0 16px">Xác nhận tham dự</p><button class="rs-b" type="button" data-open="rsvp">${heart}Gửi xác nhận</button></div>`));
      }
      /* ===== lời chúc ===== */
      const inl = d.show.rsvp && d.rsvp.mode === "inline" ? 330 + (d.rsvp.questions || []).filter(Boolean).length * 78 : 0, LC = (d.show.wishes ? 480 : 0) + inl;
      if (d.show.wishes) E.push(box(Y(4529 + inl), 28, 374, 0, `<div class="gl-wish"><h2>Lời chúc của mọi người</h2><div class="wish-list"><div class="wish-roll" id="roll"></div></div><button class="rs-b" type="button" data-open="wishM">Gửi lời chúc</button></div>`, "", an("up")));
      /* ===== đếm ngược ===== */
      E.push(box(Y(4529 + LC), 0, 430, 72.2, `<p style="font:400 42px/1.5 'Great Vibes',cursive;color:${OL};text-align:center">Đếm ngược</p>`, "", an("zoom")));
      E.push(box(Y(4609 + LC), 39.6, 350.5, 79.5, H.count()));
      /* ===== cảm ơn ===== */
      E.push(box(Y(4721.7 + LC), 0, 430, 520, H.ph(d.photos.foot || pic(6), "Ảnh cưới"), "ft"));
      E.push(box(Y(4926.7 + LC), 0, 430, 315, "", "grad"));
      E.push(box(Y(5092 + LC), 0, 430, 64, `<p style="font:400 46px/1.4 'Great Vibes',cursive;color:#fff;text-align:center">Cảm ơn bạn</p>`, "", an("up")));
      E.push(box(Y(5162 + LC), 12.5, 405.1, 84.3, `<p class="t w" style="font-size:13.76px">${e(d.thanks || "")}</p>`, "", an("up")));
      const Htot = Y(5242 + LC);
      const I = {
        wish: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>`,
        gift: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="13" rx="1.5"/><path d="M3 12h18M12 8v13M12 8S10.5 3 8 3.5 7 8 12 8zM12 8s1.5-5 4-4.5S17 8 12 8z"/></svg>`,
        rsvp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>`,
        share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>`
      };
      const bar = o.mode === "thumb" ? "" : `<nav class="gl-bar" aria-label="Thao tác nhanh">
        ${d.show.wishes ? `<button type="button" data-open="wishM">${I.wish}Lời chúc</button>` : ""}
        ${d.show.gift && d.banks.some(x => x.num) ? `<button type="button" data-open="giftM">${I.gift}Quà mừng</button>` : ""}
        ${d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a href="#rsvpSec">${I.rsvp}Tham dự</a>` : `<button type="button" data-open="rsvp">${I.rsvp}Tham dự</button>`) : ""}
        <button type="button" id="glShare">${I.share}Chia sẻ</button></nav>`;
      const play = o.mode === "thumb" ? "" : `<button class="gl-play" id="glPlay" type="button" data-txs aria-label="Tự cuộn thiệp" aria-pressed="false"><svg class="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><svg class="i-pause" viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg></button><div class="gl-toast" id="glToast" role="status"></div>`;
      return `<section class="gl"><div class="gl-st" style="height:${r1(Htot)}px">${E.join("")}</div></section>${bar}${play}`;
    },
    /* khổ 430 co giãn theo màn hình; cửa tự mở như mẫu; nhạc phát ở lần chạm đầu tiên (trình duyệt chặn tự phát) */
    script: `
(function(){
  var st=document.querySelector('.gl-st');
  function fit(){ if(st){ var w=Math.min(document.querySelector('.page').clientWidth||innerWidth,430); st.style.setProperty('--k',(w/430).toFixed(4)); } }
  fit(); addEventListener('resize',fit);
  /* Điện thoại đặt cỡ chữ hệ thống to/nhỏ (Android, trình duyệt trong Zalo/Messenger…) làm chữ phình ra trong khi khung đặt tuyệt đối giữ nguyên → chữ đè nhau.
     Đo hệ số phóng chữ thực tế rồi bù lại cho từng phần tử, để chữ luôn đúng cỡ thiết kế. */
  var tzK=function(){
    if(!st) return 1;
    var p=document.createElement('span'), q=document.createElement('i');
    p.textContent='MMMMMMMMMM';
    p.style.cssText='position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;font:100px/1 monospace;letter-spacing:0;text-transform:none';
    q.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1px;visibility:hidden';
    st.appendChild(p); st.appendChild(q);
    var cx=document.createElement('canvas').getContext('2d'); cx.font='100px monospace';
    var w=cx.measureText(p.textContent).width, qw=q.getBoundingClientRect().width;
    var rr=(w&&qw)?p.getBoundingClientRect().width/qw*1000/w:1, rc=parseFloat(getComputedStyle(p).fontSize)/100||1;
    p.remove(); q.remove();
    return rr*rc;
  };
  var tzF=1, skip=function(e){ return e instanceof SVGElement || /^(SCRIPT|STYLE|AUDIO|IFRAME|CANVAS|IMG|BR)$/.test(e.tagName); };
  var tzFix=function(list){
    var cs=list.map(function(e){ return parseFloat(getComputedStyle(e).fontSize)||0; });
    list.forEach(function(e,i){ if(cs[i]){ e.style.setProperty('font-size',(cs[i]/tzF).toFixed(2)+'px','important'); e.setAttribute('data-tz',''); } });
  };
  window.glTextFix=function(force){
    tzF=force||tzK();
    if(Math.abs(tzF-1)<.04) return tzF;
    tzFix([].slice.call(document.querySelectorAll('body *')).filter(function(e){ return !skip(e) && !e.hasAttribute('data-tz'); }));
    /* phần tử thêm sau (danh sách lời chúc…): chỉ bù phần tử có cỡ chữ riêng, phần thừa kế từ cha đã đúng */
    if(!window.__tzMo){ window.__tzMo=new MutationObserver(function(ms){ var L=[]; ms.forEach(function(m){ [].forEach.call(m.addedNodes,function(n){ if(n.nodeType!==1) return; [n].concat([].slice.call(n.querySelectorAll('*'))).forEach(function(e){ if(skip(e)||e.hasAttribute('data-tz')) return; var pa=e.parentElement; if(pa&&getComputedStyle(pa).fontSize===getComputedStyle(e).fontSize){ e.setAttribute('data-tz',''); return; } L.push(e); }); }); }); if(L.length) tzFix(L); }); window.__tzMo.observe(document.body,{childList:true,subtree:true}); }
    return tzF;
  };
  try{ glTextFix(); }catch(e){}
  var toast=function(t){ var el=document.getElementById('glToast'); if(!el) return; el.textContent=t; el.classList.add('on'); clearTimeout(el._t); el._t=setTimeout(function(){el.classList.remove('on')},2200); };
  /* link chia sẻ = link trang thiệp, bỏ tên khách (?k=) */
  var link=function(){ var u=''; try{ u=window.parent.location.href }catch(e){} if(!u||/^about:/.test(u)) u=document.referrer||location.href; try{ var x=new URL(u); x.searchParams.delete('k'); x.hash=''; u=x.toString() }catch(e){} return u };
  var sh=document.getElementById('glShare');
  if(sh) sh.addEventListener('click',function(){
    var u=link(), t=document.title;
    var copy=function(){ var ok=function(){ toast('Đã sao chép link thiệp') }; if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok,function(){ fb() }); else fb(); };
    var fb=function(){ var a=document.createElement('textarea'); a.value=u; a.style.cssText='position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); toast('Đã sao chép link thiệp') }catch(e){ toast(u) } a.remove(); };
    if(navigator.share) navigator.share({title:t,url:u}).catch(function(er){ if(!er||er.name!=='AbortError') copy(); }); else copy();
  });
  /* nút phát / dừng tự cuộn */
  var pb=document.getElementById('glPlay');
  var sync=function(){ if(!pb||!window.TXS) return; pb.classList.toggle('on',!!TXS.on); pb.setAttribute('aria-pressed',!!TXS.on); pb.setAttribute('aria-label',TXS.on?'Dừng tự cuộn':'Tự cuộn thiệp'); };
  document.addEventListener('txs',sync);
  if(pb) pb.addEventListener('click',function(){ if(!window.TXS) return; if(TXS.on) TXS.stop(); else { if(scrollY>=document.documentElement.scrollHeight-innerHeight-2) scrollTo(0,0); TXS.start(); } });
  var C=window.CARD||{}, O=C.opts||{};
  if(O.cover && O.mode!=='thumb'){
    document.addEventListener('pointerdown',function(ev){ var a=document.getElementById('bgm'), m=document.getElementById('music'); if(!a||!m||ev.target.closest('#music,#open')) return; if(a.paused && m.getAttribute('aria-pressed')!=='true') m.click(); },{once:true,capture:true});
  }
})();`
  });
})();
