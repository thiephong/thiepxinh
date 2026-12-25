/* Mẫu CANVAS "Phụng Kim" — ấn vàng 囍 mở, mây rẽ hai bên, phượng bay lên ôm vòm ảnh; bao lì xì mừng cưới. Ảnh: AI tạo riêng. */
(function () {
  const RED = "#8e1414", DEEP = "#5f0c0e", GOLD = "#f0cf86", CREAM = "#fdf3df", INK = "#5a1a14", YE = '"Yeseva One","Playfair Display",serif', LO = '"Lora",Georgia,serif', CH = '"Charm",cursive', SA = '"Be Vietnam Pro",system-ui,sans-serif';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(INK, LO), S = n => `assets/lib/img/phung/${n}.webp`;
  const cap = { font: SA, size: 12, weight: 500, letterSpacing: .16, transform: "uppercase", color: "#a8661f" }, capL = Object.assign({}, cap, { color: GOLD }), body = { font: LO, size: 16, color: "#6d3a2c", lineHeight: 1.6 }, bodyL = Object.assign({}, body, { color: "#fbe6c4" }), btn = { font: SA, size: 14.5, weight: 600, color: DEEP, bg: "linear-gradient(120deg,#d8a650,#f9e2a4 50%,#d8a650)", radius: 24 };
  const mix = (a, b) => ({ anim: Object.assign({}, a.anim, b) }), shine = { loop: { type: "shine", dur: 6 } }, hang = { loop: { type: "sway", amp: 2.4, dur: 5.5, origin: "50% 0%" } };
  const redBg = { image: S("bg"), size: "cover", position: "center", color: RED };
  const cloud = (id, sec, x, y, w, d, ex) => dc(id, sec, S("cloud"), x, y, w, w * .34, Object.assign({ name: "Mây lành", z: 4 }, mix(A(d ? "slide-right" : "slide-left", .1, 1.4), { loop: { type: "float", amp: 5, dur: 7 + (d ? 1 : 0) } }), d ? { flipX: true } : {}, ex));
  const H2 = (sec, y, t, light, sub) => [dc("lo" + sec, sec, S("lotus"), 183, y, 64, 52, { name: "Sen vàng", z: 5, ...mix(A("zoom-in", 0, 1), shine) }), tx("ht" + sec, sec, 20, y + 56, 390, 52, t, { fitText: true, font: YE, size: 32, color: light ? GOLD : RED }, { z: 5, ...A("converge", .1, 1.5) }), ...(sub ? [tx("hs" + sec, sec, 40, y + 110, 350, 24, sub, light ? Object.assign({}, bodyL, { italic: true, size: 15 }) : Object.assign({}, body, { italic: true, size: 15 }), { z: 5, ...A("fade", .3) })] : [])];
  const OCT = "M12 0H88L100 9V91L88 100H12L0 91V9Z";
  const pic = (id, sec, bind, x, y, w, h, d, crop) => [sh(id + "b", sec, x - 6, y - 6, w + 12, h + 12, { kind: "glass", path: OCT, fill: "linear-gradient(140deg,#e9c26d,#b9812f 50%,#f3d890)", stroke: "none", blur: 0 }, { name: "Viền vàng", z: 2, ...A("zoom-in", d, 1.1) }), im(id, sec, bind, x, y, w, h, { mask: OCT, crop: Object.assign({ fx: 50, fy: 20 }, crop) }, { z: 3, ...A("settle", d, 1.7) })];
  const ARCH = "M0 34C8 30 10 22 20 18C34 12 42 8 50 0C58 8 66 12 80 18C90 22 92 30 100 34V100H0Z";

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Yeseva+One&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Charm:wght@400;700&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { color: CREAM },
      theme: { outer: "#4a0a0b", bg: CREAM, bg2: "#f8e6c4", ink: INK, soft: "#a5806a", accent: RED, "accent-ink": "#fff3d6", hl: "#f9e0b6", gold: "#c18a35", petals: "#e9b949,#d33b2c,#f6dc9a", confetti: "#e9c26d,#c5281f,#fff1cc", line: "#ecd3a6", block: "#fffaf0", "block-ink": INK, serif: YE, sans: SA },
      opening: { type: "stage", hold: 1000 }, ambient: { type: "sparkle" }, gallery: "stack",
      css: TXC.baseCss({ font: YE, sans: SA, body: LO, ink: INK, soft: "#a5806a", acc: RED, line: "#ecd3a6", mark: "heart" }) + `
.cv-map{border-radius:4px;box-shadow:0 0 0 2px #d9a955}.cv-gift .gq{left:30%;width:40%;bottom:52%}.s-count .cv-count .count>*{padding:10px 0;border:1px solid rgba(240,207,134,.6);border-radius:8px;background:rgba(80,8,10,.45)}.s-count .cv-count .count b{color:${GOLD}}.s-count .cv-count .count span{color:#f3d9ae}`
    },
    cover: { bg: redBg, h: 932 },
    sections: [
      { id: "s-hero", name: "Phượng ôm vòm", type: "free", h: 1160, bg: redBg }, { id: "s-note", name: "Báo hỷ + hai nhà", type: "free", h: 760 }, { id: "s-time", name: "Ngày lành", type: "free", h: 900, bg: redBg, cls: "s-count" }, { id: "s-gal", name: "Khoảnh khắc", type: "free", h: 860 },
      { id: "s-album", name: "Album", type: "flow", widgets: ["album"], pad: [0, 50] }, { id: "s-venue", name: "Địa điểm + trình tự", type: "free", h: 1010 }, { id: "s-rsvp", name: "Kính mời", type: "free", h: 500, bg: redBg }, { id: "s-gift", name: "Lì xì mừng cưới", type: "free", h: 680 }, { id: "s-end", name: "Cảm ơn", type: "free", h: 940, bg: redBg }
    ],
    layers: [
      /* ===== màn mở ===== */
      im("c-p", "cover", "photo.cover", 95, 232, 240, 380, { mask: ARCH, crop: { fx: 50, fy: 12 } }, { z: 2, eager: true, anim: { pre: { s: .8, o: 0 }, open: { s: 1, o: 1, t: 1.6, d: .8, to: .9 } } }),
      dc("c-ph", "cover", S("phoenix"), -24, 90, 480, 720, { name: "Phượng hoàng", z: 5, eager: true, anim: { pre: { x: -330, y: 420, r: -24, s: .7, o: 0 }, open: { x: 0, y: 0, r: 0, s: 1, o: 1, t: 2.4, d: .55, od: .55, to: .7, e: "out" } } }),
      dc("c-c1", "cover", S("cloud"), -130, 60, 400, 136, { name: "Mây trên trái", z: 6, eager: true, anim: { open: { x: -90, t: 2.2, o: 1 } } }), dc("c-c2", "cover", S("cloud"), 180, 130, 380, 130, { name: "Mây trên phải", z: 4, eager: true, flipX: true, anim: { open: { x: 100, t: 2.2, o: 1 } } }), dc("c-c3", "cover", S("cloud"), -150, 730, 430, 146, { name: "Mây dưới trái", z: 7, eager: true, anim: { open: { x: -60, t: 2.2, o: 1 } } }), dc("c-c4", "cover", S("cloud"), 170, 790, 420, 143, { name: "Mây dưới phải", z: 6, eager: true, flipX: true, anim: { open: { x: 70, t: 2.2, o: 1 } } }),
      dc("c-se", "cover", S("seal"), 80, 270, 270, 270, { name: "Ấn vàng", z: 8, eager: true, anim: { open: { s: 1.9, r: 30, o: 0, t: 1.2, to: .7, od: .25 } } }), tx("c-hy", "cover", 130, 338, 170, 130, "囍", { font: "serif", size: 104, color: GOLD, lineHeight: 1 }, { z: 9, anim: { open: { s: 1.9, o: 0, t: 1.2, to: .6, od: .2 } } }),
      tx("c-t", "cover", 40, 566, 350, 50, "Loan phụng hoà minh", { fitText: true, font: YE, size: 28, color: GOLD }, { z: 9, anim: { open: { o: 0, y: 20, t: .5 } } }), Object.assign(wd("c-open", "cover", 128, 648, 174, 50, Object.assign({ kind: "open", label: "Mở thiệp" }, btn), { name: "Nút Mở thiệp" }), { z: 12, anim: { open: { o: 0, s: .85, t: .4 } } }),

      /* ===== phượng ôm vòm ===== */
      sh("h-ab", "s-hero", 87, 148, 256, 402, { kind: "glass", path: ARCH, fill: "linear-gradient(140deg,#e9c26d,#b9812f 50%,#f3d890)", stroke: "none", blur: 0 }, { name: "Viền vòm", z: 1 }), im("h-p", "s-hero", "photo.cover", 95, 158, 240, 384, { mask: ARCH, crop: { fx: 50, fy: 12 } }, { z: 2, eager: true }), dc("h-ph", "s-hero", S("phoenix"), -24, 10, 480, 720, { name: "Phượng hoàng", z: 3, eager: true, anim: { loop: { type: "shine", dur: 6 } } }),
      cloud("h-c1", "s-hero", -150, 20, 330, 0), cloud("h-c2", "s-hero", 260, 84, 300, 1), tx("h-k", "s-hero", 50, 726, 330, 22, "Trân trọng kính mời", capL, { z: 5, ...A("fade") }), bd("h-g", "s-hero", "guestName", 40, 750, 350, 46, { font: CH, size: 28, color: "#fff3d6" }, { z: 5, ...A("write", .1, 1.4) }), bd("h-i", "s-hero", "intro", 60, 800, 310, 54, Object.assign({}, bodyL, { size: 15, lineHeight: 1.45 }), { z: 5, ...A("fade", .15) }),
      bd("h-n1", "s-hero", "first.short", 20, 866, 390, 70, { font: YE, size: 50, color: GOLD }, { z: 5, ...A("converge", .1, 1.9) }), tx("h-a", "s-hero", 175, 932, 80, 44, "囍", { font: "serif", size: 32, color: "#ffe7a8" }, { z: 5, ...A("zoom-in", .5) }), bd("h-n2", "s-hero", "second.short", 20, 976, 390, 70, { font: YE, size: 50, color: GOLD }, { z: 5, ...A("converge", .4, 1.9) }), bd("h-d", "s-hero", "date.dmy", 90, 1056, 250, 30, { size: 19, letterSpacing: .1, color: "#fbe6c4" }, { z: 5, ...A("fade", .4) }), cloud("h-c3", "s-hero", -120, 1100, 360, 0), cloud("h-c4", "s-hero", 200, 1112, 350, 1),

      /* ===== báo hỷ ===== */
      ...H2("s-note", 84, "Trăm năm hoà hợp"), bd("n-t", "s-note", "coverNote", 46, 200, 338, 130, Object.assign({}, body, { italic: true }), { z: 4, ...A("fade-up") }), dc("n-k1", "s-note", S("knot"), 8, 352, 66, 200, { name: "Kết đồng tâm", z: 4, anim: hang }), dc("n-k2", "s-note", S("knot"), 356, 352, 66, 200, { name: "Kết đồng tâm", z: 4, flipX: true, anim: hang }),
      ...[["groom", "Nhà trai", 350], ["bride", "Nhà gái", 516]].flatMap(([k, t, y]) => [sh("n-b" + k, "s-note", 80, y, 270, 146, { fill: "#fffaf0", stroke: "#d9a955", strokeWidth: 1.5, radius: 10 }, { name: "Thẻ " + t, z: 2, ...A("fade-up", 0, 1) }), tx("n-l" + k, "s-note", 95, y + 14, 240, 22, t, { font: YE, size: 17, color: RED }, { z: 4, ...A("fade", .15) }), bd("n-f" + k, "s-note", k + ".father", 92, y + 42, 246, 26, { size: 16 }, { z: 4, ...A("fade", .2) }), bd("n-m" + k, "s-note", k + ".mother", 92, y + 68, 246, 26, { size: 16 }, { z: 4, ...A("fade", .25) }), bd("n-a" + k, "s-note", k + ".addr", 96, y + 96, 238, 40, Object.assign({}, body, { size: 14, italic: true, lineHeight: 1.35 }), { z: 4, ...A("fade", .3) })]),

      /* ===== ngày lành ===== */
      cloud("t-c1", "s-time", -110, -44, 340, 0), cloud("t-c2", "s-time", 210, -30, 330, 1), ...H2("s-time", 70, "Ngày lành tháng tốt", 1), bd("t-h", "s-time", "date.time", 100, 184, 230, 62, { font: YE, size: 48, color: "#ffe7a8" }, { z: 4, ...A("converge", .1, 1.4) }), bd("t-f", "s-time", "date.full", 40, 250, 350, 28, { size: 17, color: "#fff3d6" }, { z: 4, ...A("fade-up", .1) }), bd("t-l", "s-time", "date.lunar", 40, 280, 350, 24, Object.assign({}, bodyL, { size: 14.5, italic: true }), { z: 4, ...A("fade-up", .15) }),
      sh("t-b", "s-time", 34, 328, 362, 350, { kind: "glass", path: OCT, fill: "#fdf3df", stroke: "gold", strokeWidth: 3, blur: 0 }, { name: "Bảng lịch", z: 2, ...A("zoom-in", 0, 1.2) }), wd("t-c", "s-time", 70, 362, 290, 290, { kind: "calendar" }, { name: "Lịch tháng", z: 4, ...A("fade", .3) }), wd("t-cd", "s-time", 50, 712, 330, 90, { kind: "countdown" }, { name: "Đếm ngược", z: 4, ...A("fade-up", .1) }), cloud("t-c3", "s-time", -120, 836, 350, 0), cloud("t-c4", "s-time", 200, 848, 350, 1),

      /* ===== khoảnh khắc ===== */
      ...H2("s-gal", 74, "Khoảnh khắc", 0, "Áo gấm, khăn vấn, chén trà đầu tiên"), ...pic("g-1", "s-gal", "album.0", 28, 240, 230, 320, 0), ...pic("g-2", "s-gal", "album.2", 274, 300, 130, 190, .15), dc("g-l", "s-gal", S("lotus"), 288, 514, 104, 84, { name: "Sen vàng", z: 4, ...mix(A("zoom-in", .3), shine) }), ...pic("g-3", "s-gal", "album.1", 28, 590, 374, 230, 0, { fy: 24 }),

      /* ===== địa điểm ===== */
      ...H2("s-venue", 14, "Nơi đãi tiệc"), bd("v-v", "s-venue", "venue", 40, 130, 350, 34, { size: 20, weight: 600, color: RED }, { z: 4, ...A("fade-up") }), bd("v-a", "s-venue", "address", 50, 166, 330, 46, Object.assign({}, body, { size: 15.5, lineHeight: 1.4 }), { z: 4, ...A("fade-up", .1) }), wd("v-m", "s-venue", 36, 226, 358, 210, { kind: "map" }, { name: "Bản đồ", z: 4 }), wd("v-mb", "s-venue", 115, 462, 200, 48, Object.assign({ kind: "mapbtn", label: "Xem đường đi" }, btn, { color: "#fff3d6", bg: RED }), { z: 5 }),
      tx("v-s", "s-venue", 40, 548, 350, 40, "Trình tự buổi lễ", { font: YE, size: 23, color: RED }, { z: 4, ...A("fade") }), dc("v-k", "s-venue", S("knot"), 14, 590, 82, 250, { name: "Kết đồng tâm", z: 4, anim: hang }), wd("v-sc", "s-venue", 112, 592, 284, 350, { kind: "schedule" }, { name: "Trình tự", z: 4, ...A("fade-up", .1) }),

      /* ===== kính mời ===== */
      cloud("r-c1", "s-rsvp", -120, -46, 350, 0), cloud("r-c2", "s-rsvp", 200, -34, 340, 1), ...H2("s-rsvp", 74, "Kính mong đón tiếp", 1), tx("r-b", "s-rsvp", 64, 190, 302, 80, "Xin bạn báo tin sớm để hai họ sửa soạn bàn tiệc chu đáo.", bodyL, { z: 4, ...A("fade", .2) }), wd("r-1", "s-rsvp", 85, 286, 260, 52, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn), { z: 5 }), wd("r-2", "s-rsvp", 85, 354, 260, 48, Object.assign({ kind: "button", action: "wishM", label: "Gửi lời chúc" }, btn, { color: GOLD, bg: "transparent", border: "1px solid #d9a955" }), { z: 5 }), cloud("r-c3", "s-rsvp", 40, 440, 350, 1),

      /* ===== lì xì ===== */
      ...H2("s-gift", 50, "Lì xì mừng cưới"), Object.assign(wd("g-b", "s-gift", 80, 172, 270, 380, { kind: "giftbox", closed: S("lixi-closed"), open: S("lixi-open") }, { name: "Bao lì xì bấm mở", z: 4 }), A("fade-up", 0, 1.1)), tx("g-h", "s-gift", 60, 566, 310, 56, "Chạm vào bao lì xì để mở.<br>Lời chúc của bạn là lộc đầu tiên.", Object.assign({}, body, { size: 15, lineHeight: 1.5 }), { z: 4 }),

      /* ===== cảm ơn ===== */
      sh("e-ab", "s-end", 87, 112, 256, 402, { kind: "glass", path: ARCH, fill: "linear-gradient(140deg,#e9c26d,#b9812f 50%,#f3d890)", stroke: "none", blur: 0 }, { name: "Viền vòm", z: 1 }), im("e-p", "s-end", "photo.foot", 95, 122, 240, 384, { mask: ARCH, crop: { fx: 50, fy: 20 } }, { z: 2, ...A("settle", 0, 1.8) }), dc("e-f", "s-end", S("feathers"), -70, 330, 400, 400, { name: "Lông phượng", z: 3, ...mix(A("fade-up", .1, 1.5), shine) }), dc("e-f2", "s-end", S("feathers"), 200, 470, 300, 300, { name: "Lông phượng", z: 3, flipX: true, ...A("fade-up", .25, 1.5) }), cloud("e-c1", "s-end", -110, -44, 340, 0), cloud("e-c2", "s-end", 210, -32, 330, 1),
      tx("e-t", "s-end", 30, 742, 370, 66, "Cảm ơn bạn", { font: YE, size: 44, color: GOLD }, { z: 6, ...A("converge", .1, 1.7) }), bd("e-b", "s-end", "thanks", 55, 814, 320, 76, bodyL, { z: 6, ...A("fade", .3) })
    ]
  };
  TX.addCanvas({ id: "phung-kim", name: "Phụng Kim", desc: "Ấn vàng song hỷ mở ra, mây lành rẽ lối, phượng hoàng vàng bay lên ôm vòm ảnh cưới.", tags: ["Á Đông", "Phượng hoàng", "Vàng son", "Truyền thống"], color: "Đỏ", hidden: true, badge: "Mới", added: "2026-12-25-2", demo: ["phung-1", "phung-2", "phung-3", "phung-4", "phung-1", "phung-2", "phung-3", "phung-4", "phung-2", "phung-2", "phung-4", "phung-2"].map(n => `assets/demo/${n}.webp`) }, design);
})();
