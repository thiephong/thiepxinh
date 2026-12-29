/* Mẫu CANVAS "Lụa Ngọc" — màn lụa vén hai bên, vòng ngọc nở ra; chuỗi ngọc chạy dọc nối các mục; hộp vỏ sò mở ra mã QR. Ảnh: AI tạo riêng. */
(function () {
  const INK = "#5b4a43", ROSE = "#94675c", GOLD = "#a98654", BODY = "#6f5d55", PF = '"Prata",Georgia,serif', CO = '"Cormorant Garamond",Georgia,serif', LX = '"Luxurious Script",cursive', SA = '"Be Vietnam Pro",system-ui,sans-serif';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(INK, PF), S = n => `assets/lib/img/lua/${n}.webp`;
  const cap = { font: SA, size: 12, weight: 500, letterSpacing: .16, transform: "uppercase", color: ROSE }, body = { font: CO, size: 19, weight: 500, color: BODY, lineHeight: 1.45 }, btn = { font: SA, size: 14.5, weight: 600, color: "#fff", bg: "linear-gradient(120deg,#8d6257,#a97a6b 50%,#8d6257)", radius: 999 };
  const mix = (a, b) => ({ anim: Object.assign({}, a.anim, b) }), hang = { loop: { type: "sway", amp: 1.2, dur: 7, origin: "50% 0%" } };
  const strand = (id, sec, x, y, h, flip) => dc(id, sec, S("strand"), x, y, h * .1, h, { name: "Chuỗi ngọc", z: 1, flipX: !!flip, ...mix(A("fade-down", .1, 1.4), hang) });
  const H2 = (id, sec, y, t, x, w, al) => [tx(id, sec, x || 30, y, w || 370, 70, t, { fitText: true, font: LX, size: 54, color: ROSE, align: al || "center" }, { z: 6, ...A("write", .1, 1.6) })];
  const plaque = (id, sec, x, y, w, h, ex) => dc(id, sec, S("plaque"), x, y, w, h, Object.assign({ name: "Mảnh xà cừ", z: 2 }, A("fade-up", 0, 1.2), ex), { fit: "fill" });
  const SOFT = "M12 8C28 -2 44 5 60 3S92 2 97 20 95 46 98 62 94 94 78 97 48 96 34 98 6 98 3 80 5 52 2 38 2 16 12 8Z";

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Prata&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Luxurious+Script&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { image: S("page"), size: "430px auto", repeat: "repeat-y", color: "#f4ebe2" },
      theme: { outer: "#e5d8cb", bg: "#f6eee6", bg2: "#efe2d6", ink: INK, soft: "#9c877b", accent: ROSE, "accent-ink": "#fff", hl: "#f3e1d8", gold: GOLD, petals: "#f3e4d8,#fff6ee,#e6cfc0", confetti: "#f7ebe0,#e8d3c0,#d9b9a4", line: "#e2d2c4", block: "#fcf7f2", "block-ink": INK, serif: PF, sans: SA },
      opening: { type: "stage", hold: 1100, cot: true }, ambient: { type: "sparkle" }, gallery: "stack",
      css: TXC.baseCss({ font: PF, sans: SA, body: CO, ink: INK, soft: "#9c877b", acc: ROSE, line: "#e0cfc1", mark: "circle" }) + `
.cv-calh{margin-bottom:8px;font-size:17px}.cv-cal .grid{gap:4px 0;font-size:13px}.cv-map{border-radius:26px}.cv-gift .gq{bottom:27%}`
    },
    cover: { bg: { image: S("bg"), size: "cover", position: "center", color: "#efe4d8" }, h: 932 },
    sections: [
      { id: "s-hero", name: "Bìa", type: "free", h: 1120 }, { id: "s-word", name: "Lời dẫn", type: "free", h: 620 }, { id: "s-family", name: "Hai gia đình", type: "free", h: 470 }, { id: "s-time", name: "Giờ lành + lịch ngọc", type: "free", h: 850 },
      { id: "s-album", name: "Album", type: "flow", widgets: ["album"], pad: [20, 40] }, { id: "s-photo", name: "Khung xà cừ", type: "free", h: 640 }, { id: "s-venue", name: "Địa điểm + lịch trình", type: "free", h: 920 }, { id: "s-rsvp", name: "Xác nhận", type: "free", h: 430 }, { id: "s-gift", name: "Hộp vỏ sò", type: "free", h: 570 }, { id: "s-end", name: "Cảm ơn", type: "free", h: 860 }
    ],
    layers: [
      /* ===== màn mở: lụa khép + vòng ngọc → lụa vén, vòng nở lớn, khung xà cừ hiện ===== */
      im("c-p", "cover", "photo.cover", 60, 212, 310, 432, { mask: "oval", crop: { fx: 50, fy: 10 } }, { z: 2, eager: true, anim: { pre: { s: 1.12 }, open: { s: 1, t: 2.4, d: .4 } } }), dc("c-f", "cover", S("frame"), 40, 170, 350, 510, { name: "Khung xà cừ", z: 3, eager: true, anim: { pre: { s: .92 }, open: { s: 1, t: 1.8, d: .5 } } }, { fit: "fill" }),
      bd("c-n1", "cover", "first.short", 8, 706, 188, 66, { font: LX, size: 50, align: "right" }, { z: 3 }), tx("c-a", "cover", 198, 714, 34, 46, "&amp;", { font: LX, size: 34, color: GOLD }, { z: 3 }), bd("c-n2", "cover", "second.short", 234, 706, 188, 66, { font: LX, size: 50, align: "left" }, { z: 3 }), bd("c-d", "cover", "date.dots", 90, 776, 250, 28, { size: 17, letterSpacing: .12, color: ROSE }, { z: 3 }),
      dc("c-veil", "cover", S("bg"), -100, -40, 630, 1010, { name: "Màn lụa sau", z: 4, eager: true, anim: { open: { o: 0, t: 1.5, to: 1.2, d: .55 } } }, { fit: "cover" }),
      dc("c-l", "cover", S("silk-l"), -140, -30, 660, 990, { name: "Lụa trái", z: 6, eager: true, anim: { open: { x: -265, s: 1.04, t: 2.5, d: .5, org: "0% 0%" } } }), dc("c-r", "cover", S("silk-r"), -90, -30, 660, 990, { name: "Lụa phải", z: 5, eager: true, anim: { open: { x: 265, s: 1.04, t: 2.5, d: .5, org: "100% 0%" } } }),
      sh("c-disc", "cover", 95, 306, 240, 240, { fill: "radial-gradient(circle,#fffaf5 40%,#f3e6da)", radius: 120 }, { name: "Mặt giấy", z: 7, anim: { open: { s: 1.5, o: 0, t: 1.1, to: .6 } } }), dc("c-ring", "cover", S("ring"), 70, 281, 290, 290, { name: "Vòng ngọc", z: 8, eager: true, anim: { open: { s: 2.5, r: 40, o: 0, t: 1.7, to: 1, od: .5 } } }),
      tx("c-t", "cover", 105, 372, 220, 66, "Thiệp mời", { fitText: true, font: LX, size: 56, color: ROSE }, { z: 9, anim: { open: { o: 0, s: 1.2, t: .6 } } }), tx("c-ts", "cover", 105, 440, 220, 24, "Lễ thành hôn", Object.assign({}, cap, { size: 11 }), { z: 9, anim: { open: { o: 0, t: .5 } } }),
      dc("c-lan", "cover", "assets/lib/img/flowers/white-orchid-spray.webp", 150, 596, 330, 170, { name: "Lan trắng", z: 9, rot: -10, eager: true, anim: { open: { x: 300, y: 90, t: 1.7, d: .2, o: 1 }, loop: { type: "sway", amp: 1, dur: 7 } } }), dc("c-m1", "cover", "assets/lib/img/nhoe/lan-trang.webp", -170, 700, 420, 300, { name: "Lan nhoè", z: 10, eager: true, anim: { open: { x: -260, y: 140, t: 1.6, d: .15, o: 1 } } }),
      Object.assign(wd("c-open", "cover", 105, 772, 220, 52, Object.assign({ kind: "open", label: "Vén màn lụa" }, btn), { name: "Nút Vén màn lụa" }), { z: 12, anim: { open: { o: 0, s: .85, t: .4 } } }),

      /* ===== bìa: ảnh lớn, lụa vắt ngang, khung tên ===== */
      im("h-p", "s-hero", "photo.cover", 0, 0, 430, 640, { crop: { fx: 50, fy: 10 } }, { z: 2, eager: true, ...A("settle", 0, 1.8) }), dc("h-sw", "s-hero", S("swag"), -60, 540, 560, 200, { name: "Dải lụa vắt", z: 4, ...A("fade-up", .1, 1.3) }, { fit: "fill" }),
      tx("h-k", "s-hero", 60, 760, 310, 22, "Trân trọng kính mời", cap, { z: 5, ...A("fade") }), bd("h-g", "s-hero", "guestName", 40, 786, 350, 40, { size: 22 }, { z: 5, ...A("fade", .1) }), bd("h-i", "s-hero", "intro", 60, 830, 310, 56, Object.assign({}, body, { size: 18, lineHeight: 1.35 }), { z: 5, ...A("fade", .15) }),
      bd("h-n1", "s-hero", "first.short", 24, 886, 300, 88, { font: LX, size: 78, align: "left", color: ROSE }, { z: 5, ...A("write", .1, 1.8) }), tx("h-a", "s-hero", 188, 962, 60, 44, "&amp;", { font: LX, size: 42, color: GOLD }, { z: 5, ...A("zoom-in", .7) }), bd("h-n2", "s-hero", "second.short", 106, 988, 300, 88, { font: LX, size: 78, align: "right", color: ROSE }, { z: 5, ...A("write", .5, 1.8) }), bd("h-d", "s-hero", "date.dmy", 90, 1082, 250, 28, { size: 17, letterSpacing: .1 }, { z: 5, ...A("fade", .4) }),

      /* ===== lời dẫn: mảnh xà cừ + ảnh trong vòng ngọc ===== */
      strand("w-s", "s-word", 372, -10, 300), plaque("w-p", "s-word", 14, 30, 330, 230), bd("w-t", "s-word", "coverNote", 52, 68, 254, 154, Object.assign({}, body, { size: 18.5, italic: true, lineHeight: 1.4 }), { z: 4, ...A("fade", .3) }),
      im("w-i", "s-word", "album.1", 124, 272, 268, 268, { radius: 134, crop: { fx: 50, fy: 18 } }, { z: 3, ...A("zoom-in", .1, 1.3) }), dc("w-r", "s-word", S("ring"), 100, 248, 316, 316, { name: "Vòng ngọc", z: 4, anim: { in: { type: "zoom-in", dur: 1.4, delay: .2 } } }), tx("w-q", "s-word", 30, 574, 370, 54, "Một tình yêu, một đời.", { font: LX, size: 40, lineHeight: 1.1, color: ROSE, align: "center", fitText: true }, { z: 6, ...A("write", .3, 1.8) }),

      /* ===== hai gia đình ===== */
      ...H2("f-t", "s-family", 10, "Hai gia đình"), dc("f-r", "s-family", S("ring"), 192, 206, 46, 46, { name: "Hạt nối", z: 5, anim: { in: { type: "zoom-in" }, loop: { type: "spin", dur: 14 } } }),
      ...[["groom", "Nhà trai", 6], ["bride", "Nhà gái", 218]].flatMap(([k, t, x], i) => [plaque("f-p" + k, "s-family", x, 100, 206, 262, A(i ? "slide-right" : "slide-left", .1, 1.1)), tx("f-l" + k, "s-family", x + 18, 144, 170, 22, t, cap, { z: 4, ...A("fade", .3) }), bd("f-f" + k, "s-family", k + ".father", x + 18, 178, 170, 46, { size: 15.5, lineHeight: 1.35 }, { z: 4, ...A("fade", .35) }), bd("f-m" + k, "s-family", k + ".mother", x + 18, 226, 170, 46, { size: 15.5, lineHeight: 1.35 }, { z: 4, ...A("fade", .4) }), bd("f-a" + k, "s-family", k + ".addr", x + 24, 276, 158, 46, Object.assign({}, body, { size: 16, italic: true, lineHeight: 1.2 }), { z: 4, ...A("fade", .45) })]),
      dc("f-s", "s-family", S("swag"), -30, 370, 490, 120, { name: "Dải lụa ngọc", z: 1, ...A("fade", .2, 1.4) }, { fit: "fill" }),

      /* ===== giờ lành: lịch tròn viền ngọc ===== */
      ...H2("t-t", "s-time", 20, "Giờ lành"), bd("t-h", "s-time", "date.time", 100, 92, 230, 64, { size: 48, color: ROSE }, { z: 4, ...A("converge", .1, 1.4) }), bd("t-f", "s-time", "date.full", 40, 160, 350, 28, { size: 17 }, { z: 4, ...A("fade-up", .1) }), bd("t-l", "s-time", "date.lunar", 40, 190, 350, 26, Object.assign({}, body, { size: 17, italic: true }), { z: 4, ...A("fade-up", .15) }),
      sh("t-o", "s-time", 36, 254, 358, 358, { fill: "radial-gradient(circle,rgba(255,252,248,.96) 60%,rgba(250,240,231,.9))", radius: 179 }, { name: "Mặt lịch", z: 2, ...A("zoom-in", 0, 1.2) }), dc("t-r", "s-time", S("ring"), 12, 230, 406, 406, { name: "Vòng ngọc", z: 3, ...A("zoom-in", .1, 1.4) }), wd("t-c", "s-time", 98, 300, 234, 266, { kind: "calendar" }, { name: "Lịch tháng", z: 4, ...A("fade", .4) }),
      plaque("t-p", "s-time", 38, 676, 354, 132), wd("t-cd", "s-time", 82, 708, 266, 66, { kind: "countdown" }, { name: "Đếm ngược", z: 4, ...A("fade", .2) }),

      /* ===== khung xà cừ ===== */
      im("k-p", "s-photo", "album.2", 64, 78, 302, 430, { mask: "oval", crop: { fx: 50, fy: 20 } }, { z: 2, ...A("settle", 0, 1.8) }), dc("k-f", "s-photo", S("frame"), 45, 36, 340, 508, { name: "Khung xà cừ", z: 3, ...mix(A("fade", .1, 1.2), { loop: { type: "shine", dur: 7 } }) }, { fit: "fill" }), strand("k-s", "s-photo", 6, -30, 360), strand("k-s2", "s-photo", 388, 90, 400, 1), tx("k-q", "s-photo", 50, 560, 330, 60, "Ở bên nhau, thật lâu.", { fitText: true, font: LX, size: 42, color: ROSE }, { z: 5, ...A("write", .2, 1.8) }),

      /* ===== địa điểm ===== */
      ...H2("v-t", "s-venue", 16, "Địa điểm"), bd("v-v", "s-venue", "venue", 40, 92, 350, 34, { size: 20 }, { z: 4, ...A("fade-up") }), bd("v-a", "s-venue", "address", 50, 128, 330, 48, Object.assign({}, body, { size: 17.5, lineHeight: 1.3 }), { z: 4, ...A("fade-up", .1) }), wd("v-m", "s-venue", 32, 190, 366, 210, { kind: "map" }, { name: "Bản đồ", z: 4 }), wd("v-mb", "s-venue", 115, 420, 200, 48, Object.assign({ kind: "mapbtn", label: "Xem đường đi" }, btn), { z: 5 }),
      tx("v-s", "s-venue", 40, 506, 350, 24, "Trình tự buổi lễ", cap, { z: 4, ...A("fade") }), strand("v-st", "s-venue", 34, 530, 340), wd("v-sc", "s-venue", 92, 540, 296, 350, { kind: "schedule" }, { name: "Lịch trình", z: 4, ...A("fade-up", .1) }),

      /* ===== xác nhận ===== */
      plaque("r-p", "s-rsvp", 10, 10, 410, 390), tx("r-t", "s-rsvp", 40, 58, 350, 68, "Hân hạnh đón bạn", { fitText: true, font: LX, size: 50, color: ROSE }, { z: 4, ...A("write", .2, 1.6) }), tx("r-b", "s-rsvp", 80, 128, 270, 80, "Một lời nhắn nhỏ của bạn giúp hai gia đình chuẩn bị chu đáo hơn.", Object.assign({}, body, { size: 18, lineHeight: 1.35 }), { z: 4, ...A("fade", .2) }), wd("r-1", "s-rsvp", 92, 222, 246, 50, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn), { z: 5 }), wd("r-2", "s-rsvp", 92, 286, 246, 46, Object.assign({ kind: "button", action: "wishM", label: "Gửi lời chúc" }, btn, { color: ROSE, bg: "rgba(255,255,255,.7)", border: "1px solid #cfae9f" }), { z: 5 }),

      /* ===== hộp vỏ sò ===== */
      ...H2("g-t", "s-gift", 16, "Quà mừng hạnh phúc"), Object.assign(wd("g-b", "s-gift", 50, 100, 330, 340, { kind: "giftbox", closed: S("shell-closed"), open: S("shell-open") }, { name: "Vỏ sò bấm mở", z: 4 }), A("fade-up", 0, 1.1)), tx("g-h", "s-gift", 60, 456, 310, 56, "Chạm vào vỏ sò để mở.<br>Tấm lòng của bạn là viên ngọc quý.", Object.assign({}, body, { size: 17.5, lineHeight: 1.35 }), { z: 4 }),

      /* ===== cảm ơn ===== */
      im("e-p", "s-end", "photo.foot", 0, 0, 430, 600, { mask: "fade-edges", crop: { fx: 50, fy: 25 } }, { z: 2, ...A("fade", 0, 1.6) }), dc("e-s", "s-end", S("swag"), -60, 500, 560, 190, { name: "Dải lụa", z: 3, flipX: true, ...A("fade-up", .1, 1.3) }, { fit: "fill" }), tx("e-t", "s-end", 30, 686, 370, 80, "Cảm ơn bạn", { font: LX, size: 68, color: ROSE }, { z: 5, ...A("write", .1, 1.7) }), bd("e-b", "s-end", "thanks", 55, 768, 320, 70, body, { z: 5, ...A("fade", .3) })
    ]
  };
  TX.addCanvas({ id: "lua-ngoc", name: "Lụa Ngọc", desc: "Màn lụa vén ra, vòng ngọc nở rộng, chuỗi ngọc nối từng trang và hộp vỏ sò mừng cưới.", tags: ["Sang trọng", "Ngọc trai", "Lụa", "Tinh khôi"], color: "Kem", badge: "Mới", added: "2026-12-26", demo: ["lua-1", "lua-2", "lua-3", "lua-4", "lua-1", "lua-3", "lua-2", "lua-4", "lua-1", "lua-2", "lua-4", "lua-2"].map(n => `assets/demo/${n}.webp`) }, design);
})();
