/* Mẫu CANVAS "Lavender" — tái tạo phong cách mẫu Lavender (nghiên cứu: research/lavender/*.md)
   Số đo theo mẫu tham khảo (khổ 375px), quy đổi sang khổ 430px. Ảnh trang trí là ảnh TỰ TẠO (AI) của Thiệp Xinh.
   Mẫu gốc tĩnh (không có hiệu ứng xuất hiện khi cuộn) — giữ đúng tinh thần đó. Mọi lớp sửa được trong Studio. */
(function () {
  const K = 430 / 375, Z = v => Math.round(v * K * 10) / 10;
  const INK = "#5c3666", GRAY = "#333333";
  const PF = '"Playfair Display",Georgia,serif', LO = '"Lora",Georgia,serif', TG = '"Tangerine",cursive', AL = '"Allura",cursive',
    HU = '"Hurricane",cursive', LB = '"Libre Bodoni",Georgia,serif', SANS = '"Be Vietnam Pro",system-ui,sans-serif';
  const LIB = (g, n) => `assets/lib/img/${g}/${n}.webp`;
  const box = (x, y, w, h) => ({ x: Z(x), y: Z(y), w: Z(w), h: Z(h) });
  const nm = h => String(h).replace(/<br>/g, " ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim().slice(0, 28) || "Hoạ tiết";
  const tx = (id, sec, x, y, w, h, html, p, extra = {}) => Object.assign({ id, sec, type: "text", name: nm(html) }, box(x, y, w, h), { props: Object.assign({ html, color: INK, lineHeight: 1.2, align: "center" }, p, { size: Z(p.size) }) }, extra);
  const bd = (id, sec, bind, x, y, w, h, p, extra = {}) => Object.assign({ id, sec, type: "text", bind }, box(x, y, w, h), { props: Object.assign({ color: INK, lineHeight: 1.2, align: "center" }, p, { size: Z(p.size) }) }, extra);
  const im = (id, sec, bind, x, y, w, h, props = {}, extra = {}) => Object.assign({ id, sec, type: "image", bind }, box(x, y, w, h), { props }, extra);
  const dc = (id, sec, src, x, y, w, h, extra = {}, props = {}) => Object.assign({ id, sec, type: "deco" }, box(x, y, w, h), { props: Object.assign({ src }, props) }, extra);
  /* thẻ kính của mẫu: blur 3,1px, nền rgba(248,244,236,.26), bo 17px, bóng nhẹ */
  const GLASS = a => ({ path: "rounded", fill: `rgba(248,244,236,${a})`, blur: 3.2, stroke: "rgba(255,255,255,.55)", strokeWidth: 1, shadow: "0 2.8px 6.3px rgba(0,0,0,.1)" });
  const gl = (id, sec, x, y, w, h, a, extra = {}, props = {}) => Object.assign({ id, sec, type: "shape" }, box(x, y, w, h), { props: Object.assign({ kind: "glass" }, GLASS(a), props) }, extra);
  const HEART = '<span class="lv-heart"><i></i></span>', SCROLL = '<span class="lv-scroll"><i></i></span>';

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Playfair+Display:wght@400;700&family=Lora:ital,wght@0,400;0,700;1,400&family=Tangerine&family=Allura&family=Hurricane&family=Libre+Bodoni&family=Be+Vietnam+Pro:wght@400;500;600;700",
      bg: { image: "lib:backgrounds/lavender-mist", size: "100% 100%", position: "center", color: "#eadcea" },
      theme: { outer: `#e6d6e8 url('${LIB("backgrounds", "lavender-mist")}') center/cover fixed`, bg: "#eee2ee", bg2: "#f4ecf4", ink: INK, soft: "#8a6f93", accent: INK, "accent-ink": "#fff", hl: "#f3e9f3", gold: "#b08fbf", petals: "#c9a9e0,#e3cdf0", confetti: "#a98bdc,#c9a9e0,#f3a6c4,#e9def2", line: "#dccbe0", sans: SANS, serif: LB, block: "rgba(248,244,236,.3)", "block-ink": INK },
      opening: { type: "stage", hold: 300 },
      gallery: "stack",
      giftEnv: { inner: "lib:decorations/lav-env-inner", flap: "lib:decorations/lav-env-flap", front: "lib:decorations/lav-env-front", seal: "lib:decorations/lav-env-seal", tips: "lib:flowers/lavender-tips" },
      css: `
.cv::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:.1;background:url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.6' numOctaves='3' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .3 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.lv-heart{display:flex;align-items:center;gap:7px;justify-content:center}.lv-heart::before,.lv-heart::after{content:"";flex:1;height:1px;background:${INK};opacity:.75}
.lv-heart i{width:13px;height:12px;background:${INK};clip-path:path("M6.5 12C2 8.4 0 6.2 0 3.6 0 1.6 1.6 0 3.5 0 4.8 0 5.9.7 6.5 1.8 7.1.7 8.2 0 9.5 0 11.4 0 13 1.6 13 3.6 13 6.2 11 8.4 6.5 12Z")}
.lv-scroll{display:flex;align-items:center;gap:4px;justify-content:center}.lv-scroll::before,.lv-scroll::after{content:"";flex:1;height:1.5px;background:linear-gradient(90deg,transparent,${INK})}.lv-scroll::after{transform:scaleX(-1)}
.lv-scroll i{width:30px;height:10px;background:radial-gradient(circle,${INK} 0 2.5px,transparent 3px) 0 50%/10px 10px repeat-x;border:1.5px solid ${INK};border-radius:6px}
.lv-pin{display:block;margin:0 auto;width:34px;height:44px;background:${INK};clip-path:path("M17 0C7.6 0 0 7.4 0 16.6 0 29 17 44 17 44S34 29 34 16.6C34 7.4 26.4 0 17 0Z")}
.lv-pin{position:relative}.lv-pin::after{content:"";position:absolute;left:10px;top:11px;width:14px;height:13px;background:#f6eef7;clip-path:path("M7 13C2 9 0 6.6 0 3.8 0 1.7 1.7 0 3.8 0 5.1 0 6.3.8 7 1.9 7.7.8 8.9 0 10.2 0 12.3 0 14 1.7 14 3.8 14 6.6 12 9 7 13Z")}
.cv-cal{text-align:center}.cv-calh{margin:0 0 ${Z(12)}px;font:700 ${Z(21)}px ${SANS};color:#fff;text-shadow:0 1px 6px rgba(92,54,102,.35)}
.cv-cal .grid{grid-template-columns:repeat(7,1fr);gap:${Z(14)}px 0;font:500 ${Z(14)}px ${SANS};color:${INK}}
.cv-cal .grid .h{font-size:${Z(12)}px;color:#9b86a2;font-weight:500}
.cv-cal .grid .wd{color:#fff!important;font-weight:700;position:relative;z-index:0}.cv-cal .grid .wd svg{display:none}
.cv-cal .grid .wd::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:${Z(38)}px;height:${Z(34)}px;transform:translate(-50%,-52%);background:linear-gradient(135deg,#f3a6c4,#a98bdc);clip-path:path("M${Z(19)} ${Z(34)}C${Z(6)} ${Z(24)} 0 ${Z(17)} 0 ${Z(10)} 0 ${Z(4.4)} ${Z(4.4)} 0 ${Z(9.7)} 0 ${Z(13.3)} 0 ${Z(16.4)} ${Z(2)} ${Z(19)} ${Z(5)} ${Z(21.6)} ${Z(2)} ${Z(24.7)} 0 ${Z(28.3)} 0 ${Z(33.6)} 0 ${Z(38)} ${Z(4.4)} ${Z(38)} ${Z(10)} ${Z(38)} ${Z(17)} ${Z(32)} ${Z(24)} ${Z(19)} ${Z(34)}Z")}
.s-album h2,.s-gift h2{display:none}
.s-album{padding:0}.g-stack{height:${Z(402)}px}.g-stack .gk{left:19%;width:62%}
.s-gift{padding-top:0}.s-gift .hint{margin-top:${Z(8)}px;font:500 ${Z(12)}px ${SANS};color:${INK};letter-spacing:0;text-transform:none}
.thanks{display:none}.cv-calh,.cal p{color:#5c3666!important;text-shadow:none!important}`
    },
    cover: { bg: { image: "lib:backgrounds/lavender-mist", size: "cover", position: "center", color: "#eadcea" }, h: 931 },
    sections: [
      { id: "s-hero", name: "Bìa", type: "free", h: Z(1100) },
      { id: "s-family", name: "Báo tin + gia đình", type: "free", h: Z(425) },
      { id: "s-time", name: "Thời gian + lịch", type: "free", h: Z(530) },
      { id: "s-photos", name: "Khoảnh khắc", type: "free", h: Z(395) },
      { id: "s-album", name: "Album coverflow", type: "flow", widgets: ["album"], pad: [Z(4), Z(10)] },
      { id: "s-venue", name: "Địa điểm", type: "free", h: Z(470) },
      { id: "s-rsvp", name: "Xác nhận tham dự", type: "free", h: Z(420) },
      { id: "s-gift", name: "Mừng cưới", type: "flow", widgets: ["gift"], pad: [Z(120), Z(140)] },
      { id: "s-thanks", name: "Cảm ơn", type: "free", h: Z(800) }
    ],
    layers: [
      /* ===== MÀN MỞ: vòm tử đằng. Ảnh nằm sau lớp sương; chạm thì thẻ kính nhấc lên, ba lớp hoa vén ra với nhịp khác nhau, sương tan, ảnh tiến gần ===== */
      ...(() => {
        const di = (o, a) => Object.assign(o, { anim: a }), chu = d => ({ open: { y: -46, o: 0, t: .8, d, to: .5 } });
        return [
          di(im("c-anh", "cover", "photo.cover", 47, 118, 281, 560, { radius: Z(140), border: "5px solid rgba(255,255,255,.85)", crop: { fx: 50, fy: 14 } }, { name: "Ảnh sau vòm hoa", z: 1, eager: true }), { pre: { s: .9, o: .9 }, open: { s: 1.06, o: 1, t: 2.2, d: .1, e: "out" } }),
          di(gl("c-suong", "cover", -1000, -400, 2375, 1700, 0, { name: "Lớp sương", z: 2 }, { fill: "linear-gradient(180deg,rgba(240,229,242,.8),rgba(238,226,240,.9) 45%,rgba(238,226,240,.9) 60%,rgba(240,229,242,.78))", blur: 5, stroke: "none", strokeWidth: 0, shadow: "none" }), { open: { o: 0, t: 1.5, d: .35, to: 1.5 } }),
          di(dc("c-w3", "cover", "lib:flowers/wisteria-hanging", 226, -60, 206, 322, { name: "Tử đằng phải", z: 3, flipX: true, eager: true }), { open: { x: 96, y: -24, r: -8, t: 2.1, d: .3, o: 1 } }),
          di(dc("c-w2", "cover", "lib:flowers/wisteria-branch", 150, -52, 270, 176, { name: "Cành tử đằng", z: 4, flipX: true, eager: true }), { open: { x: 60, y: -70, r: 5, t: 1.9, d: .2, o: 1 } }),
          di(dc("c-w1", "cover", "lib:flowers/wisteria-hanging", -74, -46, 250, 391, { name: "Tử đằng trái", z: 5, eager: true }), { open: { x: -118, y: -24, r: 8, t: 1.8, d: .15, o: 1 } }),
          di(dc("c-pf", "cover", "lib:flowers/purple-flower-cluster", 212, 606, 236, 236, { name: "Cụm hoa phải", z: 5, flipX: true, flipY: true, eager: true }), { open: { x: 74, y: 40, r: 9, t: 1.8, d: .2, o: 1 } }),
          di(dc("c-lb", "cover", "lib:flowers/lavender-tips", -30, 676, 150, 163, { name: "Oải hương trái", z: 5, eager: true }), { open: { x: -52, y: 34, r: -9, t: 1.9, d: .25, o: 1 } }),
          di(gl("c-card", "cover", 40, 250, 295, 300, .5, { name: "Thẻ kính", z: 6 }), chu(.12)),
          di(tx("c-k", "cover", 60, 290, 255, 30, "TRÂN TRỌNG KÍNH MỜI", { font: PF, size: 18 }, { z: 7 }), chu(0)),
          di(bd("c-n1", "cover", "first.short", 50, 340, 275, 56, { font: PF, size: 34, transform: "uppercase" }, { z: 7 }), chu(.04)),
          di(tx("c-amp", "cover", 140, 392, 95, 50, "&amp;", { font: TG, size: 42 }, { z: 7 }), chu(.08)),
          di(bd("c-n2", "cover", "second.short", 50, 438, 275, 56, { font: PF, size: 34, transform: "uppercase" }, { z: 7 }), chu(.12)),
          di(bd("c-d", "cover", "date.dots", 100, 500, 175, 28, { font: LO, size: 20 }, { z: 7 }), chu(.16))
        ];
      })(),
      Object.assign({ id: "c-open", sec: "cover", type: "widget", name: "Nút Mở thiệp" }, box(97, 640, 181, 44), { z: 8, anim: { open: { y: 24, o: 0, t: .5 } }, props: { kind: "open", label: "Mở thiệp", font: PF, size: Z(17), color: "#fff", letterSpacing: .06, bg: INK, radius: 999 } }),

      /* ===== BÌA ===== */
      dc("h-wbg", "s-hero", "lib:flowers/wisteria-hanging", -262, 205, 417, 428, { name: "Tử đằng mờ (sâu)", z: 11, opacity: .6 }, { blur: 2.5 }),
      dc("h-w1", "s-hero", "lib:flowers/wisteria-hanging", -200, -54, 290, 434, { name: "Tử đằng rủ lớn", z: 13, opacity: .7 }),
      dc("h-w2", "s-hero", "lib:flowers/wisteria-hanging", -68, -14, 166, 249, { name: "Tử đằng rủ (nhạt)", z: 12, opacity: .25 }),
      dc("h-w3", "s-hero", "lib:flowers/wisteria-hanging", -34, -41, 165, 248, { name: "Tử đằng rủ (trước)", z: 20 }),
      dc("h-w4", "s-hero", "lib:flowers/wisteria-hanging", -165, 480, 250, 344, { name: "Tử đằng trái dưới", z: 10 }),
      dc("h-b1", "s-hero", "lib:flowers/wisteria-branch", 190, -24, 215, 106, { name: "Cành tử đằng phải", z: 22 }),
      dc("h-b2", "s-hero", "lib:flowers/wisteria-branch", 78, -34, 170, 84, { name: "Cành tử đằng giữa", z: 23, flipX: true }),
      tx("h-q", "s-hero", 222, 73, 134, 60, "Tình yêu<br>là hành trình đẹp nhất<br>mà chúng ta cùng đi...", { font: LO, size: 12, italic: true }, { z: 21 }),
      tx("h-heart", "s-hero", 222, 153, 125, 21, HEART, { size: 10 }, { name: "Hoạ tiết tim", z: 36 }),
      Object.assign({ id: "h-card", sec: "s-hero", type: "shape", name: "Thẻ kính lời mời" }, box(25, 181, 325, 498), { z: 15, props: Object.assign({ kind: "glass" }, GLASS(.09), { radius: 17 }) }),
      tx("h-k", "s-hero", 61, 186, 254, 41, "TRÂN TRỌNG KÍNH MỜI", { font: PF, size: 20 }, { z: 24 }),
      Object.assign({ id: "h-gbox", sec: "s-hero", type: "shape", name: "Ô kính tên khách" }, box(68, 235, 239, 42), { z: 25, props: Object.assign({ kind: "glass" }, GLASS(.33), { blur: 4.2 }) }),
      bd("h-guest", "s-hero", "guestName", 72, 240, 231, 31, { font: PF, size: 17, transform: "uppercase" }, { name: "Tên khách", z: 26 }),
      tx("h-inv", "s-hero", 68, 283, 239, 44, "Đến chung vui cùng chúng tôi<br>trong ngày trọng đại", { font: LO, size: 11.7, weight: 700 }, { z: 27 }),
      bd("h-n1", "s-hero", "first.short", 30, 335, 315, 62, { font: PF, size: 40.5, transform: "uppercase" }, { name: "Tên thứ nhất", z: 28 }),
      tx("h-amp", "s-hero", 94, 395, 186, 56, "&amp;", { font: TG, size: 46.6 }, { name: "Dấu &", z: 30 }),
      bd("h-n2", "s-hero", "second.short", 30, 435, 315, 62, { font: PF, size: 41.3, transform: "uppercase" }, { name: "Tên thứ hai", z: 29 }),
      bd("h-date", "s-hero", "date.dots", 96, 526, 184, 28, { font: LO, size: 22.5 }, { name: "Ngày cưới", z: 31 }),
      tx("h-cite", "s-hero", 46, 567, 177, 56, "\"Cảm ơn bạn<br>là một phần trong câu chuyện<br>tình yêu của chúng tôi\"", { font: LO, size: 10.8, italic: true }, { z: 32 }),
      im("h-photo", "s-hero", "photo.cover", 0, 632, 375, 500, { mask: "fade-edges" }, { name: "Ảnh cưới (tan mép)", z: 33, eager: true }),
      dc("h-pf", "s-hero", "lib:flowers/purple-flower-cluster", 272, 640, 130, 130, { name: "Cụm hoa tím", z: 32, flipX: true }),

      /* ===== BÁO TIN + GIA ĐÌNH ===== */
      tx("f-t", "s-family", 59, 9, 259, 121, "Hai trái tim<br>Một hành trình", { font: AL, size: 38.6, lineHeight: 1.35 }, { z: 34 }),
      tx("f-sc", "s-family", 106, 132, 163, 27, HEART, { size: 10 }, { name: "Hoạ tiết tim", z: 37 }),
      tx("f-b", "s-family", 62, 160, 252, 40, "TRÂN TRỌNG BÁO TIN LỄ THÀNH HÔN<br>CỦA CHÚNG TÔI", { font: LB, size: 10.4 }, { z: 35 }),
      gl("f-c1", "s-family", 8, 234, 170, 171, .33, { name: "Thẻ Chú rể", z: 39 }),
      gl("f-c2", "s-family", 196, 234, 170, 171, .33, { name: "Thẻ Cô dâu", z: 38 }),
      tx("f-l1", "s-family", 28, 244, 130, 20, "Chú rể", { font: PF, size: 16.3 }, { z: 43 }),
      tx("f-l2", "s-family", 216, 239, 130, 20, "Cô dâu", { font: PF, size: 14.8 }, { z: 42 }),
      bd("f-n1", "s-family", "groom.short", 18, 261, 150, 33, { font: PF, size: 17.4, transform: "uppercase" }, { z: 44 }),
      bd("f-n2", "s-family", "bride.short", 206, 257, 150, 33, { font: PF, size: 17.4, transform: "uppercase" }, { z: 45 }),
      tx("f-s1", "s-family", 18, 298, 150, 14, "Con trai của", { font: PF, size: 10.7 }, { z: 46 }),
      bd("f-gf", "s-family", "groom.father", 13, 312, 160, 14, { font: PF, size: 10.7, transform: "uppercase" }, { z: 46 }),
      bd("f-gm", "s-family", "groom.mother", 13, 326, 160, 14, { font: PF, size: 10.7, transform: "uppercase" }, { z: 46 }),
      tx("f-u1", "s-family", 63, 337, 60, 12, "_____", { font: PF, size: 10.7 }, { z: 46 }),
      bd("f-ga", "s-family", "groom.addr", 18, 353, 150, 34, { font: PF, size: 10.7, transform: "uppercase" }, { z: 46 }),
      tx("f-s2", "s-family", 206, 298, 150, 14, "Con gái của", { font: PF, size: 10.7 }, { z: 47 }),
      bd("f-bf", "s-family", "bride.father", 201, 312, 160, 14, { font: PF, size: 10.7, transform: "uppercase" }, { z: 47 }),
      bd("f-bm", "s-family", "bride.mother", 201, 326, 160, 14, { font: PF, size: 10.7, transform: "uppercase" }, { z: 47 }),
      tx("f-u2", "s-family", 251, 337, 60, 12, "_____", { font: PF, size: 10.7 }, { z: 47 }),
      bd("f-ba", "s-family", "bride.addr", 206, 353, 150, 34, { font: PF, size: 10.7, transform: "uppercase" }, { z: 47 }),
      dc("f-wbg", "s-family", "lib:flowers/wisteria-hanging", 125, 325, 275, 275, { name: "Tử đằng mờ", z: 7, opacity: .2 }),

      /* ===== THỜI GIAN + LỊCH ===== */
      gl("t-card", "s-time", 13, 5, 349, 512, .26, { name: "Thẻ kính thời gian", z: 16 }),
      dc("t-pf", "s-time", "lib:flowers/purple-flower-cluster", 285, -45, 112, 112, { name: "Cụm hoa tím góc", z: 74, flipX: true }),
      tx("t-k", "s-time", 72, 15, 232, 20, "THỜI GIAN TỔ CHỨC", { font: PF, size: 13, color: GRAY }, { z: 48 }),
      bd("t-dow", "s-time", "date.full", 41, 38, 293, 23, { font: LO, size: 14.3, weight: 700, transform: "uppercase" }, { name: "Thứ, ngày tháng năm", z: 51 }),
      tx("t-l1", "s-time", -12, 73, 232, 20, "ĐÓN KHÁCH", { font: PF, size: 13, color: GRAY }, { z: 49 }),
      tx("t-l2", "s-time", 157, 73, 232, 20, "LỄ THÀNH HÔN", { font: PF, size: 13, color: GRAY }, { z: 50 }),
      bd("t-h1", "s-time", "welcome.time", 55, 99, 86, 22, { font: LO, size: 17.4, weight: 700 }, { name: "Giờ đón khách", z: 52 }),
      bd("t-h2", "s-time", "date.time", 227, 99, 86, 22, { font: LO, size: 17.4, weight: 700 }, { name: "Giờ làm lễ", z: 53 }),
      Object.assign({ id: "t-vl", sec: "s-time", type: "shape", name: "Vạch dọc" }, box(187, 70, 1, 69), { z: 54, props: { kind: "rect", fill: INK } }),
      tx("t-sc", "s-time", 125, 160, 125, 14, SCROLL, { size: 10 }, { name: "Hoạ tiết cuộn", z: 55 }),
      Object.assign({ id: "t-cal", sec: "s-time", type: "widget", name: "Lịch tháng" }, box(35, 200, 305, 300), { z: 56, props: { kind: "calendar", title: "" } }),

      /* ===== KHOẢNH KHẮC ===== */
      dc("p-wbg", "s-photos", "lib:flowers/wisteria-hanging", -217, -240, 655, 685, { name: "Tử đằng mờ lớn", z: 6, opacity: .3 }, { blur: 5.4 }),
      tx("p-t", "s-photos", 52, 13, 271, 52, "Những khoảnh khắc của chúng tôi", { font: AL, size: 23 }, { z: 40 }),
      Object.assign({ id: "p-r1", sec: "s-photos", type: "shape", name: "Viền ảnh 1" }, box(4, 80, 178, 259), { z: 56, props: { kind: "glass", path: "arch-wave", fill: "rgba(255,255,255,.55)", blur: 2, stroke: "rgba(255,255,255,.9)", strokeWidth: 1, shadow: "0 4px 10px rgba(92,54,102,.15)" } }),
      im("p-1", "s-photos", "album.0", 8, 84, 170, 251, { mask: "arch-wave" }, { name: "Ảnh khoảnh khắc 1", z: 57 }),
      Object.assign({ id: "p-r2", sec: "s-photos", type: "shape", name: "Viền ảnh 2" }, box(188, 80, 178, 259), { z: 57, props: { kind: "glass", path: "arch-wave", fill: "rgba(255,255,255,.55)", blur: 2, stroke: "rgba(255,255,255,.9)", strokeWidth: 1, shadow: "0 4px 10px rgba(92,54,102,.15)" } }),
      im("p-2", "s-photos", "album.1", 192, 84, 170, 251, { mask: "arch-wave" }, { name: "Ảnh khoảnh khắc 2", z: 58 }),
      dc("p-pf", "s-photos", "lib:flowers/purple-flower-cluster", -22, 268, 120, 120, { name: "Cụm hoa tím", z: 72, flipY: true }),

      /* ===== ĐỊA ĐIỂM ===== */
      tx("v-f", "s-venue", 58, 10, 259, 32, "Cùng nhau mãi mãi", { font: AL, size: 22.1 }, { z: 41 }),
      tx("v-h", "s-venue", 106, 42, 163, 18, HEART, { size: 10 }, { name: "Hoạ tiết tim", z: 41 }),
      tx("v-t", "s-venue", 60, 83, 256, 82, "Hẹn gặp bạn tại<br>ngày vui của chúng tôi", { font: AL, size: 24.3, lineHeight: 1.5 }, { z: 61 }),
      gl("v-card", "s-venue", 13, 180, 349, 262, .26, { name: "Thẻ kính địa điểm", z: 17 }),
      tx("v-k", "s-venue", 64, 190, 248, 24, "ĐỊA ĐIỂM TỔ CHỨC", { font: PF, size: 15.3, weight: 700, color: GRAY }, { z: 63 }),
      tx("v-pin", "s-venue", 43, 238, 34, 44, '<span class="lv-pin"></span>', { size: 10 }, { name: "Ghim bản đồ", z: 63 }),
      bd("v-name", "s-venue", "venue", 102, 228, 248, 44, { font: PF, size: 15.3, color: GRAY, align: "left" }, { z: 62 }),
      bd("v-addr", "s-venue", "address", 102, 272, 248, 22, { font: PF, size: 13.5, color: GRAY, align: "left" }, { z: 62 }),
      Object.assign({ id: "v-map", sec: "s-venue", type: "widget", name: "Bản đồ" }, box(32, 303, 312, 102), { z: 64, props: { kind: "map" } }),
      dc("v-pf", "s-venue", "lib:flowers/purple-flower-cluster", 268, 352, 120, 120, { name: "Cụm hoa tím", z: 65, flipX: true, flipY: true }),

      /* ===== XÁC NHẬN THAM DỰ ===== */
      dc("r-wbg", "s-rsvp", "lib:flowers/wisteria-hanging", -40, -120, 300, 300, { name: "Tử đằng mờ", z: 5, opacity: .2 }, { blur: 3 }),
      tx("r-t", "s-rsvp", 30, 8, 315, 123, "Ngày vui sẽ ý nghĩa hơn khi có bạn ở đó.<br>Hãy xác nhận tham dự cùng chúng mình nhé!", { font: HU, size: 25.6, lineHeight: 1.45 }, { z: 66 }),
      gl("r-card", "s-rsvp", 13, 140, 349, 260, .26, { name: "Thẻ kính xác nhận", z: 17 }),
      Object.assign({ id: "r-dash", sec: "s-rsvp", type: "shape", name: "Khung gạch đứt" }, box(28, 155, 319, 225), { z: 67, props: { kind: "rect", fill: "transparent", stroke: INK, strokeWidth: 1.9, strokeStyle: "dashed", radius: Z(11.25) } }),
      Object.assign({ id: "r-div", sec: "s-rsvp", type: "shape", name: "Vạch gạch đứt dọc" }, box(136, 170, 0, 195), { z: 67, props: { kind: "rect", fill: "transparent", stroke: INK, strokeWidth: 1, strokeStyle: "dashed" } }),
      tx("r-k", "s-rsvp", 38, 240, 92, 50, "Xác nhận<br>tham dự", { font: SANS, size: 14.4, weight: 700, lineHeight: 1.4 }, { z: 68 }),
      tx("r-q", "s-rsvp", 146, 176, 190, 22, "Bạn sẽ tham dự chứ?", { font: SANS, size: 12, color: INK }, { z: 68 }),
      Object.assign({ id: "r-b1", sec: "s-rsvp", type: "widget", name: "Nút Có tham dự" }, box(146, 206, 90, 34), { z: 69, props: { kind: "button", action: "rsvp", label: "Có tham dự", font: SANS, size: Z(11), color: INK, bg: "rgba(255,255,255,.35)", border: "1px dashed rgba(92,54,102,.35)", radius: 6 } }),
      Object.assign({ id: "r-b2", sec: "s-rsvp", type: "widget", name: "Nút Không thể" }, box(244, 206, 90, 34), { z: 69, props: { kind: "button", action: "rsvp", label: "Không thể", font: SANS, size: Z(11), color: INK, bg: "rgba(255,255,255,.35)", border: "1px dashed rgba(92,54,102,.35)", radius: 6 } }),
      Object.assign({ id: "r-b3", sec: "s-rsvp", type: "widget", name: "Ô họ tên (mở form)" }, box(146, 250, 188, 34), { z: 69, props: { kind: "button", action: "rsvp", label: "Họ và tên", font: SANS, size: Z(11), color: "#9b86a2", bg: "rgba(255,255,255,.45)", radius: 6 } }),
      Object.assign({ id: "r-b4", sec: "s-rsvp", type: "widget", name: "Nút Gửi xác nhận" }, box(146, 330, 188, 34), { z: 69, props: { kind: "button", action: "rsvp", label: "Gửi xác nhận", font: SANS, size: Z(12.5), weight: 700, color: "#fff", bg: "rgba(92,54,102,.55)", radius: 6 } }),
      dc("r-lb", "s-rsvp", "lib:flowers/lavender-bundle", -22, 268, 80, 186, { name: "Bó lavender", z: 70, rot: 14 }),

      /* ===== MỪNG CƯỚI (flow) ===== */
      Object.assign({ id: "m-card", sec: "s-gift", type: "shape", name: "Thẻ kính phong bì", anchor: "top" }, box(13, 120, 349, 262), { z: 1, props: Object.assign({ kind: "glass" }, GLASS(.26)) }),
      dc("m-w", "s-gift", "lib:flowers/purple-flower-cluster", 300, 305, 100, 100, { name: "Hoa tím góc thẻ", z: 2, anchor: "top", flipX: true, flipY: true }),
      tx("m-t", "s-gift", 40, 8, 295, 120, "Sự hiện diện của bạn là món quà quý nhất với chúng mình. Nếu muốn gửi thêm lời chúc qua quà mừng, bạn có thể sử dụng mã QR bên cạnh. Chúng mình xin cảm ơn!", { font: HU, size: 16.8, lineHeight: 1.45 }, { anchor: "bottom", z: 3 }),

      /* ===== CẢM ƠN ===== */
      dc("e-wbg", "s-thanks", "lib:flowers/wisteria-hanging", -120, -40, 615, 520, { name: "Tử đằng mờ (nền)", z: 1, opacity: .35 }, { blur: 6 }),
      im("e-photo", "s-thanks", "photo.foot", -127, 40, 630, 690, { mask: "fade-edges" }, { name: "Ảnh cưới lớn (tan mép)", z: 3 }),
      dc("e-wl", "s-thanks", "lib:flowers/wisteria-hanging", -60, 440, 150, 260, { name: "Tử đằng trái", z: 4, opacity: .9 }),
      dc("e-wr", "s-thanks", "lib:flowers/wisteria-hanging", 290, 300, 130, 230, { name: "Tử đằng phải", z: 4, flipX: true, opacity: .9 }),
      dc("e-lb", "s-thanks", "lib:flowers/lavender-border", -30, 694, 435, 107, { name: "Hàng lavender đáy", z: 5 }),
      tx("e-t", "s-thanks", 110, 585, 200, 100, "Cảm ơn bạn vì đã là một phần trong hành trình của chúng mình. Mong được gặp bạn, cùng lưu lại những khoảnh khắc thật đẹp trong ngày vui sắp tới.", { font: PF, size: 11.5, lineHeight: 1.3, shadow: "0 0 6px #fff,0 0 12px #fff,0 0 3px #fff" }, { z: 88 })
    ]
  };

  TX.addCanvas({
    id: "lavender", name: "Lavender",
    desc: "Tử đằng và oải hương tím mộng mơ, thẻ kính mờ, tên in hoa Playfair, coverflow lớn, phong bì lavender mừng cưới.",
    tags: ["Mộng mơ", "Tím", "Hoa tử đằng", "Lavender"], color: "Tím", badge: "Mới", added: "2026-12-24"
  }, design);
})();
