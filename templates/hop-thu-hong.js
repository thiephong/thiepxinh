/* Mẫu CANVAS "Hộp Thư Hồng" — phong bì nhung mở ra một bàn vật dụng, chạm từng món để tới từng mục. Ảnh AI tạo riêng (research/dot-2/prompts.json). Nghiên cứu: research/thu-vien (Hồng Sương). */
(function () {
  const INK = "#5d3540", ROSE = "#a8606c", WINE = "#6d2638", GOLD = "#b08a4e", CREAM = "#fff6ef", PF = '"Playfair Display",Georgia,serif', CO = '"Cormorant Garamond",Georgia,serif', GV = '"Great Vibes",cursive', SA = '"Be Vietnam Pro",system-ui,sans-serif';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(INK, PF), S = n => `assets/lib/img/hong/${n}.webp`;
  const cap = { font: SA, size: 11.5, weight: 500, letterSpacing: .18, transform: "uppercase", color: ROSE }, body = { font: CO, size: 18, color: "#6f4a52", lineHeight: 1.45 };
  const link = (L, go, label) => Object.assign(L, { link: go, linkLabel: label });
  const H2 = (id, sec, y, t, k) => [tx(id + "k", sec, 40, y, 350, 18, k, cap, { z: 6, ...A("fade") }), tx(id, sec, 30, y + 18, 370, 64, t, { font: GV, size: 44 }, { z: 6, ...A("write", .1, 1.5) })];
  const btn = { font: SA, size: 14, weight: 600, color: "#fff", bg: "#a8606c", radius: 999 };
  const THROAT = "M0 42L3 42.5L26 60.5H72L98 42.5L100 42V101H0Z";      /* phần thân trước của phong bì mở */
  const pola = (id, sec, bind, x, y, w, rot, d, cls) => Object.assign(im(id, sec, bind, x, y, w, w * 1.2, { border: "9px solid #fffaf5", boxShadow: "0 12px 26px -10px rgba(90,40,50,.45)", crop: { fx: 50, fy: 15 } }, { rot, z: 4 }), A("drop", d, 1.1));

  const design = {
    schema: 1, width: 430,
    page: { tex: "van-giay",
      fonts: "family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Great+Vibes&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { color: "#fdf6f1" },
      theme: { outer: "#f0dedb", bg: "#fdf6f1", bg2: "#f8e6e3", ink: INK, soft: "#a07f85", accent: ROSE, "accent-ink": "#fff", hl: "#f9e4e2", gold: GOLD, petals: "#e9b9bf,#d9929d,#f6dcd9", confetti: "#d9929d,#b08a4e,#f3d6c4,#6d2638", line: "#ecd3d1", block: "#fffaf6", "block-ink": INK, serif: PF, sans: SA },
      opening: { type: "stage", hold: 200, cot: true }, gallery: "stack",
      css: `
.cv-cal{text-align:center}.cv-calh{margin:0 0 12px;font:500 19px ${PF};color:${WINE}}.cv-cal .grid{grid-template-columns:repeat(7,1fr);gap:9px 0;font:400 14px ${SA};color:${INK}}.cv-cal .grid .h{font-size:11px;color:#b98d93}
.cv-cal .grid .wd{color:#fff!important;font-weight:600;position:relative;z-index:0}.cv-cal .grid .wd svg{display:none}.cv-cal .grid .wd::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:32px;height:29px;transform:translate(-50%,-50%);background:${ROSE};clip-path:path("M16 29C5 20 0 14.5 0 8.6 0 3.8 3.7 0 8.2 0 11.2 0 14.2 1.7 16 4.4 17.8 1.7 20.8 0 23.8 0 28.3 0 32 3.8 32 8.6 32 14.5 27 20 16 29Z")}
.cv-count .count{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:auto}.cv-count .count>*{background:none;border:0;padding:0;box-shadow:none;text-align:center}.cv-count .count b{display:block;font:500 28px/1.1 ${PF};color:${WINE}}.cv-count .count span{font:400 11.5px ${SA};color:#b07f86}
.cv-sched .row{padding:14px 4px;border-bottom:1px solid #ecd3d1;font:500 18px ${CO}}.cv-sched .row b{width:96px;font:italic 400 21px ${PF};color:${ROSE}}.cv-sched .row i{display:none}.cv-sched .row:last-child{border:0}
.s-album h2{display:none}.s-album{padding:0}.g-stack{height:330px}.g-stack .gk{left:22%;width:56%}.cv-map{border-radius:12px}
.hh-ring{display:block;width:100%;height:100%;overflow:visible}.hh-hint{animation:hintP 2s ease-in-out infinite}.cv-cal .grid .h{color:#8a4a56!important}`
    },
    cover: { bg: { color: "#fdf6f1" }, h: 932 },
    sections: [
      { id: "s-hero", name: "Bàn vật dụng", type: "free", h: 1280 }, { id: "s-note", name: "Lời mời", type: "free", h: 520 }, { id: "s-family", name: "Hai gia đình", type: "free", h: 430 },
      { id: "s-time", name: "Thời gian + lịch", type: "free", h: 800 }, { id: "s-story", name: "Chuyện chúng mình", type: "free", h: 640 }, { id: "s-album", name: "Album", type: "flow", widgets: ["album"], pad: [0, 40] },
      { id: "s-plan", name: "Lịch trình", type: "free", h: 540 }, { id: "s-rsvp", name: "Xác nhận", type: "free", h: 560 }, { id: "s-gift", name: "Mừng cưới", type: "free", h: 478 }, { id: "s-end", name: "Cảm ơn", type: "free", h: 800 }
    ],
    layers: [
      /* ===== phong bì nằm giữa trang → mở → thẻ trồi lên → cả bộ trượt về đầu trang ===== */
      /* nền lụa → phong bì tràn hai mép → hoa thật ở góc → hoa nhoè tiền cảnh. Mở: cả bộ thu về đúng chỗ phong bì ở đầu trang */
      ...(() => {
        const HOA = "assets/lib/img/nhoe/mau-don-hong.webp", ve = (o, a) => Object.assign(o, { anim: a }), mo = { pre: { o: 0 }, open: { y: -58, s: .702, o: 1, t: 1.5, d: 1.15, od: .45, to: .35 } };
        return [
          ve(dc("c-lua", "cover", "assets/lib/img/backgrounds/romantic-pink-silk.webp", -420, -160, 1270, 1260, { name: "Nền lụa", z: 0, eager: true }, { fit: "cover" }), { open: { o: 0, t: 1.2, d: 1.75, to: 1.2 } }),
          ve(sh("c-sang", "cover", -420, -160, 1270, 1260, { fill: "radial-gradient(34% 26% at 46% 26%,rgba(255,248,243,.92),rgba(255,248,243,.5) 55%,transparent),radial-gradient(60% 60% at 50% 48%,transparent 50%,rgba(120,50,64,.3))" }, { name: "Ánh sáng", z: 1 }), { open: { o: 0, t: 1.2, d: 1.75, to: 1.2 } }),
          ve(tx("c-k", "cover", 60, 158, 310, 20, "Có một lá thư gửi bạn", Object.assign({}, cap, { color: "#8a4654" }), { z: 3 }), { open: { o: 0, t: .4 } }),
          ...["first", "second"].map((k, i) => ve(bd("c-n" + i, "cover", k + ".short", i ? 206 : 26, i ? 236 : 184, 198, 58, { font: GV, size: 45, color: WINE, align: i ? "left" : "right" }, { z: 3 }), { open: { o: 0, y: -16, t: .5, d: i * .08 } })),
          ve(tx("c-a", "cover", 190, 224, 50, 40, "&amp;", { font: GV, size: 34, color: "#a3773a" }, { z: 3 }), { open: { o: 0, t: .4 } }),
          ve(dc("c-eo", "cover", S("env-open"), -20, 77, 470, 548, { name: "Phong bì mở (sau)", z: 4, eager: true }, { bottom: 1 }), mo),
          ve(im("c-ph", "cover", "photo.cover", 80, 321, 270, 285, { border: "11px solid #fffaf5", boxShadow: "0 6px 16px rgba(90,40,50,.3)", crop: { fx: 50, fy: 8 } }, { z: 5, eager: true }), { pre: { o: 0, r: 0 }, open: { y: -231, s: .702, r: -4, o: 1, t: 1.8, d: .95, od: .72, to: .22 } }),
          ve(dc("c-ef", "cover", S("env-open"), -20, 77, 470, 548, { name: "Thân trước phong bì", z: 6, eager: true }, { mask: THROAT }), mo),
          ve(sh("c-bong", "cover", 0, 590, 430, 60, { fill: "radial-gradient(50% 50% at 50% 30%,rgba(90,30,44,.55),transparent)" }, { name: "Bóng phong bì", z: 2 }), { open: { o: 0, t: .5, d: .4 } }),
          ve(dc("c-ec", "cover", S("env-closed"), -20, 331, 470, 294, { name: "Phong bì đóng", z: 7, eager: true }), { open: { o: 0, s: 1.01, t: .5, d: .4, to: .45 } }),
          ve(dc("c-h1", "cover", S("cluster"), -46, -40, 268, 264, { name: "Hoa góc trên", z: 8, eager: true }), { open: { x: -210, y: -170, r: -14, o: 1, t: 1.6, d: .2 }, loop: { type: "sway", amp: 1.2, origin: "0% 0%", dur: 7 } }),
          ve(dc("c-h2", "cover", "assets/lib/img/flowers/blush-peony-pearl.webp", 236, 540, 262, 235, { name: "Hoa góc phong bì", z: 9, eager: true }), { open: { x: 240, y: 130, r: 12, o: 1, t: 1.6, d: .25 } }),
          ve(dc("c-m1", "cover", HOA, -190, 690, 400, 362, { name: "Hoa nhoè trái", z: 10, eager: true }), { open: { x: -240, y: 180, o: 1, t: 1.5, d: .15 } }),
          ve(dc("c-m2", "cover", HOA, 262, -120, 300, 272, { name: "Hoa nhoè phải", z: 10, flipX: true, eager: true }), { open: { x: 220, y: -190, o: 1, t: 1.5, d: .15 } }),
          ve(bd("c-g", "cover", "guest", 50, 832, 330, 52, { font: PF, size: 17, color: WINE, lineHeight: 1.35 }, { name: "Tên khách mời", z: 11 }), { open: { o: 0, t: .35 } }),
          Object.assign(wd("c-open", "cover", 95, 766, 240, 52, { kind: "open", label: "Mở thư", font: PF, size: 17, weight: 500, letterSpacing: .05, color: "#fff8f3", bg: "linear-gradient(180deg,#b06675,#8a3f52)", border: "1px solid rgba(255,236,226,.7)", radius: 999, shadow: "0 12px 24px -8px rgba(90,30,44,.55)" }, { name: "Nút Mở thư" }), { z: 11, anim: { loop: { type: "float", amp: 4, dur: 3 }, open: { o: 0, y: 10, t: .35 } } }),
        ];
      })(),

      /* ===== bàn vật dụng ===== */
      tx("h-k", "s-hero", 60, 22, 310, 18, "Thư mời lễ thành hôn", cap, { z: 9 }), bd("h-n1", "s-hero", "first.short", 10, 42, 186, 58, { font: GV, size: 40, align: "right" }, { z: 9 }), tx("h-a", "s-hero", 196, 48, 38, 44, "&amp;", { font: GV, size: 30, color: GOLD }, { z: 9 }), bd("h-n2", "s-hero", "second.short", 234, 42, 186, 58, { font: GV, size: 40, align: "left" }, { z: 9 }),
      dc("h-eo", "s-hero", S("env-open"), 50, 100, 330, 385, { name: "Phong bì mở (sau)", z: 2, eager: true }), im("h-ph", "s-hero", "photo.cover", 120, 132, 190, 230, { border: "8px solid #fffaf5", boxShadow: "0 6px 16px rgba(90,40,50,.3)", crop: { fx: 50, fy: 8 } }, { z: 3, rot: -4, eager: true }), dc("h-ef", "s-hero", S("env-open"), 50, 100, 330, 385, { name: "Thân trước phong bì", z: 4, eager: true }, { mask: THROAT }),
      dc("h-c1", "s-hero", S("cluster"), -26, 210, 170, 170, { name: "Hoa trái", z: 5, ...A("zoom-in", .1) }), dc("h-c2", "s-hero", S("cluster"), 292, 330, 160, 160, { name: "Hoa phải", cls: "cv-pass", z: 6, flipX: true, ...A("zoom-in", .25) }),
      Object.assign(dc("h-v", "s-hero", S("vinyl"), 8, 486, 190, 190, { name: "Đĩa nhạc", z: 6 }), { anim: { in: { type: "roll", dur: 1.3, delay: .2 }, loop: { type: "spin", dur: 9 } } }), tx("h-vi", "s-hero", 73, 551, 60, 60, "♪", { size: 26, color: "#f7dcd6" }, { cls: "cv-pass", z: 7, ...A("fade", 1.2) }),
      link(dc("h-dc", "s-hero", S("card-bow"), 178, 468, 246, 300, { name: "Thẻ ngày cưới", z: 5, ...A("fade-up", .3, 1.1) }), "s-time", "Xem ngày giờ và địa điểm"), bd("h-d", "s-hero", "date.d", 220, 590, 164, 62, { size: 52, color: WINE }, { cls: "cv-pass", z: 6, ...A("fade", .7) }), bd("h-m", "s-hero", "date.m", 220, 650, 164, 34, { font: GV, size: 27, color: ROSE }, { cls: "cv-pass", z: 6, ...A("fade", .8) }), bd("h-y", "s-hero", "date.y", 220, 682, 164, 26, { size: 18, letterSpacing: .14 }, { cls: "cv-pass", z: 6, ...A("fade", .9) }),
      link(dc("h-pl", "s-hero", S("plaque"), 6, 650, 206, 250, { name: "Thẻ nhung", z: 7, rot: -5, ...A("slide-left", .2, 1.1) }), "s-family", "Xem hai gia đình"), tx("h-pt", "s-hero", 26, 712, 166, 110, "Hai gia đình<br><span style=\"display:inline-block;font-size:13.5px;line-height:1.45;font-family:Be Vietnam Pro,sans-serif\">xin trân trọng<br>báo tin</span>", { font: GV, size: 30, color: "#f7e3cf", lineHeight: 1.3 }, { rot: -5, cls: "cv-pass", z: 8, ...A("fade", .6) }),
      link(dc("h-ef2", "s-hero", S("env-flowers"), 206, 756, 222, 240, { name: "Phong bì hoa", z: 6, rot: 4, ...A("slide-right", .2, 1.1) }), "s-plan", "Xem lịch trình"), tx("h-et", "s-hero", 262, 926, 160, 40, "Lịch trình", { font: GV, size: 29, color: WINE }, { rot: 4, cls: "cv-pass", z: 8, ...A("fade", .6) }),
      link(dc("h-rf", "s-hero", S("frame"), 14, 906, 190, 270, { name: "Thẻ xác nhận", z: 5, rot: 3, ...A("fade-up", .2, 1.1) }), "s-rsvp", "Tới phần xác nhận tham dự"), tx("h-rt", "s-hero", 34, 974, 150, 120, "Bạn sẽ<br>đến chứ?<br><span style=\"font-size:12px;font-family:Be Vietnam Pro,sans-serif;letter-spacing:.1em;color:#a8606c\">XÁC NHẬN</span>", { font: GV, size: 30, lineHeight: 1.25 }, { rot: 3, cls: "cv-pass", z: 6, ...A("fade", .6) }),
      link(im("h-po", "s-hero", "album.0", 226, 1000, 176, 210, { border: "9px solid #fffaf5", boxShadow: "0 12px 26px -10px rgba(90,40,50,.45)", crop: { fx: 50, fy: 12 } }, { rot: -4, z: 7, ...A("drop", .3, 1.1) }), "s-story", "Xem chuyện chúng mình"),
      dc("h-b", "s-hero", S("bow"), 34, 1176, 130, 64, { name: "Nơ", cls: "cv-pass", z: 4, ...A("zoom-in", .3) }), tx("h-hint", "s-hero", 60, 1236, 310, 18, "Chạm vào từng món để xem", Object.assign({}, cap, { size: 10.5 }), { cls: "cv-pass hh-hint", z: 9 }),

      /* ===== lời mời ===== */
      tx("n-k", "s-note", 40, 40, 350, 18, "Trân trọng kính mời", cap, { z: 4, ...A("fade") }), bd("n-g", "s-note", "guestName", 40, 64, 350, 56, { font: GV, size: 40, color: ROSE }, { z: 4, ...A("write", .1, 1.4) }), bd("n-t", "s-note", "coverNote", 46, 136, 338, 130, Object.assign({}, body, { size: 19.5, italic: true }), { z: 4, ...A("fade-up", .1) }),
      bd("n-n1", "s-note", "first.short", 20, 286, 250, 84, { font: GV, size: 62, align: "left" }, { z: 4, ...A("write", .1, 1.6) }), tx("n-a", "s-note", 185, 356, 60, 44, "&amp;", { font: GV, size: 36, color: GOLD }, { z: 4, ...A("zoom-in", .5) }), bd("n-n2", "s-note", "second.short", 160, 386, 250, 84, { font: GV, size: 62, align: "right" }, { z: 4, ...A("write", .4, 1.6) }), bd("n-d", "s-note", "date.dmy", 90, 478, 250, 28, { size: 19, letterSpacing: .1 }, { z: 4, ...A("fade", .3) }),

      /* ===== hai gia đình ===== */
      dc("f-r", "s-family", S("cluster"), 135, 10, 160, 160, { name: "Cụm hoa", z: 2, ...A("zoom-in") }), im("f-p", "s-family", "photo.bride", 150, 60, 130, 130, { mask: "oval", crop: { fx: 50, fy: 15 } }, { z: 3, ...A("zoom-in", .15) }), dc("f-r2", "s-family", S("bow"), 145, 160, 140, 56, { name: "Nơ", z: 4, ...A("fade", .3) }),
      ...[["groom", "Nhà trai", 16], ["bride", "Nhà gái", 222]].flatMap(([k, t, x]) => [tx("f-t" + k, "s-family", x, 236, 192, 20, t, cap, { z: 4, ...A("fade-up") }), bd("f-f" + k, "s-family", k + ".father", x, 264, 192, 28, { size: 17 }, { z: 4, ...A("fade-up", .08) }), bd("f-m" + k, "s-family", k + ".mother", x, 292, 192, 28, { size: 17 }, { z: 4, ...A("fade-up", .14) }), bd("f-a" + k, "s-family", k + ".addr", x + 6, 328, 180, 46, Object.assign({}, body, { size: 16, italic: true, lineHeight: 1.25 }), { z: 4, ...A("fade-up", .2) })]), sh("f-l", "s-family", 214.5, 240, 1, 130, { fill: "#e3c3c2" }, { name: "Vạch giữa", z: 3 }),

      /* ===== thời gian ===== */
      dc("t-f", "s-time", S("frame"), 14, 10, 402, 610, { name: "Khung vàng", z: 2, ...A("fade-up", 0, 1.2) }, { fit: "fill" }), dc("t-b", "s-time", S("bow"), 110, -20, 210, 90, { name: "Nơ", z: 5, ...A("zoom-in", .3) }),
      tx("t-k", "s-time", 90, 84, 250, 18, "Thời gian tổ chức", cap, { z: 4 }), bd("t-h", "s-time", "date.time", 115, 104, 200, 50, { size: 38, color: WINE }, { z: 4 }), bd("t-w", "s-time", "date.full", 60, 154, 310, 26, { size: 16.5 }, { z: 4 }), bd("t-u", "s-time", "date.lunar", 60, 180, 310, 24, Object.assign({}, body, { size: 15.5, italic: true }), { z: 4 }),
      wd("t-c", "s-time", 76, 220, 278, 270, { kind: "calendar" }, { name: "Lịch tháng", z: 4 }), wd("t-cd", "s-time", 80, 506, 270, 60, { kind: "countdown" }, { name: "Đếm ngược", z: 4 }),
      bd("t-v", "s-time", "venue", 40, 640, 350, 34, { size: 21, color: WINE }, { z: 4, ...A("fade-up") }), bd("t-a", "s-time", "address", 40, 674, 350, 26, body, { z: 4, ...A("fade-up", .1) }), wd("t-m", "s-time", 115, 716, 200, 46, Object.assign({ kind: "mapbtn", label: "Xem đường đi" }, btn), { z: 5 }),

      /* ===== chuyện chúng mình ===== */
      ...H2("a-t", "s-story", 10, "Chuyện chúng mình", "Album nhỏ"), pola("a-1", "s-story", "album.1", 20, 120, 220, -5, 0), pola("a-2", "s-story", "album.2", 206, 200, 200, 6, .2), dc("a-b", "s-story", S("bow"), 190, 392, 180, 78, { name: "Nơ", z: 6, ...A("zoom-in", .5) }),
      tx("a-q", "s-story", 50, 500, 330, 90, "Từ một tin nhắn vu vơ, tới một chiếc bàn đủ cho cả hai họ.", Object.assign({}, body, { italic: true, size: 21 }), { z: 4, ...A("fade-up") }),

      /* ===== lịch trình ===== */
      ...H2("p-t", "s-plan", 10, "Lịch trình ngày vui", "Hẹn giờ"), wd("p-s", "s-plan", 40, 112, 350, 330, { kind: "schedule" }, { name: "Lịch trình", z: 4, ...A("fade-up", .1) }), wd("p-d", "s-plan", 60, 460, 310, 50, { kind: "dress" }, { name: "Màu trang phục", z: 4 }), dc("p-f", "s-plan", S("cluster"), 320, -10, 140, 140, { name: "Hoa góc", z: 2, flipX: true, ...A("zoom-in", .2) }),

      /* ===== xác nhận ===== */
      dc("r-f", "s-rsvp", S("frame"), 40, 10, 350, 526, { name: "Khung vàng", z: 2, ...A("fade-up", 0, 1.1) }, { fit: "fill" }), tx("r-t", "s-rsvp", 60, 80, 310, 64, "Hẹn gặp bạn", { font: GV, size: 46, color: WINE }, { z: 4, ...A("write", .2, 1.5) }), tx("r-b", "s-rsvp", 78, 156, 274, 90, "Báo cho chúng mình một tiếng để bàn tiệc hôm ấy không thiếu ai nhé.", body, { z: 4 }),
      wd("r-1", "s-rsvp", 90, 268, 250, 50, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn, { bg: WINE }), { z: 5 }), wd("r-2", "s-rsvp", 90, 332, 250, 46, Object.assign({ kind: "button", action: "wishM", label: "Viết lời chúc" }, btn, { color: WINE, bg: "transparent", border: "1px solid #c99aa0" }), { z: 5 }), dc("r-c", "s-rsvp", S("cluster"), 270, 380, 180, 180, { name: "Hoa góc", z: 5, flipX: true, ...A("zoom-in", .3) }),

      /* ===== mừng cưới ===== */
      ...H2("g-t", "s-gift", 10, "Phong bì mừng", "Chạm để mở"), Object.assign(wd("g-b", "s-gift", 70, 104, 290, 350, { kind: "giftbox", closed: S("env-closed"), open: S("env-open") }, { name: "Phong bì bấm mở", z: 4 }), A("fade-up", 0, 1.1)), tx("g-h", "s-gift", 60, 100, 310, 48, "Bạn đến là món quà rồi. Phần còn lại, tuỳ tấm lòng.", Object.assign({}, body, { size: 16.5, lineHeight: 1.35 }), { z: 4 }),

      /* ===== cảm ơn ===== */
      im("e-p", "s-end", "photo.foot", 55, 20, 320, 460, { mask: "arch", crop: { fx: 50, fy: 40 } }, { z: 2, ...A("settle") }), dc("e-c1", "s-end", S("cluster"), -20, 340, 200, 200, { name: "Hoa trái", z: 3, ...A("zoom-in", .2) }), dc("e-c2", "s-end", S("cluster"), 250, 340, 200, 200, { name: "Hoa phải", z: 3, flipX: true, ...A("zoom-in", .3) }),
      tx("e-t", "s-end", 40, 560, 350, 74, "Cảm ơn bạn", { font: GV, size: 56, color: WINE }, { z: 5, ...A("write", .1, 1.7) }), bd("e-b", "s-end", "thanks", 60, 640, 310, 70, body, { z: 5, ...A("fade", .3) }), bd("e-d", "s-end", "date.dmy", 90, 722, 250, 28, { size: 18, letterSpacing: .1 }, { z: 5 })
    ]
  };
  TX.addCanvas({ id: "hop-thu-hong", name: "Hộp Thư Hồng", desc: "Phong bì nhung mở ra cả bàn vật dụng: đĩa nhạc, thẻ ngày, phong bì hoa. Chạm từng món để xem.", tags: ["Lãng mạn", "Hồng", "Tương tác", "Hoa hồng"], color: "Hồng", badge: "Mới", added: "2026-12-25", demo: ["hong-1", "hong-2", "hong-4", "hong-3", "hong-1", "hong-2", "hong-4", "hong-1", "hong-2", "hong-1", "hong-2", "hong-4"].map(n => `assets/demo/${n}.webp`) }, design);
})();
