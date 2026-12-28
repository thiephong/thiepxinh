/* Mẫu CANVAS "Lan Ngọc" — tái tạo phong cách mẫu Lan Ngọc (nghiên cứu: research/lan-ngoc/*.md)
   Bố cục, cỡ chữ, màu, hiệu ứng theo số đo mẫu tham khảo (khổ 375px), quy đổi sang khổ 430px.
   Toàn bộ ảnh trang trí là ảnh TỰ TẠO (AI) của Thiệp Xinh — không dùng tài nguyên của bên tham khảo.
   Mọi lớp là dữ liệu: sửa được trong Studio (chữ, ảnh, font, màu, vị trí, mặt nạ, kính, hiệu ứng). */
(function () {
  const K = 430 / 375, Z = v => Math.round(v * K * 10) / 10;
  const INK = "#786a5e", INK2 = "#766a5f", ROSE = "#936c75", AMP = "#9b7066", GOLD = "#b69257", NAVY = "#1a1a2e";
  const PF = '"Playfair Display",Georgia,serif', BD = '"Bodoni Moda",Georgia,serif', HU = '"Hurricane",cursive', CG = '"Cormorant Garamond",Georgia,serif',
    SP = '"Spectral",Georgia,serif', SC = '"Imperial Script","Great Vibes",cursive', SANS = '"Be Vietnam Pro",system-ui,sans-serif';
  const LIB = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  /* toạ độ & cỡ chữ nhập theo khổ 375 (đo từ mẫu), tự quy đổi */
  const box = (x, y, w, h) => ({ x: Z(x), y: Z(y), w: Z(w), h: Z(h) });
  const nm = h => String(h).replace(/<br>/g, " ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim().slice(0, 28) || "Hoạ tiết";
  const tx = (id, sec, x, y, w, h, html, p, extra = {}) => Object.assign({ id, sec, type: "text", name: nm(html) }, box(x, y, w, h), { props: Object.assign({ html, color: INK, lineHeight: 1.2, align: "center" }, p, { size: Z(p.size) }) }, extra);
  const bd = (id, sec, bind, x, y, w, h, p, extra = {}) => Object.assign({ id, sec, type: "text", bind }, box(x, y, w, h), { props: Object.assign({ color: INK, lineHeight: 1.2, align: "center" }, p, { size: Z(p.size) }) }, extra);
  const im = (id, sec, bind, x, y, w, h, props = {}, extra = {}) => Object.assign({ id, sec, type: "image", bind }, box(x, y, w, h), { props }, extra);
  const dc = (id, sec, src, x, y, w, h, extra = {}, props = {}) => Object.assign({ id, sec, type: "deco" }, box(x, y, w, h), { props: Object.assign({ src }, props) }, extra);
  const gl = (id, sec, x, y, w, h, props, extra = {}) => Object.assign({ id, sec, type: "shape" }, box(x, y, w, h), { props: Object.assign({ kind: "glass" }, props) }, extra);
  const up = (delay = 0) => ({ in: { type: "slide-up", delay, dur: .8 } });           /* sa-slideUp: 0,8s, so le 0 / 0,15s */
  const A = (d = 0) => ({ anim: up(d) }), B = () => A(.15);
  const PEARL_GLASS = "linear-gradient(165deg,rgba(255,255,255,.70),rgba(255,244,240,.42) 40%,rgba(255,255,255,.30) 62%,rgba(250,236,232,.55))";
  const FROST = "linear-gradient(160deg,rgba(255,255,255,.82),rgba(255,250,246,.62))";

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Imperial+Script&family=Playfair+Display:wght@400;700&family=Bodoni+Moda:opsz,wght@6..96,400&family=Hurricane&family=Cormorant+Garamond:wght@400;500&family=Spectral&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { color: "#ebe3db" },
      theme: { outer: `#e8ded6 url('${LIB("backgrounds", "ivory-satin")}') center/cover fixed`, bg: "#ebe3db", bg2: "#f3ede7", ink: INK, soft: "#9a8c80", accent: "#9f666c", "accent-ink": "#fff", hl: "#f6eee9", gold: GOLD, petals: "#f3cfd3,#fbeeea", confetti: "#e7b4ba,#f6dfe0,#e1c285,#ffffff", line: "#e2d6cc", block: "rgba(255,255,255,.5)", "block-ink": INK },
      opening: { type: "envelope-pearl" },
      gallery: "stack",
      css: `
.camon{--ink:#5c5047}
.ln-rule{display:block;height:1px;margin:3px auto 0;background:linear-gradient(90deg,transparent,${GOLD} 18%,${GOLD} 44%,transparent 44%,transparent 56%,${GOLD} 56%,${GOLD} 82%,transparent)}
.ln-heart{display:flex;align-items:center;gap:8px;justify-content:center}.ln-heart::before,.ln-heart::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,${GOLD})}.ln-heart::after{transform:scaleX(-1)}
.ln-heart i{width:13px;height:12px;background:#d48b95;clip-path:path("M6.5 12C2 8.4 0 6.2 0 3.6 0 1.6 1.6 0 3.5 0 4.8 0 5.9.7 6.5 1.8 7.1.7 8.2 0 9.5 0 11.4 0 13 1.6 13 3.6 13 6.2 11 8.4 6.5 12Z")}
.ln-heart.dk i{background:#7d5c5e}
.cv-open.lnv-btn{border:1px solid #e1c285!important}
.cv-cal{text-align:center}.cv-calh{margin:0 0 6px;font:500 ${Z(12.3)}px ${SANS};letter-spacing:.08em;color:#d4a5a5;text-transform:uppercase;border-bottom:1px solid #eadbd3;padding-bottom:6px}
.cv-cal .grid{grid-template-columns:repeat(7,1fr);gap:${Z(5)}px 0;font:400 ${Z(9.5)}px ${SANS};color:#6c625a}
.cv-cal .grid .h{font-size:${Z(8)}px;color:#9a8c80}
.cv-cal .grid .wd{color:#c98f99!important;font-weight:600}.cv-cal .grid .wd svg{width:22px;height:20px;color:transparent;stroke:#d4a5a5;stroke-width:1.4;filter:drop-shadow(3px -2px 0 rgba(212,165,165,.55))}
.s-album h2,.s-gift h2,.s-rsvp h2{display:none}
.s-album{padding:0}
.s-rsvp{padding:0 22px}.s-rsvp form,.s-rsvp .rsvp-card{background:rgba(255,255,255,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-radius:16px;box-shadow:0 10px 30px -18px rgba(120,90,80,.5)}
.s-rsvp .btn,.s-gift .btn{border-radius:999px}
.btn.solid{background:#9f666c;border-color:#9f666c}
.s-gift{padding-top:0}.s-gift .hint{font-size:0!important}.s-gift .hint::after{content:"Hộp mừng cưới · Bấm để mở";font-size:${Z(10.5)}px}.s-gift .hint{display:inline-block;margin-top:6px;padding:9px 18px;border-radius:999px;background:linear-gradient(135deg,#a8696f,#874c53);color:#fff;font:600 ${Z(10.5)}px ${SANS};letter-spacing:.06em;text-transform:uppercase;box-shadow:0 8px 18px -8px rgba(91,55,51,.5)}
.box{width:${Z(250)}px;height:${Z(250)}px;margin:8px auto 0;animation:none}
.box::before{content:"";position:absolute;inset:0;background:url('${LIB("decorations", "pink-gift-closed")}') center/contain no-repeat;transition:opacity .3s ease .12s}.box.opened::before,.box.was::before{opacity:0}
.box::after{content:"";position:absolute;inset:0;background:url('${LIB("decorations", "pink-gift-open")}') center/contain no-repeat;opacity:0;transition:opacity .45s ease}
.box.opened::after,.box.was::after{opacity:1}
.box.was+.hint::after{content:"Xem lại thông tin mừng cưới"}
.box .base,.box .lid,.box .rib,.box .bow,.box .shadow,.box .lidgrp{display:none}
.thanks{display:none}
.music{background:#1b1717;color:#e1c285}.cv-calh,.cal p{color:#8a5f55!important}`
    },
    cover: { bg: { image: "lib:backgrounds/ivory-satin", size: "cover", position: "center", color: "#f5f0ea" }, h: 931 },
    sections: [
      { id: "s-hero", name: "Bìa chính", type: "free", h: Z(1060) },
      { id: "s-family", name: "Hai gia đình", type: "free", h: Z(545) },
      { id: "s-time", name: "Thời gian tổ chức", type: "free", h: Z(455) },
      { id: "s-collage", name: "Cắt ghép ảnh", type: "free", h: Z(610) },
      { id: "s-album", name: "Album coverflow", type: "flow", widgets: ["album"], pad: [Z(10), Z(30)] },
      { id: "s-grid", name: "Lưới 4 ảnh", type: "free", h: Z(500) },
      { id: "s-venue", name: "Địa điểm", type: "free", h: Z(596) },
      { id: "s-rsvp", name: "Xác nhận tham dự", type: "free", h: Z(330) },
      { id: "s-gift", name: "Hộp mừng cưới", type: "flow", widgets: ["gift"], pad: [Z(150), Z(40)] },
      { id: "s-thanks", name: "Cảm ơn", type: "free", h: Z(600) }
    ],
    layers: [
      /* ===== MÀN MỞ: phong bì ngọc ===== */
      dc("c-or1", "cover", "lib:flowers/pink-orchid-spray", -40, -30, 210, 280, { name: "Lan hồng (góc trên)", z: 3, eager: true }),
      dc("c-wire", "cover", "lib:decorations/pearl-gold-wire", 150, 20, 250, 110, { name: "Dây vàng xâu ngọc (trên)", z: 2, rot: 24, eager: true }),
      dc("c-or2", "cover", "lib:flowers/white-orchid-spray", 245, 440, 200, 150, { name: "Lan trắng (giữa phải)", z: 6, rot: -60, eager: true }),
      dc("c-or3", "cover", "lib:flowers/pink-orchid-spray", -90, 600, 250, 260, { name: "Lan hồng (dưới trái)", z: 6, flipY: true, eager: true }, { blur: 1.5 }),
      dc("c-or4", "cover", "lib:flowers/pink-orchid-spray", 250, 622, 215, 226, { name: "Lan hồng (dưới phải)", z: 6, flipX: true, flipY: true, eager: true }, { blur: 1 }),
      dc("c-wire2", "cover", "lib:decorations/pearl-gold-wire", 10, 690, 260, 100, { name: "Dây vàng xâu ngọc (dưới)", z: 5, rot: 18, eager: true }),
      Object.assign({ id: "c-env", sec: "cover", type: "widget", name: "Phong bì + thiệp mời" }, box(0, 265, 375, 285), { z: 4, props: { kind: "envelope", paper: "lib:backgrounds/ivory-pearl-paper", paperSize: "300px", clasp: "lib:decorations/big-pearl", color: "#523b36", accent: "#8f4f55", gold: GOLD } }),
      Object.assign({ id: "c-open", sec: "cover", type: "widget", name: "Nút Mở thiệp" }, box(71, 654, 233, 42), { z: 8, props: { kind: "open", label: "MỞ THIỆP", breathe: true, font: PF, size: Z(18), weight: 500, color: "#fff", letterSpacing: .08, bg: "linear-gradient(135deg,#c89598,#9f666c)", radius: 999 } }),
      tx("c-hint", "cover", 71, 702, 233, 22, "Chạm để mở lời mời", { font: PF, size: 12, color: "#523b36", letterSpacing: .05, shadow: "0 1px 10px #fff" }, { cls: "lnv-hide", z: 8 }),

      /* ===== BÌA CHÍNH ===== */
      dc("h-blur", "s-hero", "lib:flowers/pink-orchid-spray", 150, -250, 300, 330, { name: "Lan hồng mờ (tiền cảnh)", z: 30, flipX: true, opacity: .9 }, { blur: 6 }),
      tx("h-tag1", "s-hero", 24, 23, 151, 57, "TÌNH YÊU<br>LÀ HÀNH TRÌNH<br>ĐẸP NHẤT", { font: PF, size: 11.7, color: "#333", align: "left" }, { name: "Khẩu hiệu trái", z: 21, ...A() }),
      tx("h-tag2", "s-hero", 300, 49, 55, 82, "CÙNG<br>NHAU<br>ĐI QUA<br>MỌI<br>MÙA HOA", { font: PF, size: 10.1, color: "#333", align: "right" }, { name: "Khẩu hiệu phải", z: 22, ...B() }),
      gl("h-glass1", "s-hero", 0, 64, 375, 490, { path: "wave-frame", fill: "linear-gradient(150deg,rgba(255,255,255,.95),rgba(246,226,222,.75) 30%,rgba(255,255,255,.85) 55%,rgba(238,218,214,.8))", blur: 6, strokeWidth: 2.6, shadow: "0 10px 18px rgba(150,110,100,.32)" }, { name: "Khung kính-ngọc ảnh bìa", z: 17, ...A() }),
      im("h-photo", "s-hero", "photo.cover", 20, 85, 335, 446, { mask: "wave-frame" }, { name: "Ảnh bìa (mặt nạ sóng)", z: 18, eager: true, ...B() }),
      gl("h-glass2", "s-hero", -29, 380, 422, 690, { path: "wave-top", fill: "linear-gradient(170deg,rgba(255,255,255,.92),rgba(253,244,240,.86) 25%,rgba(248,238,233,.8) 60%,rgba(235,227,219,0) 97%)", blur: 12, strokeWidth: 2.4, shadow: "0 -6px 16px rgba(150,110,100,.26)" }, { name: "Tấm kính lời mời", z: 19, ...A() }),
      dc("h-or1", "s-hero", "lib:flowers/pink-orchid-spray", -58, 90, 160, 225, { name: "Lan hồng trái", z: 23, ...A() }),
      dc("h-or2", "s-hero", "lib:flowers/pink-orchid-stem", -100, 330, 200, 140, { name: "Cành lan hồng trái dưới", z: 29, rot: 18, ...B() }),
      dc("h-or3", "s-hero", "lib:flowers/white-orchid-bloom", -10, 428, 150, 150, { name: "Lan trắng lớn", z: 30, ...A() }),
      dc("h-p1", "s-hero", "lib:decorations/big-pearl", 300, 395, 50, 50, { name: "Ngọc 1", z: 24, ...B() }),
      dc("h-p2", "s-hero", "lib:decorations/big-pearl", 326, 446, 32, 32, { name: "Ngọc 2", z: 24, ...A() }),
      dc("h-p3", "s-hero", "lib:decorations/big-pearl", 318, 484, 24, 24, { name: "Ngọc 3", z: 24, ...B() }),
      tx("h-k", "s-hero", 92, 524, 191, 27, "TRÂN TRỌNG KÍNH MỜI", { font: PF, size: 10.4, letterSpacing: .1 }, { z: 31, ...A() }),
      bd("h-guest", "s-hero", "guestName", 79, 557, 216, 32, { font: PF, size: 20.8, transform: "uppercase" }, { name: "Tên khách", z: 25, ...B() }),
      tx("h-rule", "s-hero", 131, 593, 114, 8, '<i class="ln-rule"></i>', { size: 8 }, { name: "Vạch vàng", z: 26, ...A() }),
      tx("h-copy", "s-hero", 92, 607, 191, 27, "ĐẾN THAM DỰ LỄ THÀNH HÔN<br>CỦA HAI CHÚNG TÔI", { font: PF, size: 10.4, letterSpacing: .1 }, { z: 24, ...B() }),
      bd("h-n1", "s-hero", "first.short", 33, 642, 309, 90, { font: SC, size: 47.3, color: ROSE }, { name: "Tên thứ nhất", z: 28, anim: { in: { type: "converge", dur: 3 } } }),
      tx("h-amp", "s-hero", 64, 712, 247, 99, "&amp;", { font: SC, size: 67.5, color: AMP }, { name: "Dấu &", z: 27, anim: { in: { type: "converge", dur: 1.8 } } }),
      bd("h-n2", "s-hero", "second.short", 40, 768, 295, 86, { font: SC, size: 40, color: ROSE }, { name: "Tên thứ hai", z: 28, anim: { in: { type: "converge", dur: 3.3 } } }),
      bd("h-date", "s-hero", "date.slash", 100, 865, 175, 22, { font: BD, size: 20.8 }, { name: "Ngày cưới", z: 30, ...B() }),
      tx("h-rule2", "s-hero", 165, 893, 46, 8, '<i class="ln-rule"></i>', { size: 8 }, { z: 31, ...B() }),
      tx("h-line", "s-hero", 74, 928, 227, 27, "CÙNG VIẾT TIẾP<br>NHỮNG NGÀY HẠNH PHÚC", { font: PF, size: 9.7, letterSpacing: .25 }, { z: 31, ...A() }),
      dc("h-pearl", "s-hero", "lib:decorations/big-pearl", 250, 770, 220, 220, { name: "Ngọc lớn (lơ lửng)", z: 32, opacity: .55, anim: { in: up(0).in, loop: { type: "float", amp: 10, dur: 3 } } }, { dropShadow: "0 12px 12px #d0bebe" }),
      dc("h-or4", "s-hero", "lib:flowers/white-orchid-spray", -40, 860, 190, 150, { name: "Lan trắng dưới trái", z: 33, rot: -18, ...B() }),
      dc("h-or5", "s-hero", "lib:flowers/white-orchid-spray", 250, 960, 220, 160, { name: "Lan trắng dưới phải", z: 33, flipX: true, ...A() }),

      /* ===== HAI GIA ĐÌNH ===== */
      dc("f-bg", "s-family", "lib:flowers/white-orchid-spray", -150, 70, 690, 500, { name: "Lan trắng mờ (nền)", z: 1, opacity: .18 }),
      tx("f-heart", "s-family", 114, 13, 148, 20, '<span class="ln-heart"><i></i></span>', { size: 10 }, { name: "Hoạ tiết tim", z: 30, ...A() }),
      dc("f-pearl", "s-family", "lib:decorations/big-pearl", 300, 30, 54, 54, { name: "Ngọc mờ", z: 31 }, { blur: 1.4, dropShadow: "0 7px 4px #cec3c0" }),
      dc("f-or", "s-family", "lib:flowers/white-orchid-spray", -95, 160, 280, 190, { name: "Lan trắng trái", z: 11, rot: 78, ...A() }),
      tx("f-title", "s-family", 45, 75, 285, 79, "HÀNH TRÌNH<br>CỦA CHÚNG TÔI", { font: PF, size: 23.9, letterSpacing: .1 }, { z: 34, ...B() }),
      tx("f-sub", "s-family", 62, 199, 252, 57, "Từ hai gia đình<br>đến một hạnh phúc", { font: HU, size: 20.6, letterSpacing: .12, lineHeight: 1.25 }, { z: 35, ...A() }),
      gl("f-c1", "s-family", 15, 282, 158, 192, { path: "rounded", fill: FROST, blur: 8, stroke: "rgba(255,255,255,.95)", strokeWidth: 1.2, shadow: "0 8px 16px rgba(140,110,100,.18)" }, { name: "Thẻ kính Nhà trai", z: 39, ...A() }),
      gl("f-c2", "s-family", 205, 282, 158, 192, { path: "rounded", fill: FROST, blur: 8, stroke: "rgba(255,255,255,.95)", strokeWidth: 1.2, shadow: "0 8px 16px rgba(140,110,100,.18)" }, { name: "Thẻ kính Nhà gái", z: 41, ...A() }),
      tx("f-l1", "s-family", 28, 302, 90, 22, "NHÀ TRAI", { font: PF, size: 15.5, letterSpacing: -.04, align: "left" }, { z: 40, ...B() }),
      tx("f-l2", "s-family", 260, 302, 90, 22, "NHÀ GÁI", { font: PF, size: 15.5, letterSpacing: -.04, align: "right" }, { z: 42, ...B() }),
      bd("f-gf", "s-family", "groom.father", 28, 326, 135, 20, { font: PF, size: 11.7, align: "left" }, { z: 43, ...A() }),
      bd("f-gm", "s-family", "groom.mother", 28, 344, 135, 20, { font: PF, size: 11.7, align: "left" }, { z: 43, ...A() }),
      bd("f-bf", "s-family", "bride.father", 215, 329, 135, 20, { font: PF, size: 11.7, align: "right" }, { z: 45, ...A() }),
      bd("f-bm", "s-family", "bride.mother", 215, 347, 135, 20, { font: PF, size: 11.7, align: "right" }, { z: 45, ...A() }),
      tx("f-r1", "s-family", 31, 374, 30, 8, '<i class="ln-rule"></i>', { size: 8 }, { z: 93, ...A() }),
      tx("f-r2", "s-family", 319, 374, 30, 8, '<i class="ln-rule"></i>', { size: 8 }, { z: 94, ...B() }),
      bd("f-ga", "s-family", "groom.addr", 28, 386, 104, 78, { font: PF, size: 13.5, letterSpacing: -.04, align: "left" }, { z: 44, ...B() }),
      bd("f-ba", "s-family", "bride.addr", 246, 386, 104, 78, { font: PF, size: 13.5, letterSpacing: -.04, align: "right" }, { z: 47, ...A() }),
      gl("f-ring", "s-family", 94, 402, 188, 190, { path: "oval", fill: "linear-gradient(160deg,rgba(255,255,255,.8),rgba(250,236,232,.5))", blur: 4, strokeWidth: 1 }, { name: "Viền kính ảnh tròn", z: 48, anim: { in: up(.15).in, loop: { type: "float", amp: 10, dur: 3 } } }),
      im("f-photo", "s-family", "album.0", 99, 407, 178, 180, { mask: "oval", crop: { fx: 50, fy: 12 } }, { name: "Ảnh tròn (lơ lửng)", z: 49, anim: { in: up(.15).in, loop: { type: "float", amp: 10, dur: 3 } } }),

      /* ===== THỜI GIAN ===== */
      gl("t-arch", "s-time", 52, 13, 272, 445, { path: "arch", fill: "linear-gradient(180deg,rgba(250,246,242,.9),rgba(246,240,235,.8))", blur: 4, stroke: "rgba(255,255,255,.9)", strokeWidth: 1 }, { name: "Tấm vòm", z: 48, ...B() }),
      dc("t-or1", "s-time", "lib:flowers/white-orchid-spray", -40, 130, 140, 220, { name: "Lan trắng trái", z: 30, rot: 64, ...A() }),
      tx("t-k", "s-time", 102, 57, 172, 31, "THỜI GIAN TỔ CHỨC", { font: PF, size: 11.5, letterSpacing: .06 }, { z: 51, ...A() }),
      bd("t-time", "s-time", "date.time", 100, 90, 175, 38, { font: BD, size: 30.6, letterSpacing: .02 }, { z: 52, ...B() }),
      bd("t-dow", "s-time", "date.dow", 89, 128, 198, 15, { font: PF, size: 10.1, letterSpacing: .06 }, { z: 53, ...A() }),
      bd("t-long", "s-time", "date.long", 89, 143, 198, 15, { font: PF, size: 10.1, letterSpacing: .06 }, { z: 53, ...A() }),
      bd("t-lunar", "s-time", "date.lunar", 70, 158, 236, 15, { font: PF, size: 10.1, letterSpacing: .06 }, { z: 53, ...A() }),
      Object.assign({ id: "t-cal", sec: "s-time", type: "widget", name: "Lịch tháng" }, box(72, 191, 232, 250), { z: 50, props: { kind: "calendar" }, ...B() }),
      tx("t-vert", "s-time", 318, 137, 56, 136, "CÙNG<br>NHAU<br>ĐI<br>ĐẾN<br>NGÀY<br>TUYỆT<br>VỜI<br>NÀY", { font: PF, size: 12.8, letterSpacing: .05, lineHeight: 1.12 }, { name: "Chữ dọc", z: 54, ...B() }),
      Object.assign({ id: "t-vline", sec: "s-time", type: "shape", name: "Vạch dọc" }, box(345.5, 279, 1, 69), { z: 55, props: { kind: "rect", fill: GOLD }, ...A() }),
      dc("t-or2", "s-time", "lib:flowers/pink-orchid-stem", 300, 300, 100, 70, { name: "Lan hồng phải", z: 56, rot: 90, ...B() }),

      /* ===== CẮT GHÉP ẢNH ===== */
      dc("g-band", "s-collage", "lib:decorations/satin-wave-band", -70, 0, 520, 170, { name: "Dải lụa sóng", z: 55, ...B() }),
      gl("g-r1", "s-collage", -13, 61, 231, 221, { path: "wave-frame", fill: PEARL_GLASS, blur: 4, strokeWidth: 1 }, { z: 58, ...A() }),
      im("g-p1", "s-collage", "album.1", -10, 64, 225, 215, { mask: "wave-frame", crop: { fx: 50, fy: 10 } }, { name: "Ảnh khung sóng", z: 59, ...A() }),
      dc("g-or1", "s-collage", "lib:flowers/pink-orchid-spray", 150, 120, 150, 180, { name: "Lan hồng giữa", z: 60, ...B() }),
      gl("g-r2", "s-collage", 210, 119, 160, 219, { path: "oval", fill: PEARL_GLASS, blur: 4, strokeWidth: 1 }, { z: 62, ...A() }),
      im("g-p2", "s-collage", "album.2", 213, 122, 154, 213, { mask: "oval" }, { name: "Ảnh oval", z: 63, ...A() }),
      gl("g-r3", "s-collage", 25, 285, 273, 242, { path: "wave-frame", fill: PEARL_GLASS, blur: 4, strokeWidth: 1 }, { z: 61, ...B() }),
      im("g-p3", "s-collage", "album.3", 28, 288, 267, 236, { mask: "wave-frame", crop: { fx: 50, fy: 8 } }, { name: "Ảnh chữ nhật sóng", z: 62, ...B() }),
      dc("g-or2", "s-collage", "lib:flowers/white-orchid-spray", -70, 230, 160, 230, { name: "Lan trắng trái", z: 64, rot: 70, ...A() }),
      tx("g-more", "s-collage", 300, 503, 80, 88, "VÀ<br>CÒN<br>NHIỀU<br>HƠN<br>THẾ NỮA...", { font: PF, size: 10.4, color: INK2, letterSpacing: .03, align: "left" }, { z: 104, ...A() }),

      /* ===== LƯỚI 4 ẢNH ===== */
      dc("q-bg", "s-grid", "lib:flowers/white-orchid-spray", -130, 40, 640, 470, { name: "Lan trắng mờ (nền)", z: 1, opacity: .25 }),
      dc("q-or", "s-grid", "lib:flowers/pink-orchid-stem", 230, -12, 130, 90, { name: "Nhành lan hồng", z: 80, rot: -20, ...A() }),
      gl("q-r1", "s-grid", 11, 52, 174, 224, { path: "wave-frame", fill: PEARL_GLASS, blur: 3, strokeWidth: 1 }, { z: 72 }),
      im("q-p1", "s-grid", "album.4", 14, 55, 168, 218, { mask: "wave-frame", crop: { fx: 50, fy: 18 } }, { name: "Ảnh lưới 1", z: 73, ...A() }),
      gl("q-r2", "s-grid", 191, 52, 174, 224, { path: "wave-frame", fill: PEARL_GLASS, blur: 3, strokeWidth: 1 }, { z: 75 }),
      im("q-p2", "s-grid", "album.5", 194, 55, 168, 218, { mask: "wave-frame", crop: { fx: 50, fy: 18 } }, { name: "Ảnh lưới 2", z: 76, ...B() }),
      gl("q-r3", "s-grid", 8, 271, 174, 224, { path: "wave-frame", fill: PEARL_GLASS, blur: 3, strokeWidth: 1 }, { z: 76 }),
      im("q-p3", "s-grid", "album.6", 11, 274, 168, 218, { mask: "wave-frame", crop: { fx: 50, fy: 18 } }, { name: "Ảnh lưới 3", z: 77, ...A() }),
      gl("q-r4", "s-grid", 191, 284, 174, 224, { path: "wave-frame", fill: PEARL_GLASS, blur: 3, strokeWidth: 1 }, { z: 77 }),
      im("q-p4", "s-grid", "album.0", 194, 287, 168, 218, { mask: "wave-frame", crop: { fx: 50, fy: 18 } }, { name: "Ảnh lưới 4", z: 78, ...B() }),

      /* ===== ĐỊA ĐIỂM ===== */
      dc("v-bg", "s-venue", "lib:flowers/white-orchid-spray", -40, 40, 560, 420, { name: "Lan trắng mờ (nền)", z: 1, opacity: .25 }),
      tx("v-tag", "s-venue", 19, 16, 100, 97, "NƠI<br>TÌNH YÊU<br>BẮT ĐẦU<br>CHƯƠNG MỚI", { font: PF, size: 11.4, color: INK2, letterSpacing: .03, align: "left", lineHeight: 1.6 }, { z: 71, ...A() }),
      im("v-photo", "s-venue", "album.7", -27, 87, 416, 288, { mask: "wave-band", crop: { fx: 50, fy: 5 } }, { name: "Ảnh địa điểm (dải sóng)", z: 9, ...B() }),
      gl("v-card", "s-venue", 13, 356, 235, 200, { path: "rounded", fill: "linear-gradient(160deg,rgba(255,255,255,.62),rgba(255,250,246,.45))", blur: 10, stroke: "rgba(255,255,255,.9)", strokeWidth: 1 }, { name: "Thẻ kính địa điểm", z: 78, ...A() }),
      bd("v-name", "s-venue", "venue", 26, 368, 209, 44, { font: PF, size: 15, weight: 700, color: NAVY, letterSpacing: .02, transform: "uppercase" }, { z: 82, ...A() }),
      bd("v-addr", "s-venue", "address", 36, 414, 189, 22, { font: PF, size: 10.6, color: INK2, letterSpacing: .03 }, { z: 79, ...B() }),
      Object.assign({ id: "v-map", sec: "s-venue", type: "widget", name: "Bản đồ" }, box(39, 442, 184, 100), { z: 81, props: { kind: "map" }, ...A() }),
      tx("v-note", "s-venue", 246, 416, 128, 110, "Nơi chúng ta<br>cùng nhau<br>kỷ niệm một<br>khởi đầu mới", { font: HU, size: 18.2, letterSpacing: .06, lineHeight: 1.25 }, { z: 36, ...B() }),

      /* ===== XÁC NHẬN THAM DỰ (flow) ===== */
      dc("r-bg", "s-rsvp", "lib:flowers/white-orchid-spray", -150, 20, 520, 420, { name: "Lan trắng mờ (nền)", z: 1, opacity: .2 }),
      tx("r-note", "s-rsvp", 45, 6, 285, 52, "Rất mong bạn xác nhận để chúng tôi<br>chuẩn bị chu đáo hơn", { font: HU, size: 20.5, letterSpacing: .1, lineHeight: 1.2 }, { z: 37, ...A() }),
      gl("r-card", "s-rsvp", 31, 70, 313, 230, { path: "rounded", fill: "linear-gradient(160deg,rgba(255,255,255,.78),rgba(255,250,247,.6))", blur: 10, stroke: "rgba(255,255,255,.95)", strokeWidth: 1.2, shadow: "0 10px 22px rgba(140,110,100,.2)" }, { name: "Thẻ xác nhận", z: 83, ...B() }),
      tx("r-k", "s-rsvp", 51, 92, 273, 30, "XÁC NHẬN THAM DỰ", { font: SANS, size: 16.5, weight: 700, color: "#8b636b", letterSpacing: .02 }, { z: 84, ...A() }),
      tx("r-t", "s-rsvp", 51, 130, 273, 44, "Rất mong được đón tiếp bạn<br>trong ngày trọng đại của chúng tôi", { font: SANS, size: 13, color: "#6e5a5c", lineHeight: 1.4 }, { z: 84, ...B() }),
      Object.assign({ id: "r-b1", sec: "s-rsvp", type: "widget", name: "Nút xác nhận" }, box(62, 190, 251, 40), { z: 85, props: { kind: "button", action: "rsvp", label: "Xác nhận tham dự", font: SANS, size: Z(14), weight: 600, color: "#fff", bg: "#9f666c", radius: 999 }, ...A() }),
      Object.assign({ id: "r-b2", sec: "s-rsvp", type: "widget", name: "Nút gửi lời chúc" }, box(62, 240, 251, 40), { z: 85, props: { kind: "button", action: "wishM", label: "Gửi lời chúc", font: SANS, size: Z(14), weight: 500, color: "#6e5a5c", bg: "transparent", border: "1px solid #b59599", radius: 999 }, ...B() }),

      /* ===== HỘP MỪNG CƯỚI (flow) ===== */
      tx("m-copy", "s-gift", 19, 0, 96, 170, "Nếu bạn muốn gửi chút yêu thương đến chúng tôi, có thể qua stk sau:", { font: CG, size: 16.9, align: "left", lineHeight: 1.05 }, { anchor: "top", z: 38, ...A() }),
      dc("m-or1", "s-gift", "lib:flowers/white-orchid-spray", -40, 170, 170, 130, { name: "Lan trắng trái hộp", z: 2, rot: -30, ...B() }),
      dc("m-or2", "s-gift", "lib:flowers/white-orchid-spray", 255, 150, 170, 130, { name: "Lan trắng phải hộp", z: 2, flipX: true, rot: 20, ...A() }),

      /* ===== CẢM ƠN ===== */
      gl("e-ring", "s-thanks", 112, -6, 300, 402, { path: "arch", fill: PEARL_GLASS, blur: 4, strokeWidth: 1 }, { name: "Viền kính ảnh vòm", z: 20, ...A() }),
      im("e-photo", "s-thanks", "photo.foot", 118, 0, 288, 390, { mask: "arch" }, { name: "Ảnh vòm", z: 21, ...B() }),
      tx("e-k", "s-thanks", 0, 75, 112, 40, "CẢM ƠN", { font: PF, size: 19, weight: 700, color: INK2 }, { z: 101, ...A() }),
      tx("e-sub", "s-thanks", 8, 132, 108, 50, "VÌ ĐÃ LÀ 1 PHẦN<br>TRONG NGÀY ĐẶC<br>BIỆT CỦA CHÚNG TÔI", { font: SP, size: 8.9, color: INK2, letterSpacing: .04, align: "left", lineHeight: 1.35 }, { z: 102, ...B() }),
      dc("e-or", "s-thanks", "lib:flowers/pink-orchid-spray", -70, 300, 170, 220, { name: "Lan hồng trái (mờ)", z: 40, flipY: true }, { blur: 1.5 }),
      gl("e-band", "s-thanks", -10, 360, 395, 250, { path: "wave-top", fill: "linear-gradient(170deg,rgba(255,255,255,.8),rgba(253,246,242,.7) 30%,rgba(248,238,232,.66))", blur: 10, strokeWidth: 1.2 }, { name: "Dải kính kết", z: 30, ...A() }),
      dc("e-satin", "s-thanks", "lib:decorations/satin-wave-band", -40, 520, 460, 120, { name: "Lụa ngà đáy", z: 31, opacity: .8 }),
      tx("e-hp", "s-thanks", 99, 393, 266, 70, "Hạnh phúc hơn khi<br>có bạn ở đây", { font: SC, size: 18.8, color: AMP, lineHeight: 1.25 }, { z: 103, ...B() }),
      tx("e-heart", "s-thanks", 110, 470, 155, 20, '<span class="ln-heart dk"><i></i></span>', { size: 10 }, { z: 104, ...A() }),
      tx("e-end", "s-thanks", 50, 498, 275, 60, "HẸN GẶP BẠN<br>TRONG NGÀY ĐẶC BIỆT", { font: CG, size: 17.8, weight: 500, color: INK2, letterSpacing: .06, lineHeight: 1.3 }, { z: 105, ...B() })
    ]
  };

  TX.addCanvas({
    id: "lan-ngoc", name: "Lan Ngọc",
    desc: "Phong bì ngọc mở thư, khung kính lượn sóng, lan hồ điệp và ngọc trai; tên hội tụ, thư viện coverflow, hộp quà satin.",
    tags: ["Sang trọng", "Hồng ngà", "Hoa lan", "Ngọc trai"], color: "Hồng", badge: "Mới", added: "2026-12-22"
  }, design);
})();
