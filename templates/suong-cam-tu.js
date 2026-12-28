/* Mẫu CANVAS "Sương Cẩm Tú" — hai mảng cẩm tú cầu dạt ra lộ tờ giấy xé trong sương màu nước. Ảnh: AI tạo riêng. */
(function () {
  const INK = "#46557c", LILAC = "#8a74a8", BLUE = "#6f86b8", BODY = "#5a6480", PF = '"Playfair Display",Georgia,serif', LO = '"Lora",Georgia,serif', LY = '"Lavishly Yours",cursive', SA = '"Be Vietnam Pro",system-ui,sans-serif';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(INK, PF), S = n => `assets/lib/img/cam/${n}.webp`;
  const cap = { font: SA, size: 12, weight: 500, letterSpacing: .16, transform: "uppercase", color: LILAC }, body = { font: LO, size: 16.5, color: BODY, lineHeight: 1.6 }, btn = { font: SA, size: 14.5, weight: 600, color: "#fff", bg: "#6b7db0", radius: 999 };
  const sway = (amp, dur, origin) => ({ loop: { type: "sway", amp, dur, origin: origin || "50% 100%" } }), mix = (a, b) => ({ anim: Object.assign({}, a.anim, b) });
  const H2 = (id, sec, y, t) => [tx(id, sec, 20, y, 390, 66, t, { fitText: true, font: LY, size: 47, color: LILAC }, { z: 6, ...A("write", .1, 1.6) })];
  const PETAL = "M0 0H78C92 0 100 9 100 22V54C100 82 80 100 52 100C22 100 0 80 0 52Z", PETAL2 = "M100 0H22C8 0 0 9 0 22V54C0 82 20 100 48 100C78 100 100 80 100 52Z", WASH = "M9 7C24 0 40 6 55 3S86 0 95 9 97 30 99 46 94 74 97 88 80 99 62 97 34 100 18 97 2 90 3 74 0 48 2 32 1 13 9 7Z";

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Lora:ital,wght@0,400;0,500;1,400&family=Lavishly+Yours&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { image: S("page"), size: "430px auto", repeat: "repeat-y", color: "#f3f1f3" },
      theme: { outer: "#dfe3ee", bg: "#f5f3f5", bg2: "#e8ebf5", ink: INK, soft: "#8d95ae", accent: "#6b7db0", "accent-ink": "#fff", hl: "#e6e4f4", gold: LILAC, petals: "#b9c6e8,#cdbfe2,#e6e9f6", confetti: "#a9b9e2,#c4b2dc,#f1ecf7", line: "#d5daea", block: "#fbfafc", "block-ink": INK, serif: PF, sans: SA },
      opening: { type: "stage", hold: 900, cot: true }, ambient: { type: "petals" }, gallery: "stack",
      css: TXC.baseCss({ font: PF, sans: SA, body: LO, ink: INK, soft: "#8d95ae", acc: LILAC, line: "#d3d9ea", mark: "heart" }) + `
.cv-map{border-radius:16px}.cv-gift .gq{left:13%;width:36%;bottom:47%}.cv-cal .grid .h{color:#5f6d92!important}`
    },
    cover: { bg: { image: S("bg"), size: "cover", position: "center", color: "#eef0f6" }, h: 932 },
    sections: [
      { id: "s-hero", name: "Bìa", type: "free", h: 1130 }, { id: "s-family", name: "Hai gia đình", type: "free", h: 560 }, { id: "s-time", name: "Thời gian + lịch", type: "free", h: 860 }, { id: "s-photos", name: "Khoảnh khắc", type: "free", h: 790 },
      { id: "s-album", name: "Album", type: "flow", widgets: ["album"], pad: [10, 50] }, { id: "s-venue", name: "Địa điểm + lịch trình", type: "free", h: 900 }, { id: "s-rsvp", name: "Xác nhận", type: "free", h: 440 }, { id: "s-gift", name: "Hộp quà", type: "free", h: 560 }, { id: "s-end", name: "Cảm ơn", type: "free", h: 860 }
    ],
    layers: [
      /* ===== màn mở: hoa khép kín → dạt hai bên → tờ giấy hiện tên (thấy được từ -60 tới 490) ===== */
      dc("c-pp", "cover", S("paper"), 45, 206, 340, 520, { name: "Giấy xé", z: 2, eager: true, anim: { pre: { s: .9 }, open: { s: 1, t: 1.8, d: .3 } } }, { fit: "fill" }),
      tx("c-k", "cover", 85, 286, 260, 22, "Trân trọng kính mời", cap, { z: 3, anim: { pre: { o: 0, y: 14 }, open: { t: 1, d: 1 } } }), bd("c-g", "cover", "guestName", 85, 314, 260, 36, { size: 22, italic: true }, { z: 3, anim: { pre: { o: 0, y: 14 }, open: { t: 1, d: 1 } } }),
      bd("c-n1", "cover", "first.short", 72, 374, 286, 78, { font: LY, size: 60, color: INK }, { z: 3, anim: { pre: { o: 0, y: 14 }, open: { t: 1, d: 1 } } }), tx("c-a", "cover", 185, 452, 60, 38, "&amp;", { font: LY, size: 34, color: LILAC }, { z: 3, anim: { pre: { o: 0, y: 14 }, open: { t: 1, d: 1 } } }), bd("c-n2", "cover", "second.short", 72, 492, 286, 78, { font: LY, size: 60, color: LILAC }, { z: 3, anim: { pre: { o: 0, y: 14 }, open: { t: 1, d: 1 } } }), bd("c-d", "cover", "date.dots", 85, 590, 260, 28, { size: 18, letterSpacing: .1 }, { z: 3, anim: { pre: { o: 0, y: 14 }, open: { t: 1, d: 1 } } }),
      dc("c-l", "cover", S("mass-l"), -140, -40, 660, 1010, { name: "Mảng hoa trái", z: 6, eager: true, anim: { open: { x: -250, r: -4, t: 2.3, d: .15, org: "0% 100%" } } }), dc("c-r", "cover", S("mass-r"), -90, -40, 660, 1010, { name: "Mảng hoa phải", z: 5, eager: true, anim: { open: { x: 250, r: 4, t: 2.3, d: .15, org: "100% 100%" } } }),
      dc("c-lp", "cover", S("paper-wide"), 70, 346, 290, 200, { name: "Nhãn giấy", z: 8, eager: true, anim: { open: { o: 0, s: .9, y: 24, t: .6, to: .45 } } }, { fit: "fill" }), tx("c-lt", "cover", 90, 384, 250, 70, "Thiệp mời", { font: LY, size: 50, color: "#4a4270" }, { z: 9, anim: { open: { o: 0, t: .4 } } }),
      dc("c-b", "cover", S("butterfly"), 300, 296, 92, 92, { name: "Bướm", z: 11, eager: true, rot: 18, anim: { open: { x: -210, y: -170, r: -40, s: .7, o: 1, t: 2.6 } } }),
      Object.assign(wd("c-open", "cover", 140, 462, 150, 46, Object.assign({ kind: "open", label: "Mở thiệp" }, btn, { bg: "#5d6ea3" }), { name: "Nút Mở thiệp" }), { z: 12, anim: { open: { o: 0, s: .85, t: .4 } } }),

      /* ===== bìa ===== */
      im("h-p", "s-hero", "photo.cover", -10, 0, 450, 640, { mask: "fade-bottom", crop: { fx: 50, fy: 12 } }, { z: 2, eager: true, ...A("fade", 0, 1.6) }), dc("h-s", "s-hero", S("sprig"), 290, -30, 190, 285, { name: "Cành rủ", z: 3, ...mix(A("fade", .4, 1.4), sway(2, 6, "60% 0%")) }),
      dc("h-pp", "s-hero", S("paper"), 24, 520, 382, 560, { name: "Giấy xé", z: 4, ...A("fade-up", .1, 1.2) }, { fit: "fill" }), dc("h-c1", "s-hero", S("corner"), -56, 372, 280, 280, { name: "Cẩm tú trái", z: 5, ...mix(A("fade-up", .2, 1.3), sway(1, 7, "20% 100%")) }), dc("h-c2", "s-hero", S("corner"), 252, 900, 240, 240, { name: "Cẩm tú phải", z: 6, flipX: true, ...A("zoom-in", .2, 1.2) }),
      tx("h-k", "s-hero", 90, 630, 280, 22, "Trân trọng kính mời", cap, { z: 7, ...A("fade") }), bd("h-g", "s-hero", "guestName", 70, 656, 290, 40, { size: 24, italic: true }, { z: 7, ...A("fade", .1) }), bd("h-i", "s-hero", "intro", 80, 702, 270, 54, Object.assign({}, body, { size: 15.5, lineHeight: 1.45 }), { z: 7, ...A("fade", .2) }),
      bd("h-n1", "s-hero", "first.short", 52, 768, 250, 84, { font: LY, size: 64, align: "left" }, { z: 7, ...A("write", .1, 1.7) }), tx("h-a", "s-hero", 186, 838, 60, 40, "&amp;", { font: LY, size: 38, color: LILAC }, { z: 7, ...A("zoom-in", .6) }), bd("h-n2", "s-hero", "second.short", 128, 868, 250, 84, { font: LY, size: 64, align: "right", color: LILAC }, { z: 7, ...A("write", .5, 1.7) }),
      bd("h-d", "s-hero", "date.dmy", 60, 978, 230, 30, { size: 19, letterSpacing: .08 }, { z: 7, ...A("fade", .4) }),

      /* ===== hai gia đình: hai mảnh giấy so le ===== */
      ...H2("f-t", "s-family", 20, "Hai gia đình"),
      ...[["groom", "Nhà trai", 14, 104, -2.5], ["bride", "Nhà gái", 128, 312, 2.5]].flatMap(([k, t, x, y, r], i) => [dc("f-p" + k, "s-family", S(i ? "paper-wide" : "paper-wide"), x, y, 288, 206, { name: "Giấy " + t, z: 2, rot: r, ...A(i ? "slide-right" : "slide-left", .1, 1.1) }, { fit: "fill" }), tx("f-l" + k, "s-family", x + 34, y + 36, 220, 20, t, Object.assign({}, cap, { color: "#54497a" }), { z: 4, ...A("fade", .3) }), bd("f-f" + k, "s-family", k + ".father", x + 24, y + 64, 240, 28, { size: 18 }, { z: 4, ...A("fade", .35) }), bd("f-m" + k, "s-family", k + ".mother", x + 24, y + 94, 240, 28, { size: 18 }, { z: 4, ...A("fade", .4) }), bd("f-a" + k, "s-family", k + ".addr", x + 34, y + 126, 220, 44, Object.assign({}, body, { size: 14.5, italic: true, lineHeight: 1.35 }), { z: 4, ...A("fade", .45) })]),
      dc("f-b", "s-family", S("butterfly"), 318, 150, 84, 84, { name: "Bướm", z: 6, rot: 20, anim: { in: { type: "fade", dur: 1.2 }, loop: { type: "float", amp: 9, dur: 5 } } }), dc("f-c", "s-family", S("corner"), -50, 390, 190, 190, { name: "Cẩm tú", z: 5, ...A("zoom-in", .2, 1.1) }),

      /* ===== thời gian: vệt loang chứa giờ, lịch ===== */
      ...H2("t-t", "s-time", 24, "Ngày thuộc về nhau"), sh("t-w", "s-time", 14, 108, 402, 610, { kind: "glass", path: WASH, fill: "linear-gradient(170deg,rgba(176,192,230,.5),rgba(203,190,226,.42) 60%,rgba(236,238,248,.6))", stroke: "none", blur: 0 }, { name: "Vệt loang", z: 1, ...A("zoom-in", 0, 1.4) }),
      bd("t-h", "s-time", "date.time", 60, 148, 310, 64, { size: 50 }, { z: 4, ...A("converge", .1, 1.4) }), bd("t-f", "s-time", "date.full", 40, 214, 350, 28, { size: 18 }, { z: 4, ...A("fade-up", .1) }), bd("t-l", "s-time", "date.lunar", 40, 244, 350, 24, Object.assign({}, body, { size: 14.5, italic: true }), { z: 4, ...A("fade-up", .15) }),
      wd("t-c", "s-time", 66, 292, 298, 280, { kind: "calendar" }, { name: "Lịch tháng", z: 4, ...A("fade", .2) }), wd("t-cd", "s-time", 70, 606, 290, 64, { kind: "countdown" }, { name: "Đếm ngược", z: 4, ...A("fade-up", .1) }),
      dc("t-s", "s-time", S("sprig"), -58, 676, 130, 192, { name: "Cành hoa", z: 5, flipX: true, ...mix(A("fade", .2, 1.2), sway(2, 7)) }), dc("t-c2", "s-time", S("corner"), 270, 640, 210, 210, { name: "Cẩm tú", z: 5, flipX: true, ...A("zoom-in", .2, 1.2) }),

      /* ===== khoảnh khắc: ảnh cánh hoa (đỉnh rộng để không cắt đầu người) ===== */
      im("p-1", "s-photos", "album.0", 18, 30, 232, 330, { mask: PETAL, crop: { fx: 50, fy: 25 } }, { z: 3, ...A("slide-left", 0, 1.2) }), im("p-2", "s-photos", "album.1", 196, 214, 226, 280, { mask: PETAL2, crop: { fx: 50, fy: 20 } }, { z: 4, ...A("slide-right", .15, 1.2) }),
      tx("p-q", "s-photos", 262, 66, 152, 120, "Sương tan,<br>em ở ngay<br>trước mắt.", { font: LY, size: 34, color: LILAC, lineHeight: 1.15 }, { z: 5, ...A("write", .3, 1.8) }), im("p-3", "s-photos", "album.2", 34, 430, 300, 300, { mask: "oval", crop: { fx: 50, fy: 6 } }, { z: 3, ...A("zoom-in", .1, 1.3) }),
      dc("p-c", "s-photos", S("corner"), -46, 590, 230, 230, { name: "Cẩm tú", z: 5, ...A("zoom-in", .3, 1.2) }), tx("p-r", "s-photos", 236, 690, 180, 90, "Từ hôm ấy,<br>mùa nào<br>cũng là mùa hoa.", Object.assign({}, body, { italic: true, size: 17 }), { z: 6, ...A("fade-up", .2) }),

      /* ===== địa điểm ===== */
      dc("v-p", "s-venue", S("paper"), 18, 10, 394, 500, { name: "Giấy xé", z: 1, ...A("fade-up", 0, 1.2) }, { fit: "fill" }), tx("v-t", "s-venue", 50, 62, 330, 62, "Nơi hẹn", { fitText: true, font: LY, size: 46, color: LILAC }, { z: 6, ...A("write", .1, 1.4) }), bd("v-v", "s-venue", "venue", 60, 132, 310, 34, { size: 20, weight: 600 }, { z: 4, ...A("fade-up") }), bd("v-a", "s-venue", "address", 60, 168, 310, 44, Object.assign({}, body, { size: 15.5, lineHeight: 1.4 }), { z: 4, ...A("fade-up", .1) }),
      wd("v-m", "s-venue", 58, 222, 314, 170, { kind: "map" }, { name: "Bản đồ", z: 4 }), wd("v-mb", "s-venue", 115, 412, 200, 46, Object.assign({ kind: "mapbtn", label: "Xem đường đi" }, btn), { z: 5 }),
      tx("v-s", "s-venue", 40, 530, 350, 24, "Trong ngày vui", cap, { z: 4, ...A("fade") }), wd("v-sc", "s-venue", 58, 562, 314, 320, { kind: "schedule" }, { name: "Lịch trình", z: 4, ...A("fade-up", .1) }), dc("v-b", "s-venue", S("butterfly"), 340, 500, 70, 70, { name: "Bướm", z: 5, rot: -14, anim: { in: { type: "fade" }, loop: { type: "float", amp: 8, dur: 6 } } }),

      /* ===== xác nhận ===== */
      dc("r-p", "s-rsvp", S("paper-wide"), 14, 20, 402, 390, { name: "Giấy tím", z: 1, ...A("fade-up", 0, 1.1) }, { fit: "fill" }), tx("r-t", "s-rsvp", 50, 74, 330, 62, "Bạn sẽ đến chứ?", { fitText: true, font: LY, size: 44, color: "#54497a" }, { z: 4, ...A("write", .2, 1.6) }), tx("r-b", "s-rsvp", 78, 142, 274, 76, "Cho chúng mình biết sớm nhé, để ngày ấy có một chỗ thật đẹp dành cho bạn.", Object.assign({}, body, { size: 15.5, color: "#4f4a6b", lineHeight: 1.5 }), { z: 4, ...A("fade", .2) }),
      wd("r-1", "s-rsvp", 90, 236, 250, 50, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn, { bg: "#5d6ea3" }), { z: 5 }), wd("r-2", "s-rsvp", 90, 298, 250, 46, Object.assign({ kind: "button", action: "wishM", label: "Gửi lời chúc" }, btn, { color: "#4a4270", bg: "rgba(255,255,255,.6)" }), { z: 5 }),

      /* ===== hộp quà ===== */
      ...H2("g-t", "s-gift", 16, "Hộp quà mừng"), Object.assign(wd("g-b", "s-gift", 65, 92, 300, 340, { kind: "giftbox", closed: S("box-closed"), open: S("box-open") }, { name: "Hộp quà bấm mở", z: 4 }), A("fade-up", 0, 1.1)), tx("g-h", "s-gift", 60, 448, 310, 54, "Chạm vào hộp để mở.<br>Bạn đến đã là món quà rồi.", Object.assign({}, body, { size: 15.5, lineHeight: 1.45 }), { z: 4 }),

      /* ===== cảm ơn ===== */
      im("e-p", "s-end", "photo.foot", 0, 10, 430, 560, { mask: "fade-edges", crop: { fx: 50, fy: 25 } }, { z: 2, ...A("fade", 0, 1.6) }), dc("e-c1", "s-end", S("corner"), -50, 390, 270, 270, { name: "Cẩm tú trái", z: 4, ...mix(A("fade-up", .1, 1.2), sway(1, 7, "20% 100%")) }), dc("e-c2", "s-end", S("corner"), 230, 420, 250, 250, { name: "Cẩm tú phải", z: 3, flipX: true, ...mix(A("fade-up", .2, 1.2), sway(1, 8, "80% 100%")) }),
      tx("e-t", "s-end", 30, 664, 370, 78, "Cảm ơn bạn", { font: LY, size: 60, color: LILAC }, { z: 6, ...A("write", .1, 1.7) }), bd("e-b", "s-end", "thanks", 55, 744, 320, 76, body, { z: 6, ...A("fade", .3) })
    ]
  };
  TX.addCanvas({ id: "suong-cam-tu", name: "Sương Cẩm Tú", desc: "Hai mảng cẩm tú cầu dạt ra lộ tờ giấy xé, sương màu nước xanh tím và cánh bướm.", tags: ["Màu nước", "Cẩm tú cầu", "Xanh tím", "Mộng mơ"], color: "Xanh", badge: "Mới", added: "2026-12-25-2", demo: ["cam-1", "cam-2", "cam-3", "cam-4", "cam-1", "cam-3", "cam-2", "cam-4", "cam-1", "cam-2", "cam-4", "cam-2"].map(n => `assets/demo/${n}.webp`) }, design);
})();
