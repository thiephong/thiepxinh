/* Mẫu CANVAS "Dạ Kim" — Art Deco đêm xanh và ánh kim. Hoạ tiết tự vẽ: tools/ve-da-kim.py. Nghiên cứu: research/thu-vien (Đêm Vàng). */
(function () {
  const GOLD = "#e8c988", CREAM = "#fbf3e0", INK = "#1a2334", PF = '"Playfair Display",Georgia,serif', JO = '"Josefin Sans",system-ui,sans-serif', GV = '"Great Vibes",cursive';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(GOLD, PF), S = n => `assets/lib/img/da-kim/${n}.svg`;
  const cap = { font: JO, size: 13, letterSpacing: .22, transform: "uppercase" }, body = { font: PF, size: 15.5, color: "#efe3c8", lineHeight: 1.7 };
  const NOTCH = "M9 0H91Q91 7 100 7V93Q91 93 91 100H9Q9 93 0 93V7Q9 7 9 0Z", ARCH = "M0 100V26C0 9 21 0 50 0S100 9 100 26V100Z";
  const H2 = (id, sec, y, html) => [tx(id, sec, 30, y, 370, 40, html, { size: 27, letterSpacing: .04 }, { z: 6, ...A("fade-up") }), dc(id + "o", sec, S("ngan"), 95, y + 44, 240, 32, { name: "Hoạ tiết ngăn", z: 6, ...A("zoom-in", .2) })];
  const pic = (id, bind, x, y, w, h, a, d, k = "khung-nho") => [im(id, "s-album", bind, x + 9, y + 9, w - 18, h - 18, { mask: NOTCH, crop: { fx: 50, fy: 12 } }, { z: 4, ...A(a, d, 1.2) }), dc(id + "k", "s-album", S(k), x, y, w, h, { name: "Khung vàng", z: 5, ...A(a, d, 1.2) }, { fit: "fill" })];
  const btn = { font: JO, size: 14, weight: 600, letterSpacing: .16, color: INK, bg: "linear-gradient(120deg,#c99a4b,#fbeec2 45%,#c99a4b)", radius: 2 };

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400&family=Josefin+Sans:wght@400;600&family=Great+Vibes&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { image: S("nen"), size: "80px 80px", repeat: "repeat", color: "#0a1524" },
      theme: { outer: "#060d18", bg: "#0a1524", bg2: "#101e33", ink: INK, soft: "#8a7b5c", accent: "#b98a3c", "accent-ink": "#fff", hl: "#f6ead0", gold: "#c99a4b", petals: "#f6e2a8,#c99a4b,#fbeec2", confetti: "#f6e2a8,#c99a4b,#fff4d6,#e8c988", line: "#e3d3ac", block: CREAM, "block-ink": INK, serif: PF, sans: '"Be Vietnam Pro",system-ui,sans-serif' },
      opening: { type: "stage", hold: 150 }, ambient: { type: "sparkle" }, gallery: "coverflow",
      css: `.modal .sheet{background:${CREAM}}
.camon{--ink:${CREAM}}
.cv-count .count{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:auto}.cv-count .count>*{padding:9px 0;text-align:center;background:none;border:1px solid rgba(232,201,136,.6);color:${GOLD};border-radius:0;box-shadow:none}.cv-count .count b{display:block;font:600 23px ${PF}}.cv-count .count span{font:400 11.5px ${JO};letter-spacing:.1em}.cv-count .count b,.cv-count .count small,.cv-count .count span{color:${GOLD}}
.cv-cal{text-align:center;color:${INK}}.cv-calh{margin:0 0 14px;font:600 20px ${PF};color:#8a5f1f}.cv-cal .grid{grid-template-columns:repeat(7,1fr);gap:9px 0;font:400 14.5px ${JO}}.cv-cal .grid .h{font-size:12px;color:#a78b57}.cv-cal .grid .wd{color:#fff!important;font-weight:600;position:relative;z-index:0}.cv-cal .grid .wd svg{display:none}.cv-cal .grid .wd::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:30px;height:30px;background:linear-gradient(135deg,#d7aa58,#8a5f1f);transform:translate(-50%,-54%) rotate(45deg)}
.cv-sched .row{padding:0 0 30px;font:500 17px ${PF};color:#efe3c8}.cv-sched .row b{width:112px;text-align:right;color:${GOLD};font-size:21px}.cv-sched .row i{width:13px;height:13px;margin:0 24px;transform:rotate(45deg);background:#0a1524;border:2px solid ${GOLD};flex:none;position:relative}.cv-sched .row:not(:last-child) i::after{content:"";position:absolute;left:50%;top:50%;width:1px;height:70px;background:#c99a4b;transform-origin:0 0;transform:rotate(-45deg) translateY(10px)}
.cv-map,.cv-map .map{border-radius:0}`
    },
    cover: { bg: { color: "#0a1524" }, h: 932 },
    sections: [
      { id: "s-hero", name: "Mở màn", type: "free", h: 1010 }, { id: "s-note", name: "Lời ngỏ + hai nhà", type: "free", h: 640 },
      { id: "s-album", name: "Khoảnh khắc", type: "free", h: 1290 }, { id: "s-time", name: "Đêm tiệc", type: "free", h: 1010 },
      { id: "s-plan", name: "Chương trình", type: "free", h: 500 }, { id: "s-rsvp", name: "Xác nhận", type: "free", h: 420 },
      { id: "s-gift", name: "Mừng cưới", type: "free", h: 330 }, { id: "s-end", name: "Hạ màn", type: "free", h: 800 }
    ],
    layers: [
      /* ===== cửa dạ tiệc ===== */
      dc("c-ray", "cover", S("tia"), 0, 0, 430, 932, { name: "Tia sáng", z: 1, eager: true, anim: { pre: { o: 0, s: .6, org: "50% 66%" }, open: { o: 1, s: 1.15, t: 1.8, d: .5 } } }),
      bd("c-n1", "cover", "first.short", 15, 330, 400, 60, { size: 42, transform: "uppercase" }, { z: 2, anim: { pre: { o: 0, y: 26 }, open: { t: 1, d: 1.1 } } }),
      tx("c-am", "cover", 165, 392, 100, 50, "&amp;", { font: GV, size: 40 }, { z: 2, anim: { pre: { o: 0, s: .4 }, open: { t: .9, d: 1.35 } } }),
      bd("c-n2", "cover", "second.short", 15, 446, 400, 60, { size: 42, transform: "uppercase" }, { z: 2, anim: { pre: { o: 0, y: 26 }, open: { t: 1, d: 1.55 } } }),
      dc("c-l", "cover", S("canh-cua"), 0, 0, 215.5, 932, { name: "Cánh cửa trái", z: 4, eager: true, anim: { open: { x: -222, t: 1.9, d: .55, o: 1 } } }, { fit: "fill" }),
      dc("c-r", "cover", S("canh-cua"), 214.5, 0, 215.5, 932, { name: "Cánh cửa phải", z: 4, flipX: true, eager: true, anim: { open: { x: 222, t: 1.9, d: .55, o: 1 } } }, { fit: "fill" }),
      dc("c-m", "cover", S("huy-hieu"), 145, 330, 140, 140, { name: "Huy hiệu", z: 6, eager: true, anim: { open: { r: 180, s: .2, o: 0, t: .7, od: .3 } } }),
      tx("c-mt", "cover", 145, 372, 140, 56, "囍", { font: 'serif', size: 46 }, { z: 7, anim: { open: { r: 180, s: .2, o: 0, t: .7, od: .3 } } }),
      tx("c-k", "cover", 95, 652, 240, 50, "Dạ tiệc<br>thành hôn", Object.assign({}, cap, { size: 14, lineHeight: 1.6 }), { z: 7, anim: { open: { o: 0, t: .4 } } }),
      Object.assign(wd("c-open", "cover", 115, 716, 200, 48, Object.assign({ kind: "open", label: "Mở cửa" }, btn), { name: "Nút Mở cửa" }), { z: 8, anim: { open: { o: 0, s: .9, t: .4 } } }),

      /* ===== mở màn ===== */
      dc("h-fan", "s-hero", S("quat"), 90, 18, 250, 125, { name: "Quạt vàng", z: 2, ...A("fade-down") }),
      tx("h-k", "s-hero", 40, 150, 350, 24, "Trân trọng kính mời", cap, { z: 3, ...A("fade", .2) }),
      dc("h-pl", "s-hero", S("bien"), 75, 180, 280, 60, { name: "Tấm biển", z: 3, ...A("zoom-in", .25) }),
      bd("h-g", "s-hero", "guestName", 95, 190, 240, 40, { size: 20, color: INK }, { z: 4, ...A("fade", .4) }),
      im("h-p", "s-hero", "photo.cover", 97, 306, 236, 488, { mask: ARCH }, { z: 3, eager: true, ...A("fade", .2, 1.4) }),
      Object.assign(dc("h-gate", "s-hero", S("cong"), 0, 252, 430, 560, { name: "Cổng vàng", z: 5, eager: true }), { anim: { in: { type: "fade-in", dur: 1.4 }, loop: { type: "shine", dur: 6 } } }),
      bd("h-n1", "s-hero", "first.short", 15, 826, 400, 52, { size: 37, transform: "uppercase" }, { z: 6, ...A("converge", .1, 1.8) }),
      tx("h-a", "s-hero", 165, 872, 100, 40, "&amp;", { font: GV, size: 32 }, { z: 6, ...A("zoom-in", .5) }),
      bd("h-n2", "s-hero", "second.short", 15, 908, 400, 52, { size: 37, transform: "uppercase" }, { z: 6, ...A("converge", .4, 1.8) }),
      bd("h-d", "s-hero", "date.dmy", 90, 964, 250, 30, { font: JO, size: 19, letterSpacing: .12 }, { z: 6, ...A("fade", .6) }),

      /* ===== lời ngỏ, hai nhà ===== */
      dc("n-o", "s-note", S("ngan"), 80, 26, 270, 36, { name: "Hoạ tiết ngăn", z: 3, ...A("zoom-in") }),
      bd("n-t", "s-note", "coverNote", 45, 76, 340, 150, Object.assign({}, body, { italic: true }), { z: 3, ...A("fade-up", .1) }),
      dc("n-c1", "s-note", S("the-cao"), 18, 262, 190, 250, { name: "Thẻ nhà trai", z: 2, ...A("slide-left", 0, 1.1) }, { fit: "fill" }), dc("n-c2", "s-note", S("the-cao"), 222, 262, 190, 250, { name: "Thẻ nhà gái", z: 2, ...A("slide-right", 0, 1.1) }, { fit: "fill" }),
      ...[["groom", "Nhà trai", 28], ["bride", "Nhà gái", 232]].flatMap(([k, t, x]) => [
        tx("n-l" + k, "s-note", x, 292, 170, 22, t, Object.assign({}, cap, { color: "#9a6c26" }), { z: 4, ...A("fade", .3) }),
        bd("n-f" + k, "s-note", k + ".father", x, 326, 170, 40, { size: 14.5, color: INK }, { z: 4, ...A("fade", .35) }), bd("n-m" + k, "s-note", k + ".mother", x, 368, 170, 40, { size: 14.5, color: INK }, { z: 4, ...A("fade", .4) }),
        sh("n-v" + k, "s-note", x + 55, 414, 60, 1, { fill: "#c99a4b" }, { z: 4 }), bd("n-a" + k, "s-note", k + ".addr", x + 4, 424, 162, 56, { font: JO, size: 13, color: "#6d5d3f", lineHeight: 1.4 }, { z: 4, ...A("fade", .45) })]),
      bd("n-i", "s-note", "intro", 50, 546, 330, 60, Object.assign({}, body, { size: 16 }), { z: 3, ...A("fade-up") }),

      /* ===== khoảnh khắc ===== */
      ...H2("a-t", "s-album", 20, "Khoảnh khắc của đôi ta"),
      ...pic("a-1", "album.0", 45, 124, 340, 420, "settle", 0, "khung-anh"),
      ...pic("a-2", "album.1", 18, 576, 218, 280, "slide-left"), tx("a-c1", "s-album", 254, 640, 158, 130, "Có những đêm chỉ cần<br>một ánh nhìn<br>là đủ sáng.", Object.assign({}, body, { size: 15, italic: true, align: "left" }), { z: 4, ...A("fade", .3) }),
      ...pic("a-3", "album.2", 194, 808, 218, 280, "slide-right"), tx("a-c2", "s-album", 18, 912, 160, 110, "Và có một người<br>đáng để chờ<br>suốt cả đêm dài.", Object.assign({}, body, { size: 15, italic: true, align: "right" }), { z: 4, ...A("fade", .3) }),
      im("a-4", "s-album", "album.3", 32, 1124, 180, 124, { mask: NOTCH, crop: { fx: 50, fy: 7 } }, { z: 4, ...A("zoom-in") }), im("a-5", "s-album", "album.4", 218, 1124, 180, 124, { mask: NOTCH, crop: { fx: 50, fy: 7 } }, { z: 4, ...A("zoom-in", .15) }), dc("a-45", "s-album", S("khung-doi"), 20, 1108, 390, 156, { name: "Khung đôi", z: 5, ...A("fade", .2) }, { fit: "fill" }),

      /* ===== đêm tiệc ===== */
      ...H2("t-t", "s-time", 24, "Đêm tiệc của chúng tôi"),
      dc("t-c", "s-time", S("the-lon"), 20, 130, 390, 470, { name: "Thẻ kem", z: 2, ...A("fade-up", 0, 1.2) }, { fit: "fill" }),
      bd("t-d", "s-time", "date.full", 55, 160, 320, 26, { font: JO, size: 15, weight: 600, color: "#8a5f1f", letterSpacing: .04 }, { z: 4 }), bd("t-h", "s-time", "date.time", 115, 186, 200, 44, { size: 32, color: INK }, { z: 4 }), bd("t-l", "s-time", "date.lunar", 55, 230, 320, 22, { size: 13, italic: true, color: "#6d5d3f" }, { z: 4 }),
      wd("t-cal", "s-time", 62, 268, 306, 300, { kind: "calendar" }, { name: "Lịch tháng", z: 4 }),
      bd("t-v", "s-time", "venue", 40, 628, 350, 56, { size: 23 }, { z: 4, ...A("fade-up") }), bd("t-a", "s-time", "address", 50, 684, 330, 42, Object.assign({}, body, { size: 14.5, lineHeight: 1.4 }), { z: 4, ...A("fade-up", .1) }),
      wd("t-m", "s-time", 34, 744, 362, 150, { kind: "map" }, { name: "Bản đồ", z: 4 }), dc("t-mk", "s-time", S("khung-ngang"), 24, 732, 382, 174, { name: "Khung bản đồ", z: 3 }, { fit: "fill" }),
      wd("t-cd", "s-time", 45, 926, 340, 76, { kind: "countdown" }, { name: "Đếm ngược", z: 4 }),

      /* ===== chương trình ===== */
      ...H2("p-t", "s-plan", 20, "Chương trình"),
      wd("p-s", "s-plan", 10, 128, 410, 320, { kind: "schedule" }, { name: "Lịch trình", z: 3, ...A("fade-up") }),

      /* ===== xác nhận ===== */
      dc("r-c", "s-rsvp", S("the-rsvp"), 34, 20, 362, 370, { name: "Thẻ kem", z: 2, ...A("fade-up", 0, 1.1) }, { fit: "fill" }),
      tx("r-t", "s-rsvp", 70, 62, 290, 40, "Bạn sẽ đến chứ?", { size: 27, color: INK }, { z: 4 }), dc("r-o", "s-rsvp", S("ngan"), 115, 106, 200, 27, { name: "Hoạ tiết ngăn", z: 4 }),
      tx("r-b", "s-rsvp", 74, 148, 282, 74, "Cho chúng tôi biết để giữ cho bạn một chỗ ngồi đẹp nhất trong đêm nay.", { size: 15, color: "#5b4d33", lineHeight: 1.6 }, { z: 4 }),
      wd("r-1", "s-rsvp", 95, 246, 240, 46, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn), { z: 5 }), wd("r-2", "s-rsvp", 95, 306, 240, 42, { kind: "button", action: "wishM", label: "Gửi lời chúc", font: JO, size: 14, color: "#8a5f1f", bg: "transparent", border: "1px solid #c99a4b", radius: 2 }, { z: 5 }),

      /* ===== mừng cưới ===== */
      dc("g-c", "s-gift", S("the-ngang"), 16, 50, 398, 190, { name: "Vé mừng cưới", z: 2, ...A("flip", 0, 1.1) }, { fit: "fill" }),
      tx("g-t", "s-gift", 46, 78, 220, 34, "Mừng cưới", { size: 23, color: INK, align: "left" }, { z: 4 }), tx("g-b", "s-gift", 46, 114, 208, 90, "Sự có mặt của bạn là món quà lớn nhất. Nếu muốn gửi thêm lời chúc, hãy mở mã QR.", { size: 13.5, color: "#5b4d33", align: "left", lineHeight: 1.5 }, { z: 4 }),
      sh("g-v", "s-gift", 276, 74, 0, 142, { fill: "transparent", stroke: "#c99a4b", strokeWidth: 1.4, strokeStyle: "dashed" }, { z: 4 }),
      Object.assign(dc("g-m", "s-gift", S("huy-hieu"), 302, 72, 84, 84, { name: "Huy hiệu", z: 4 }), { anim: { loop: { type: "shine", dur: 4 } } }), tx("g-q", "s-gift", 302, 96, 84, 36, "QR", { font: JO, size: 22, weight: 600 }, { z: 5 }),
      wd("g-w", "s-gift", 290, 168, 108, 38, Object.assign({ kind: "button", action: "giftM", label: "Mở mã" }, btn, { size: 13 }), { z: 5 }),

      /* ===== hạ màn ===== */
      im("e-p", "s-end", "photo.foot", 0, 0, 430, 560, { mask: "fade-edges", crop: { fx: 50, fy: 28 } }, { z: 1, ...A("fade", 0, 1.6) }),
      dc("e-f", "s-end", S("quat"), 90, 470, 250, 125, { name: "Quạt vàng", z: 3, ...A("fade-up") }), tx("e-t", "s-end", 40, 596, 350, 60, "Cảm ơn bạn", { font: GV, size: 50 }, { z: 4, ...A("write", .2, 1.8) }),
      bd("e-b", "s-end", "thanks", 55, 662, 320, 62, Object.assign({}, body, { size: 14.5 }), { z: 4, ...A("fade", .3) }),
      bd("e-n1", "s-end", "first.short", 20, 734, 170, 30, { size: 18, align: "right" }, { z: 4 }), tx("e-a", "s-end", 190, 730, 50, 36, "&amp;", { font: GV, size: 26 }, { z: 4 }), bd("e-n2", "s-end", "second.short", 240, 734, 170, 30, { size: 18, align: "left" }, { z: 4 })
    ]
  };
  TX.addCanvas({ id: "da-kim", name: "Dạ Kim", desc: "Art Deco xanh đêm và vàng kim: cửa dạ tiệc mở ra, cổng vàng ôm ảnh cưới, thẻ góc khuyết.", tags: ["Sang trọng", "Vàng kim", "Xanh đêm", "Art Deco"], color: "Xanh đêm", badge: "Mới", added: "2026-12-25", demo: ["da-1", "da-2", "da-4", "da-3", "da-2", "da-1", "da-4", "da-3", "da-1", "da-1", "da-2", "da-4"].map(n => `assets/demo/${n}.webp`) }, design);
})();
