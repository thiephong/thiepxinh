/* Mẫu CANVAS "Số Đặc Biệt" — tạp chí biên tập: chữ lớn, lưới lệch, nhiều khoảng trắng. Không dùng hoạ tiết ảnh. Nghiên cứu: research/thu-vien (Tạp chí tình yêu). */
(function () {
  const INK = "#1c1a18", RED = "#b3311d", PAPER = "#f6f3ec", MUTE = "#7d766c", PF = '"Playfair Display",Georgia,serif', CO = '"Cormorant Garamond",Georgia,serif', SA = '"Be Vietnam Pro",system-ui,sans-serif';
  const { tx, bd, im, sh, wd, A } = TXC.kit(INK, PF);
  const mini = { font: SA, size: 10.5, weight: 500, letterSpacing: .16, transform: "uppercase", align: "left" }, body = { font: CO, size: 18, align: "left", lineHeight: 1.5 }, big = { weight: 900, align: "left", lineHeight: .95, letterSpacing: -.02 };
  const head = (sec, y, no, label) => [sh(sec + "-l", sec, 24, y, 382, 1.5, { fill: INK }, { name: "Đường kẻ", z: 3, ...A("write", 0, 1.2) }), tx(sec + "-a", sec, 24, y + 8, 240, 18, label, mini, { z: 3, ...A("fade") }), tx(sec + "-b", sec, 306, y + 8, 100, 18, "Trang " + no, Object.assign({}, mini, { align: "right" }), { z: 3, ...A("fade") })];
  /* mọi lớp của bìa cùng quay quanh gáy tạp chí (x=20, y=466) */
  const flip = (L, d) => { L.anim = { open: { ry: -164, o: 0, od: 1.05, to: .25, t: 1.7, d: d || .15, org: `${20 - L.x}px ${466 - L.y}px` } }; return L; };
  const BAR = "repeating-linear-gradient(90deg,#1c1a18 0 2px,transparent 2px 4px,#1c1a18 4px 5px,transparent 5px 9px,#1c1a18 9px 12px,transparent 12px 14px,#1c1a18 14px 15px,transparent 15px 18px)";
  const toc = [["04", "Thư toà soạn", "s-note"], ["08", "Hồ sơ nhân vật", "s-story"], ["16", "Phóng sự ảnh", "s-album"], ["24", "Lịch phát hành", "s-time"], ["30", "Phiếu giữ chỗ", "s-rsvp"]];

  const design = {
    schema: 1, width: 430,
    page: { tex: "van-giay",
      fonts: "family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,500&family=Be+Vietnam+Pro:wght@400;500;600;700",
      bg: { color: PAPER },
      theme: { outer: "#dcd7cc", bg: PAPER, bg2: "#ece7db", ink: INK, soft: MUTE, accent: RED, "accent-ink": "#fff", hl: "#f1e3dc", gold: "#a98a5b", petals: "#d9d2c4", confetti: "#b3311d,#1c1a18,#d9c8a8", line: "#cfc8ba", block: "#fff", "block-ink": INK, serif: PF, sans: SA },
      opening: { type: "stage", hold: 250 }, gallery: "strip",
      css: `
.sb-drop::first-letter{float:left;font:900 66px/.78 ${PF};color:${RED};padding:7px 9px 0 0}
.sb-mq{overflow:hidden;white-space:nowrap}.sb-mq i{display:inline-block;font-style:normal;animation:sb-mq 22s linear infinite}@keyframes sb-mq{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.sb-mq i{animation:none}}
.s-story{padding:0 24px;text-align:left}.s-story h2{display:none}.s-story .st{list-style:none;margin:0;padding:0}.s-story .st::before,.s-story .dt{display:none!important}
.s-story .st li{display:grid;grid-template-columns:104px 1fr;gap:16px;padding:20px 0;margin:0;border-top:1px solid #cfc8ba;text-align:left;width:auto;float:none;left:auto}
.s-story .st li .y{position:static;font:900 34px/1 ${PF};color:${RED};background:none;padding:0;text-align:left;width:auto;letter-spacing:-.02em}.s-story .st li>div{background:none;border:0;padding:0;margin:0;box-shadow:none;text-align:left}
.s-story .st li b{display:block;font:700 19px/1.25 ${PF};color:${INK}}.s-story .st li p{margin:6px 0 0;font:400 17px/1.45 ${CO};color:#4c463e}
.cv-cal{text-align:left}.cv-calh{display:none}.cv-cal .grid{grid-template-columns:repeat(7,1fr);gap:7px 0;font:500 13px ${SA};text-align:center;color:${INK}}.cv-cal .grid .h{font-size:10.5px;color:${MUTE}}.cv-cal .grid .wd{color:#fff!important;background:${RED};border-radius:0}.cv-cal .grid .wd svg{display:none}
.cv-count .count{display:flex;gap:0;justify-content:space-between;width:auto}.cv-count .count>*{background:none;border:0;padding:0;box-shadow:none;text-align:left}.cv-count .count b{display:block;font:900 38px/1 ${PF};color:${INK}}.cv-count .count span{font:500 10.5px ${SA};letter-spacing:.14em;text-transform:uppercase;color:${MUTE}}
.cv-sched .row{padding:13px 0;border-bottom:1px solid #cfc8ba;font:400 18px ${CO}}.cv-sched .row b{width:104px;font:700 20px ${PF};color:${RED}}.cv-sched .row i{display:none}
.cv-map,.cv-map .map{border-radius:0;filter:grayscale(1) contrast(1.05)}`
    },
    cover: { bg: { color: "#dcd7cc" }, h: 932 },
    sections: [
      { id: "s-hero", name: "Bìa", type: "free", h: 930 }, { id: "s-toc", name: "Mục lục", type: "free", h: 520 }, { id: "s-note", name: "Thư toà soạn", type: "free", h: 640 },
      { id: "s-sth", name: "Hồ sơ nhân vật (đầu mục)", type: "free", h: 390 }, { id: "s-story", name: "Hồ sơ nhân vật", type: "flow", widgets: ["story"], pad: [0, 40] },
      { id: "s-album", name: "Phóng sự ảnh", type: "free", h: 1650 }, { id: "s-time", name: "Lịch phát hành", type: "free", h: 1390 },
      { id: "s-rsvp", name: "Phiếu giữ chỗ", type: "free", h: 470 }, { id: "s-gift", name: "Rao vặt", type: "free", h: 330 }, { id: "s-end", name: "Bìa sau", type: "free", h: 760 }
    ],
    layers: [
      /* ===== màn mở: cầm cuốn tạp chí, bìa lật quanh gáy ===== */
      sh("c-sh", "cover", 26, 128, 384, 690, { fill: "#fff", boxShadow: "" }, { name: "Ruột tạp chí", z: 1 }),
      sh("c-edge", "cover", 404, 130, 7, 686, { fill: "repeating-linear-gradient(90deg,#cfc8ba 0 1px,#fff 1px 2px)" }, { name: "Mép giấy", z: 2 }),
      tx("c-i1", "cover", 60, 220, 320, 20, "Trong số này", mini, { z: 2 }), tx("c-i2", "cover", 60, 250, 320, 170, "Một đám cưới,<br>hai người,<br>và <i>bạn</i>.", Object.assign({}, big, { size: 44, lineHeight: 1.12 }), { z: 2 }), bd("c-i3", "cover", "date.long", 60, 440, 320, 30, Object.assign({}, body, { italic: true, color: RED }), { z: 2 }),
      flip(sh("c-pp", "cover", 20, 120, 390, 700, { fill: PAPER, boxShadow: "0 24px 50px -20px rgba(0,0,0,.5)" }, { name: "Giấy bìa", z: 3 })),
      flip(im("c-p", "cover", "photo.cover", 20, 228, 390, 592, { crop: { fx: 50, fy: 10 } }, { z: 4, eager: true })),
      flip(sh("c-g", "cover", 20, 228, 390, 592, { fill: "linear-gradient(180deg,transparent 50%,rgba(20,16,12,.74))" }, { name: "Lớp tối", z: 5 })),
      flip(tx("c-t", "cover", 30, 128, 370, 76, "TRĂM NĂM", Object.assign({}, big, { fitText: true, size: 66, align: "center", color: RED }), { z: 6 })),
      flip(tx("c-s", "cover", 40, 203, 350, 18, "Tạp chí của hai người · Số đặc biệt", Object.assign({}, mini, { align: "center", size: 10.5 }), { z: 6 })),
      flip(bd("c-n1", "cover", "first.short", 40, 640, 350, 46, Object.assign({}, big, { size: 38, color: "#fff" }), { z: 6 })), flip(bd("c-n2", "cover", "second.short", 40, 688, 350, 46, Object.assign({}, big, { size: 38, color: "#fff" }), { z: 6 })),
      flip(Object.assign(wd("c-open", "cover", 40, 754, 190, 42, { kind: "open", label: "Mở tạp chí", font: SA, size: 13, weight: 600, letterSpacing: .06, color: INK, bg: "#fff", radius: 0 }, { name: "Nút Mở tạp chí" }), { z: 7 })),

      /* ===== bìa ===== */
      tx("h-m1", "s-hero", 24, 22, 200, 18, "Tạp chí của hai người", mini, { z: 5, ...A("fade") }), bd("h-m2", "s-hero", "date.dots", 256, 22, 150, 18, Object.assign({}, mini, { align: "right" }), { z: 5, ...A("fade") }),
      tx("h-t", "s-hero", 5, 42, 420, 84, "TRĂM NĂM", Object.assign({}, big, { size: 71, align: "center", color: RED, fitText: true }), { z: 2, ...A("mask-up", .1, 1.1) }),
      im("h-p", "s-hero", "photo.cover", 60, 128, 370, 524, { crop: { fx: 50, fy: 15 } }, { z: 3, eager: true, ...A("settle", .1) }),
      tx("h-v", "s-hero", -120, 370, 300, 20, "Số đặc biệt · phát hành một lần duy nhất", Object.assign({}, mini, { align: "center", size: 10 }), { rot: -90, z: 4, ...A("fade", .5) }),
      bd("h-n1", "s-hero", "first.short", 24, 610, 396, 76, Object.assign({}, big, { size: 62, shadow: "0 0 1px #f6f3ec" }), { z: 5, ...A("slide-right", .25, 1.1) }),
      tx("h-a", "s-hero", 24, 690, 60, 50, "<i>và</i>", { font: CO, size: 34, color: RED, align: "left" }, { z: 5, ...A("fade", .5) }), sh("h-al", "s-hero", 80, 718, 326, 1.5, { fill: INK }, { name: "Đường kẻ", z: 5, ...A("write", .5, 1.2) }),
      bd("h-n2", "s-hero", "second.short", 24, 742, 396, 76, Object.assign({}, big, { size: 62 }), { z: 5, ...A("slide-left", .35, 1.1) }),
      tx("h-g1", "s-hero", 24, 842, 180, 18, "Bản in tặng riêng", mini, { z: 5 }), bd("h-g", "s-hero", "guestName", 24, 862, 250, 34, { font: CO, italic: true, size: 25, align: "left" }, { z: 5, ...A("write", .3, 1.2) }),
      sh("h-bar", "s-hero", 312, 846, 94, 46, { fill: BAR }, { name: "Mã vạch", z: 5 }),

      /* ===== mục lục ===== */
      sh("m-bg", "s-toc", 0, 0, 430, 520, { fill: INK }, { name: "Nền đen", z: 1 }),
      tx("m-t", "s-toc", 24, 44, 382, 60, "Mục lục", Object.assign({}, big, { size: 50, color: PAPER }), { z: 3, ...A("mask-up") }),
      ...toc.flatMap(([n, t, go], i) => { const y = 136 + i * 70; return [sh("m-l" + i, "s-toc", 24, y, 382, 1, { fill: "rgba(246,243,236,.28)" }, { name: "Đường kẻ", z: 2, ...A("write", i * .08, 1) }), Object.assign(tx("m-r" + i, "s-toc", 24, y + 6, 382, 58, `<span style="display:flex;align-items:baseline;gap:22px"><b style="color:#e2604b;font-weight:900;font-size:30px;width:52px">${n}</b><span style="flex:1">${t}</span><span style="font-size:20px">→</span></span>`, { size: 22, color: PAPER, align: "left" }), { name: t, link: go, linkLabel: t, z: 3, ...A("fade-up", i * .08) })]; }),

      /* ===== thư toà soạn ===== */
      ...head("s-note", 40, "04", "Thư toà soạn"),
      bd("n-t", "s-note", "coverNote", 24, 96, 382, 220, Object.assign({}, body, { size: 21, lineHeight: 1.5 }), { cls: "sb-dropw", z: 3, ...A("fade-up") }),
      tx("n-b", "s-note", 24, 342, 382, 24, "Ban biên tập", { size: 22, weight: 700, align: "left" }, { z: 3 }), sh("n-m", "s-note", 214, 392, 1, 150, { fill: "#cfc8ba" }, { z: 3 }),
      ...[["groom", "Nhà trai", 24], ["bride", "Nhà gái", 234]].flatMap(([k, t, x]) => [tx("n-l" + k, "s-note", x, 388, 170, 18, t, Object.assign({}, mini, { color: RED }), { z: 3 }), bd("n-f" + k, "s-note", k + ".father", x, 414, 176, 26, Object.assign({}, body, { weight: 600 }), { z: 3 }), bd("n-o" + k, "s-note", k + ".mother", x, 440, 176, 26, Object.assign({}, body, { weight: 600 }), { z: 3 }), bd("n-a" + k, "s-note", k + ".addr", x, 474, 172, 60, Object.assign({}, body, { size: 16, color: MUTE, italic: true, lineHeight: 1.3 }), { z: 3 })]),
      bd("n-i", "s-note", "intro", 24, 566, 382, 46, Object.assign({}, body, { italic: true, size: 19 }), { z: 3 }),

      /* ===== hồ sơ nhân vật ===== */
      ...head("s-sth", 30, "08", "Hồ sơ nhân vật"),
      im("p-g", "s-sth", "photo.groom", 24, 84, 186, 230, { crop: { fx: 50, fy: 15 } }, { z: 3, ...A("mask-up", 0, 1.1) }), im("p-b", "s-sth", "photo.bride", 220, 116, 186, 230, { crop: { fx: 50, fy: 15 } }, { z: 3, ...A("mask-up", .2, 1.1) }),
      bd("p-gn", "s-sth", "groom.full", 24, 322, 186, 44, { size: 18, weight: 700, align: "left", lineHeight: 1.15 }, { z: 3 }), bd("p-bn", "s-sth", "bride.full", 220, 354, 186, 30, { size: 18, weight: 700, align: "left", lineHeight: 1.15 }, { z: 3 }),

      /* ===== phóng sự ảnh ===== */
      ...head("s-album", 20, "16", "Phóng sự ảnh"),
      tx("a-t", "s-album", 24, 60, 382, 130, "Những ngày<br>không cần chụp lại", Object.assign({}, big, { size: 40, lineHeight: 1.08 }), { z: 5, ...A("fade-up") }),
      im("a-1", "s-album", "album.0", 0, 190, 330, 440, { crop: { fx: 50, fy: 15 } }, { z: 3, ...A("mask-up", 0, 1.2) }), tx("a-c1", "s-album", 344, 540, 70, 90, "1. Lúc không ai nhớ mình đang tạo dáng.", Object.assign({}, body, { size: 14.5, italic: true, lineHeight: 1.25, color: MUTE }), { z: 4, ...A("fade", .4) }),
      sh("a-mb", "s-album", 0, 662, 430, 58, { fill: RED }, { name: "Dải đỏ", z: 3 }), tx("a-mq", "s-album", 0, 668, 430, 46, `<span class="sb-mq" style="display:block"><i>${"Yêu là chuyện dài kỳ&nbsp; ✳ &nbsp;".repeat(8)}</i></span>`, { size: 26, italic: true, color: PAPER, align: "left" }, { name: "Dòng chữ chạy", z: 4 }),
      im("a-2", "s-album", "album.1", 150, 752, 280, 370, { crop: { fx: 50, fy: 15 } }, { z: 3, ...A("mask-up", 0, 1.2) }), im("a-3", "s-album", "album.2", 24, 960, 170, 226, { border: `7px solid ${PAPER}`, crop: { fx: 50, fy: 15 } }, { z: 4, ...A("slide-left", .2) }),
      tx("a-n", "s-album", 24, 752, 112, 120, "2", { size: 120, weight: 900, color: RED, align: "left", lineHeight: .9 }, { name: "Số 2", z: 2, ...A("fade-up") }), tx("a-c2", "s-album", 24, 872, 112, 76, "Người nhìn ống kính, người nhìn người.", Object.assign({}, body, { size: 14.5, italic: true, lineHeight: 1.25, color: MUTE }), { z: 4, ...A("fade", .3) }),
      im("a-4", "s-album", "album.3", 24, 1224, 186, 250, { crop: { fx: 50, fy: 15 } }, { z: 3, ...A("mask-up", 0, 1.1) }), im("a-5", "s-album", "album.4", 220, 1274, 186, 250, { crop: { fx: 50, fy: 15 } }, { z: 3, ...A("mask-up", .2, 1.1) }),
      tx("a-q", "s-album", 24, 1546, 382, 80, "“Chúng tôi giữ lại những ngày bình thường, rồi chúng thành trang đẹp nhất.”", Object.assign({}, body, { italic: true, size: 21, lineHeight: 1.35 }), { z: 4, ...A("fade-up") }),

      /* ===== lịch phát hành ===== */
      ...head("s-time", 30, "24", "Lịch phát hành"),
      bd("t-d", "s-time", "date.d", 14, 62, 210, 190, Object.assign({}, big, { size: 178, color: RED, lineHeight: .9 }), { z: 3, ...A("mask-up", 0, 1.1) }),
      bd("t-m", "s-time", "date.m", 236, 82, 170, 80, Object.assign({}, big, { size: 70, }), { z: 3, ...A("mask-up", .15, 1.1) }), bd("t-y", "s-time", "date.y", 238, 164, 170, 60, Object.assign({}, big, { size: 46, weight: 400 }), { z: 3, ...A("mask-up", .25, 1.1) }),
      sh("t-l1", "s-time", 24, 270, 382, 1, { fill: "#cfc8ba" }, { z: 3 }), bd("t-w", "s-time", "date.dowtime", 24, 284, 200, 34, { size: 24, weight: 700, align: "left" }, { z: 3 }), bd("t-u", "s-time", "date.lunar", 24, 320, 200, 40, Object.assign({}, body, { size: 15, italic: true, color: MUTE, lineHeight: 1.25 }), { z: 3 }),
      wd("t-c", "s-time", 236, 284, 170, 190, { kind: "calendar" }, { name: "Lịch tháng", z: 3 }),
      bd("t-v", "s-time", "venue", 24, 386, 196, 66, { size: 20, weight: 700, align: "left", lineHeight: 1.2 }, { z: 3 }), bd("t-a", "s-time", "address", 24, 452, 196, 56, Object.assign({}, body, { size: 16, color: MUTE, lineHeight: 1.3 }), { z: 3 }),
      wd("t-map", "s-time", 0, 532, 430, 230, { kind: "map" }, { name: "Bản đồ", z: 3 }),
      tx("t-k", "s-time", 24, 796, 382, 40, "Còn bao lâu nữa", { size: 26, weight: 700, align: "left" }, { z: 3 }), wd("t-cd", "s-time", 24, 848, 382, 64, { kind: "countdown" }, { name: "Đếm ngược", z: 3 }),
      tx("t-s", "s-time", 24, 958, 382, 40, "Trình tự buổi tiệc", { size: 26, weight: 700, align: "left" }, { z: 3 }), wd("t-sc", "s-time", 24, 1006, 382, 340, { kind: "schedule" }, { name: "Lịch trình", z: 3, ...A("fade-up") }),

      /* ===== phiếu giữ chỗ ===== */
      sh("r-b", "s-rsvp", 24, 20, 382, 410, { fill: "#fff", stroke: INK, strokeWidth: 1.6, strokeStyle: "dashed" }, { name: "Phiếu cắt rời", z: 2 }), tx("r-x", "s-rsvp", 44, 6, 40, 28, "✂", { font: SA, size: 24, bg: PAPER }, { name: "Kéo", z: 3 }),
      tx("r-k", "s-rsvp", 48, 48, 200, 18, "Cắt theo đường kẻ", mini, { z: 3 }), tx("r-t", "s-rsvp", 48, 74, 334, 110, "Phiếu<br>giữ chỗ", Object.assign({}, big, { size: 50 }), { z: 3, ...A("fade-up") }),
      tx("r-1", "s-rsvp", 48, 196, 120, 22, "Độc giả", Object.assign({}, mini, { color: MUTE }), { z: 3 }), bd("r-g", "s-rsvp", "guestName", 48, 214, 334, 36, { font: CO, italic: true, size: 26, align: "left" }, { z: 3, ...A("write", .2, 1.2) }), sh("r-gl", "s-rsvp", 48, 252, 334, 1, { fill: INK }, { z: 3 }),
      tx("r-2", "s-rsvp", 48, 266, 334, 50, "Xin gửi lại phiếu trước ngày phát hành để toà soạn giữ cho bạn một ghế.", Object.assign({}, body, { size: 17, lineHeight: 1.35 }), { z: 3 }),
      wd("r-b1", "s-rsvp", 48, 336, 334, 50, { kind: "button", action: "rsvp", label: "Gửi phiếu xác nhận", font: SA, size: 15, weight: 600, color: "#fff", bg: RED, radius: 0 }, { z: 4 }), tx("r-3", "s-rsvp", 48, 394, 334, 22, "Mỗi phiếu có giá trị cho cả gia đình bạn", Object.assign({}, body, { size: 14.5, italic: true, color: MUTE }), { z: 3 }),

      /* ===== rao vặt ===== */
      ...head("s-gift", 20, "34", "Rao vặt"),
      tx("g-t", "s-gift", 24, 66, 250, 96, "Nhận<br>lời chúc", Object.assign({}, big, { size: 42 }), { z: 3, ...A("fade-up") }), tx("g-b", "s-gift", 24, 170, 236, 100, "Hai người mới cưới tìm lời chúc, mới hoặc cũ đều quý. Quà mừng xin gửi qua mã QR.", Object.assign({}, body, { size: 17, lineHeight: 1.35 }), { z: 3 }),
      sh("g-f", "s-gift", 282, 72, 124, 196, { fill: INK }, { name: "Khung đen", z: 2 }), tx("g-q", "s-gift", 282, 92, 124, 80, "QR", { size: 48, weight: 900, color: PAPER }, { z: 3 }),
      wd("g-w", "s-gift", 294, 176, 100, 36, { kind: "button", action: "giftM", label: "Mở mã", font: SA, size: 13, weight: 600, color: INK, bg: PAPER }, { z: 4 }), wd("g-w2", "s-gift", 294, 220, 100, 36, { kind: "button", action: "wishM", label: "Gửi lời chúc", font: SA, size: 12.5, weight: 600, color: PAPER, bg: "transparent", border: "1px solid rgba(246,243,236,.6)" }, { z: 4 }),

      /* ===== bìa sau ===== */
      im("e-p", "s-end", "photo.foot", 0, 30, 430, 730, {}, { z: 1, ...A("settle") }), sh("e-g", "s-end", 0, 30, 430, 730, { fill: "linear-gradient(180deg,rgba(20,16,12,.12),rgba(20,16,12,.2) 40%,rgba(20,16,12,.86))" }, { name: "Lớp tối", z: 2 }),
      tx("e-t", "s-end", 24, 470, 382, 84, "Hết số này.", Object.assign({}, big, { size: 56, color: PAPER }), { z: 4, ...A("mask-up", 0, 1.1) }), bd("e-b", "s-end", "thanks", 24, 560, 300, 80, Object.assign({}, body, { color: "#e9e2d4", size: 19, lineHeight: 1.35 }), { z: 4, ...A("fade", .3) }),
      bd("e-n1", "s-end", "first.short", 24, 668, 230, 24, { size: 18, weight: 700, color: PAPER, align: "left" }, { z: 4 }), bd("e-n2", "s-end", "second.short", 24, 692, 230, 24, { size: 18, weight: 700, color: PAPER, align: "left" }, { z: 4 }),
      sh("e-bw", "s-end", 300, 664, 106, 62, { fill: "#fff" }, { name: "Nền mã vạch", z: 3 }), sh("e-bar", "s-end", 307, 671, 92, 48, { fill: BAR }, { name: "Mã vạch", z: 4 })
    ]
  };
  design.page.css += `\n.sb-dropw .cv-text>span::first-letter{float:left;font:900 70px/.76 ${PF};color:${RED};padding:8px 10px 0 0}`;
  TX.addCanvas({ id: "so-dac-biet", name: "Số Đặc Biệt", desc: "Thiệp như một cuốn tạp chí: bìa lật mở, mục lục bấm được, phóng sự ảnh, phiếu giữ chỗ cắt rời.", tags: ["Hiện đại", "Tạp chí", "Nhiều ảnh", "Tối giản"], color: "Trắng", badge: "Mới", added: "2026-12-25", demo: ["so-1", "so-3", "so-2", "so-5", "so-4", "so-1", "so-3", "so-2", "so-1", "so-4", "so-5", "so-3"].map(n => `assets/demo/${n}.webp`) }, design);
})();
