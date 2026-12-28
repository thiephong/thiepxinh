/* Mẫu CANVAS "Song Hỷ" — cổng tròn sơn mài mở ra ảnh cưới, đèn lồng, mẫu đơn, mây vàng. Ảnh AI tạo riêng + hoạ tiết tự vẽ (tools/ve-song-hy.py). Nghiên cứu: research/thu-vien (Hỷ Đỏ). */
(function () {
  const RED = "#7a0d16", DEEP = "#4d060d", GOLD = "#eac47c", INK = "#5b1217", CREAM = "#fbf0dc", PF = '"Playfair Display",Georgia,serif', CO = '"Cormorant Garamond",Georgia,serif', SA = '"Be Vietnam Pro",system-ui,sans-serif', LO = '"Lora",Georgia,serif';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(GOLD, PF), S = n => `assets/lib/img/hy/${n}.webp`, V = n => `assets/lib/img/hy/${n}.svg`;
  const cap = { font: SA, size: 12, weight: 500, letterSpacing: .2, transform: "uppercase" }, body = { font: LO, size: 16, lineHeight: 1.6 };
  const swing = (amp, dur) => ({ loop: { type: "sway", amp, dur, origin: "50% 0%" } });
  const btn = { font: SA, size: 14.5, weight: 600, color: DEEP, bg: "linear-gradient(120deg,#d9a857,#f7dd9c 50%,#d9a857)", radius: 6 };
  const OCT = "M18 0H82L100 15V85L82 100H18L0 85V15Z";
  const red = (id, h) => sh(id + "-bg", id, 0, 0, 430, h, { fill: `linear-gradient(180deg,${RED},${DEEP})` }, { name: "Nền đỏ", z: 0 });
  const H2 = (sec, y, t, c) => [dc(sec + "-hy", sec, V("song-hy"), 188, y, 54, 45, { name: "Chữ song hỷ", z: 5, ...A("zoom-in") }), tx(sec + "-t", sec, 30, y + 54, 370, 46, t, { size: 30, color: c }, { z: 5, ...A("fade-up", .1) })];
  const lant = (id, sec, x, y, w, d, ex) => dc(id, sec, S("lantern"), x, y, w, w * 1.9, Object.assign({ name: "Đèn lồng", z: 7, eager: sec === "cover", anim: swing(3, d) }, ex), {});

  const design = {
    schema: 1, width: 430,
    page: { tex: "van-giay",
      fonts: "family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Lora:ital,wght@0,400;0,500;1,400&family=Cormorant+Garamond:wght@500&family=Dancing+Script:wght@600&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { color: CREAM },
      theme: { outer: DEEP, bg: CREAM, bg2: "#f5e2c2", ink: INK, soft: "#a57a55", accent: RED, "accent-ink": "#fff", hl: "#f8e3cf", gold: "#c8923f", petals: "#c51f2d,#e2565a,#f2a29c", confetti: "#eac47c,#c51f2d,#fbe7ae", line: "#ead3a8", block: "#fffaf0", "block-ink": INK, serif: PF, sans: SA },
      opening: { type: "stage", hold: 100 }, ambient: { type: "petals" }, gallery: "coverflow",
      css: `
.cv-cal{text-align:center}.cv-calh{margin:0 0 8px;font:600 18px ${PF};color:${RED}}.cv-cal .grid{grid-template-columns:repeat(7,1fr);gap:6px 0;font:400 13.5px ${SA};color:${INK}}.cv-cal .grid .h{font-size:11px;color:#b98a55}
.cv-cal .grid .wd{color:#fff!important;font-weight:700;position:relative;z-index:0}.cv-cal .grid .wd svg{display:none}.cv-cal .grid .wd::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:31px;height:31px;transform:translate(-50%,-50%);background:${RED};border-radius:50%;box-shadow:0 0 0 2px #fbf0dc,0 0 0 3px #c8923f}
.cv-count .count{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:auto}.cv-count .count>*{background:${DEEP};border:1px solid #c8923f;border-radius:50%;aspect-ratio:1;display:grid;place-content:center;text-align:center;padding:0;box-shadow:none}.cv-count .count b{display:block;font:600 24px/1 ${PF};color:${GOLD}}.cv-count .count span{font:400 11px ${SA};color:#e8c9a0}
.cv-sched{position:relative}.cv-sched .row{padding:0 0 26px;font:500 17px ${LO};color:${INK}}.cv-sched .row b{width:96px;text-align:right;font:600 20px ${PF};color:${RED}}.cv-sched .row i{width:16px;height:16px;margin:0 22px;border-radius:50%;background:radial-gradient(circle,${CREAM} 0 3px,#c8923f 3.5px);flex:none;position:relative}.cv-sched .row:not(:last-child) i::after{content:"";position:absolute;left:7.5px;top:18px;width:1px;height:33px;background:#c8923f}
.cv-map{border-radius:10px}.hy-rim{width:100%;height:100%}`
    },
    cover: { bg: { image: S("bg"), size: "cover", position: "center", color: DEEP }, h: 932 },
    sections: [
      { id: "s-hero", name: "Cổng hỷ", type: "free", h: 1000, bg: { image: S("bg"), size: "cover", position: "center top", color: DEEP } }, { id: "s-note", name: "Báo hỷ + hai họ", type: "free", h: 700 },
      { id: "s-time", name: "Ngày lành", type: "free", h: 860, bg: { image: S("bg"), size: "cover", color: DEEP } }, { id: "s-album", name: "Ảnh cưới", type: "free", h: 1230 }, { id: "s-venue", name: "Nơi đãi tiệc", type: "free", h: 860, bg: { image: S("bg"), size: "cover", color: DEEP } },
      { id: "s-plan", name: "Trình tự", type: "free", h: 540 }, { id: "s-rsvp", name: "Xác nhận", type: "free", h: 470 }, { id: "s-gift", name: "Hộp hỷ", type: "free", h: 540 }, { id: "s-end", name: "Cảm tạ", type: "free", h: 780, bg: { image: S("bg"), size: "cover", color: DEEP } }
    ],
    layers: [
      /* ===== cổng tròn mở ===== */
      im("c-ph", "cover", "photo.cover", 32, 244, 366, 366, { radius: 183, crop: { fx: 50, fy: 6 } }, { z: 1, eager: true }),
      dc("c-dl", "cover", V("canh-cua"), 28, 238, 187, 373, { name: "Cánh cửa trái", z: 3, eager: true, anim: { open: { x: -190, t: 1.8, d: .55, o: 0, od: 1.35, to: .5 } } }, { fit: "fill" }), dc("c-dr", "cover", V("canh-cua"), 214, 238, 187, 373, { name: "Cánh cửa phải", z: 3, eager: true, cls: "hy-r", anim: { open: { x: 190, t: 1.8, d: .55, o: 0, od: 1.35, to: .5 } } }, { fit: "fill" }),
      dc("c-g", "cover", S("gate"), 10.5, 212, 414, 417, { name: "Cổng tròn sơn mài", z: 5, eager: true, anim: { open: { s: 1.03, t: 2.4, d: .4, o: 1 } } }),
      dc("c-pl", "cover", S("plum"), -20, -16, 330, 220, { name: "Cành mai", z: 6, eager: true, anim: Object.assign(swing(1, 7), { open: { y: -14, t: 2, o: 1 } }) }), lant("c-l1", "cover", 316, -14, 100, 5), lant("c-l2", "cover", 18, -40, 72, 6, { z: 5 }),
      dc("c-pe", "cover", S("peony"), 190, 610, 270, 270, { name: "Mẫu đơn phải", z: 7, eager: true, anim: { open: { y: 16, s: 1.04, t: 2, o: 1 } } }), dc("c-pe2", "cover", S("peony"), -50, 690, 230, 230, { name: "Mẫu đơn trái", z: 6, flipX: true, eager: true, anim: { open: { y: 16, s: 1.04, t: 2, o: 1 } } }),
      tx("c-k", "cover", 40, 640, 220, 26, "Trăm năm tình viên mãn", Object.assign({}, cap, { size: 11, align: "left" }), { z: 8, anim: { open: { o: 0, t: .4 } } }),
      Object.assign(wd("c-open", "cover", 118, 760, 194, 50, Object.assign({ kind: "open", label: "Mở cổng hỷ" }, btn), { name: "Nút Mở cổng hỷ" }), { z: 9, anim: { open: { o: 0, s: .9, t: .4 } } }),

      /* ===== cổng hỷ (tiếp nối màn mở) ===== */
      im("h-ph", "s-hero", "photo.cover", 32, 152, 366, 366, { radius: 183, crop: { fx: 50, fy: 6 } }, { z: 2, eager: true }), dc("h-g", "s-hero", S("gate"), 10.5, 120, 414, 417, { name: "Cổng tròn sơn mài", z: 3, eager: true }), dc("h-pl", "s-hero", S("plum"), -20, -16, 330, 220, { name: "Cành mai", z: 4, eager: true, anim: swing(1, 7) }),
      lant("h-l1", "s-hero", 316, -14, 100, 5), lant("h-l2", "s-hero", 18, -40, 72, 6, { z: 5 }), dc("h-pe", "s-hero", S("peony"), 230, 390, 230, 230, { name: "Mẫu đơn", z: 6, ...A("zoom-in", .2) }),
      tx("h-k", "s-hero", 40, 566, 260, 22, "Trân trọng kính mời", Object.assign({}, cap, { align: "left" }), { z: 7, ...A("fade") }), bd("h-gu", "s-hero", "guestName", 40, 590, 260, 40, { size: 25, italic: true, align: "left", color: "#fbe7ae" }, { z: 7, ...A("write", .1, 1.3) }),
      bd("h-n1", "s-hero", "first.short", 20, 656, 390, 74, { size: 54, weight: 500 }, { z: 7, ...A("converge", .1, 1.8) }), dc("h-hy", "s-hero", V("song-hy"), 184, 738, 62, 52, { name: "Song hỷ", z: 7, anim: { in: { type: "zoom-in", delay: .4, dur: 1 }, loop: { type: "shine", dur: 5 } } }), bd("h-n2", "s-hero", "second.short", 20, 798, 390, 74, { size: 54, weight: 500 }, { z: 7, ...A("converge", .4, 1.8) }),
      bd("h-d", "s-hero", "date.dmy", 90, 884, 250, 32, { font: LO, size: 20, letterSpacing: .1, color: "#fbe7ae" }, { z: 7, ...A("fade", .5) }), dc("h-m", "s-hero", V("may-kem"), 0, 931, 430, 70, { name: "Dải mây kem", z: 8 }),

      /* ===== báo hỷ ===== */
      ...H2("s-note", 34, "Báo hỷ", RED), bd("n-t", "s-note", "coverNote", 46, 152, 338, 130, Object.assign({}, body, { color: INK, italic: true }), { z: 4, ...A("fade-up") }),
      dc("n-fr", "s-note", V("khung-ngang"), 20, 306, 390, 320, { name: "Khung bát giác", z: 2, ...A("zoom-in", 0, 1.1) }), sh("n-v", "s-note", 214.5, 366, 1, 190, { fill: "#d6a552" }, { name: "Vạch giữa", z: 3 }),
      ...[["groom", "Nhà trai", 72], ["bride", "Nhà gái", 222]].flatMap(([k, t, x]) => [tx("n-l" + k, "s-note", x, 372, 136, 20, t, Object.assign({}, cap, { color: "#b27b2f", size: 11 }), { z: 4, ...A("fade", .2) }), bd("n-f" + k, "s-note", k + ".father", x, 402, 136, 44, { size: 15, color: INK, lineHeight: 1.25 }, { z: 4, ...A("fade", .25) }), bd("n-m" + k, "s-note", k + ".mother", x, 448, 136, 44, { size: 15, color: INK, lineHeight: 1.25 }, { z: 4, ...A("fade", .3) }), bd("n-a" + k, "s-note", k + ".addr", x, 498, 136, 54, { font: LO, size: 12.5, italic: true, color: "#8d5a45", lineHeight: 1.35 }, { z: 4, ...A("fade", .35) })]),
      dc("n-pe", "s-note", S("peony"), 290, 530, 180, 180, { name: "Mẫu đơn góc", z: 5, ...A("zoom-in", .3) }),

      /* ===== ngày lành ===== */
      dc("t-m", "s-time", V("may-kem"), 0, -1, 430, 70, { name: "Mây trên", z: 3, flipY: true }), ...H2("s-time", 92, "Ngày lành tháng tốt", GOLD),
      sh("t-o", "s-time", 38, 222, 354, 354, { fill: CREAM, radius: 177, stroke: "#c8923f", strokeWidth: 2 }, { name: "Vầng trăng", z: 2, ...A("zoom-in", 0, 1.2) }), sh("t-o2", "s-time", 47, 231, 336, 336, { fill: "transparent", radius: 168, stroke: "rgba(200,146,63,.55)", strokeWidth: 1 }, { name: "Viền trong", z: 3 }), wd("t-c", "s-time", 95, 270, 240, 264, { kind: "calendar" }, { name: "Lịch tháng", z: 4, ...A("fade", .4) }),
      lant("t-l", "s-time", 352, 150, 64, 5, { z: 6 }), bd("t-h", "s-time", "date.time", 115, 600, 200, 52, { size: 40 }, { z: 4, ...A("fade-up") }), bd("t-w", "s-time", "date.full", 40, 652, 350, 26, { font: LO, size: 17, color: "#f6dfb8" }, { z: 4, ...A("fade-up", .1) }), bd("t-u", "s-time", "date.lunar", 40, 680, 350, 24, { font: LO, size: 14, italic: true, color: "#dcb98a" }, { z: 4, ...A("fade-up", .15) }),
      dc("t-m2", "s-time", V("may-kem"), 0, 791, 430, 70, { name: "Mây dưới", z: 8 }),

      /* ===== ảnh cưới ===== */
      ...H2("s-album", 30, "Duyên lành", RED), im("a-1", "s-album", "album.0", 64, 156, 302, 366, { mask: OCT, crop: { fx: 50, fy: 12 } }, { z: 3, ...A("settle") }), dc("a-1k", "s-album", V("khung"), 55, 146, 320, 384, { name: "Khung bát giác", z: 4, ...A("fade", .3) }),
      im("a-2", "s-album", "album.1", 18, 556, 226, 226, { radius: 113, border: "4px solid #d6a552", crop: { fx: 50, fy: 12 } }, { z: 4, ...A("slide-left", 0, 1.2) }), im("a-3", "s-album", "album.2", 196, 700, 216, 216, { radius: 108, border: "4px solid #d6a552", crop: { fx: 50, fy: 12 } }, { z: 5, ...A("slide-right", .15, 1.2) }),
      tx("a-q", "s-album", 262, 576, 150, 100, "Hữu duyên<br>thiên lý<br>năng tương ngộ", { font: '"Dancing Script",cursive', size: 23, color: RED, lineHeight: 1.35 }, { z: 5, ...A("fade", .4) }), dc("a-pe", "s-album", S("peony"), -40, 776, 230, 230, { name: "Mẫu đơn", z: 6, flipX: true, ...A("zoom-in", .2) }),
      im("a-4", "s-album", "album.3", 18, 960, 192, 226, { mask: OCT, crop: { fx: 50, fy: 12 } }, { z: 4, ...A("fade-up") }), im("a-5", "s-album", "album.4", 220, 960, 192, 226, { mask: OCT, crop: { fx: 50, fy: 12 } }, { z: 4, ...A("fade-up", .15) }),

      /* ===== nơi đãi tiệc ===== */
      dc("v-m", "s-venue", V("may-kem"), 0, -1, 430, 70, { name: "Mây trên", z: 3, flipY: true }), ...H2("s-venue", 92, "Nơi đãi tiệc", GOLD), bd("v-n", "s-venue", "venue", 40, 212, 350, 60, { size: 24, color: "#fbe7ae" }, { z: 4, ...A("fade-up") }), bd("v-a", "s-venue", "address", 40, 274, 350, 26, { font: LO, size: 15.5, color: "#e8c9a0" }, { z: 4, ...A("fade-up", .1) }),
      sh("v-b", "s-venue", 22, 322, 386, 226, { fill: "transparent", stroke: "#c8923f", strokeWidth: 1.5, radius: 14 }, { name: "Viền bản đồ", z: 3 }), wd("v-map", "s-venue", 30, 330, 370, 210, { kind: "map" }, { name: "Bản đồ", z: 4 }), tx("v-k", "s-venue", 40, 584, 350, 22, "Cùng đếm tới ngày vui", cap, { z: 4 }), wd("v-cd", "s-venue", 38, 618, 354, 80, { kind: "countdown" }, { name: "Đếm ngược", z: 4, ...A("fade-up") }), dc("v-m2", "s-venue", V("may-kem"), 0, 791, 430, 70, { name: "Mây dưới", z: 8 }),

      /* ===== trình tự ===== */
      ...H2("s-plan", 26, "Trình tự buổi lễ", RED), wd("p-s", "s-plan", 24, 156, 380, 330, { kind: "schedule" }, { name: "Lịch trình", z: 4, ...A("fade-up") }), dc("p-pl", "s-plan", S("plum"), 300, 20, 200, 134, { name: "Cành mai", z: 2, flipX: true, opacity: .9, ...A("fade", .3) }),

      /* ===== xác nhận ===== */
      sh("r-c", "s-rsvp", 28, 20, 374, 410, { fill: `linear-gradient(180deg,${RED},${DEEP})`, radius: 16 }, { name: "Tấm sơn son", z: 2, ...A("fade-up", 0, 1.1) }), sh("r-c2", "s-rsvp", 38, 30, 354, 390, { fill: "transparent", stroke: "#c8923f", strokeWidth: 1.2, radius: 10 }, { name: "Viền vàng", z: 3 }), tx("r-t", "s-rsvp", 60, 70, 310, 84, "Kính mong<br>được đón tiếp", { size: 30, lineHeight: 1.3 }, { z: 4 }), tx("r-b", "s-rsvp", 66, 168, 298, 78, "Xin báo tin để hai họ chuẩn bị bàn tiệc tươm tất, đón bạn chu đáo.", Object.assign({}, body, { color: "#f0d5b0" }), { z: 4 }),
      wd("r-1", "s-rsvp", 85, 268, 260, 50, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn), { z: 5 }), wd("r-2", "s-rsvp", 85, 332, 260, 46, Object.assign({ kind: "button", action: "wishM", label: "Gửi lời chúc" }, btn, { color: GOLD, bg: "transparent", border: "1px solid #c8923f" }), { z: 5 }),

      /* ===== hộp hỷ ===== */
      ...H2("s-gift", 16, "Hộp hỷ", RED), Object.assign(wd("g-b", "s-gift", 70, 130, 290, 310, { kind: "giftbox", closed: S("box-closed"), open: S("box-open") }, { name: "Hộp quà bấm mở", z: 4 }), A("fade-up", 0, 1.1)), tx("g-h", "s-gift", 60, 452, 310, 50, "Chạm vào hộp để mở. Tấm lòng của bạn là lộc quý nhất.", Object.assign({}, body, { size: 15, color: "#8d5a45", lineHeight: 1.45 }), { z: 4 }),

      /* ===== cảm tạ ===== */
      dc("e-m", "s-end", V("may-kem"), 0, -1, 430, 70, { name: "Mây trên", z: 3, flipY: true }), im("e-p", "s-end", "photo.foot", 64, 100, 302, 366, { mask: OCT, crop: { fx: 50, fy: 25 } }, { z: 3, ...A("settle") }), dc("e-pk", "s-end", V("khung"), 55, 90, 320, 384, { name: "Khung bát giác", z: 4 }), lant("e-l", "s-end", 6, 50, 70, 5), lant("e-l2", "s-end", 356, 50, 70, 6),
      tx("e-t", "s-end", 40, 510, 350, 56, "Cảm tạ", { size: 42 }, { z: 5, ...A("converge", 0, 1.6) }), bd("e-b", "s-end", "thanks", 60, 572, 310, 76, Object.assign({}, body, { color: "#f0d5b0" }), { z: 5, ...A("fade", .3) }), dc("e-pe", "s-end", S("peony"), 240, 590, 230, 230, { name: "Mẫu đơn phải", z: 5, ...A("zoom-in", .2) }), dc("e-pe2", "s-end", S("peony"), -50, 610, 210, 210, { name: "Mẫu đơn trái", z: 5, flipX: true, ...A("zoom-in", .3) })
    ]
  };
  design.layers.find(L => L.id === "c-dr").flipX = true;
  TX.addCanvas({ id: "song-hy", name: "Song Hỷ", desc: "Cổng tròn sơn mài mở ra ảnh cưới, đèn lồng đung đưa, mẫu đơn đỏ, dải mây vàng.", tags: ["Á Đông", "Đỏ đô", "Truyền thống", "Sang trọng"], color: "Đỏ", badge: "Mới", added: "2026-12-25", demo: ["hy-1", "hy-3", "hy-2", "hy-5", "hy-4", "hy-1", "hy-3", "hy-5", "hy-1", "hy-1", "hy-2", "hy-5"].map(n => `assets/demo/${n}.webp`) }, design);
})();
