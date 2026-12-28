/* Mẫu CANVAS "Sen Sớm" — sen thuỷ mặc trên giấy dó, hoa nở khi mở thiệp. Ảnh hoa: ảnh AI tạo riêng (research/dot-2/prompts.json). Nghiên cứu: research/thu-vien (Mộng Sen). */
(function () {
  const INK = "#3f5a3c", OLIVE = "#6d7a4a", PINK = "#c9707f", GOLD = "#a9803c", PF = '"Playfair Display",Georgia,serif', CO = '"Cormorant Garamond",Georgia,serif', SC = '"Dancing Script",cursive', SA = '"Be Vietnam Pro",system-ui,sans-serif';
  const { tx, bd, im, dc, sh, wd, A } = TXC.kit(INK, PF), S = n => `assets/lib/img/sen/${n}.webp`;
  const sway = (amp, dur) => ({ loop: { type: "sway", amp, dur, origin: "50% 100%" } });
  const cap = { font: PF, size: 14, letterSpacing: .16, transform: "uppercase", color: OLIVE }, body = { font: CO, size: 18, color: "#4d5a45", lineHeight: 1.5 };
  const H2 = (id, sec, y, t) => [tx(id, sec, 30, y, 370, 46, t, { size: 30 }, { z: 6, ...A("fade-up") }), tx(id + "s", sec, 165, y + 48, 100, 16, '<span class="ss-orn"><i></i></span>', { size: 10 }, { name: "Hoạ tiết sen", z: 6, ...A("zoom-in", .2) })];
  /* khung ảnh hình cánh sen: viền giấy ngà và một nét vàng mảnh */
  const CANH = "M50 0C56 5 70 8 82 13 94 18 100 26 100 36V97Q100 100 96 100H4Q0 100 0 97V36C0 26 6 18 18 13 30 8 44 5 50 0Z";
  const sen = (id, sec, bind, x, y, w, hh, fy, z, a) => [sh(id + "v", sec, x - 9, y - 11, w + 18, hh + 20, { kind: "glass", path: CANH, fill: "#fffaf0", stroke: "#cfa869", strokeWidth: 1.2, blur: 0 }, { name: "Khung cánh sen", z, ...a }), im(id, sec, bind, x, y, w, hh, { mask: CANH, crop: { fx: 50, fy } }, { z, ...a })];
  const btn = { font: SA, size: 14.5, weight: 600, color: "#fff", bg: "#6f8a62", radius: 999 };
  /* bông sen nở: 3 lớp nụ → hé → nở, cùng khung */
  const bloom = (id, x, y, w, h, d, ex) => [["bud", { o: 1 }, { o: 0, t: .1, to: .7, od: d + .5 }], ["half", { o: 0 }, { o: 1, t: .1, to: .6, od: d + .15 }], ["bloom", { o: 0, s: .94 }, { o: 1, s: 1, t: 1.6, d: d + 1, to: .9 }]].map(([n, pre, open], i) => Object.assign(dc(`${id}-${n}`, "cover", S(n), x, y, w, h, Object.assign({ name: "Sen " + ["nụ", "hé", "nở"][i], z: 4 + i, eager: true }, ex)), { anim: { pre: Object.assign({ org: "46% 42%" }, pre), open: Object.assign({ org: "46% 42%" }, open) } }));

  const design = {
    schema: 1, width: 430,
    page: {
      fonts: "family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500&family=Dancing+Script:wght@400;600&family=Great+Vibes&family=Be+Vietnam+Pro:wght@400;500;600",
      bg: { image: "lib:backgrounds/ivory-pearl-paper", size: "430px auto", repeat: "repeat", color: "#f6f1e4" },
      theme: { outer: "#e9e4d2", bg: "#f6f1e4", bg2: "#eef0e0", ink: INK, soft: "#7d8a6d", accent: "#6f8a62", "accent-ink": "#fff", hl: "#f6e5e3", gold: GOLD, petals: "#f0b8bf,#f7d6d8,#fbe9e6", confetti: "#e79aa6,#9db387,#f6dcb0", line: "#d8dcc4", block: "#fbf8ef", "block-ink": INK, serif: PF, sans: SA },
      opening: { type: "stage", hold: 900 }, ambient: { type: "petals" }, gallery: "stack",
      css: `
.ss-orn{display:flex;align-items:center;gap:8px}.ss-orn::before,.ss-orn::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,${GOLD})}.ss-orn::after{transform:scaleX(-1)}
.ss-orn i{width:20px;height:13px;background:${PINK};clip-path:path("M10 0C12.5 3 13 6 12.4 8.6 14 6 16.6 4.6 20 4.4 19 9 15.4 12.6 10 13 4.6 12.6 1 9 0 4.4 3.4 4.6 6 6 7.6 8.6 7 6 7.5 3 10 0Z")}
.cv-cal{text-align:left}.cv-calh{margin:0 0 14px;font:600 20px ${PF};color:${INK}}.cv-cal .grid{grid-template-columns:repeat(7,1fr);gap:11px 0;font:400 14px ${SA};text-align:center;color:#55604b}.cv-cal .grid .h{font-size:11.5px;color:#98a285}
.cv-cal .grid .wd{color:${INK}!important;font-weight:700;position:relative;z-index:0}.cv-cal .grid .wd svg{display:none}.cv-cal .grid .wd::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:52px;height:52px;transform:translate(-50%,-56%);background:url('${S("ngay")}') center/contain no-repeat;opacity:.42}
.cv-count .count{display:grid;grid-template-columns:1fr;gap:12px;width:auto}.cv-count .count>*{background:none;border:0;padding:0;box-shadow:none;text-align:center}.cv-count .count b{display:block;font:600 25px/1 ${PF};color:${INK}}.cv-count .count span{font:400 12px ${SA};color:#98a285}
.cv-sched .row{padding:0 0 22px;font:500 18px ${CO};color:#4d5a45}.cv-sched .row b{width:84px;font:600 19px ${PF};color:${PINK}}.cv-sched .row i{width:9px;height:9px;border-radius:50%;background:${PINK};margin-right:20px;flex:none;box-shadow:0 0 0 4px rgba(201,112,127,.18)}
.s-album h2{display:none}.s-album{padding:0}.g-stack{height:330px}.g-stack .gk{left:22%;width:56%}.cv-map{border-radius:14px}
.ss-giftc{position:relative}.ss-gift .cv-op{opacity:1}`
    },
    cover: { bg: { image: S("lake"), size: "cover", position: "center bottom", color: "#f3eedd" }, h: 932 },
    sections: [
      { id: "s-hero", name: "Bìa", type: "free", h: 1080 }, { id: "s-family", name: "Lời ngỏ + hai nhà", type: "free", h: 700 }, { id: "s-photos", name: "Khoảnh khắc", type: "free", h: 700 },
      { id: "s-album", name: "Album", type: "flow", widgets: ["album"], pad: [10, 50] }, { id: "s-time", name: "Thời gian + lịch", type: "free", h: 900 }, { id: "s-venue", name: "Địa điểm + lịch trình", type: "free", h: 860 },
      { id: "s-rsvp", name: "Xác nhận", type: "free", h: 560 }, { id: "s-gift", name: "Hộp quà", type: "free", h: 520 }, { id: "s-end", name: "Cảm ơn", type: "free", h: 860 }
    ],
    layers: [
      /* ===== đầm sen: hoa nở ===== */
      /* Sân khấu bìa luôn cao đủ 932, bề ngang thấy được từ -60 đến 490 (Safari có thanh địa chỉ): cuống hoa phải chạy quá mép dưới, cụm lá phủ chân cuống. */
      tx("c-t", "cover", 60, 66, 310, 24, "Thiệp mời", cap, { z: 9 }),
      bd("c-n1", "cover", "first.short", 6, 92, 190, 66, { font: '"Great Vibes",cursive', size: 45, align: "right" }, { z: 9 }), tx("c-na", "cover", 198, 104, 34, 44, "&amp;", { font: '"Great Vibes",cursive', size: 30, color: PINK }, { z: 9 }), bd("c-n2", "cover", "second.short", 234, 92, 190, 66, { font: '"Great Vibes",cursive', size: 45, align: "left", color: PINK }, { z: 9 }),
      bd("c-d", "cover", "date.dots", 60, 166, 310, 26, { font: PF, size: 17, letterSpacing: .1, color: OLIVE }, { z: 9 }),
      ...bloom("c1", -100, 236, 460, 690, 0), ...bloom("c2", 150, 452, 330, 495, .45),
      tx("c-x", "cover", 318, 276, 96, 96, "囍", { font: "serif", size: 62, color: GOLD }, { z: 9, anim: { pre: { o: 0, s: .6 }, open: { t: 1, d: 1.5 } } }),
      dc("c-lf", "cover", S("leaf"), -120, 690, 320, 320, { name: "Lá sen trái", z: 8, eager: true, anim: sway(1.2, 6) }),
      dc("c-lr", "cover", S("leaf"), 268, 770, 260, 260, { name: "Lá sen phải", z: 8, flipX: true, eager: true, anim: sway(1, 7) }),
      dc("c-cn", "cover", S("corner"), -112, 706, 290, 290, { name: "Cụm sen góc", z: 9, eager: true }),
      Object.assign(wd("c-open", "cover", 140, 848, 150, 50, { kind: "open", label: "Mở thiệp", font: SA, size: 16, weight: 600, color: "#fff", bg: "#5f7a52", border: "", radius: 999 }, { name: "Nút Mở thiệp" }), { z: 12, anim: { open: { o: 0, s: .8, t: .5 } } }),

      /* ===== bìa ===== */
      im("h-p", "s-hero", "photo.cover", -10, 0, 450, 640, { mask: "fade-bottom", crop: { fx: 50, fy: 10 } }, { z: 2, eager: true, ...A("fade", 0, 1.6) }),
      dc("h-l", "s-hero", S("corner"), -50, 420, 270, 270, { name: "Cụm sen trái", z: 4, ...{ anim: Object.assign(A("fade-up", .2, 1.3).anim, sway(1, 7)) } }), dc("h-r", "s-hero", S("stems"), 300, 300, 190, 285, { name: "Cành sen phải", z: 3, ...{ anim: Object.assign(A("fade-up", .35, 1.3).anim, sway(1.6, 6)) } }),
      tx("h-k", "s-hero", 60, 690, 310, 24, "Trân trọng kính mời", cap, { z: 5, ...A("fade") }), bd("h-g", "s-hero", "guestName", 60, 718, 310, 44, { font: SC, size: 30, color: PINK, weight: 600 }, { z: 5, ...A("write", .2, 1.3) }), bd("h-i", "s-hero", "intro", 60, 768, 310, 48, Object.assign({}, body, { size: 17 }), { z: 5, ...A("fade", .3) }),
      bd("h-n1", "s-hero", "first.short", 24, 826, 290, 82, { font: '"Great Vibes",cursive', size: 64, align: "left" }, { z: 5, ...A("write", .1, 1.7) }), tx("h-a", "s-hero", 190, 896, 60, 44, "&amp;", { font: '"Great Vibes",cursive', size: 40, color: PINK }, { z: 5, ...A("zoom-in", .6) }), bd("h-n2", "s-hero", "second.short", 116, 932, 290, 82, { font: '"Great Vibes",cursive', size: 64, align: "right", color: PINK }, { z: 5, ...A("write", .5, 1.7) }),
      bd("h-d", "s-hero", "date.dmy", 90, 1030, 250, 30, { size: 21, letterSpacing: .08 }, { z: 5, ...A("fade", .4) }),

      /* ===== lời ngỏ, hai nhà ===== */
      dc("f-lk", "s-family", S("leaf"), 220, -60, 330, 330, { name: "Lá sen mờ", z: 1, opacity: .16 }),
      bd("f-n", "s-family", "coverNote", 50, 50, 330, 150, Object.assign({}, body, { italic: true, size: 20 }), { z: 4, ...A("fade-up") }), tx("f-o", "s-family", 165, 212, 100, 16, '<span class="ss-orn"><i></i></span>', { size: 10 }, { name: "Hoạ tiết sen", z: 4 }),
      ...[["groom", "Nhà trai", 26, "left", "slide-left"], ["bride", "Nhà gái", 214, "right", "slide-right"]].flatMap(([k, t, x, al, an], i) => { const y = 264 + i * 168; return [sh("f-l" + k, "s-family", i ? 404 : 24, y, 1.5, 130, { fill: GOLD }, { name: "Vạch vàng", z: 3 }), tx("f-t" + k, "s-family", x + (i ? -24 : 16), y - 2, 190, 22, t, Object.assign({}, cap, { align: al }), { z: 4, ...A(an) }), bd("f-f" + k, "s-family", k + ".father", x + (i ? -44 : 16), y + 28, 210, 28, { size: 18, align: al }, { z: 4, ...A(an, .08) }), bd("f-m" + k, "s-family", k + ".mother", x + (i ? -44 : 16), y + 56, 210, 28, { size: 18, align: al }, { z: 4, ...A(an, .14) }), bd("f-a" + k, "s-family", k + ".addr", x + (i ? -44 : 16), y + 90, 210, 40, Object.assign({}, body, { size: 16, align: al, italic: true, lineHeight: 1.25 }), { z: 4, ...A(an, .2) })]; }),
      dc("f-s", "s-family", S("stems"), 250, 236, 130, 195, { name: "Cành sen", z: 2, anim: Object.assign(A("fade-up").anim, sway(1.5, 6)) }), dc("f-s2", "s-family", S("stems"), 40, 430, 130, 195, { name: "Cành sen", z: 2, flipX: true, anim: Object.assign(A("fade-up").anim, sway(1.5, 7)) }),

      /* ===== khoảnh khắc ===== */
      ...H2("p-t", "s-photos", 20, "Chuyện của hai người"),
      ...sen("p-1", "s-photos", "album.0", 22, 112, 240, 350, 15, 3, A("fade-up", 0, 1.3)), ...sen("p-2", "s-photos", "album.1", 190, 344, 220, 312, 12, 4, A("fade-up", .2, 1.3)),
      tx("p-q", "s-photos", 282, 160, 134, 140, "Sen nở<br>không vội,<br>thương nhau<br>cũng vậy.", { font: SC, size: 24, color: PINK, lineHeight: 1.35 }, { z: 5, ...A("fade", .5) }), dc("p-l", "s-photos", S("corner"), -46, 470, 230, 230, { name: "Cụm sen", z: 5, anim: Object.assign(A("fade-up", .2).anim, sway(1, 7)) }),

      /* ===== thời gian ===== */
      dc("t-lk", "s-time", S("lake"), 0, 420, 430, 480, { name: "Hồ sen mờ", z: 1, opacity: .75 }, { fit: "cover", crop: { fx: 50, fy: 100 }, mask: "fade-edges" }),
      ...H2("t-t", "s-time", 20, "Ngày chung đôi"),
      bd("t-w", "s-time", "date.full", 40, 108, 350, 28, { size: 19 }, { z: 5, ...A("fade-up") }), bd("t-h", "s-time", "date.time", 115, 138, 200, 50, { size: 38, color: PINK }, { z: 5, ...A("fade-up", .1) }), bd("t-u", "s-time", "date.lunar", 40, 190, 350, 24, Object.assign({}, body, { size: 16, italic: true }), { z: 5, ...A("fade", .2) }),
      sh("t-cb", "s-time", 20, 240, 304, 356, { fill: "rgba(255,253,246,.82)", radius: 18 }, { name: "Thẻ lịch", z: 3, ...A("fade-up", 0, 1.1) }), wd("t-c", "s-time", 40, 264, 264, 310, { kind: "calendar" }, { name: "Lịch tháng", z: 5, ...A("fade", .3) }), wd("t-cd", "s-time", 336, 268, 74, 300, { kind: "countdown" }, { name: "Đếm ngược dọc", z: 5, ...A("fade", .4) }),
      dc("t-sc", "s-time", S("corner"), 220, 640, 250, 250, { name: "Cụm sen phải", z: 4, flipX: true, anim: Object.assign(A("fade-up").anim, sway(1, 7)) }), tx("t-q", "s-time", 34, 660, 200, 110, "Hẹn bạn bên hồ,<br>khi hoa vừa nở.", { font: SC, size: 27, lineHeight: 1.35, align: "left" }, { z: 5, ...A("write", .2, 1.6) }),

      /* ===== địa điểm ===== */
      ...H2("v-t", "s-venue", 30, "Nơi hẹn"), bd("v-n", "s-venue", "venue", 40, 112, 350, 34, { size: 21, color: PINK }, { z: 4, ...A("fade-up") }), bd("v-a", "s-venue", "address", 40, 146, 350, 26, body, { z: 4, ...A("fade-up", .1) }),
      wd("v-m", "s-venue", 28, 192, 374, 210, { kind: "map" }, { name: "Bản đồ", z: 4 }), dc("v-l", "s-venue", S("stems"), 330, 360, 130, 195, { name: "Cành sen", z: 5, anim: Object.assign(A("fade-up").anim, sway(1.6, 6)) }),
      tx("v-s", "s-venue", 40, 450, 300, 40, "Trong ngày vui", { size: 24, align: "left" }, { z: 4, ...A("fade-up") }), wd("v-sc", "s-venue", 44, 510, 350, 320, { kind: "schedule" }, { name: "Lịch trình", z: 4, ...A("fade-up", .1) }),

      /* ===== xác nhận ===== */
      dc("r-lf", "s-rsvp", S("leaf"), -110, 120, 420, 420, { name: "Lá sen lớn", z: 1, opacity: .5, anim: sway(.8, 8) }), dc("r-bl", "s-rsvp", S("bloom"), 200, -30, 250, 375, { name: "Sen nở", z: 2, opacity: .55, anim: sway(1.2, 7) }),
      Object.assign(sh("r-g", "s-rsvp", 40, 150, 350, 300, { kind: "glass", path: "rounded", fill: "rgba(252,250,240,.55)", blur: 7, stroke: "rgba(255,255,255,.9)", strokeWidth: 1, radius: 24, shadow: "0 10px 30px rgba(80,100,70,.16)" }, { name: "Thẻ kính", z: 3 }), A("fade-up", 0, 1.1)),
      tx("r-t", "s-rsvp", 60, 178, 310, 40, "Bạn về chung vui nhé?", { size: 24 }, { z: 5 }), tx("r-b", "s-rsvp", 70, 226, 290, 74, "Chỉ cần một lời nhắn nhỏ, chúng mình sẽ chuẩn bị chu đáo hơn cho ngày đón bạn.", Object.assign({}, body, { size: 17.5 }), { z: 5 }),
      wd("r-1", "s-rsvp", 85, 318, 260, 48, Object.assign({ kind: "button", action: "rsvp", label: "Xác nhận tham dự" }, btn), { z: 6 }), wd("r-2", "s-rsvp", 85, 378, 260, 44, Object.assign({}, { kind: "button", action: "wishM", label: "Gửi lời chúc" }, btn, { color: PINK, bg: "rgba(255,255,255,.6)", border: "1px solid rgba(201,112,127,.5)" }), { z: 6 }),

      /* ===== hộp quà ===== */
      ...H2("g-t", "s-gift", 10, "Hộp quà mừng"), dc("g-r", "s-gift", S("stems"), 300, 80, 170, 255, { name: "Cành sen", z: 1, anim: sway(1.4, 6) }),
      Object.assign(wd("g-b", "s-gift", 75, 96, 280, 300, { kind: "giftbox", closed: S("box-closed"), open: S("box-open") }, { name: "Hộp quà bấm mở", z: 4 }), A("fade-up", 0, 1.1)), tx("g-h", "s-gift", 60, 404, 310, 54, "Chạm vào hộp để mở.<br>Bạn đến là chúng mình vui rồi.", Object.assign({}, body, { size: 16.5, lineHeight: 1.4 }), { z: 4 }),

      /* ===== cảm ơn ===== */
      ...sen("e-p", "s-end", "photo.foot", 30, 30, 370, 540, 20, 2, A("fade-up", 0, 1.4)),
      tx("e-t", "s-end", 40, 580, 350, 70, "Cảm ơn bạn", { font: '"Great Vibes",cursive', size: 54, color: PINK }, { z: 5, ...A("write", .2, 1.7) }), bd("e-b", "s-end", "thanks", 60, 654, 310, 70, body, { z: 5, ...A("fade", .3) }),
      dc("e-l", "s-end", S("corner"), -50, 640, 270, 270, { name: "Cụm sen trái", z: 4, anim: sway(1, 7) }), dc("e-r", "s-end", S("corner"), 230, 680, 240, 240, { name: "Cụm sen phải", z: 3, flipX: true, anim: sway(1.2, 6) })
    ]
  };
  TX.addCanvas({ id: "sen-som", name: "Sen Sớm", desc: "Sen thuỷ mặc nở dần khi mở thiệp, giấy dó, ảnh cắt theo vệt cọ, hộp lụa xanh ngọc.", tags: ["Á Đông", "Màu nước", "Hoa sen", "Nhẹ nhàng"], color: "Xanh", badge: "Mới", added: "2026-12-25", demo: ["sen-1", "sen-3", "sen-2", "sen-4", "sen-5", "sen-1", "sen-3", "sen-2", "sen-1", "sen-1", "sen-2", "sen-5"].map(n => `assets/demo/${n}.webp`) }, design);
})();
