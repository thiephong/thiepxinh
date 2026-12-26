/* Mẫu CANVAS "Phòng Tranh" — đi xem triển lãm: tấm nhung rơi khỏi bức chân dung, từng phòng một bức tranh kèm nhãn. Ảnh: AI tạo riêng. */
(function () {
  const NAVY = "#14263c", CREAM = "#f6ead2", GOLD = "#d8b06a", DGOLD = "#8f6a2c", INK = "#33291c", PF = '"Playfair Display",Georgia,serif', CO = '"Cormorant Garamond",Georgia,serif', SA = '"Be Vietnam Pro",system-ui,sans-serif';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(INK, PF), S = n => `assets/lib/img/tranh/${n}.webp`;
  const cap = { font: SA, size: 12, weight: 500, letterSpacing: .16, transform: "uppercase", color: DGOLD }, capL = Object.assign({}, cap, { color: GOLD }), body = { font: CO, size: 19, weight: 500, color: "#4d402e", lineHeight: 1.45 }, bodyL = Object.assign({}, body, { color: "#e9dcc0" }), btn = { font: SA, size: 14.5, weight: 600, color: "#1b2a3d", bg: "linear-gradient(120deg,#c0924a,#f0d79a 50%,#c0924a)", radius: 3 };
  const mix = (a, b) => ({ anim: Object.assign({}, a.anim, b) });
  /* phòng triển lãm: số phòng + tên phòng */
  const room = (sec, y, n, t, light) => [tx("rm" + sec, sec, 40, y, 350, 20, "Phòng " + n, light ? capL : cap, { z: 5, ...A("fade") }), tx("rt" + sec, sec, 20, y + 22, 390, 52, t, { fitText: true, size: 34, color: light ? "#f7e6bf" : INK }, { z: 5, ...A("converge", .05, 1.5) }), sh("rl" + sec, sec, 190, y + 84, 50, 1, { fill: light ? GOLD : DGOLD }, { name: "Gạch vàng", z: 5, ...A("zoom-in", .3) })];
  /* nhãn tranh kiểu bảo tàng */
  const label = (id, sec, x, y, w, t, sub, d) => [sh(id + "b", sec, x, y, w, 58, { fill: "#fffaf0", boxShadow: "" }, { name: "Nhãn tranh", z: 5, ...A("fade-up", d || .3) }), tx(id, sec, x + 8, y + 5, w - 16, 48, `<i>${t}</i><br><span style="font:400 11.5px 'Be Vietnam Pro',sans-serif;color:#7b6a4e">${sub}</span>`, { size: 14.5, lineHeight: 1.4, align: "left" }, { z: 6, ...A("fade", (d || .3) + .15) })];
  /* tranh treo: ảnh + khung; W = cửa sổ khung (%) đo từ ảnh khung */
  const WIN = { "frame-p": [16.2, 14.9, 67.5, 70.9], "frame-w": [7.4, 11.5, 85.1, 77.1], "frame-o": [10.9, 16.1, 76.5, 70.6] };
  const art = (id, sec, bind, fr, x, y, w, h, d, crop, cv) => { const [a, b, c, e] = WIN[fr]; return [im(id + "p", sec, bind, x + w * a / 100, y + h * b / 100, w * c / 100, h * e / 100, Object.assign({ crop: Object.assign({ fx: 50, fy: 18 }, crop) }, fr === "frame-o" ? { mask: "oval" } : {}), Object.assign({ z: 2 }, cv ? { eager: true } : A("settle", d, 1.8))), dc(id + "f", sec, S(fr), x, y, w, h, Object.assign({ name: "Khung vàng", z: 3 }, cv ? { eager: true } : A("fade", d, 1.1)), { fit: "fill" })]; };
  const stroke = (id, sec, y, flip) => dc(id, sec, S("stroke"), -70, y, 570, 150, { name: "Vệt sơn", z: 4, flipX: !!flip, ...A(flip ? "slide-right" : "slide-left", 0, 1.3) }, { fit: "fill" });
  const navyBg = { image: S("wall"), size: "cover", position: "center", color: NAVY }, canvasBg = { image: S("page"), size: "430px auto", repeat: "repeat-y", color: CREAM };

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: canvasBg,
      theme: { outer: "#0d1a2a", bg: CREAM, bg2: "#eedfc0", ink: INK, soft: "#8d7a5b", accent: "#a67a35", "accent-ink": "#fff", hl: "#f1e0b8", gold: "#b98b45", petals: "#e9d3a0,#f6ecd4,#cda75e", confetti: "#d8b06a,#f3e2b6,#223a57", line: "#dcc9a2", block: "#fffaf0", "block-ink": INK, serif: PF, sans: SA },
      opening: { type: "stage", hold: 1300 }, ambient: { type: "dust" }, gallery: "strip",
      css: TXC.baseCss({ font: PF, sans: SA, body: CO, ink: INK, soft: "#8d7a5b", acc: "#a67a35", line: "#d8c59c", mark: "circle" }) + `
.s-count .cv-count .count b{color:#f7e6bf}.s-count .cv-count .count span{color:#d7c08f}.cv-map{border-radius:2px;box-shadow:0 0 0 6px #fffaf0,0 0 0 7px #cda75e}.cv-gift .gq{bottom:37%;left:29%}
.s-rsvp .cv-shape{box-sizing:border-box}`
    },
    cover: { bg: { image: S("wall"), size: "cover", position: "center", color: NAVY }, h: 932 },
    sections: [
      { id: "s-hero", name: "Chân dung chính", type: "free", h: 1130, bg: navyBg }, { id: "s-note", name: "Lời ngỏ + hai nhà", type: "free", h: 700 }, { id: "s-time", name: "Phòng 1: ngày giờ", type: "free", h: 780 }, { id: "s-count", name: "Tranh hồ + đếm ngược", type: "free", h: 440, cls: "s-count", bg: { image: S("lake"), size: "cover", position: "center 62%", color: NAVY } },
      { id: "s-gal", name: "Phòng 2: album treo", type: "free", h: 1330 }, { id: "s-album", name: "Album lướt", type: "flow", widgets: ["album"], pad: [0, 50] }, { id: "s-venue", name: "Phòng 3: địa điểm", type: "free", h: 1020, bg: navyBg }, { id: "s-rsvp", name: "Vé vào cửa", type: "free", h: 470, cls: "s-rsvp" }, { id: "s-gift", name: "Thùng màu", type: "free", h: 580 }, { id: "s-end", name: "Cảm ơn", type: "free", h: 940, bg: navyBg }
    ],
    layers: [
      /* ===== màn mở: tấm nhung phủ tranh → rơi xuống → đèn rọi ===== */
      sh("c-li", "cover", -60, -60, 550, 900, { fill: "radial-gradient(ellipse 46% 52% at 50% 42%,rgba(255,226,160,.55),rgba(255,214,140,.16) 55%,transparent 75%)" }, { name: "Đèn rọi", z: 1, anim: { pre: { o: .25 }, open: { o: 1, t: 1.6, d: .7 } } }), ...art("c-a", "cover", "photo.cover", "frame-p", 60, 118, 310, 500, 0, { fy: 12 }, 1),
      dc("c-cl", "cover", S("cloth"), 22, 80, 386, 590, { name: "Tấm nhung phủ", z: 6, eager: true, anim: { open: { y: 980, r: 7, ry: 12, t: 1.7, d: .15, o: 1, e: "in" } } }, { fit: "fill" }),
      sh("c-pb", "cover", 95, 686, 240, 112, { fill: "linear-gradient(160deg,#e9cd8d,#b88a42 55%,#e2c27e)", radius: 3 }, { name: "Bảng đồng", z: 4 }), tx("c-k", "cover", 105, 698, 220, 18, "Triển lãm một ngày", Object.assign({}, cap, { size: 11, color: "#4a3414" }), { z: 5 }), bd("c-n1", "cover", "first.short", 105, 716, 220, 32, { size: 23, color: "#2f210c" }, { z: 5 }), bd("c-n2", "cover", "second.short", 105, 742, 220, 32, { size: 23, color: "#2f210c", prefix: "& " }, { z: 5 }), bd("c-d", "cover", "date.dots", 105, 772, 220, 20, { font: SA, size: 12.5, letterSpacing: .1, color: "#4a3414" }, { z: 5 }),
      Object.assign(wd("c-open", "cover", 130, 826, 170, 48, { kind: "open", label: "Vén tấm nhung", font: SA, size: 14.5, weight: 600, color: "#f7e6bf", bg: "rgba(10,22,36,.6)", border: "", radius: 3 }, { name: "Nút Vén tấm nhung" }), { z: 9, anim: { open: { o: 0, t: .4 } } }),

      /* ===== chân dung chính ===== */
      tx("h-k", "s-hero", 40, 34, 350, 20, "Triển lãm một ngày", capL, { z: 5 }), sh("h-li", "s-hero", 0, 20, 430, 680, { fill: "radial-gradient(ellipse 60% 56% at 50% 46%,rgba(255,226,160,.42),transparent 74%)" }, { name: "Đèn rọi", z: 1 }), ...art("h-a", "s-hero", "photo.cover", "frame-p", 40, 74, 350, 560, 0, { fy: 12 }, 1),
      bd("h-n1", "s-hero", "first.short", 20, 672, 390, 74, { size: 54, color: "#f7e6bf" }, { z: 5, ...A("converge", .1, 1.9) }), tx("h-am", "s-hero", 180, 744, 70, 40, "&amp;", { size: 28, italic: true, color: GOLD }, { z: 5, ...A("fade", .5) }), bd("h-n2", "s-hero", "second.short", 20, 782, 390, 74, { size: 54, color: "#f7e6bf" }, { z: 5, ...A("converge", .4, 1.9) }),
      bd("h-d", "s-hero", "date.dmy", 90, 868, 250, 30, { size: 19, letterSpacing: .1, color: GOLD }, { z: 5, ...A("fade", .5) }), tx("h-iv", "s-hero", 60, 926, 310, 22, "Trân trọng kính mời", capL, { z: 5, ...A("fade") }), bd("h-g", "s-hero", "guestName", 40, 950, 350, 42, { size: 26, italic: true, color: "#fff3d6" }, { z: 5, ...A("write", .1, 1.4) }), bd("h-i", "s-hero", "intro", 60, 996, 310, 56, Object.assign({}, bodyL, { size: 17.5, lineHeight: 1.35 }), { z: 5, ...A("fade", .2) }), stroke("h-st", "s-hero", 1058),

      /* ===== lời ngỏ ===== */
      tx("n-q", "s-note", 40, 108, 350, 22, "Lời giới thiệu", cap, { z: 5, ...A("fade") }), bd("n-t", "s-note", "coverNote", 46, 140, 338, 136, Object.assign({}, body, { italic: true, size: 20 }), { z: 5, ...A("fade-up") }), dc("n-f", "s-note", S("flowers"), -46, 470, 240, 240, { name: "Hoa sơn dầu", z: 3, ...A("zoom-in", .2, 1.2) }),
      sh("n-b", "s-note", 26, 306, 378, 206, { fill: "rgba(255,250,240,.75)", stroke: "#c9a45c", strokeWidth: 1.5 }, { name: "Khung hai nhà", z: 2, ...A("fade-up") }), sh("n-v", "s-note", 214.5, 330, 1, 158, { fill: "#c9a45c" }, { name: "Vạch giữa", z: 3 }),
      ...[["groom", "Nhà trai", 36], ["bride", "Nhà gái", 222]].flatMap(([k, t, x]) => [tx("n-l" + k, "s-note", x, 326, 172, 20, t, cap, { z: 4, ...A("fade", .1) }), bd("n-f" + k, "s-note", k + ".father", x, 356, 172, 44, { size: 16.5, lineHeight: 1.3 }, { z: 4, ...A("fade", .15) }), bd("n-m" + k, "s-note", k + ".mother", x, 402, 172, 44, { size: 16.5, lineHeight: 1.3 }, { z: 4, ...A("fade", .2) }), bd("n-a" + k, "s-note", k + ".addr", x + 4, 450, 164, 44, Object.assign({}, body, { size: 16.5, italic: true, lineHeight: 1.2 }), { z: 4, ...A("fade", .25) })]),
      tx("n-w", "s-note", 178, 566, 232, 96, "Mỗi đời người là một bức tranh. Từ nay chúng mình vẽ chung.", Object.assign({}, body, { italic: true, size: 19, align: "right", lineHeight: 1.35 }), { z: 4, ...A("fade-up", .1) }),

      /* ===== phòng 1 ===== */
      ...room("s-time", 20, "số 1", "Ngày khai mạc"), bd("t-h", "s-time", "date.time", 30, 132, 160, 60, { size: 42, color: "#a67a35", align: "left" }, { z: 4, ...A("fade-up") }), bd("t-f", "s-time", "date.full", 186, 134, 220, 50, { size: 16.5, align: "left", lineHeight: 1.35 }, { z: 4, ...A("fade-up", .1) }), bd("t-l", "s-time", "date.lunar", 186, 182, 220, 26, Object.assign({}, body, { size: 16, italic: true, align: "left" }), { z: 4, ...A("fade-up", .15) }),
      sh("t-b", "s-time", 34, 232, 362, 356, { fill: "#fffaf0", stroke: "#c9a45c", strokeWidth: 1.5 }, { name: "Bản in lịch", z: 2, ...A("fade-up", 0, 1.1) }), wd("t-c", "s-time", 64, 262, 302, 296, { kind: "calendar" }, { name: "Lịch tháng", z: 4, ...A("fade", .2) }), dc("t-fl", "s-time", S("flowers"), 262, 520, 210, 210, { name: "Hoa sơn dầu", z: 5, flipX: true, ...A("zoom-in", .2, 1.2) }), tx("t-n", "s-time", 34, 612, 220, 60, "Chỉ mở cửa đúng một ngày.<br>Rất mong có bạn.", Object.assign({}, body, { italic: true, align: "left", size: 18, lineHeight: 1.35 }), { z: 4, ...A("fade-up", .1) }),
      stroke("t-st", "s-time", 706, 1),

      /* ===== tranh hồ ===== */
      sh("q-o", "s-count", 0, 0, 430, 440, { fill: "linear-gradient(180deg,rgba(13,26,42,.72),rgba(13,26,42,.28) 45%,rgba(13,26,42,.72))" }, { name: "Lớp tối", z: 1 }), tx("q-t", "s-count", 40, 128, 350, 24, "Còn lại tới giờ mở cửa", capL, { z: 3, ...A("fade") }), wd("q-c", "s-count", 50, 172, 330, 80, { kind: "countdown" }, { name: "Đếm ngược", z: 3, ...A("fade-up", .1) }), stroke("q-st", "s-count", 366),

      /* ===== phòng 2: tranh treo ===== */
      ...room("s-gal", 92, "số 2", "Bộ sưu tập"), ...art("g-1", "s-gal", "album.0", "frame-w", 30, 216, 370, 270, 0, { fy: 30 }), ...label("g-l1", "s-gal", 210, 500, 190, "Lần đầu nhìn nhau", "Ảnh trên giấy, không bán"),
      ...art("g-2", "s-gal", "photo.groom", "frame-o", 18, 578, 190, 258, 0, { fy: 14 }), ...art("g-3", "s-gal", "photo.bride", "frame-o", 222, 612, 190, 258, .15, { fy: 14 }), bd("g-ng", "s-gal", "groom.short", 18, 844, 190, 28, { size: 17, italic: true }, { z: 5, ...A("fade", .3) }), bd("g-nb", "s-gal", "bride.short", 222, 878, 190, 28, { size: 17, italic: true }, { z: 5, ...A("fade", .3) }),
      ...art("g-4", "s-gal", "album.2", "frame-p", 22, 912, 250, 370, 0, { fy: 20 }), ...label("g-l2", "s-gal", 284, 1080, 136, "Điệu múa chậm", "Hai người, một nhịp", .4),

      /* ===== phòng 3 ===== */
      ...room("s-venue", 40, "số 3", "Đường tới phòng tranh", 1), bd("v-v", "s-venue", "venue", 40, 152, 350, 34, { size: 21, color: "#fff3d6" }, { z: 4, ...A("fade-up") }), bd("v-a", "s-venue", "address", 50, 188, 330, 48, Object.assign({}, bodyL, { size: 17.5, lineHeight: 1.3 }), { z: 4, ...A("fade-up", .1) }), wd("v-m", "s-venue", 44, 254, 342, 200, { kind: "map" }, { name: "Bản đồ", z: 4 }), wd("v-mb", "s-venue", 115, 484, 200, 48, Object.assign({ kind: "mapbtn", label: "Xem đường đi" }, btn), { z: 5 }),
      sh("v-b", "s-venue", 34, 566, 362, 410, { fill: "#fbf2dd", stroke: "#c9a45c", strokeWidth: 1.5 }, { name: "Tờ chương trình", z: 2, ...A("fade-up", 0, 1.1) }), tx("v-s", "s-venue", 60, 586, 310, 22, "Chương trình", cap, { z: 4, ...A("fade") }), wd("v-sc", "s-venue", 62, 612, 306, 350, { kind: "schedule" }, { name: "Lịch trình", z: 4, ...A("fade", .15) }),

      /* ===== vé vào cửa ===== */
      sh("r-b", "s-rsvp", 22, 44, 386, 350, { fill: "#fffaf0", stroke: "#b98b45", strokeWidth: 1.5 }, { name: "Vé", z: 2, ...A("fade-up", 0, 1.1) }), sh("r-c1", "s-rsvp", 10, 206, 26, 26, { fill: CREAM, radius: 13, stroke: "#b98b45", strokeWidth: 1.5 }, { name: "Khuyết trái", z: 3 }), sh("r-c2", "s-rsvp", 394, 206, 26, 26, { fill: CREAM, radius: 13, stroke: "#b98b45", strokeWidth: 1.5 }, { name: "Khuyết phải", z: 3 }), sh("r-cl", "s-rsvp", 0, 200, 20.5, 40, { fill: CREAM }, { name: "Che mép", z: 3 }), sh("r-cr", "s-rsvp", 409.5, 200, 20.5, 40, { fill: CREAM }, { name: "Che mép", z: 3 }),
      tx("r-k", "s-rsvp", 60, 66, 310, 20, "Vé mời · một lượt vào", cap, { z: 4 }), tx("r-t", "s-rsvp", 40, 88, 350, 50, "Giữ chỗ cho bạn", { fitText: true, size: 32 }, { z: 4, ...A("converge", .1, 1.4) }), bd("r-g", "s-rsvp", "guestName", 60, 144, 310, 36, { size: 21, italic: true, color: "#a67a35" }, { z: 4 }), sh("r-d", "s-rsvp", 44, 219, 342, 1, { fill: "repeating-linear-gradient(90deg,#b98b45 0 6px,transparent 6px 12px)" }, { name: "Đường xé", z: 4 }),
      wd("r-1", "s-rsvp", 80, 248, 270, 50, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn, { bg: NAVY, color: "#f7e6bf" }), { z: 5 }), wd("r-2", "s-rsvp", 80, 312, 270, 46, Object.assign({ kind: "button", action: "wishM", label: "Viết vào sổ cảm nhận" }, btn, { bg: "transparent", color: INK, border: "1px solid #b98b45" }), { z: 5 }),

      /* ===== thùng màu ===== */
      tx("g-t", "s-gift", 20, 10, 390, 52, "Góp thêm một màu", { fitText: true, size: 34 }, { z: 5, ...A("converge", .1, 1.5) }), Object.assign(wd("g-b", "s-gift", 50, 84, 330, 340, { kind: "giftbox", closed: S("box-closed"), open: S("box-open") }, { name: "Thùng màu bấm mở", z: 4 }), A("fade-up", 0, 1.1)), tx("g-h", "s-gift", 60, 440, 310, 58, "Chạm vào thùng màu để mở mã mừng cưới.", Object.assign({}, body, { size: 18, lineHeight: 1.35 }), { z: 4 }), stroke("g-st", "s-gift", 506, 1),

      /* ===== cảm ơn ===== */
      sh("e-li", "s-end", 0, 20, 430, 620, { fill: "radial-gradient(ellipse 60% 56% at 50% 50%,rgba(255,226,160,.4),transparent 74%)" }, { name: "Đèn rọi", z: 1 }), ...art("e-a", "s-end", "photo.foot", "frame-o", 55, 76, 320, 460, 0, { fy: 22 }), dc("e-f", "s-end", S("flowers"), -30, 420, 210, 210, { name: "Hoa sơn dầu", z: 5, ...A("zoom-in", .3, 1.2) }),
      tx("e-t", "s-end", 30, 650, 370, 70, "Cảm ơn bạn", { size: 46, color: "#f7e6bf" }, { z: 6, ...A("converge", .1, 1.7) }), bd("e-b", "s-end", "thanks", 55, 728, 320, 74, bodyL, { z: 6, ...A("fade", .3) }), tx("e-s", "s-end", 60, 816, 310, 20, "Hẹn gặp ở phòng tranh", capL, { z: 6, ...A("fade", .4) })
    ]
  };
  TX.addCanvas({ id: "phong-tranh", name: "Phòng Tranh", desc: "Vén tấm nhung là hiện chân dung trong khung vàng. Đi qua từng phòng tranh sơn dầu xanh đêm.", tags: ["Nghệ thuật", "Sơn dầu", "Khung vàng", "Xanh đêm"], color: "Xanh đêm", hidden: true, badge: "Mới", added: "2026-12-25-2", demo: ["tranh-1", "tranh-2", "tranh-3", "tranh-4", "tranh-1", "tranh-3", "tranh-2", "tranh-4", "tranh-1", "tranh-2", "tranh-3", "tranh-2"].map(n => `assets/demo/${n}.webp`) }, design);
})();
