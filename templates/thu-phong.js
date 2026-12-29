/* Mẫu CANVAS "Thu Phong" — phong bì nâu phủ lá, gió thổi lá bay rồi thư mở. Lá nhiều lớp nét/mờ, giấy xé. Ảnh AI tạo riêng. Nghiên cứu: research/thu-vien (Autumn). */
(function () {
  const INK = "#5a2f1c", RUST = "#a63d1b", AMBER = "#c77a22", CREAM = "#fbf3e2", CG = '"Cormorant Garamond",Georgia,serif', LO = '"Lora",Georgia,serif', DS = '"Dancing Script",cursive', SA = '"Be Vietnam Pro",system-ui,sans-serif';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(INK, CG), S = n => `assets/lib/img/thu/${n}.webp`, XE = "assets/lib/img/thu/mask-xe.svg";
  const cap = { font: SA, size: 11.5, weight: 500, letterSpacing: .2, transform: "uppercase", color: AMBER }, body = { font: LO, size: 15.5, color: "#74503c", lineHeight: 1.6 };
  const sway = (amp, dur, org) => ({ loop: { type: "sway", amp, dur, origin: org || "50% 0%" } });
  const btn = { font: SA, size: 14, weight: 600, color: "#fff", bg: RUST, radius: 4 };
  const THROAT = "M0 41L2 41.5L38 66L46 60L49 52L60 47L71 49L73 57L62 65L98 41.5L100 41V101H0Z", HEX = "M50 0L96 24V76L50 100L4 76V24Z", LEAFY = "M20 0H100V72Q100 100 72 100H0V28Q0 0 20 0Z";
  const H2 = (sec, y, t, k) => [tx(sec + "-k", sec, 40, y, 350, 18, k, cap, { z: 6, ...A("fade") }), tx(sec + "-t", sec, 30, y + 20, 370, 50, t, { size: 36, weight: 600 }, { z: 6, ...A("fade-up", .1) })];
  const leaf = (id, sec, n, x, y, w, rot, ex, p) => dc(id, sec, S("leaf-" + n), x, y, w, w, Object.assign({ name: "Lá phong", rot }, ex), p);
  /* lá phủ phong bì, gió thổi bay ra ngoài theo hướng riêng */
  const L0 = [[1, 40, 330, 150, -20, -260, -520, -260], [2, 230, 310, 150, 24, 300, -480, 300], [3, 130, 400, 170, 8, 420, -260, 420], [4, 10, 480, 140, -40, -340, -180, -330], [5, 280, 500, 150, 60, 380, 260, 360], [6, 150, 560, 150, 130, -180, 520, -300], [2, 60, 590, 110, 160, -330, 300, 260], [1, 262, 420, 110, 80, 360, -80, 420], [4, 180, 330, 110, -90, 120, -620, 300]];

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Dancing+Script:wght@500;600&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { image: "lib:backgrounds/ivory-pearl-paper", size: "430px auto", repeat: "repeat", color: CREAM },
      theme: { outer: "#ecdcc0", bg: CREAM, bg2: "#f6e6cb", ink: INK, soft: "#a5815f", accent: RUST, "accent-ink": "#fff", hl: "#f7dfc3", gold: "#b98a45", petals: "#c8501f,#e08a2b,#e9b04a", confetti: "#c8501f,#e08a2b,#f2c66b,#7e2a12", line: "#e6cfa8", block: "#fffaf0", "block-ink": INK, serif: CG, sans: SA },
      opening: { type: "stage", hold: 200 }, ambient: { type: "fall", sprites: [1, 2, 3, 4].map(n => S("leaf-" + n)) }, gallery: "strip",
      css: `
.cv-cal{text-align:center}.cv-calh{margin:0 0 10px;font:600 22px ${CG};color:${RUST}}.cv-cal .grid{grid-template-columns:repeat(7,1fr);gap:9px 0;font:400 14px ${LO};color:${INK}}.cv-cal .grid .h{font:500 11px ${SA};color:#c19566}
.cv-cal .grid .wd{color:#fff!important;font-weight:600;position:relative;z-index:0}.cv-cal .grid .wd svg{display:none}.cv-cal .grid .wd::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:46px;height:46px;transform:translate(-50%,-52%) rotate(8deg);background:url('${S("leaf-1")}') center/contain no-repeat}
.cv-count .count{display:flex;justify-content:center;gap:26px;width:auto}.cv-count .count>*{background:none;border:0;padding:0;box-shadow:none;text-align:center}.cv-count .count b{display:block;font:600 34px/1 ${CG};color:${RUST}}.cv-count .count span{font:400 11.5px ${SA};color:#b08a63}
.cv-sched .row{padding:0 0 28px;font:500 16px ${LO};color:${INK}}.cv-sched .row b{width:80px;font:600 23px ${CG};color:${RUST}}.cv-sched .row i{width:26px;height:26px;margin-right:14px;background:url('${S("leaf-3")}') center/contain no-repeat;flex:none}
.cv-map{border-radius:4px}`
    },
    cover: { bg: { image: "lib:backgrounds/ivory-pearl-paper", size: "430px auto", repeat: "repeat", color: "#efe0c4" }, h: 932 },
    sections: [
      { id: "s-hero", name: "Bìa", type: "free", h: 1090 }, { id: "s-note", name: "Lời ngỏ + hai nhà", type: "free", h: 690 }, { id: "s-time", name: "Ngày cưới", type: "free", h: 890 },
      { id: "s-album", name: "Những mùa đi qua", type: "free", h: 1500 }, { id: "s-plan", name: "Lịch trình + nơi tiệc", type: "free", h: 960 }, { id: "s-rsvp", name: "Xác nhận", type: "free", h: 540 }, { id: "s-gift", name: "Mừng cưới", type: "free", h: 508 }, { id: "s-end", name: "Cảm ơn", type: "free", h: 860 }
    ],
    layers: [
      /* ===== gió thổi lá ===== */
      tx("c-k", "cover", 60, 146, 310, 20, "Mùa thu này, có một tin vui", cap, { z: 8, anim: { open: { o: 0, t: .4, d: 1.5 } } }), bd("c-n1", "cover", "first.short", 20, 172, 390, 50, { size: 42, weight: 600 }, { z: 8, anim: { open: { o: 0, t: .4, d: 1.5 } } }), bd("c-n2", "cover", "second.short", 20, 222, 390, 50, { size: 42, weight: 600, color: RUST }, { z: 8, anim: { open: { o: 0, t: .4, d: 1.55 } } }),
      dc("c-eo", "cover", S("env-open"), 45, 330, 340, 380, { name: "Phong bì mở (sau)", z: 2, eager: true, anim: { pre: { o: 0, s: 1.36, org: "50% 71.8%" }, open: { o: 1, s: 1, to: .4, od: 1.5, t: .9, d: 1.6, org: "50% 71.8%" } } }),
      im("c-ph", "cover", "photo.cover", 95, 440, 240, 210, { mask: XE, crop: { fx: 50, fy: 8 } }, { z: 3, eager: true, anim: { pre: { o: 0, y: 20 }, open: { y: -118, s: 1.1, o: 1, od: 1.9, to: .2, t: 1.5, d: 1.9 } } }),
      dc("c-ef", "cover", S("env-open"), 45, 330, 340, 380, { name: "Thân trước phong bì", z: 4, eager: true, anim: { pre: { o: 0, s: 1.36, org: "50% 71.8%" }, open: { o: 1, s: 1, to: .4, od: 1.5, t: .9, d: 1.6, org: "50% 71.8%" } } }, { mask: THROAT }),
      dc("c-ec", "cover", S("env-closed"), 45, 496, 340, 214, { name: "Phong bì đóng", z: 5, eager: true, anim: { pre: { s: 1.36 }, open: { o: 0, s: 1, to: .4, od: 1.5, t: .9, d: 1.6 } } }),
      ...L0.map(([n, x, y, w, r, dx, dy, dr], i) => leaf("c-lf" + i, "cover", n, x, y, w, r, { z: 6 + (i % 2), eager: true, anim: { open: { x: dx, y: dy, r: dr, rx: 160, o: 0, od: .55 + i * .07, to: .7, t: 1.5, d: i * .07 } } })),
      dc("c-b", "cover", S("branch-top"), -40, -24, 510, 170, { name: "Cành phong", z: 9, eager: true, anim: sway(.8, 6) }),
      dc("c-m1", "cover", "assets/lib/img/nhoe/la-do.webp", -150, 700, 330, 300, { name: "Lá nhoè trái", z: 9, eager: true, anim: { open: { x: -230, y: 150, o: 0, t: 1.4, to: 1 } } }), dc("c-m2", "cover", "assets/lib/img/nhoe/la-vang.webp", 290, 610, 270, 240, { name: "Lá nhoè phải", z: 9, eager: true, anim: { open: { x: 220, y: 60, o: 0, t: 1.4, to: 1 } } }),
      Object.assign(wd("c-open", "cover", 105, 786, 220, 52, { kind: "open", label: "Mở thư", font: LO, size: 17, color: "#fff", bg: RUST, radius: 999 }, { name: "Nút Mở thư" }), { z: 10, anim: { loop: { type: "float", amp: 4, dur: 3 }, open: { o: 0, t: .3 } } }),

      /* ===== bìa ===== */
      im("h-p", "s-hero", "photo.cover", 0, 60, 430, 580, { mask: XE, crop: { fx: 50, fy: 12 } }, { z: 2, eager: true, ...A("settle") }), dc("h-b", "s-hero", S("branch-top"), -40, -30, 510, 180, { name: "Cành phong trên", z: 6, eager: true, anim: sway(.8, 6) }),
      dc("h-c", "s-hero", S("corner"), -50, 470, 260, 260, { name: "Cụm lá trái", z: 5, ...A("zoom-in", .2) }), leaf("h-f1", "s-hero", 2, -70, 250, 190, -30, { z: 8, opacity: .92, anim: { parallax: -.12 } }, { blur: 5 }), leaf("h-f2", "s-hero", 5, 350, 400, 170, 40, { z: 8, opacity: .9, anim: { parallax: .1 } }, { blur: 4 }),
      tx("h-q", "s-hero", 238, 640, 180, 60, "Lá rơi đúng mùa,<br>mình gặp đúng người.", { font: DS, size: 19, color: RUST, lineHeight: 1.4, align: "right" }, { z: 7, ...A("write", .2, 1.6) }),
      bd("h-n1", "s-hero", "first.short", 20, 732, 390, 72, { size: 60, weight: 600 }, { z: 7, ...A("fade-up", .1, 1.1) }), tx("h-a", "s-hero", 165, 800, 100, 42, "&amp;", { font: DS, size: 34, color: AMBER }, { z: 7, ...A("zoom-in", .4) }), bd("h-n2", "s-hero", "second.short", 20, 842, 390, 72, { size: 60, weight: 600, color: RUST }, { z: 7, ...A("fade-up", .25, 1.1) }),
      bd("h-d", "s-hero", "date.dmy", 90, 926, 250, 32, { font: LO, size: 20, letterSpacing: .1 }, { z: 7, ...A("fade", .4) }), sh("h-l", "s-hero", 195, 976, 40, 1, { fill: AMBER }, { name: "Vạch", z: 7 }), tx("h-g1", "s-hero", 60, 992, 310, 20, "Thân mời", cap, { z: 7 }), bd("h-g", "s-hero", "guestName", 60, 1014, 310, 42, { size: 28, italic: true }, { z: 7, ...A("write", .2, 1.3) }),

      /* ===== lời ngỏ, hai nhà ===== */
      dc("n-p", "s-note", S("paper"), 14, 0, 402, 640, { name: "Giấy xé", z: 1, ...A("fade-up", 0, 1.2) }, { fit: "fill" }), dc("n-v1", "s-note", S("vine"), 26, 200, 70, 220, { name: "Nhánh vàng trái", z: 2, ...A("fade", .3) }), dc("n-v2", "s-note", S("vine"), 334, 200, 70, 220, { name: "Nhánh vàng phải", z: 2, flipX: true, ...A("fade", .3) }),
      bd("n-t", "s-note", "coverNote", 62, 52, 306, 150, Object.assign({}, body, { italic: true }), { z: 4, ...A("fade-up") }), bd("n-i", "s-note", "intro", 90, 220, 250, 60, { size: 20, weight: 600 }, { z: 4, ...A("fade-up", .1) }),
      ...[["groom", "Nhà trai"], ["bride", "Nhà gái"]].flatMap(([k, t], i) => { const y = 304 + i * 140; return [tx("n-l" + k, "s-note", 90, y, 250, 18, t, cap, { z: 4, ...A("fade") }), bd("n-f" + k, "s-note", k + ".father", 70, y + 24, 290, 28, { size: 20, weight: 600 }, { z: 4, ...A("fade", .08) }), bd("n-m" + k, "s-note", k + ".mother", 70, y + 52, 290, 28, { size: 20, weight: 600 }, { z: 4, ...A("fade", .14) }), bd("n-a" + k, "s-note", k + ".addr", 70, y + 82, 290, 24, Object.assign({}, body, { size: 13.5, lineHeight: 1.3 }), { z: 4, ...A("fade", .2) })]; }),
      dc("n-c", "s-note", S("corner"), 250, 490, 220, 220, { name: "Cụm lá phải", z: 5, flipX: true, ...A("zoom-in", .2) }), leaf("n-lf", "s-note", 4, 10, -30, 84, 20, { z: 5, ...A("fall") }),

      /* ===== ngày cưới ===== */
      ...H2("s-time", 20, "Hẹn một ngày thu", "Thời gian"), im("t-p", "s-time", "album.0", 40, 116, 350, 230, { mask: XE, crop: { fx: 50, fy: 7 } }, { z: 2, ...A("settle") }), leaf("t-l1", "s-time", 1, 330, 290, 100, 30, { z: 4, ...A("fall", .2) }), leaf("t-l2", "s-time", 3, 4, 100, 80, -30, { z: 4, ...A("fall", .3) }),
      bd("t-h", "s-time", "date.time", 115, 366, 200, 56, { size: 48, weight: 600, color: RUST }, { z: 5, ...A("fade-up") }), bd("t-w", "s-time", "date.full", 40, 422, 350, 26, { font: LO, size: 16.5 }, { z: 5, ...A("fade-up", .1) }), bd("t-u", "s-time", "date.lunar", 40, 450, 350, 24, Object.assign({}, body, { size: 14, italic: true }), { z: 5 }),
      wd("t-c", "s-time", 62, 494, 306, 290, { kind: "calendar" }, { name: "Lịch tháng", z: 5, ...A("fade", .2) }), wd("t-cd", "s-time", 30, 806, 370, 64, { kind: "countdown" }, { name: "Đếm ngược", z: 5 }),

      /* ===== những mùa đi qua: mỗi ảnh một dáng ===== */
      ...H2("s-album", 20, "Những mùa đi qua", "Khoảnh khắc"), im("a-1", "s-album", "album.1", 24, 124, 250, 330, { mask: "arch", crop: { fx: 50, fy: 12 } }, { z: 3, ...A("fade-up", 0, 1.2) }), tx("a-q1", "s-album", 290, 190, 124, 130, "Có những chiều chỉ đi bộ mà nhớ cả năm.", { font: DS, size: 21, color: RUST, lineHeight: 1.4, align: "left" }, { z: 4, ...A("fade", .4) }),
      im("a-2", "s-album", "album.2", 176, 372, 236, 270, { mask: HEX, crop: { fx: 50, fy: 12 } }, { z: 4, ...A("zoom-in", .15, 1.2) }), leaf("a-l1", "s-album", 2, 120, 420, 96, -20, { z: 6, ...A("fall", .4) }),
      im("a-3", "s-album", "album.3", 24, 664, 230, 300, { mask: LEAFY, crop: { fx: 50, fy: 12 } }, { z: 3, ...A("slide-left", 0, 1.2) }), im("a-4", "s-album", "album.4", 232, 780, 172, 206, { border: "9px solid #fffaf0", boxShadow: "0 12px 24px -10px rgba(90,47,28,.5)", crop: { fx: 50, fy: 12 } }, { z: 5, rot: 5, ...A("drop", .2, 1.1) }),
      im("a-5", "s-album", "photo.foot", 0, 1024, 430, 400, { mask: XE, crop: { fx: 50, fy: 12 } }, { z: 3, ...A("settle") }), dc("a-c", "s-album", S("corner"), -50, 1240, 250, 250, { name: "Cụm lá trái", z: 6, ...A("zoom-in", .2) }), leaf("a-l2", "s-album", 6, 320, 980, 110, 40, { z: 6, anim: { parallax: .08 } }, { blur: 2.5 }),

      /* ===== lịch trình, nơi tiệc ===== */
      ...H2("s-plan", 10, "Trong buổi chiều ấy", "Lịch trình"), wd("p-s", "s-plan", 62, 120, 330, 330, { kind: "schedule" }, { name: "Lịch trình", z: 4, ...A("fade-up") }), dc("p-v", "s-plan", S("vine"), 350, 130, 80, 270, { name: "Nhánh vàng", z: 2, flipX: true, ...A("fade", .2) }),
      dc("p-pp", "s-plan", S("paper"), 10, 470, 410, 460, { name: "Giấy xé", z: 1, ...A("fade-up", 0, 1.2) }, { fit: "fill" }), tx("p-k", "s-plan", 60, 512, 310, 18, "Nơi đãi tiệc", cap, { z: 4 }), bd("p-n", "s-plan", "venue", 50, 534, 330, 62, { size: 26, weight: 600, lineHeight: 1.15 }, { z: 4 }), bd("p-a", "s-plan", "address", 55, 598, 320, 26, body, { z: 4 }), wd("p-m", "s-plan", 46, 640, 338, 180, { kind: "map" }, { name: "Bản đồ", z: 4 }), wd("p-mb", "s-plan", 125, 838, 180, 44, Object.assign({ kind: "mapbtn", label: "Xem đường đi" }, btn), { z: 5 }), dc("p-c", "s-plan", S("corner"), 280, 800, 190, 190, { name: "Cụm lá phải", z: 3, flipX: true, ...A("zoom-in", .2) }),

      /* ===== xác nhận ===== */
      dc("r-p", "s-rsvp", S("paper"), 22, 10, 386, 470, { name: "Giấy xé", z: 1, ...A("fade-up", 0, 1.1) }, { fit: "fill" }), tx("r-t", "s-rsvp", 60, 72, 310, 50, "Bạn về dự nhé?", { size: 36, weight: 600 }, { z: 4 }), tx("r-b", "s-rsvp", 74, 132, 282, 80, "Mùa thu ngắn lắm. Nhắn chúng mình một câu để giữ chỗ cho bạn.", body, { z: 4 }), wd("r-1", "s-rsvp", 90, 234, 250, 50, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn), { z: 5 }), wd("r-2", "s-rsvp", 90, 298, 250, 46, Object.assign({ kind: "button", action: "wishM", label: "Gửi lời chúc" }, btn, { color: RUST, bg: "transparent", border: "1px solid #cf9a6b" }), { z: 5 }), dc("r-c", "s-rsvp", S("corner"), -40, 330, 200, 200, { name: "Cụm lá trái", z: 5, ...A("zoom-in", .2) }), leaf("r-l", "s-rsvp", 5, 340, -10, 90, 30, { z: 5, ...A("fall", .3) }),

      /* ===== mừng cưới ===== */
      ...H2("s-gift", 10, "Lá thư mừng", "Chạm để mở"), Object.assign(wd("g-b", "s-gift", 70, 116, 290, 360, { kind: "giftbox", closed: S("env-closed"), open: S("env-open") }, { name: "Phong bì bấm mở", z: 4 }), A("fade-up", 0, 1.1)), tx("g-h", "s-gift", 60, 96, 310, 50, "Lời chúc của bạn là món quà ấm nhất mùa này.", Object.assign({}, body, { size: 15 }), { z: 4 }),

      /* ===== cảm ơn ===== */
      dc("e-b", "s-end", S("branch-top"), -40, -10, 510, 180, { name: "Cành phong trên", z: 5, anim: sway(.8, 6) }), im("e-p", "s-end", "album.1", 30, 60, 370, 480, { mask: XE, crop: { fx: 50, fy: 15 } }, { z: 2, ...A("settle") }), tx("e-t", "s-end", 40, 560, 350, 66, "Cảm ơn bạn", { font: DS, size: 48, color: RUST, weight: 600 }, { z: 6, ...A("write", .1, 1.7) }), bd("e-x", "s-end", "thanks", 60, 632, 310, 76, body, { z: 6, ...A("fade", .3) }),
      dc("e-c1", "s-end", S("corner"), -50, 660, 240, 240, { name: "Cụm lá trái", z: 5, ...A("zoom-in", .2) }), dc("e-c2", "s-end", S("corner"), 240, 660, 240, 240, { name: "Cụm lá phải", z: 5, flipX: true, ...A("zoom-in", .3) })
    ]
  };
  TX.addCanvas({ id: "thu-phong", name: "Thu Phong", desc: "Gió thổi lá phong bay khỏi phong bì nâu, giấy xé, ảnh nhiều dáng, lá rơi suốt thiệp.", tags: ["Mùa thu", "Ấm áp", "Lá phong", "Nhiều ảnh"], color: "Cam", badge: "Mới", added: "2026-12-25", demo: ["thu-1", "thu-5", "thu-2", "thu-3", "thu-1", "thu-4", "thu-5", "thu-2", "thu-1", "thu-1", "thu-2", "thu-5"].map(n => `assets/demo/${n}.webp`) }, design);
})();
