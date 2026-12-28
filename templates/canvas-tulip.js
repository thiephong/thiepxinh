/* Mẫu thử CANVAS: "Tulip Trắng · Canvas" — cùng bộ ảnh White Tulip & Olive với mẫu code tulip-trang,
   nhưng toàn bộ bố cục là DỮ LIỆU (JSON) để sau này sửa bằng trình thiết kế kéo thả.
   Toạ độ theo khổ thiết kế 430px. Định dạng: research/canvas-editor-architecture.md
   hidden: chưa hiện trong thư viện công khai, xem bằng t.html?demo=tulip-canvas */
(function () {
  const OL = "#5a622d", INK = "#2f3424", CREAM = "#f6f0e4";
  const SCRIPT = '"Great Vibes",cursive', SERIF = '"Cormorant Garamond","Playfair Display",Georgia,serif', SANS = '"Be Vietnam Pro",system-ui,sans-serif';
  const T = (id, sec, x, y, w, h, props, extra = {}) => Object.assign({ id, sec, type: "text", x, y, w, h, props }, extra);
  const I = (id, sec, type, x, y, w, h, props, extra = {}) => Object.assign({ id, sec, type, x, y, w, h, props }, extra);
  const D = (id, sec, src, x, y, w, h, extra = {}) => Object.assign({ id, sec, type: "deco", x, y, w, h, props: { src } }, extra);
  const LIB = (g, n) => `assets/lib/img/${g}/${n}.webp`;   /* đường dẫn tương đối: không phụ thuộc tên miền */
  const POLA = { src: "lib:frames/polaroid-cream", win: [5.89, 5.93, 87.89, 73.38] };
  const fadeUp = (delay = 0, dur = 1.1) => ({ in: { type: "fade-up", delay, dur } });
  const sway = (amp = 1.5, origin = "50% 100%") => ({ loop: { type: "sway", amp, origin } });
  /* mép giấy xé olive cho khối xanh: trên + dưới (lật) */
  const torn = sec => [
    D(sec + "-tt", sec, "lib:decorations/tulip-olive-torn", 0, -53, 430, 100, { name: "Mép giấy xé (trên)", z: 1 }),
    D(sec + "-tb", sec, "lib:decorations/tulip-olive-torn", 0, -53, 430, 100, { name: "Mép giấy xé (dưới)", anchor: "bottom", flipX: true, flipY: true, z: 1 })
  ];

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Playfair+Display:wght@500;600&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { color: "#f4ecdf", image: "lib:backgrounds/tulip-olive-paper", size: "480px", repeat: "repeat", position: "0 0" },
      theme: { outer: `#e6dbcd url('${LIB("backgrounds", "tulip-olive-silk")}') center/cover fixed`, bg: "#f4ecdf", bg2: "#efe6d6", ink: INK, soft: "#6d705c", accent: OL, "accent-ink": CREAM, hl: "#efe6cf", gold: "#b49a62", gold2: "#e4d4a6", block: OL, "block-ink": CREAM, line: "rgba(246,240,228,.38)", line2: "#d8cdb8", ph1: "#ece4d3", ph2: "#d5d2bb", radius: "4px", map0: "#efe6d6", script: SCRIPT, serif: SERIF, sans: SANS, petals: "#fffdf6,#f1ead8", confetti: `${OL},#b49a62,#ffffff` },
      opening: { type: "lift" },
      ambient: { type: "fall", sprites: [1, 2, 3, 4, 5].map(i => "lib:flowers/tulip-olive-petal-" + i) },
      gallery: "coverflow",
      icons: { rings: "lib:illustrations/tulip-olive-icon-rings", cheers: "lib:illustrations/tulip-olive-icon-cheers", dinner: "lib:illustrations/tulip-olive-icon-cheers", cake: "lib:illustrations/tulip-olive-icon-cake", camera: "lib:illustrations/tulip-olive-icon-camera", car: "lib:illustrations/tulip-olive-icon-car", dance: "lib:illustrations/tulip-olive-icon-cheers", music: "lib:illustrations/tulip-olive-icon-cheers" },
      /* CSS bổ sung cho các tiện ích chạy theo dòng (admin chỉnh được) */
      css: `
.tl .ic{width:40px;height:40px;margin-right:12px}.tl .ic .tx-ico{width:40px;height:40px;object-fit:contain}
.sec>h2,.s-party .block h2{font:400 46px/1.05 var(--script);color:var(--accent);letter-spacing:0;text-transform:none}
.cv-olive{background:${OL};color:${CREAM}}
.cv-paper{--block:transparent;--block-ink:${INK};--hl:${OL};--line:#d8cdb8}
.cv-paper .block{box-shadow:none}.cv-paper .block::before{display:none}
.cv-paper .block h2,.cv-paper .sec>h2{font:400 46px/1.05 var(--script);text-transform:none;letter-spacing:0;color:var(--accent)}
.cv-olive .sec>h2,.cv-olive .block h2{color:${CREAM}}
.cv-olive .block{margin:0;border-radius:0;background:transparent;padding-top:10px;padding-bottom:20px}.cv-olive .block::before,.cv-olive .block::after{display:none}
.cv-olive .s-book{background:transparent}
.s-party .cal{background:rgba(246,240,228,.97);border-radius:2px}
.grid .wd{color:${CREAM}!important;font-weight:700}.grid .wd i{position:relative;z-index:2;font-style:normal;margin-top:-2px}
.grid .wd svg{width:40px;height:37px;color:${OL};z-index:1;animation:pulse 1.8s ease-in-out infinite}
.grid .wd::before{content:"";position:absolute;inset:-9px -7px;z-index:3;background:url('${LIB("decorations", "pearl-heart")}') center/contain no-repeat;animation:pulse 1.8s ease-in-out infinite;pointer-events:none}
.datebox .d{font-family:${SERIF};font-weight:600;font-size:64px;letter-spacing:.02em;font-variant-numeric:lining-nums}
.datebox .s{font-variant-numeric:lining-nums}.yr{font-weight:600;font-variant-numeric:lining-nums}
.btn{border-radius:999px}
.cv-open{border-radius:999px;background:${OL};color:${CREAM};font:600 14.5px ${SANS};letter-spacing:.04em;box-shadow:0 12px 22px -10px rgba(60,70,30,.8)}
.cv-count .count{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.cv-count .count div{border:1px solid rgba(246,240,228,.45);border-radius:2px;padding:10px 0 8px;text-align:center}
.cv-count .count b{display:block;font:600 30px/1 ${SERIF};color:${CREAM}}
.cv-count .count span{font:500 11px ${SANS};letter-spacing:.14em;text-transform:uppercase;color:rgba(246,240,228,.75)}
.thanks .sig{font:400 48px var(--script);color:var(--accent)}
.music{background:var(--accent)}`
    },
    cover: { bg: { image: "lib:backgrounds/tulip-olive-silk", size: "cover", position: "center" }, h: 760 },
    sections: [
      { id: "s-hero", name: "Bìa chính", type: "free", h: 860, bg: { image: "lib:backgrounds/tulip-olive-silk", size: "cover", position: "center" } },
      { id: "s-photo", name: "Ảnh cưới + đếm ngược", type: "free", h: 740, bg: { color: OL }, cls: "cv-olive" },
      { id: "s-info", name: "Thông tin lễ cưới", type: "flow", widgets: ["note", "info"], pad: [70, 20], cls: "cv-paper" },
      { id: "s-couple", name: "Cô dâu & chú rể", type: "free", h: 620, bg: { image: "lib:backgrounds/tulip-olive-silk", size: "cover", position: "center" } },
      { id: "s-story", name: "Chuyện tình yêu", type: "flow", widgets: ["story"], pad: [10, 50] },
      { id: "s-party", name: "Tiệc cưới", type: "flow", widgets: ["party"], pad: [24, 30], bg: { color: OL }, cls: "cv-olive" },
      { id: "s-venue", name: "Địa điểm", type: "flow", widgets: ["venue"], pad: [50, 0] },
      { id: "s-album", name: "Album", type: "flow", widgets: ["album"], pad: [36, 40], bg: { image: "lib:backgrounds/tulip-olive-silk", size: "cover", position: "center" } },
      { id: "s-more", name: "Lịch trình · trang phục · xác nhận", type: "flow", widgets: ["timeline", "dress", "rsvp"], pad: [0, 30] },
      { id: "s-wish", name: "Sổ lưu bút", type: "flow", widgets: ["wishes"], pad: [30, 40], bg: { color: OL }, cls: "cv-olive" },
      { id: "s-gift", name: "Quà mừng", type: "flow", widgets: ["gift"], pad: [40, 0] },
      { id: "s-thanks", name: "Lời cảm ơn", type: "flow", widgets: ["thanks"], pad: [0, 160] }
    ],
    layers: [
      /* ---- bìa ---- */
      D("c-pt1", "cover", "lib:flowers/tulip-olive-petal-2", 40, 60, 44, 47, { name: "Cánh hoa", rot: -30 }),
      D("c-pt2", "cover", "lib:flowers/tulip-olive-petal-4", 350, 690, 38, 30, { name: "Cánh hoa", rot: 40 }),
      D("c-pt3", "cover", "lib:flowers/tulip-olive-petal-1", 70, 640, 30, 31, { name: "Cánh hoa", rot: 110, opacity: .75 }),
      I("c-card", "cover", "deco", 65, 140, 300, 477, { src: "lib:frames/tulip-olive-emboss", dropShadow: "0 26px 30px rgba(70,60,40,.3)" }, { name: "Thẻ giấy dập nổi", eager: true, anim: { in: { type: "zoom-in", dur: 1.2 } } }),
      T("c-k", "cover", 85, 242, 260, 22, { html: "Save the date", font: SERIF, size: 13, weight: 600, color: "#6d705c", align: "center", letterSpacing: .42, transform: "uppercase" }, { name: "Chữ nhỏ" }),
      T("c-n1", "cover", 75, 272, 280, 58, { font: SCRIPT, size: 44, color: OL, align: "center", lineHeight: 1 }, { name: "Tên người thứ nhất", bind: "first.short" }),
      T("c-amp", "cover", 165, 330, 100, 28, { html: "và", font: SERIF, size: 22, italic: true, color: "#b49a62", align: "center" }, { name: "Chữ và" }),
      T("c-n2", "cover", 75, 356, 280, 58, { font: SCRIPT, size: 44, color: OL, align: "center", lineHeight: 1 }, { name: "Tên người thứ hai", bind: "second.short" }),
      T("c-dt", "cover", 85, 424, 260, 22, { font: SERIF, size: 15, weight: 600, color: INK, align: "center", letterSpacing: .32 }, { name: "Ngày cưới", bind: "date.dmy" }),
      T("c-guest", "cover", 85, 452, 260, 26, { font: SERIF, size: 16, italic: true, color: "#6d705c", align: "center" }, { name: "Tên khách mời", bind: "guest" }),
      I("c-open", "cover", "widget", 140, 494, 150, 46, { kind: "open", label: "Mở thiệp" }, { name: "Nút mở thiệp" }),
      I("c-bq", "cover", "deco", 262, 84, 162, 190, { src: "lib:flowers/tulip-olive-bouquet" }, { name: "Bó tulip", rot: 16, eager: true, anim: sway(1.6, "30% 90%") }),
      I("c-ph", "cover", "deco", 44, 520, 72, 64, { src: "lib:decorations/pearl-heart", dropShadow: "0 4px 4px rgba(60,50,30,.25)" }, { name: "Tim ngọc trai", rot: -14, eager: true }),

      /* ---- bìa chính ---- */
      I("h-card", "s-hero", "deco", 45, 104, 340, 541, { src: "lib:frames/tulip-olive-emboss", dropShadow: "0 22px 26px rgba(70,60,40,.25)" }, { name: "Khung giấy dập nổi", eager: true }),
      I("h-top", "s-hero", "deco", 11, 44, 408, 168, { src: "lib:flowers/tulip-olive-cluster-top" }, { name: "Cụm tulip trên", flipX: true, eager: true, anim: Object.assign(sway(1.2, "50% 0%"), { parallax: -0.06 }) }),
      T("h-save", "s-hero", 115, 222, 200, 34, { html: "SAVE", font: SERIF, size: 30, weight: 600, color: INK, align: "center", letterSpacing: .2 }, { name: "SAVE", anim: { in: { type: "fade-down", dur: 1.1 } } }),
      T("h-the", "s-hero", 115, 254, 200, 40, { html: "the", font: SCRIPT, size: 36, color: OL, align: "center", lineHeight: 1 }, { name: "the", anim: { in: { type: "fade-down", dur: 1.1, delay: .15 } } }),
      T("h-date", "s-hero", 115, 292, 200, 34, { html: "DATE", font: SERIF, size: 30, weight: 600, color: INK, align: "center", letterSpacing: .2 }, { name: "DATE", anim: { in: { type: "fade-down", dur: 1.1, delay: .3 } } }),
      T("h-n1", "s-hero", 60, 338, 310, 58, { font: SCRIPT, size: 46, color: OL, align: "center", lineHeight: 1 }, { name: "Tên người thứ nhất", bind: "first.short", anim: fadeUp(.45, 1.2) }),
      I("h-heart", "s-hero", "deco", 198, 400, 34, 30, { src: "lib:decorations/pearl-heart" }, { name: "Tim ngọc", anim: { in: { type: "zoom-in", delay: .7 } } }),
      T("h-n2", "s-hero", 60, 432, 310, 58, { font: SCRIPT, size: 46, color: OL, align: "center", lineHeight: 1 }, { name: "Tên người thứ hai", bind: "second.short", anim: fadeUp(.85, 1.2) }),
      T("h-dt", "s-hero", 90, 500, 250, 22, { font: SERIF, size: 15, weight: 600, color: INK, align: "center", letterSpacing: .34 }, { name: "Ngày cưới", bind: "date.dmy", anim: { in: { type: "fade-in", delay: 1.1 } } }),
      I("h-bot", "s-hero", "deco", 11, 560, 408, 172, { src: "lib:flowers/tulip-olive-cluster-bottom" }, { name: "Cụm tulip dưới", eager: true, anim: Object.assign(sway(1), { parallax: 0.05 }) }),
      T("h-lun", "s-hero", 30, 790, 370, 26, { font: SERIF, size: 17, italic: true, color: "#6d705c", align: "center" }, { name: "Ngày âm lịch", bind: "date.lunar", anim: { in: { type: "fade-in" } } }),

      /* ---- ảnh cưới + đếm ngược (khối olive) ---- */
      ...torn("s-photo"),
      T("p-h", "s-photo", 30, 40, 370, 56, { html: "Ngày chung đôi", font: SCRIPT, size: 46, color: CREAM, align: "center" }, { name: "Tiêu đề", anim: fadeUp() }),
      T("p-sub", "s-photo", 30, 96, 370, 24, { font: SERIF, size: 17, italic: true, color: "rgba(246,240,228,.8)", align: "center" }, { name: "Thứ · giờ", bind: "date.dowtime" }),
      I("p-pola", "s-photo", "image", 75, 140, 280, 329, { frame: POLA, crop: { fx: 50, fy: 14 }, dropShadow: "0 14px 16px rgba(40,40,20,.28)" }, { name: "Ảnh cưới (polaroid)", bind: "photo.cover", rot: -3, anim: { in: { type: "drop" } } }),
      I("p-seal", "s-photo", "deco", 300, 118, 72, 74, { src: "lib:decorations/seal-olive-tulip", dropShadow: "0 4px 4px rgba(30,30,10,.35)" }, { name: "Dấu sáp", rot: 14 }),
      I("p-spray", "s-photo", "deco", 8, 320, 124, 225, { src: "lib:flowers/tulip-olive-spray" }, { name: "Cành tulip", rot: -14, anim: Object.assign(sway(2), { in: { type: "fade-in", delay: .5 } }) }),
      I("p-count", "s-photo", "widget", 50, 530, 330, 74, { kind: "countdown" }, { name: "Đếm ngược", anim: fadeUp() }),

      /* ---- thông tin: trang trí quanh tiện ích ---- */
      I("i-spray", "s-info", "deco", 340, 40, 120, 218, { src: "lib:flowers/tulip-olive-spray" }, { name: "Cành tulip", anchor: "bottom", rot: 12, opacity: .95, anim: sway(2) }),
      I("i-pearls", "s-info", "deco", 50, 0, 330, 16, { src: "lib:decorations/pearl-string" }, { name: "Chuỗi ngọc", anchor: "bottom" }),

      /* ---- cô dâu & chú rể ---- */
      T("cp-h", "s-couple", 20, 60, 390, 60, { html: "Cô dâu &amp; Chú rể", font: SCRIPT, size: 46, color: OL, align: "center" }, { name: "Tiêu đề", anim: fadeUp() }),
      I("cp-g", "s-couple", "image", 22, 150, 186, 219, { frame: POLA, crop: { fx: 50, fy: 14 }, dropShadow: "0 14px 16px rgba(40,40,20,.28)" }, { name: "Ảnh chú rể", bind: "photo.groom", rot: -4, anim: { in: { type: "drop" } } }),
      I("cp-seal", "s-couple", "deco", 160, 128, 50, 52, { src: "lib:decorations/seal-olive-tulip", dropShadow: "0 4px 4px rgba(30,30,10,.35)" }, { name: "Dấu sáp", rot: 14 }),
      I("cp-b", "s-couple", "image", 222, 192, 186, 219, { frame: POLA, crop: { fx: 50, fy: 14 }, dropShadow: "0 14px 16px rgba(40,40,20,.28)" }, { name: "Ảnh cô dâu", bind: "photo.bride", rot: 4, anim: { in: { type: "drop", delay: .26 } } }),
      T("cp-gl", "s-couple", 22, 386, 186, 18, { html: "Chú rể", font: SANS, size: 11, weight: 600, color: "#6d705c", align: "center", letterSpacing: .2, transform: "uppercase" }, { name: "Nhãn chú rể" }),
      T("cp-gn", "s-couple", 12, 404, 206, 72, { font: SCRIPT, size: 30, color: OL, align: "center", lineHeight: 1.1 }, { name: "Tên chú rể", bind: "groom.full", anim: fadeUp(.3) }),
      T("cp-bl", "s-couple", 222, 428, 186, 18, { html: "Cô dâu", font: SANS, size: 11, weight: 600, color: "#6d705c", align: "center", letterSpacing: .2, transform: "uppercase" }, { name: "Nhãn cô dâu" }),
      T("cp-bn", "s-couple", 212, 446, 206, 72, { font: SCRIPT, size: 30, color: OL, align: "center", lineHeight: 1.1 }, { name: "Tên cô dâu", bind: "bride.full", anim: fadeUp(.5) }),

      /* ---- khối olive: tiệc, lời chúc ---- */
      ...torn("s-party"), ...torn("s-wish"),
      /* ---- album: chuỗi ngọc trên/dưới ---- */
      I("a-p1", "s-album", "deco", 50, 14, 330, 16, { src: "lib:decorations/pearl-string" }, { name: "Chuỗi ngọc trên" }),
      I("a-p2", "s-album", "deco", 50, 14, 330, 16, { src: "lib:decorations/pearl-string" }, { name: "Chuỗi ngọc dưới", anchor: "bottom" }),
      /* ---- quà: bó tulip cạnh hộp ---- */
      I("g-bq", "s-gift", "deco", 270, 110, 150, 176, { src: "lib:flowers/tulip-olive-bouquet" }, { name: "Bó tulip", rot: 22, anim: sway(1.5, "20% 90%") }),
      /* ---- cảm ơn: cụm tulip cuối ---- */
      I("t-end", "s-thanks", "deco", -34, -10, 498, 210, { src: "lib:flowers/tulip-olive-cluster-bottom" }, { name: "Cụm tulip cuối", anchor: "bottom", anim: fadeUp(0, 1.4) })
    ]
  };

  TX.addCanvas({
    id: "tulip-canvas",
    name: "Tulip Trắng · Canvas",
    desc: "Bản thử nghiệm dựng bằng dữ liệu thiết kế (kéo thả được): tulip trắng, lụa kem, giấy dập nổi, khối xanh rêu mép giấy xé.",
    tags: ["Thử nghiệm", "Xanh rêu", "Hoa tulip"],
    color: "Xanh",
    badge: "Canvas",
    hidden: true
  }, design);
})();
