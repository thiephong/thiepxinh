/* Mẫu CANVAS "Ren Hồng" — thiệp hai cánh viền ren buộc nơ voan: nơ tuột, hai cánh mở; ren chạy ngang nối các mục. Ảnh: AI tạo riêng. */
(function () {
  const INK = "#6d3f42", ROSE = "#92434e", GOLD = "#a9814f", IVORY = "#fffaf3", PF = '"Playfair Display",Georgia,serif', CO = '"Cormorant Garamond",Georgia,serif', AB = '"Alex Brush",cursive', SA = '"Be Vietnam Pro",system-ui,sans-serif';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(INK, PF), S = n => `assets/lib/img/ren/${n}.webp`;
  const cap = { font: SA, size: 12, weight: 500, letterSpacing: .16, transform: "uppercase", color: ROSE }, body = { font: CO, size: 19, weight: 500, color: "#6f4a4a", lineHeight: 1.45 }, btn = { font: SA, size: 14.5, weight: 600, color: "#fff", bg: ROSE, radius: 8 };
  const mix = (a, b) => ({ anim: Object.assign({}, a.anim, b) }), IV = { color: IVORY };
  /* diềm ren vắt ngang chỗ giáp hai màu nền */
  const lace = (id, sec, y, up) => dc(id, sec, S("band"), -15, y, 460, 92, { name: "Diềm ren", z: 6, flipY: !!up, ...A("fade", 0, 1.2) }, { fit: "fill", dropShadow: "0 3px 5px rgba(110,60,60,.22)" });
  const H2 = (sec, y, t, k) => [tx("k" + sec, sec, 40, y, 350, 20, k, cap, { z: 5, ...A("fade") }), tx("t" + sec, sec, 20, y + 20, 390, 62, t, { fitText: true, font: AB, size: 46, color: ROSE }, { z: 5, ...A("write", .1, 1.6) })];
  const pola = (id, sec, bind, x, y, w, h, rot, d, crop) => im(id, sec, bind, x, y, w, h, { border: "9px solid #fffaf3", boxShadow: "0 14px 28px -12px rgba(110,60,60,.45)", crop: Object.assign({ fx: 50, fy: 15 }, crop) }, { rot, z: 3, ...A("drop", d, 1.1) });
  const flap = (o, r) => ({ pre: { org: o }, open: { ry: r, t: 1.7, d: .75, o: 1, org: o } });
  const wing = { fill: "linear-gradient(90deg,#d79aa0,#cb868e)", boxShadow: "0 14px 30px -12px rgba(110,50,58,.45)" };

  const design = {
    schema: 1, width: 430,
    page: { tex: "van-vai",
      fonts: "family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Alex+Brush&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { image: S("page"), size: "430px auto", repeat: "repeat-y", color: "#f3d3d0" },
      theme: { outer: "#e3bdba", bg: "#f7dfdc", bg2: "#fbeeea", ink: INK, soft: "#875a5c", accent: ROSE, "accent-ink": "#fff", hl: "#fbe6e2", gold: GOLD, petals: "#fff1ec,#eab8b6,#f8d9d3", confetti: "#eab8b6,#fff3ea,#c99a6a", line: "#e9c8c3", block: "#fffaf6", "block-ink": INK, serif: PF, sans: SA },
      opening: { type: "stage", hold: 900, cot: true }, ambient: { type: "petals" }, gallery: "coverflow",
      css: TXC.baseCss({ font: PF, sans: SA, body: CO, ink: INK, soft: "#875a5c", acc: ROSE, line: "#e8cbc6", mark: "heart" }) + `
.cv-map{border-radius:10px;box-shadow:0 0 0 7px #fffaf3}.cv-gift .gq{bottom:46%}
img[src*="/ren/band"],img[src*="/ren/bow"],img[src*="/ren/corner"],img[src*="/ren/card"]{filter:drop-shadow(0 1px 1px rgba(120,58,66,.42)) drop-shadow(0 5px 8px rgba(120,58,66,.2))}`
    },
    cover: { bg: { image: S("bg"), size: "cover", position: "center", color: "#f0cdca" }, h: 932 },
    sections: [
      { id: "s-hero", name: "Bìa", type: "free", h: 1230 }, { id: "s-family", name: "Hai gia đình", type: "free", h: 560, bg: IV }, { id: "s-time", name: "Thời gian + lịch", type: "free", h: 830 }, { id: "s-photos", name: "Chuyện bằng ảnh", type: "free", h: 800, bg: IV },
      { id: "s-album", name: "Album", type: "flow", widgets: ["album"], pad: [70, 50] }, { id: "s-venue", name: "Địa điểm + lịch trình", type: "free", h: 1030, bg: IV }, { id: "s-rsvp", name: "Xác nhận", type: "free", h: 600 }, { id: "s-gift", name: "Phong bì mừng", type: "free", h: 548, bg: IV }, { id: "s-end", name: "Cảm ơn", type: "free", h: 930 }
    ],
    layers: [
      /* ===== màn mở: thiệp cổng hai cánh ===== */
      dc("c-ca", "cover", S("card"), 40, 186, 350, 560, { name: "Thẻ ren", z: 2, eager: true, anim: { pre: { s: .97 }, open: { s: 1.03, t: 1.6, d: 1.2 } } }, { fit: "fill" }), tx("c-k", "cover", 95, 308, 240, 22, "Save the date", cap, { z: 3 }), bd("c-n1", "cover", "first.short", 90, 356, 250, 70, { font: AB, size: 52, color: ROSE }, { z: 3 }), tx("c-a", "cover", 185, 424, 60, 40, "&amp;", { font: AB, size: 34, color: GOLD }, { z: 3 }), bd("c-n2", "cover", "second.short", 90, 462, 250, 70, { font: AB, size: 52, color: ROSE }, { z: 3 }), bd("c-d", "cover", "date.dots", 95, 560, 240, 28, { size: 18, letterSpacing: .1 }, { z: 3 }),
      sh("c-w1", "cover", -110, -30, 325, 992, wing, { name: "Cánh trái", z: 5, anim: flap("0% 50%", -128) }), sh("c-w2", "cover", 215, -30, 325, 992, Object.assign({}, wing, { fill: "linear-gradient(270deg,#d79aa0,#cb868e)" }), { name: "Cánh phải", z: 5, anim: flap("100% 50%", 128) }),
      Object.assign(dc("c-v1", "cover", S("vert"), 69, -30, 146, 992, { name: "Ren cánh trái", z: 6, eager: true, anim: flap("-122.6% 50%", -128) }, { fit: "fill" })), Object.assign(dc("c-v2", "cover", S("vert"), 215, -30, 146, 992, { name: "Ren cánh phải", z: 6, eager: true, flipX: true, anim: flap("222.6% 50%", 128) }, { fit: "fill" })),
      dc("c-b", "cover", S("bow"), -10, 180, 450, 480, { name: "Nơ voan", z: 8, eager: true, anim: { open: { y: 190, s: .7, o: 0, t: 1.1, to: .8, od: .25 } } }), sh("c-the", "cover", 100, 596, 230, 104, { fill: "linear-gradient(170deg,#fffaf4,#f8e9df)", radius: 6, stroke: "#e3bcae", strokeWidth: 1, shadow: "0 14px 24px -8px rgba(110,45,58,.5)" }, { name: "Thẻ giấy", z: 8, anim: { open: { o: 0, y: 60, t: .7, to: .5 } } }), tx("c-t", "cover", 110, 616, 210, 64, "Thiệp cưới", { fitText: true, font: AB, size: 46, color: ROSE }, { z: 9, anim: { open: { o: 0, y: -14, t: .5 } } }),
      dc("c-m1", "cover", "assets/lib/img/nhoe/hong-kem.webp", -150, 690, 380, 360, { name: "Hoa nhoè trái", z: 10, eager: true, anim: { open: { x: -240, y: 150, t: 1.5, o: 1 } } }), dc("c-m2", "cover", "assets/lib/img/nhoe/mau-don-hong.webp", 270, -120, 290, 262, { name: "Hoa nhoè phải", z: 10, eager: true, anim: { open: { x: 220, y: -170, t: 1.5, o: 1 } } }),
      Object.assign(wd("c-open", "cover", 105, 786, 220, 52, Object.assign({ kind: "open", label: "Tháo nơ" }, btn), { name: "Nút Tháo nơ" }), { z: 12, anim: { open: { o: 0, s: .85, t: .4 } } }),

      /* ===== bìa ===== */
      im("h-p", "s-hero", "photo.cover", 0, 0, 430, 600, { crop: { fx: 50, fy: 14 } }, { z: 2, eager: true, ...A("settle", 0, 1.8) }), lace("h-l", "s-hero", 548), sh("h-lb", "s-hero", 0, 592, 430, 20, { fill: "transparent" }, { name: "Đệm", z: 1 }), tx("h-k", "s-hero", 60, 656, 310, 22, "Trân trọng kính mời", cap, { z: 5, ...A("fade") }), bd("h-g", "s-hero", "guestName", 40, 680, 350, 42, { size: 25, italic: true }, { z: 5, ...A("fade", .1) }),
      dc("h-c", "s-hero", S("card"), 40, 738, 350, 470, { name: "Thẻ ren", z: 3, rot: -2, ...A("fade-up", .1, 1.2) }, { fit: "fill", dropShadow: "0 12px 18px rgba(110,60,60,.25)" }), bd("h-n1", "s-hero", "first.short", 80, 838, 240, 78, { font: AB, size: 56, color: ROSE, align: "left" }, { rot: -2, z: 5, ...A("write", .2, 1.7) }), tx("h-a", "s-hero", 185, 912, 60, 44, "&amp;", { font: AB, size: 38, color: GOLD }, { z: 5, ...A("zoom-in", .7) }), bd("h-n2", "s-hero", "second.short", 110, 950, 240, 78, { font: AB, size: 56, color: ROSE, align: "right" }, { rot: -2, z: 5, ...A("write", .6, 1.7) }), bd("h-d", "s-hero", "date.dmy", 90, 1050, 250, 28, { size: 18, letterSpacing: .1 }, { rot: -2, z: 5, ...A("fade", .5) }),
      dc("h-b", "s-hero", S("bow"), 246, 690, 170, 170, { name: "Nơ voan", z: 6, rot: 10, ...mix(A("zoom-in", .4, 1.2), { loop: { type: "sway", amp: 1.6, dur: 6, origin: "50% 20%" } }) }), dc("h-f", "s-hero", S("dried"), -24, 1010, 220, 220, { name: "Hoa khô", z: 6, ...A("zoom-in", .3, 1.2) }),

      /* ===== hai gia đình ===== */
      lace("f-l", "s-family", -8), ...H2("s-family", 104, "Hai gia đình", "Trân trọng báo tin"), dc("f-c", "s-family", S("corner"), -10, 60, 130, 130, { name: "Ren góc", z: 2, ...A("fade", .2) }), dc("f-c2", "s-family", S("corner"), 310, 60, 130, 130, { name: "Ren góc", z: 2, flipX: true, ...A("fade", .2) }),
      ...[["groom", "Nhà trai", 18], ["bride", "Nhà gái", 224]].flatMap(([k, t, x]) => [tx("f-t" + k, "s-family", x, 214, 188, 26, t, { size: 19, italic: true, color: ROSE }, { z: 4, ...A("fade-up") }), bd("f-f" + k, "s-family", k + ".father", x, 250, 188, 44, { size: 17, lineHeight: 1.3 }, { z: 4, ...A("fade-up", .08) }), bd("f-m" + k, "s-family", k + ".mother", x, 296, 188, 44, { size: 17, lineHeight: 1.3 }, { z: 4, ...A("fade-up", .14) }), bd("f-a" + k, "s-family", k + ".addr", x + 6, 346, 176, 46, Object.assign({}, body, { size: 16.5, italic: true, lineHeight: 1.2 }), { z: 4, ...A("fade-up", .2) })]),
      dc("f-b", "s-family", S("bow"), 184, 196, 62, 64, { name: "Nơ nhỏ", z: 4, ...A("zoom-in", .3) }), bd("f-n", "s-family", "coverNote", 46, 410, 338, 120, Object.assign({}, body, { italic: true, size: 18, lineHeight: 1.38 }), { z: 4, ...A("fade-up", .1) }),

      /* ===== thời gian ===== */
      lace("t-l", "s-time", -8), ...H2("s-time", 108, "Ngày mình về chung", "Thời gian tổ chức"), bd("t-h", "s-time", "date.time", 100, 198, 230, 58, { size: 44, color: ROSE }, { z: 4, ...A("converge", .1, 1.4) }), bd("t-f", "s-time", "date.full", 40, 258, 350, 28, { size: 17.5 }, { z: 4, ...A("fade-up", .1) }), bd("t-u", "s-time", "date.lunar", 40, 288, 350, 26, Object.assign({}, body, { size: 17, italic: true }), { z: 4, ...A("fade-up", .15) }),
      sh("t-b", "s-time", 34, 334, 362, 330, { fill: "rgba(255,250,243,.92)", radius: 14 }, { name: "Thẻ lịch", z: 2, ...A("fade-up", 0, 1.1) }), wd("t-c", "s-time", 68, 358, 294, 290, { kind: "calendar" }, { name: "Lịch tháng", z: 4, ...A("fade", .2) }), dc("t-co", "s-time", S("corner"), 24, 324, 110, 110, { name: "Ren góc", z: 3, ...A("fade", .3) }), dc("t-cp", "s-time", S("corner"), 296, 564, 110, 110, { name: "Ren góc", z: 3, flipX: true, flipY: true, ...A("fade", .3) }), wd("t-cd", "s-time", 70, 696, 290, 66, { kind: "countdown" }, { name: "Đếm ngược", z: 4, ...A("fade-up", .1) }),

      /* ===== chuyện bằng ảnh ===== */
      lace("a-l", "s-photos", -8), ...H2("s-photos", 108, "Chuyện chúng mình", "Vài tấm giữ lại"), pola("a-1", "s-photos", "album.0", 20, 210, 260, 330, -4, 0), pola("a-2", "s-photos", "album.1", 214, 396, 200, 256, 5, .2), dc("a-g", "s-photos", S("glove"), 26, 566, 180, 180, { name: "Đĩa nhẫn", z: 5, ...A("zoom-in", .3, 1.2) }), tx("a-q", "s-photos", 216, 672, 200, 90, "Chiếc nhẫn vừa tay,<br>người thì vừa ý.", { font: AB, size: 27, color: ROSE, lineHeight: 1.25 }, { z: 5, ...A("write", .2, 1.8) }), dc("a-d", "s-photos", S("dried"), 300, 190, 150, 150, { name: "Hoa khô", z: 2, flipX: true, ...A("zoom-in", .2) }),

      /* ===== album (nền hồng) ===== */
      lace("al-l", "s-album", -8),

      /* ===== địa điểm ===== */
      lace("v-l", "s-venue", -8), ...H2("s-venue", 104, "Nơi hẹn ước", "Địa điểm"), bd("v-v", "s-venue", "venue", 40, 196, 350, 34, { size: 20 }, { z: 4, ...A("fade-up") }), bd("v-a", "s-venue", "address", 50, 232, 330, 46, Object.assign({}, body, { size: 17.5, lineHeight: 1.3 }), { z: 4, ...A("fade-up", .1) }), wd("v-m", "s-venue", 42, 296, 346, 200, { kind: "map" }, { name: "Bản đồ", z: 4 }), wd("v-mb", "s-venue", 115, 526, 200, 48, Object.assign({ kind: "mapbtn", label: "Xem đường đi" }, btn), { z: 5 }),
      tx("v-s", "s-venue", 40, 606, 350, 24, "Lịch trình", cap, { z: 4, ...A("fade") }), wd("v-sc", "s-venue", 60, 634, 310, 350, { kind: "schedule" }, { name: "Lịch trình", z: 4, ...A("fade-up", .1) }),

      /* ===== xác nhận ===== */
      lace("r-l", "s-rsvp", -8), dc("r-c", "s-rsvp", S("card"), 24, 96, 382, 470, { name: "Thẻ ren", z: 2, ...A("fade-up", 0, 1.2) }, { fit: "fill" }), tx("r-t", "s-rsvp", 60, 178, 310, 62, "Chờ bạn nhé", { fitText: true, font: AB, size: 46, color: ROSE }, { z: 4, ...A("write", .2, 1.6) }), tx("r-b", "s-rsvp", 86, 246, 258, 84, "Nhắn chúng mình một tiếng để bữa tiệc hôm ấy vừa vặn và ấm cúng.", Object.assign({}, body, { size: 18, lineHeight: 1.35 }), { z: 4, ...A("fade", .2) }), wd("r-1", "s-rsvp", 98, 348, 234, 50, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn), { z: 5 }), wd("r-2", "s-rsvp", 98, 412, 234, 46, Object.assign({ kind: "button", action: "wishM", label: "Gửi lời chúc" }, btn, { color: ROSE, bg: "transparent", border: "1px solid #cf9c9a" }), { z: 5 }),

      /* ===== phong bì mừng ===== */
      lace("g-l", "s-gift", -8), ...H2("s-gift", 106, "Phong bì mừng", "Chạm để mở"), Object.assign(wd("g-b", "s-gift", 60, 190, 310, 330, { kind: "giftbox", closed: S("env-closed"), open: S("env-open") }, { name: "Phong bì bấm mở", z: 4 }), A("fade-up", 0, 1.1)), tx("g-h", "s-gift", 60, 196, 310, 56, "Bạn tới là vui rồi.<br>Phần còn lại, tuỳ tấm lòng.", Object.assign({}, body, { size: 17.5, lineHeight: 1.35 }), { z: 4 }),

      /* ===== cảm ơn ===== */
      im("e-p", "s-end", "photo.foot", 0, 64, 430, 546, { crop: { fx: 50, fy: 30 } }, { z: 2, ...A("settle", 0, 1.8) }), lace("e-l", "s-end", -8), lace("e-l2", "s-end", 572), dc("e-b", "s-end", S("bow"), 130, 590, 170, 170, { name: "Nơ voan", z: 7, ...A("zoom-in", .3, 1.2) }),
      tx("e-t", "s-end", 30, 752, 370, 74, "Cảm ơn bạn", { font: AB, size: 58, color: ROSE }, { z: 6, ...A("write", .1, 1.7) }), bd("e-n", "s-end", "thanks", 55, 828, 320, 72, body, { z: 6, ...A("fade", .3) })
    ]
  };
  TX.addCanvas({ id: "ren-hong", name: "Ren Hồng", desc: "Thiệp hai cánh viền ren buộc nơ voan: tháo nơ là mở, diềm ren nối từng trang hồng và ngà.", tags: ["Lãng mạn", "Ren", "Hồng phấn", "Cổ điển"], color: "Hồng", badge: "Mới", added: "2026-12-26", demo: ["ren-1", "ren-2", "ren-3", "ren-4", "ren-1", "ren-3", "ren-2", "ren-4", "ren-1", "ren-2", "ren-4", "ren-2"].map(n => `assets/demo/${n}.webp`) }, design);
})();
