/* =====================================================================
   Thiệp Xinh — CANVAS RENDERER (TXC)
   Hiển thị một THIẾT KẾ dạng dữ liệu (JSON) thành thiệp, dùng chung engine (modals, RSVP, lời chúc, nhạc, thanh nút…).
   - Thiệp = các section xếp dọc, khổ thiết kế 430px, co giãn theo bề ngang bằng CSS zoom.
   - section "free": cao cố định, mọi đối tượng (layer) đặt tuyệt đối.
   - section "flow": nội dung tiện ích chạy theo dòng (thông tin, tiệc, album, RSVP…) + layer trang trí đặt tuyệt đối
     neo theo mép trên (anchor:"top") hoặc mép dưới (anchor:"bottom").
   - Bìa (design.cover): một sân khấu cố định phủ màn hình, có nút #open.
   - Chữ / ảnh gắn dữ liệu thiệp qua layer.bind (tương tự semanticField của Mộng Mer).
   Định dạng: research/canvas-editor-architecture.md mục 3.  Dùng: TX.addCanvas(meta, design)
   ===================================================================== */
(function () {
  const TXC = window.TXC = {};
  const W = 430;
  const e = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v, f = 0) => (typeof v === "number" && isFinite(v) ? v : f);
  const px = v => +num(v).toFixed(2) + "px";

  /* ---------- tài nguyên: "lib:nhóm/tên" → assets/lib/img/nhóm/tên.webp ---------- */
  TXC.src = s => {
    s = String(s || "");
    if (s.startsWith("lib:")) return window.TXL ? TXL.lib(...s.slice(4).split("/")) : "";
    return /^(https?:|\.{0,2}\/|assets\/|blob:|data:image\/(png|jpe?g|webp|gif);)/.test(s) ? s : "";
  };

  /* ---------- hình dạng dùng chung: mặt nạ ảnh + tấm kính (toạ độ 0..100, co giãn theo khung) ---------- */
  TXC.SHAPES = {
    "wave-frame": "M8 6C20 1 30 5 42 3S66 0 78 4 96 3 97 14 99 30 96 44 99 62 96 80 98 92 88 97 72 99 58 96 44 99 28 97 12 99 4 92 2 80 5 66 1 50 4 34 1 18 8 6Z",
    "wave-top": "M0 9C10 2 22 1 34 6S56 12 68 7 88 0 100 5V100H0Z",
    "wave-band": "M0 14C14 4 30 3 46 10S76 18 88 9 98 4 100 6V88C86 97 70 98 54 91S24 83 12 92 2 96 0 95Z",
    "wavy-rect": "M10 2C30 4 52 0 74 3S96 1 98 12 96 34 99 56 96 80 98 92 88 99 66 96 40 99 18 97 2 98 1 86 4 62 1 40 3 18 10 2Z",
    "blob": "M50 2C70 1 92 10 97 32S94 72 82 86 58 100 36 96 6 84 3 60 4 22 18 9 36 2 50 2Z",
    "oval": "M50 0C78 0 100 22 100 50S78 100 50 100 0 78 0 50 22 0 50 0Z",
    "arch": "M0 50C0 22 22 0 50 0S100 22 100 50V100H0Z",
    "rounded": "M8 0H92Q100 0 100 8V92Q100 100 92 100H8Q0 100 0 92V8Q0 0 8 0Z",
    "arch-wave": "M0 34C0 15 15 0 34 0H66C85 0 100 15 100 34V93C86 99 70 95 52 97S16 100 0 94Z"
  };
  const shapePath = k => TXC.SHAPES[k] || (/^M[\d\sMLCSQTHVZmlcsqthvz.,-]+$/.test(String(k || "")) ? k : "");
  /* mặt nạ tan mép (gradient) — ảnh cưới hoà vào nền */
  TXC.FADES = {
    "fade-bottom": ["linear-gradient(to bottom,#000 68%,transparent 98%)"],
    "fade-tb": ["linear-gradient(to bottom,transparent 0,#000 20%,#000 68%,transparent 98%)"],
    "fade-edges": ["linear-gradient(to bottom,transparent 0,#000 12%,#000 74%,transparent 98%)", "linear-gradient(to right,transparent 0,#000 14%,#000 86%,transparent 100%)"],
    "fade-left-bottom": ["linear-gradient(to bottom,#000 66%,transparent 97%)", "linear-gradient(to right,transparent 0,#000 22%)"],
    "fade-oval": ["radial-gradient(ellipse 50% 50% at 50% 50%,#000 62%,transparent 100%)"]
  };
  TXC.maskCss = m => {
    if (!m) return "";
    if (TXC.FADES[m]) { const g = TXC.FADES[m].join(","), c = TXC.FADES[m].length > 1; return `-webkit-mask-image:${g};mask-image:${g};-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat${c ? ";-webkit-mask-composite:source-in;mask-composite:intersect" : ""}`; }
    let url = "";
    if (String(m).startsWith("lib:") || /^(assets\/|https?:)/.test(m)) url = TXC.src(m);
    else { const d = shapePath(m); if (d) url = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}"/></svg>`); }
    return url ? `-webkit-mask:url("${url}") center/100% 100% no-repeat;mask:url("${url}") center/100% 100% no-repeat` : "";
  };

  /* ---------- gắn dữ liệu ---------- */
  const pad = n => String(n).padStart(2, "0");
  TXC.BINDS = {
    "groom.short": "Tên chú rể (ngắn)", "groom.full": "Tên chú rể (đầy đủ)", "groom.role": "Vai vế chú rể", "groom.father": "Bố chú rể", "groom.mother": "Mẹ chú rể", "groom.addr": "Địa chỉ nhà trai",
    "bride.short": "Tên cô dâu (ngắn)", "bride.full": "Tên cô dâu (đầy đủ)", "bride.role": "Vai vế cô dâu", "bride.father": "Bố cô dâu", "bride.mother": "Mẹ cô dâu", "bride.addr": "Địa chỉ nhà gái",
    "first.short": "Tên người đứng trước", "second.short": "Tên người đứng sau",
    "date.dmy": "Ngày cưới 16 · 01 · 2027", "date.d": "Ngày", "date.m": "Tháng", "date.y": "Năm", "date.dow": "Thứ", "date.lunar": "Ngày âm lịch", "date.time": "Giờ tiệc", "date.dowtime": "Thứ · giờ tiệc", "date.slash": "Ngày cưới 16/01/2027", "date.dots": "Ngày cưới 16.01.2027", "date.full": "Thứ Bảy, 16 tháng 01 năm 2027", "welcome.time": "Giờ đón khách", "date.long": "ngày 16 tháng 1 năm 2027",
    "venue": "Nơi tổ chức tiệc", "address": "Địa chỉ tiệc", "title": "Tiêu đề thiệp", "intro": "Lời báo hỷ", "invite": "Chữ mời", "guest": "Dòng tên khách mời", "guestName": "Tên khách (mặc định: Quý khách)", "thanks": "Lời cảm ơn", "coverNote": "Lời ngỏ",
    "photo.cover": "Ảnh bìa", "photo.groom": "Ảnh chú rể", "photo.bride": "Ảnh cô dâu", "photo.foot": "Ảnh cuối thiệp"
  };
  TXC.val = (key, ctx) => {
    const { d, o, H } = ctx, U = window.U, [a, b] = H.names(d);
    const p = U && d.party && d.party.date ? U.parts(d.party.date) : { d: "", m: "", y: "", dow: "" };
    const ppl = { groom: d.groom, bride: d.bride, first: a, second: b };
    const [k1, k2] = String(key).split(".");
    if (ppl[k1]) return (ppl[k1] || {})[k2] || "";
    switch (key) {
      case "date.dmy": return p.d ? `${pad(p.d)} · ${pad(p.m)} · ${p.y}` : "";
      case "date.d": return p.d ? pad(p.d) : ""; case "date.m": return p.m ? pad(p.m) : ""; case "date.y": return p.y || "";
      case "date.dow": return p.dow || ""; case "date.lunar": return U ? U.lunarText(d.party.date) : "";
      case "date.dots": return p.d ? `${pad(p.d)}.${pad(p.m)}.${p.y}` : "";
      case "date.full": return p.d ? `${p.dow ? p.dow + ", " : ""}${pad(p.d)} tháng ${pad(p.m)} năm ${p.y}` : "";
      case "welcome.time": return d.party.welcome ? H.t(d, d.party.welcome) : "";
      case "date.slash": return p.d ? `${pad(p.d)}/${pad(p.m)}/${p.y}` : "";
      case "date.long": return p.d ? `ngày ${+p.d} tháng ${+p.m} năm ${p.y}` : "";
      case "guestName": return o.guest || "Quý khách";
      case "date.time": return H.t(d, d.party.time);
      case "date.dowtime": return [p.dow, H.t(d, d.party.time)].filter(Boolean).join(" · ");
      case "guest": return o.guest || ""; case "invite": return d.invite || "Thân mời";
      case "venue": return (d.party || {}).venue || ""; case "address": return (d.party || {}).address || "";
      case "title": return d.title || ""; case "intro": return d.intro || ""; case "thanks": return d.thanks || ""; case "coverNote": return d.coverNote || "";
    }
    const dp = o.demoPhotos || [];
    if (k1 === "photo") return (d.photos || {})[k2] || (k2 === "cover" && dp[0]) || (k2 === "foot" && dp[dp.length - 1]) || (k2 === "groom" && dp[9]) || (k2 === "bride" && dp[10]) || "";
    if (k1 === "album") { const al = (d.photos || {}).album || []; return al[+k2] || dp[+k2 + 1] || ""; }
    return "";
  };

  /* ---------- 1 layer → HTML ---------- */
  const fontCss = p => [
    p.font && `font-family:${p.font}`, p.size && `font-size:${px(p.size)}`, p.weight && `font-weight:${p.weight}`, p.italic && "font-style:italic",
    p.color && `color:${p.color}`, p.align && `text-align:${p.align};justify-content:${{ left: "flex-start", right: "flex-end" }[p.align] || "center"}`,
    p.lineHeight && `line-height:${p.lineHeight}`, p.letterSpacing != null && `letter-spacing:${p.letterSpacing}em`, p.transform && `text-transform:${p.transform}`,
    p.shadow && `text-shadow:${p.shadow}`, p.bg && `background:${p.bg}`, p.padding && `padding:${p.padding}`, p.radius && `border-radius:${px(p.radius)}`
  ].filter(Boolean).join(";");

  /* buổi tiệc chính (cùng buổi với tên nơi tiệc và lịch), không có địa chỉ thì lấy buổi đầu tiên có địa chỉ */
  const mainEv = d => { const E = d.events || [], m = E[(d.sd || {}).event]; return m && (m.venue || m.address) ? m : E.find(x => x.venue || x.address) || d.party || {}; };
  TXC.content = (L, ctx) => {
    const p = L.props || {};
    if (L.type === "text") {
      let html;
      if (L.bind) {
        const v = TXC.val(L.bind, ctx);
        if (!v && ctx.o.edit) return `<div class="cv-text cv-empty" style="${e(fontCss(p))}"><span>[${e(TXC.BINDS[L.bind] || L.bind)}]</span></div>`;
        if (!v && p.hideEmpty !== false) return null;
        html = (p.prefix ? e(p.prefix) : "") + e(v).replace(/\n/g, "<br>") + (p.suffix ? e(p.suffix) : "");
        if (L.bind === "guest") html = `${e(TXC.val("invite", ctx))} <b>${e(v)}</b>`;
      } else html = p.html || "";
      return `<div class="cv-text"${p.fitText ? " data-fit" : L.bind && !ctx.o.edit ? " data-vua" : ""} style="${e(fontCss(p))}"><span>${html}</span></div>`;
    }
    if (L.type === "image" || L.type === "deco") {
      const src = L.bind ? TXC.val(L.bind, ctx) : TXC.src(p.src);
      const c = p.crop || {}, fit = p.fit || (L.type === "deco" ? "contain" : "cover");
      const st = `object-fit:${fit};object-position:${num(c.fx, 50)}% ${num(c.fy, 50)}%${c.zoom > 1 ? `;transform:scale(${c.zoom});transform-origin:${num(c.fx, 50)}% ${num(c.fy, 50)}%` : ""}`;
      const img = src ? `<img src="${e(src)}" alt="" ${L.type === "deco" ? 'aria-hidden="true"' : ""} loading="${L.eager ? "eager" : "lazy"}" decoding="async" style="${st}">` : `<div class="cv-ph">${e(L.name || "Ảnh")}</div>`;
      const box = [p.radius && `border-radius:${px(p.radius)}`, p.boxShadow && `box-shadow:${p.boxShadow}`, p.border && `border:${p.border}`, TXC.maskCss(p.mask)].filter(Boolean).join(";");
      const filt = p.dropShadow ? ` style="filter:drop-shadow(${e(p.dropShadow)})"` : "";
      if (p.frame && p.frame.src) {
        const w = p.frame.win || [0, 0, 100, 100];
        return `<div class="cv-framed"${filt}><div class="cv-win" style="left:${w[0]}%;top:${w[1]}%;width:${w[2]}%;height:${w[3]}%;${e(box)}">${img}</div><img class="cv-frame" src="${e(TXC.src(p.frame.src))}" alt="" aria-hidden="true" loading="lazy"></div>`;
      }
      return `<div class="cv-img${L.type === "deco" ? " deco" : ""}" style="${e(box)}"${filt}>${img}</div>`;
    }
    if (L.type === "shape") {
      const r = p.kind === "ellipse" ? "50%" : px(p.radius || 0);
      if (p.kind === "glass") {
        const d = shapePath(p.path || "rounded"), gid = "g" + String(L.id).replace(/\W/g, "");
        const bgc = p.fill || "linear-gradient(160deg,rgba(255,255,255,.62),rgba(255,247,242,.38) 45%,rgba(255,255,255,.55))", bl = `-webkit-backdrop-filter:blur(${num(p.blur, 8)}px);backdrop-filter:blur(${num(p.blur, 8)}px)`;
        /* thẻ bo góc: dùng border-radius theo px để góc luôn tròn đều và viền sắc */
        if ((p.path || "rounded") === "rounded") return `<div class="cv-glassr" style="border-radius:${num(p.radius, 19)}px;background:${e(bgc)};${bl};${p.stroke === "none" ? "" : `border:${num(p.strokeWidth, 1.2)}px solid ${e(!p.stroke || p.stroke === "gold" ? "#cba968" : p.stroke)};`}box-shadow:${p.shadow ? e(p.shadow) + "," : ""}inset 0 0 9px rgba(255,255,255,.55)"></div>`;
        const stroke = p.stroke === "none" ? "" : `<svg class="cv-rim"${p.shadow ? ` style="filter:drop-shadow(${e(p.shadow)})"` : ""} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfae"/><stop offset=".35" stop-color="#b9914f"/><stop offset=".6" stop-color="#f6e6c0"/><stop offset="1" stop-color="#a7803f"/></linearGradient></defs><path d="${p.path === "wave-top" ? d.replace(/V100H0Z$/, "") : d}" fill="none" stroke="${p.stroke && p.stroke !== "gold" ? e(p.stroke) : `url(#${gid})`}" stroke-width="${num(p.strokeWidth, 1.2)}" vector-effect="non-scaling-stroke"/></svg>`;
        return `<div class="cv-glassw"><div class="cv-glass" style="${e(TXC.maskCss(d))};background:${e(p.fill || "linear-gradient(160deg,rgba(255,255,255,.62),rgba(255,247,242,.38) 45%,rgba(255,255,255,.55))")};-webkit-backdrop-filter:blur(${num(p.blur, 8)}px);backdrop-filter:blur(${num(p.blur, 8)}px)"></div>${stroke}</div>`;
      }
      if (p.kind === "line") return `<div class="cv-shape" style="border-top:${px(p.strokeWidth || 1)} ${p.strokeStyle || "solid"} ${e(p.stroke || "currentColor")};height:0;margin-top:50%"></div>`;
      return `<div class="cv-shape" style="background:${e(p.fill || "transparent")};border-radius:${r};${p.stroke ? `border:${px(p.strokeWidth || 1)} ${p.strokeStyle || "solid"} ${e(p.stroke)}` : ""}"></div>`;
    }
    if (L.type === "widget") {
      const { H } = ctx;
      if (p.kind === "open") return `<button class="cv-open${p.breathe ? " lnv-btn" : ""}" id="open" type="button" style="${e(fontCss(p))}">${e(p.label || "Mở thiệp")}</button>`;
      if (p.kind === "envelope") {
        const [a, b] = H.names(ctx.d), paper = TXC.src(p.paper), clasp = TXC.src(p.clasp);
        const pp = paper ? `background-image:url('${e(paper)}');background-size:${e(p.paperSize || "360px")}` : "";
        return `<div class="lnv" style="--lnv-ink:${e(p.color || "#523b36")};--lnv-acc:${e(p.accent || "#8f4f55")};--lnv-gold:${e(p.gold || "#b69257")}">
<div class="lnv-back" style="${pp}"></div>
<div class="lnv-cardw"><div class="lnv-card" style="${pp}"><div class="lnv-in">
<p class="lnv-k">${e(p.kicker || "Trân trọng kính mời")}</p><p class="lnv-guest">${e(ctx.o.guest || p.guest || "Quý khách")}</p><i class="lnv-rule"></i>
<p class="lnv-copy">${e(p.copy || "Đến dự lễ thành hôn của chúng tôi")}</p><p class="lnv-name">${e(a.short)}</p><p class="lnv-amp">&amp;</p><p class="lnv-name">${e(b.short)}</p><p class="lnv-date">${e(TXC.val("date.dmy", ctx))}</p></div></div></div>
<div class="lnv-front" style="${pp}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100L44 54M100 100L56 54" /></svg></div><div class="lnv-flap" style="${pp}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L50 100L100 0" /></svg></div>${clasp ? `<img class="lnv-clasp" src="${e(clasp)}" alt="" aria-hidden="true">` : ""}</div>`;
      }
      if (p.kind === "button") return `<button class="cv-btn" type="button" data-open="${e(p.action || "rsvp")}" style="${e(fontCss(p))}${p.border ? `;border:${e(p.border)}` : ""}">${e(p.label || "Xác nhận tham dự")}</button>`;
      if (p.kind === "mapbtn") { const pl = mainEv(ctx.d); return `<a class="cv-btn" href="${e(H.mapHref ? H.mapHref(pl) : "#")}" target="_blank" rel="noopener" style="${e(fontCss(p))};text-decoration:none;box-sizing:border-box${p.border ? `;border:${e(p.border)}` : ""}">${e(p.label || "Xem đường đi")}</a>`; }
      if (p.kind === "calendar") { const U = window.U, dt = (ctx.d.party || {}).date, pp = U && dt ? U.parts(dt) : null; return pp ? `<div class="cv-widget cv-cal"><p class="cv-calh">${e(p.title || `Tháng ${pp.mn} . ${pp.y}`)}</p><div class="grid" id="grid"></div></div>` : ""; }
      if (p.kind === "map") { const pl = mainEv(ctx.d); const src = H.embed ? H.embed(pl, ctx.o) : ""; return `<div class="cv-widget cv-map">${src ? `<iframe src="${e(src)}" title="Bản đồ" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>` : (H.MAP || "")}<a class="cv-mapbtn" href="${e(H.mapHref ? H.mapHref(pl) : "#")}" target="_blank" rel="noopener">${e(p.label || "Chỉ đường")}</a></div>`; }
      /* hộp quà ảnh thật: chạm → ảnh mở hiện, thẻ QR trồi lên; chạm lần nữa → cửa sổ mừng cưới */
      if (p.kind === "giftbox") {
        const bk = ctx.d.show.gift ? ctx.d.banks.filter(b => b.num) : []; if (!bk.length) return null;
        const qr = H.vietqr(bk[0]);
        return `<button class="cv-gift${/env/.test(p.closed) ? " env" : ""}" type="button" aria-label="Mở hộp quà mừng"><img class="gc" src="${e(TXC.src(p.closed))}" alt="" loading="lazy"><img class="go" src="${e(TXC.src(p.open))}" alt="" loading="lazy"><span class="gq">${qr ? `<img src="${e(qr)}" alt="Mã QR" onerror="this.style.display='none'">` : ""}<small>Chạm để xem</small></span></button>`;
      }
      if (p.kind === "schedule") { const T = (ctx.d.timeline || []).filter(r => r[0] || r[1]); return T.length ? `<div class="cv-widget cv-sched" style="${e(fontCss(p))}">${T.map(r => `<div class="row"><b>${e(H.t(ctx.d, r[0]))}</b><i></i><span>${e(r[1])}</span></div>`).join("")}</div>` : null; }
      if (p.kind === "dress") { const D = ctx.d.show.dress ? (ctx.d.dress || []) : []; return D.length ? `<div class="cv-widget cv-dress">${D.map(c => `<i style="background:${e(c.color || c)}"></i>`).join("")}</div>` : null; }
      if (p.kind === "countdown") return `<div class="cv-widget cv-count">${H.count()}</div>`;
      return "";
    }
    return "";
  };

  const ANIM = { "fade-in": "fade", "slide-up": "fade-up", "slide-down": "fade-down", "slide-left": "slide-r", "slide-right": "slide-l" };
  const opCss = (s, o) => `transform:perspective(1100px) translate(${num(s.x, 0)}px,${num(s.y, 0)}px) rotateX(${num(s.rx, 0)}deg) rotateY(${num(s.ry, 0)}deg) rotate(${num(s.r, 0)}deg) scale(${num(s.s, 1)});opacity:${num(s.o, 1)}${(s.org || o.org) ? `;transform-origin:${e(s.org || o.org)}` : ""}`;
  TXC.layer = (L, i, ctx) => {
    if (L.hidden) return ctx.o.edit ? `<div class="cv-l cv-lhide" data-lid="${e(L.id)}" hidden></div>` : "";
    const inner = TXC.content(L, ctx);
    if (inner == null) return "";
    const a = L.anim || {}, ai = a.in || {}, lp = a.loop || {};
    const flip = (L.flipX || L.flipY) ? `transform:scale(${L.flipX ? -1 : 1},${L.flipY ? -1 : 1})` : "";
    let h = `<div class="cv-c" style="${flip}">${inner}</div>`;
    if (lp.type === "sway") h = `<div class="cv-fill" data-sway style="--sa:${Math.min(num(lp.amp, 1.5), 3)}deg;--so:${e(lp.origin || "50% 100%")}${lp.dur ? `;animation-duration:${lp.dur}s` : ""}">${h}</div>`;
    else if (lp.type === "float") h = `<div class="cv-fill" data-bob${lp.amp || lp.dur ? ` style="${lp.amp ? `--ba:${num(lp.amp)}px;` : ""}${lp.dur ? `--sw:${num(lp.dur) / 2}s` : ""}"` : ""}>${h}</div>`;
    else if (lp.type === "twinkle") h = `<div class="cv-fill cv-twk" style="animation-duration:${num(lp.dur, 3)}s;animation-delay:-${(i * .37 % 3).toFixed(2)}s">${h}</div>`;
    else if (lp.type === "spin") h = `<div class="cv-fill cv-spin" style="animation-duration:${num(lp.dur, 6)}s">${h}</div>`;
    else if (lp.type === "shine") { const u = (L.props || {}).src ? TXC.src(L.props.src) : ""; h = `${h}<div class="cv-shine" style="${u ? `-webkit-mask:url('${e(u)}') center/${(L.props || {}).fit === "fill" ? "100% 100%" : (L.props || {}).fit === "cover" ? "cover" : "contain"} no-repeat;mask:url('${e(u)}') center/${(L.props || {}).fit === "fill" ? "100% 100%" : (L.props || {}).fit === "cover" ? "cover" : "contain"} no-repeat;` : ""}--shd:${num(lp.dur, 5)}s" aria-hidden="true"></div>`; }
    else if (lp.type === "pulse") h = `<div class="cv-fill cv-pulse"${lp.dur ? ` style="animation-duration:${lp.dur}s"` : ""}>${h}</div>`;
    if (ai.type && ai.type !== "none") h = `<div class="cv-fill" data-a="${e(ANIM[ai.type] || ai.type)}"${ai.delay ? ` data-d="${Math.round(ai.delay * 1000)}"` : ""}${ai.dur ? ` data-t="${Math.round(ai.dur * 1150)}"` : ""}>${h}</div>`;
    /* màn mở "stage": lớp ở bìa có trạng thái đầu (pre) và trạng thái khi mở (open); đơn vị px, độ, giây */
    if ((a.open || a.pre) && !ctx.o.edit) h = `<div class="cv-fill cv-op" data-o="${e(JSON.stringify(a.open || {}))}" style="${opCss(a.pre || {}, a.open || {})}">${h}</div>`;
    if (L.link && !ctx.o.edit) h = `<button class="cv-link" type="button" data-go="${e(L.link)}" aria-label="${e(L.linkLabel || "Tới mục này")}">${h}</button>`;
    if (a.parallax) h = `<div class="cv-fill" data-px="${num(a.parallax)}">${h}</div>`;
    const pos = L.anchor === "bottom" ? `bottom:${px(L.y)}` : `top:${px(L.y)}`;
    const st = `left:${px(L.x)};${pos};width:${px(L.w)};height:${px(L.h)};z-index:${num(L.z, i + 1)}${L.rot ? `;transform:rotate(${num(L.rot)}deg)` : ""}${L.opacity != null && L.opacity < 1 ? `;opacity:${L.opacity}` : ""}${(L.props || {}).blur && L.props.kind !== "glass" ? `;filter:blur(${num(L.props.blur)}px)` : ""}`;
    return `<div class="cv-l cv-${L.type}${L.cls ? " " + e(L.cls) : ""}" data-lid="${e(L.id)}" style="${e(st)}">${h}</div>`;
  };

  const bgCss = b => {
    if (!b) return "";
    const img = TXC.src(b.image);
    return [b.color && `background-color:${b.color}`, img && `background-image:url('${img}')`, img && `background-size:${b.size || "cover"}`, img && `background-repeat:${b.repeat || "no-repeat"}`, img && `background-position:${b.position || "center"}`].filter(Boolean).join(";");
  };

  /* ---------- chất liệu nền và mép chuyển mục ----------
     page.tex: "van-giay" | "van-vai": phủ vân giấy/vải + ánh sáng nhẹ lên MỌI mục chỉ có màu phẳng.
     page.mep: "song" (lượn mềm) | "xe" (giấy xé) | "vom" (vòm cong) | "mo" (tan dần) | "tan" (ảnh nền hiện dần); mepBg: màu mép khi nền mục vẽ bằng lớp hình: mép tự nhiên ở chỗ hai mục khác nền. Mục nào đã có dải ren, mây, lá… thì đặt mep: "" */
  const toi = c => { const m = /^#([0-9a-f]{6})$/i.exec(c || ""); if (!m) return false; const n = parseInt(m[1], 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 120; };
  const nenCss = (b, pg) => {
    if (b && b.grad) return `background:${b.grad}`;
    if (!b || !b.color || TXC.src(b.image) || !(pg && pg.tex)) return bgCss(b);
    const u = TXC.src("lib:textures/" + pg.tex), d = toi(b.color);
    return `background-color:${b.color};background-image:radial-gradient(110% 460px at 50% 0,rgba(255,255,255,${d ? .1 : .34}),transparent 72%),url('${u}');background-size:100% 100%,430px auto;background-blend-mode:normal,soft-light`;
  };
  TXC.mep = (k, n) => window.TXL ? TXL.mep(k, n) : "none";
  const mepHTML = (design, s) => {
    const pg = design.page, S = design.sections.filter(x => !x.hidden || x === s), i = S.indexOf(s), kind = s.mep != null ? s.mep : pg.mep;
    if (!kind || i < 1) return "";
    const key = x => x.bg ? (x.bg.color || "") + (x.bg.image || "") : "", me = key(s), tr = key(S[i - 1]);
    if (me === tr) return "";
    /* "tan": mục có ảnh nền thì đầu mục hiện dần từ màu của mục trước */
    if (kind === "tan") { const c = (S[i - 1].bg || pg.bg || {}).color || "#fff"; return `<i class="cv-mep" aria-hidden="true" style="top:0;height:170px;background:${e(c)};-webkit-mask-image:linear-gradient(#000,rgba(0,0,0,.6) 34%,transparent);mask-image:linear-gradient(#000,rgba(0,0,0,.6) 34%,transparent)"></i>`; }
    const css = nenCss(s.mepBg ? { color: s.mepBg } : s.bg || pg.bg, pg), H = kind === "vom" ? 72 : kind === "mo" ? 96 : kind === "xe" ? 44 : 52;
    const st = (m, h, top, x) => `${s.mepZ ? `z-index:${num(s.mepZ)};` : ""}top:${top}px;height:${h}px;${css};${x || ""}-webkit-mask:${m} 0 0/100% 100% no-repeat;mask:${m} 0 0/100% 100% no-repeat`;
    return (kind === "xe" ? `<i class="cv-mep" aria-hidden="true" style="${e(st(TXC.mep("xe", i + 20), H, -H - 3, "background:#fffdf8;opacity:.8;"))}"></i>` : kind === "song" ? `<i class="cv-mep" aria-hidden="true" style="${e(st(TXC.mep("song", i + 20), H, -H - 9, "opacity:.38;"))}"></i>` : "")
      + `<i class="cv-mep" aria-hidden="true" style="${e(st(TXC.mep(kind, i), H, 1 - H))}"></i>`;
  };

  /* ---------- công tắc ẩn/hiện của chủ thiệp và các khối bổ sung ----------
     Mẫu thiết kế tự do đặt từng lớp cố định nên không tự biết mục nào đang tắt. Trước khi dựng, TXC.theoMuc trả về bản thiết kế đã:
     - bỏ hẳn mục đang tắt (nhận ra mục qua dữ liệu và nút nằm trong nó), hoặc bỏ riêng phần đó rồi khép khoảng trống;
     - thêm khối lời chúc, chuyện tình yêu, buổi tiệc khác, trang phục nếu mẫu chưa có chỗ cho chúng. Khối lấy màu và chữ của chính mẫu. */
  const la = (L, k) => L.type === "widget" && L.props.kind === k, nut = (L, a) => la(L, "button") && (L.props.action || "rsvp") === a, FAM = /^(groom|bride|first|second)\.(father|mother|addr)$/;
  /* khép khoảng trống [y0, y1] của một mục, chừa lại phần đang có lớp nội dung khác */
  const khep = (s, ls, y0, y1) => {
    const nd = ls.filter(L => L.anchor !== "bottom" && (L.type === "text" || L.type === "widget" || L.type === "image")).map(L => [L.y, L.y + L.h]).filter(x => x[1] > y0 + 6 && x[0] < y1 - 6).sort((a, b) => a[0] - b[0]);
    let best = [0, 0], c = y0; nd.concat([[y1, y1]]).forEach(([a, b]) => { if (Math.min(a, y1) - c > best[1] - best[0]) best = [c, Math.min(a, y1)]; c = Math.max(c, b); });
    const [a, b] = best, k = b - a - 12; if (k < 30) return;
    ls.forEach(L => { if (L.anchor === "bottom") return; if (L.y >= b - 14) L.y -= k; else if (L.y <= a + 4 && L.y + L.h >= b - 4) { if (L.h - k > 60 && (L.type === "shape" || (L.props || {}).fit === "fill" || (L.props || {}).fit === "cover" || L.type === "image")) L.h -= k; } else if (L.y + L.h / 2 > (a + b) / 2 && L.y > a) L.y = Math.max(a, L.y - k); });
    s.h -= k;
  };
  TXC.theoMuc = (design, ctx) => {
    const d = ctx.d, S = d.show || {}, tat = k => S[k] === false, G = !tat("gift") && (d.banks || []).some(b => b.num), ra = [], lop = {};
    design.layers.forEach(L => { (lop[L.sec] = lop[L.sec] || []).push(L); });
    const doi = tat("family") || tat("couple") || tat("timeline") || tat("note") || tat("rsvp") || tat("wishes") || tat("album") || tat("sd") || tat("events") || tat("thanks") || !G;
    const co = {};   /* mục mẫu đã có sẵn chỗ */
    design.sections.forEach(s0 => {
      if (s0.hidden) return;
      let ls = (lop[s0.id] || []).filter(L => !L.hidden), s = s0; const b = ls.map(L => L.bind).filter(Boolean), W = k => ls.some(L => la(L, k)), N = a => ls.some(L => nut(L, a));
      (s.widgets || []).forEach(k => co[k] = s.id); if (W("dress")) co.dress = s.id; if (W("map") || b.includes("venue")) co.venue = s.id; if (b.some(x => FAM.test(x))) co.fam = s.id; if (N("rsvp")) co.rsvpAt = s.id; if (W("giftbox") || N("giftM")) co.gift = s.id; if (W("calendar")) co.cal = co.cal || s.id;
      if (s === design.sections[0]) { ra.push([s, tat("note") ? ls.filter(L => L.bind !== "coverNote") : ls]); return; }
      if (s.type === "flow" || !doi) { ra.push([s, ls]); return; }
      const fam = b.some(x => FAM.test(x)), cap = b.includes("photo.groom") || b.includes("photo.bride"), chiAnh = b.length && b.every(x => /^(album\.|photo\.|(groom|bride|first|second)\.(short|full)$)/.test(x)) && b.some(x => /^album/.test(x)) && !ls.some(L => L.type === "widget");
      /* cả mục chỉ nói về thứ đang tắt */
      if (N("rsvp") ? tat("rsvp") : (W("giftbox") || N("giftM")) && !G) return;
      if (chiAnh && tat("album")) return;
      if (b.includes("thanks") && tat("thanks")) return;
      if (W("schedule") && !b.includes("venue") && !W("calendar") && tat("timeline") && !(W("dress") && S.dress && (d.dress || []).length)) return;
      if (W("map") && !W("calendar") && tat("events")) return;
      if (W("calendar") && !W("map") && !b.includes("venue") && tat("sd")) return;
      if (b.includes("coverNote") && tat("note") && !fam && !b.includes("guestName") && !b.includes("intro")) return;
      if (fam && tat("family") && !b.includes("coverNote") && !b.includes("intro") && (!cap || tat("couple"))) return;
      if (cap && !fam && tat("couple") && !b.some(x => /^(album|photo\.cover|date|venue)/.test(x))) return;
      /* còn lại: bỏ riêng phần đang tắt */
      const bo = new Set(), khoang = [];
      const gom = (xs, tren) => { if (!xs.length) return; const x0 = Math.min(...xs.map(L => L.x)), x1 = Math.max(...xs.map(L => L.x + L.w)), y0 = Math.min(...xs.map(L => L.y)), y1 = Math.max(...xs.map(L => L.y + L.h));
        let t = y0; ls.forEach(L => { if (L.bind || L.anchor === "bottom" || bo.has(L) || !(L.type === "text" || (L.type === "shape" && L.h <= 14) || (L.type === "deco" && L.h <= 50))) return; const m = L.y + L.h / 2; if (m > y0 - tren && m < y1 && L.y < y1 && L.x < x1 - 4 && L.x + L.w > x0 + 4 && L.w < 420) { bo.add(L); if (L.type === "text") t = Math.min(t, L.y); } });
        xs.forEach(L => bo.add(L)); khoang.push([t, y1]); };
      if (fam && tat("family")) { const f = ls.filter(L => FAM.test(L.bind || "")); ["groom", "bride"].forEach(k => gom(f.filter(L => L.bind.startsWith(k)), 46)); }
      /* ảnh chân dung hai người: bỏ ảnh, khung quanh ảnh và tên nằm sát dưới ảnh */
      if (cap && tat("couple")) ls.filter(L => /^photo\.(groom|bride)$/.test(L.bind || "")).forEach(P => {
        ls.forEach(L => { if (bo.has(L) || L === P || L.anchor === "bottom") return; const cx = L.x + L.w / 2, cy = L.y + L.h / 2, m = P.w * .14, o = cx > P.x - m && cx < P.x + P.w + m;
          if (/^(groom|bride|first|second)\.(short|full)$/.test(L.bind || "") ? o && cy > P.y && cy < P.y + P.h + 60 : !L.bind && L.type !== "widget" && o && cy > P.y - m && cy < P.y + P.h + m && L.w <= P.w * 1.6 && L.h <= P.h * 1.6) bo.add(L); });
        bo.add(P); khoang.push([P.y, P.y + P.h]); });
      if (b.includes("coverNote") && tat("note")) gom(ls.filter(L => L.bind === "coverNote"), 0);
      if (tat("timeline")) gom(ls.filter(L => la(L, "schedule")), 84);
      if (tat("wishes")) ls.filter(L => nut(L, "wishM")).forEach(L => bo.add(L));
      if (!G) ls.filter(L => nut(L, "giftM")).forEach(L => bo.add(L));
      if (bo.size) {
        /* tấm nền (thẻ, khung giấy) chỉ ôm phần vừa bỏ thì bỏ theo; đường kẻ nằm trong khoảng trống cũng vậy */
        const nd = L => L.type === "text" || L.type === "widget" || L.bind, trong = (L, C) => { const x = L.x + L.w / 2, y = L.y + L.h / 2; return x > C.x && x < C.x + C.w && y > C.y && y < C.y + C.h; };
        ls.filter(C => !nd(C) && !bo.has(C) && C.anchor !== "bottom" && C.h >= 60 && C.w >= 60 && C.h < (s0.h || 600) * .8).forEach(C => { const x = ls.filter(L => nd(L) && trong(L, C)); if (x.length && x.every(L => bo.has(L))) { bo.add(C); khoang.push([C.y, C.y + C.h]); } });
        ls.forEach(L => { if (!nd(L) && !bo.has(L) && L.type === "shape" && Math.min(L.w, L.h) <= 16 && khoang.some(k => Math.min(L.y + L.h, k[1]) - Math.max(L.y, k[0]) > L.h * .6)) bo.add(L); });
        if (!ls.some(L => !bo.has(L) && (L.bind || L.type === "widget"))) return;   /* chỉ còn mỗi tiêu đề */
        s = Object.assign({}, s0); ls = ls.filter(L => !bo.has(L)).map(L => Object.assign({}, L));
        const kh = khoang.sort((x, y) => x[0] - y[0]).reduce((m, x) => { const t = m[m.length - 1]; if (t && x[0] <= t[1] + 4) t[1] = Math.max(t[1], x[1]); else m.push(x.slice()); return m; }, []);
        kh.reverse().forEach(k => khep(s, ls, k[0], k[1]));
      }
      ra.push([s, ls]);
    });
    /* khối bổ sung. Dữ liệu mẫu còn nguyên thì không tính là khách đã nhập */
    if (ctx.o.mode !== "thumb") {
      /* chỉ để lộ ảnh nền trang khi ảnh cùng độ sáng với màu nền chữ, nếu không chữ sẽ chìm */
      const P = design.page || {}, nenAnh = (P.bg || {}).image && tuongPhan(P.bg.color, (P.theme || {}).bg) < 1.4 && tuongPhan(P.bg.color, (P.theme || {}).bg) > 0;
      const M = window.TX && TX.sample ? TX.sample() : {}, giong = (x, y) => JSON.stringify(x) === JSON.stringify(y), i = k => ra.findIndex(x => x[0].id === k), them = (sau, k) => { const at = i(sau); ra.splice(at < 0 ? ra.length - 1 : at + 1, 0, [{ id: "x-" + k, type: "flow", widgets: ["x-" + k], bg: nenAnh ? undefined : { color: ((design.page || {}).theme || {}).bg || "#fff" }, pad: [0, 0] }, []]); };
      const ev = TXC.tiecKhac(d);
      if (!co.wishes && !tat("wishes")) them(co.rsvpAt && i(co.rsvpAt) >= 0 ? co.rsvpAt : co.gift || co.venue, "wishes");
      if (!co.dress && S.dress && (d.dress || []).length) them(co.venue, "dress");
      if (co.venue && !(design.sections.find(s => s.id === co.venue) || {}).widgets && !tat("events") && ev.length) them(co.venue, "events");
      if (!co.story && !tat("story") && (d.story || []).some(x => x.title || x.text) && !giong(d.story, M.story)) them(co.fam && i(co.fam) >= 0 ? co.fam : design.sections[0].id, "story");
    }
    return Object.assign({}, design, { sections: ra.map(x => x[0]), layers: [].concat((lop.cover || []), ...ra.map(x => x[1])) });
  };
  /* các buổi tiệc ngoài buổi chính, bỏ những buổi còn nguyên chữ mẫu */
  TXC.tiecKhac = d => { const m = mainEv(d), M = ((window.TX && TX.sample ? TX.sample() : {}).events || []).map(x => x.venue + "|" + x.address); return (d.events || []).filter(x => x !== m && (x.venue || x.address) && !M.includes((x.venue || "") + "|" + (x.address || ""))); };
  const LOI = { "trang-doi": "Bạn đọc viết", "vang-bo": "Nhắn hai đứa", "buu-anh": "Thư gửi về", "rap-cu": "Lời khán giả", "bang-tinh": "Lời chúc", "nen-trang": "Thắp một lời chúc", "lanh-o-liu": "Lời chúc thêu tay", "hong-nhung": "Những lá thư gửi về", "man-nhung": "Khán giả nhắn gửi", "khu-vuon": "Gieo một lời chúc", "dang-hoa": "Lời chúc đêm hội", "vuon-o-liu": "Lời chúc bên bàn tiệc", "phong-tranh": "Sổ ghi cảm nghĩ", "phung-kim": "Lời chúc phúc", "so-dac-biet": "Thư bạn đọc", "song-hy": "Lời chúc hỷ", "giay-do": "Lời chúc viết tay", "ruou-vang": "Lời chúc đầu ly", "giai-dieu-tim": "Lời nhắn thính giả" };
  const KHOI = {
    wishes: (d, h, ctx) => `${h(LOI[ctx.o.tid] || "Lời chúc của mọi người")}<div class="wish-list rv"><div class="wish-roll" id="roll"></div></div><div class="btns rv"><button class="btn solid" type="button" data-open="wishM">Gửi lời chúc</button></div>`,
    story: (d, h, ctx) => `${h(ctx.o.tid === "hop-thu-hong" ? "Những cột mốc" : "Chuyện chúng mình")}<ol class="xt">${d.story.filter(x => x.title || x.text).map(x => `<li class="rv"><small>${e(x.when)}</small><b>${e(x.title)}</b>${x.text ? `<p>${e(x.text)}</p>` : ""}</li>`).join("")}</ol>`,
    events: (d, h, ctx) => `${h(TXC.tiecKhac(d).length > 1 ? "Các buổi tiệc khác" : e(TXC.tiecKhac(d)[0].title || "Buổi tiệc khác"))}${TXC.tiecKhac(d).map((x, i, A) => `<div class="xe rv">${A.length > 1 ? `<b>${e(x.title)}</b>` : ""}<p class="xg">${[x.time && ctx.H.t(d, x.time), x.date && ctx.H.dm(x.date)].filter(Boolean).map(e).join(", ")}</p><p class="xv">${e(x.venue)}</p><p>${e(x.address)}</p><div class="btns"><a class="btn line" href="${e(ctx.H.mapHref(x))}" target="_blank" rel="noopener">Chỉ đường</a></div></div>`).join("")}`,
    dress: (d, h) => `${h("Trang phục")}<div class="sw rv">${d.dress.map(c => `<span style="background:${/^#[0-9a-f]{3,8}$/i.test(c) ? c : "#ccc"}"></span>`).join("")}</div>${d.dressNote ? `<p class="xn rv">${e(d.dressNote)}</p>` : ""}`
  };
  const sang = c => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c || ""); if (!m) return null; const h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1], f = i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(0) + .7152 * f(2) + .0722 * f(4); };
  const tuongPhan = (a, b) => { const x = sang(a), y = sang(b); return x == null || y == null ? 0 : (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  /* chữ và màu nhấn của khối bổ sung phải đọc được trên nền mẫu */
  const mauKhoi = t => { const bg = t.bg || "#ffffff", chon = (ds, min) => ds.find(c => tuongPhan(c, bg) >= min) || (sang(bg) > .3 ? "#26221c" : "#f7efe0"); return `--xi:${chon([t.ink, t["block-ink"]], 6)};--xa:${chon([t.accent, t.gold, t.hl], 4.5)}`; };
  /* tiêu đề lấy đúng kiểu chữ tiêu đề lớn nhất ở các mục của mẫu */
  const kieuDau = design => { const T = design.layers.filter(L => L.type === "text" && !L.bind && L.sec !== "cover" && L.sec !== design.sections[0].id && (L.props.size || 0) >= 24 && (L.props.size || 0) <= 80 && String(L.props.html || "").replace(/<[^>]+>/g, "").length > 5).sort((a, b) => b.props.size - a.props.size)[0], p = T ? T.props : {}, bg = ((design.page || {}).theme || {}).bg; return fontCss({ font: p.font || "var(--serif)", weight: p.weight || 400, color: tuongPhan(p.color, bg) >= 3.2 ? p.color : "", italic: p.italic, transform: p.transform, letterSpacing: p.letterSpacing > .06 ? .06 : p.letterSpacing, size: Math.min(46, Math.max(30, p.size || 34)), lineHeight: 1.2 }); };

  /* ---------- section ---------- */
  const WHEN = {
    note: d => d.show.note && d.coverNote, info: () => true, couple: d => d.show.couple, story: d => d.show.story && d.story.some(x => x.title || x.text),
    album: d => d.show.album, party: d => d.show.sd, venue: d => d.show.events, timeline: d => d.show.timeline && d.timeline.some(r => r[0] || r[1]),
    dress: d => d.show.dress && (d.dress || []).length, rsvp: d => d.show.rsvp && d.rsvp.mode === "inline", wishes: d => d.show.wishes,
    gift: d => d.show.gift && d.banks.some(b => b.num), thanks: d => d.show.thanks
  };
  TXC.widget = (k, ctx) => {
    const { sec, d, o } = ctx, f = sec[k];
    if (/^x-/.test(k)) return `<div class="xk" style="${mauKhoi((ctx.goc || ctx.design).page.theme || {})}">${KHOI[k.slice(2)](d, t => `<h2 class="rv" style="${e(kieuDau(ctx.goc || ctx.design))}">${t}</h2>`, ctx)}</div>`;
    if (!f || (WHEN[k] && !WHEN[k](d))) return "";
    try {
      let h = f.length > 1 ? f(d, o) : f(d);
      /* icon lịch trình: thay icon nét bằng ảnh minh hoạ của bộ thiết kế (page.icons) */
      const ic = ctx.design && ctx.design.page.icons;
      if (k === "timeline" && ic) Object.entries(ic).forEach(([name, src]) => { if (ctx.H.icons[name]) h = h.split(ctx.H.icons[name]).join(`<img class="cv-ico" src="${e(TXC.src(src))}" alt="" aria-hidden="true">`); });
      return h;
    } catch (er) { console.error("widget " + k, er); return ""; }
  };
  TXC.section = (design, s, ctx) => {
    if (s.hidden && !ctx.o.edit) return "";
    const ed = ctx.o.edit ? (s.hidden ? " cv-shide" : "") : "";
    const lay = design.layers.filter(L => L.sec === s.id).map((L, i) => TXC.layer(L, i, ctx)).join("");
    if (s.type === "flow") {
      const body = (s.widgets || []).map(k => TXC.widget(k, ctx)).join("\n");
      if (!body.trim() && !ctx.o.edit) return "";
      return `<section class="cv-sec cv-flow${ed}${s.cls ? " " + e(s.cls) : ""}" data-sid="${e(s.id)}" style="${e(nenCss(s.bg, design.page))};padding:${px(num((s.pad || [])[0], 0))} 0 ${px(num((s.pad || [])[1], 0))}">${mepHTML(design, s)}${lay}<div class="cv-body">${body.trim() ? body : `<p class="cv-nowidget">Tiện ích ${e((s.widgets || []).join(", ") || "(chưa có)")} đang ẩn vì thiệp chưa có dữ liệu cho phần này</p>`}</div></section>`;
    }
    return `<section class="cv-sec cv-free${ed}${s.cls ? " " + e(s.cls) : ""}" data-sid="${e(s.id)}" style="height:${px(s.h || 600)};${e(nenCss(s.bg, design.page))}">${mepHTML(design, s)}${lay}</section>`;
  };
  TXC.cover = (design, ctx) => {
    const c = design.cover;
    if (!c || ctx.o.edit) return "";
    const ls = design.layers.filter(L => L.sec === "cover");
    /* khách có tên mà màn chờ của mẫu chưa có chỗ ghi tên: gắn nhãn giấy ngay dưới nút mở */
    const nut = ls.find(L => (L.props || {}).kind === "open" && !L.hidden), ten = ctx.o.guest;
    const moi = ten && nut && !ls.some(L => /^guest/.test(L.bind || "") && !L.hidden && !(L.anim && L.anim.pre && L.anim.pre.o === 0)) ? `<p class="cv-moi" style="top:${px(num(nut.y) + num(nut.h) + 50 > num(c.h, 760) ? num(nut.y) - 54 : num(nut.y) + num(nut.h) + 16)};left:${px(num(nut.x) + num(nut.w) / 2)}">${e(ctx.d.invite || "Thân mời")} <b>${e(ten)}</b></p>` : "";
    return `<div class="cover cv-cover${(design.page.opening || {}).cot ? " khung" : ""}" id="cover" data-hold="${num((design.page.opening || {}).hold, 0)}" style="${e(nenCss(c.bg, design.page))}"><div class="cv-stage" style="height:${px(c.h || 760)}">${ls.map((L, i) => TXC.layer(L, i, ctx)).join("")}${moi}</div></div>`;
  };
  TXC.body = (design, ctx) => {
    ctx.goc = design; if (!ctx.o.edit) design = TXC.theoMuc(design, ctx);
    ctx.design = design;
    /* chế độ chỉnh sửa: bìa hiện như một section đầu tiên (id "cover") để kéo thả được */
    const cov = ctx.o.edit && design.cover ? `<section class="cv-sec cv-free cv-coversec" data-sid="cover" style="height:${px(design.cover.h || 760)};${e(bgCss(design.cover.bg))}">${design.layers.filter(L => L.sec === "cover").map((L, i) => TXC.layer(L, i, ctx)).join("")}</section>` : "";
    return `<div class="cv${ctx.o.edit ? " cv-edit" : ""}" style="${e(nenCss(design.page.bg, design.page))}">${cov}${design.sections.map(s => { try { return TXC.section(design, s, ctx); } catch (er) { console.error("section " + s.id, er); return ""; } }).join("\n")}</div>`;
  };

  /* dựng lại 1 layer / 1 section (trình thiết kế) */
  TXC.layerHTML = (design, id, ctx) => {
    const L = design.layers.find(x => x.id === id); if (!L) return "";
    const i = design.layers.filter(x => x.sec === L.sec).indexOf(L);
    return TXC.layer(L, i, ctx);
  };
  TXC.sectionHTML = (design, sid, ctx) => {
    ctx.design = design;
    if (sid === "cover") return TXC.body(design, ctx).match(/<section class="cv-sec cv-free cv-coversec"[\s\S]*?<\/section>/)[0];
    const s = design.sections.find(x => x.id === sid); return s ? TXC.section(design, s, ctx) : "";
  };

  /* ---------- CSS + script dùng chung cho mọi thiết kế ---------- */
  TXC.CSS = `
.page{max-width:none;background:transparent;box-shadow:none}
.cv{width:${W}px;zoom:var(--k,1);margin:0 auto;position:relative;z-index:0;overflow:hidden}
.cv-sec{position:relative;width:${W}px}
/* khối bổ sung: lời chúc, chuyện, tiệc khác, trang phục */
.xk{padding:64px 34px 60px;color:var(--xi);text-align:center;font-family:var(--sans)}
.xk h2{margin:0 0 6px;color:var(--xi)}
.xk .wish-list{margin-top:18px}.xk .wish{background:none;border:0;border-top:1px solid var(--line);border-radius:0;padding:16px 2px;text-align:left}.xk .wish-list.it .wish:first-child{border-top:0}
.xk .wish b{color:var(--xa);font:700 17px/1.4 var(--serif)}.xk .wish p{font-size:15.5px;line-height:1.55;opacity:1;color:var(--xi)}
.xk .btns{margin-top:24px}.xk .btn.line{color:var(--xa);border-color:var(--xa)}
.xt{list-style:none;margin:22px 0 0;padding:0;text-align:left}.xt li{padding:18px 0;border-top:1px solid var(--line)}.xt li:first-child{border-top:0}.xt small{display:block;font:600 15px var(--serif);color:var(--xa)}.xt b{display:block;font:600 21px/1.35 var(--serif)}.xt p{margin:6px 0 0;font-size:15.5px;line-height:1.6;color:var(--xi)}
.xe{margin-top:20px}.xe+.xe{padding-top:22px;border-top:1px solid var(--line)}.xe b{font:600 20px var(--serif)}.xe p{margin:4px 0 0;font-size:15.5px;line-height:1.5}.xe .xg{color:var(--xa);font-weight:600}.xe .xv{font:600 22px/1.3 var(--serif);margin-top:8px}.xe .btns{margin-top:16px}
.xk .sw{margin-top:22px}.xn{margin:16px auto 0;font-size:15.5px;line-height:1.6;max-width:32ch}
.cv-mep{position:absolute;left:0;right:0;z-index:0;pointer-events:none}
.cv-flow>.cv-body{position:relative;z-index:5}
.cv-l{position:absolute;box-sizing:border-box}
.cv-fill,.cv-c{width:100%;height:100%}
.cv-text{width:100%;height:100%;display:flex;align-items:center;flex-wrap:wrap;align-content:center;white-space:normal;overflow-wrap:break-word}
.cv-text>span{display:block;width:100%;text-wrap:balance}
.cv-text p{margin:0;width:100%}
.cv-img,.cv-framed{position:relative;width:100%;height:100%;overflow:hidden}
.cv-img.deco{overflow:visible}
.cv-img img,.cv-win img{display:block;width:100%;height:100%;max-width:none}
.cv-win{position:absolute;overflow:hidden;background:var(--ph1,#eee)}
.cv-frame{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.cv-ph{width:100%;height:100%;display:grid;place-items:center;background:var(--ph1,#eee);color:var(--soft,#999);font:12px var(--sans,sans-serif)}
.cv-shape{width:100%;height:100%}
.cv-glassr{width:100%;height:100%;box-sizing:border-box}
.cv-glassw{position:relative;width:100%;height:100%}
.cv-glass{position:absolute;inset:0}
.cv-rim{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;filter:drop-shadow(0 1px 1px rgba(120,90,40,.25))}
/* phong bì ngọc (màn mở envelope-pearl) */
.lnv{position:relative;width:100%;height:100%;perspective:1400px;color:var(--lnv-ink)}
.lnv-back,.lnv-front,.lnv-flap,.lnv-card{position:absolute;left:0;right:0;background-color:#f4efe7;background-repeat:repeat}
.lnv-back{top:0;bottom:0;filter:brightness(.9);box-shadow:0 18px 40px -18px rgba(90,60,40,.45);border-radius:3px}
.lnv-front{bottom:0;height:100%;clip-path:polygon(0 0,50% 58%,100% 0,100% 100%,0 100%);filter:brightness(1.02);box-shadow:inset 0 0 0 1px rgba(182,146,87,.35);z-index:3}
.lnv-flap{top:0;height:58%;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;transition:transform 1.1s cubic-bezier(.5,0,.3,1),filter 1.1s;z-index:4;filter:brightness(1.04) drop-shadow(0 3px 4px rgba(90,60,40,.18))}
.lnv-front svg,.lnv-flap svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.lnv-front path,.lnv-flap path{fill:none;stroke:var(--lnv-gold);stroke-width:1.1;vector-effect:non-scaling-stroke;opacity:.8}.lnv-front path{opacity:.45}
.lnv-clasp{position:absolute;left:50%;top:58%;width:9%;aspect-ratio:1;transform:translate(-50%,-50%);z-index:5;transition:top 1.1s cubic-bezier(.5,0,.3,1),opacity .6s;filter:drop-shadow(0 3px 4px rgba(90,60,40,.35))}
.lnv-cardw{position:absolute;left:0;right:0;top:-220%;bottom:0;overflow:hidden;z-index:2;pointer-events:none}
.lnv-card{background-color:#fffdf8;left:6%;right:6%;top:70.6%;height:46.9%;border-radius:999px 999px 4px 4px/150px 150px 4px 4px;box-shadow:inset 0 0 0 1px rgba(182,146,87,.8),inset 0 0 0 6px rgba(255,255,255,.55),inset 0 0 0 7px rgba(182,146,87,.45),0 10px 30px -12px rgba(90,60,40,.4);z-index:2;transition:transform 2s cubic-bezier(.3,.7,.2,1)}
.lnv-in{position:absolute;left:0;right:0;top:13%;text-align:center;padding:0 9%;opacity:0;transform:translateY(18px) scale(.985);transition:opacity .75s ease,transform .9s cubic-bezier(.2,.75,.2,1)}
.lnv-in p{margin:0}
.lnv-k,.lnv-copy{font:400 13px/1.35 "Playfair Display",Georgia,serif;letter-spacing:.14em;text-transform:uppercase}
.lnv-copy{font-size:11.5px;letter-spacing:.11em}
.lnv-guest{margin-top:12px;color:var(--lnv-acc);font:400 28px/1.1 "Playfair Display",Georgia,serif}
.lnv-rule{display:block;width:66%;height:1px;margin:12px auto;background:linear-gradient(90deg,transparent,var(--lnv-gold) 18%,var(--lnv-gold) 47%,transparent 47%,transparent 53%,var(--lnv-gold) 53%,var(--lnv-gold) 82%,transparent)}
.lnv-name{margin-top:8px!important;color:#936c75;font:400 40px/1.05 "Imperial Script",cursive}
.lnv-amp{color:#b08b4f;font:400 36px/.8 "Imperial Script",cursive}
.lnv-date{margin-top:12px!important;font:400 20px/1 "Bodoni Moda",Georgia,serif;letter-spacing:.1em}
.cv-cover.lnv-go #open,.cv-cover.lnv-go .lnv-hide{opacity:0;filter:blur(5px);transform:translateY(-8px) scale(.94);pointer-events:none;transition:opacity .58s cubic-bezier(.22,.61,.36,1),transform .62s cubic-bezier(.22,.61,.36,1),filter .5s}
.cv-cover.lnv-flip .lnv-flap{transform:rotateX(180deg);filter:brightness(.97);z-index:1}
.cv-cover.lnv-flip .lnv-clasp{top:-4%;opacity:0}
.cv-cover.lnv-up .lnv-card{transform:translateY(-54%)}
.cv-cover.lnv-txt .lnv-in{opacity:1;transform:none}
.cv-cover.lnv-end{opacity:0;filter:blur(8px);transform:scale(1.015);transition:opacity 1.2s ease,filter 1.2s ease,transform 1.2s ease;pointer-events:none}
.cv-open.lnv-btn{animation:lnv-breathe 2.2s ease-in-out infinite}
@keyframes lnv-breathe{0%,100%{box-shadow:inset 0 1px rgba(255,255,255,.55),0 8px 22px rgba(91,55,51,.2)}50%{box-shadow:inset 0 1px rgba(255,255,255,.65),0 10px 28px rgba(143,79,85,.34),0 0 0 4px rgba(225,194,133,.12)}}
.cv-twk{animation:cv-twk 3s ease-in-out infinite}@keyframes cv-twk{0%,100%{opacity:.15;transform:scale(.7)}50%{opacity:1;transform:scale(1.1)}}
.cv-spin{animation:cv-spin 6s linear infinite}@keyframes cv-spin{to{transform:rotate(360deg)}}
.cv-shine{position:absolute;inset:0;pointer-events:none;overflow:hidden}.cv-shine::after{content:"";position:absolute;top:-20%;bottom:-20%;left:-60%;width:45%;background:linear-gradient(100deg,transparent,rgba(255,246,214,.75),transparent);transform:skewX(-18deg);animation:cv-shine var(--shd,5s) ease-in-out infinite}
@keyframes cv-shine{0%,55%{left:-60%}100%{left:130%}}
.cv-link{all:unset;display:block;width:100%;height:100%;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .25s}.cv-link:active{transform:scale(.97)}.cv-link:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:8px}
.cv-l:has(>.cv-link),.cv-l:has(.cv-link) *{pointer-events:auto!important}
.cv:not(.cv-edit) .cv-pass,.cv:not(.cv-edit) .cv-pass *{pointer-events:none!important}
.cv-op{will-change:transform,opacity;backface-visibility:visible}
.cv-gift{all:unset;position:relative;display:block;width:100%;height:100%;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cv-gift>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;transition:opacity .5s,transform .6s cubic-bezier(.3,1.3,.5,1);filter:drop-shadow(0 14px 16px rgba(40,30,20,.2))}
.cv-gift .go{opacity:0;transform:scale(.96)}.cv-gift.on .go{opacity:1;transform:none}.cv-gift.on .gc{opacity:0;transform:scale(1.03)}.cv-gift.env:not(.on) .gc{transform:translateY(-15%)}
.cv-gift .gq{position:absolute;left:32%;bottom:44%;width:36%;padding:7px 7px 5px;box-sizing:border-box;background:#fff;border-radius:8px;box-shadow:0 8px 22px rgba(40,30,20,.28);text-align:center;opacity:0;transform:translateY(46%) scale(.7);transition:transform .7s cubic-bezier(.2,1.2,.4,1) .3s,opacity .3s .3s;font:500 11px/1.3 var(--sans);color:var(--ink)}
.cv-gift .gq img{display:block;width:100%;aspect-ratio:1;object-fit:contain}.cv-gift .gq small{display:block;font-size:11px;padding-top:3px}.cv-gift.on .gq{opacity:1;transform:rotate(-3deg)}
.cv-gift:not(.on):not(.env):hover .gc{transform:scale(1.02)}.cv-gift:focus-visible{outline:2px solid currentColor;outline-offset:4px;border-radius:10px}
.cv-sched .row{display:flex;align-items:center}.cv-sched .row b{font-weight:inherit;flex:none}.cv-sched .row span{flex:1}
.cv-dress{display:flex;justify-content:center;gap:16px}.cv-dress i{width:34px;height:34px;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.12)}
@media (prefers-reduced-motion:reduce){.cv-twk,.cv-spin,.cv-shine::after{animation:none!important}}
.cv-pulse{animation:pulse 1.8s ease-in-out infinite}
.cv-l.cv-deco,.cv-l.cv-deco *{pointer-events:none}
.cv-open{width:100%;height:100%;border:0;cursor:pointer;animation:bob 2.4s ease-in-out infinite}
.cv-count .count{margin:0}
.cv-ico{width:42px;height:42px;object-fit:contain}
.cv-btn{width:100%;height:100%;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center}
.cv-cal{width:100%;height:100%}.cv-cal .grid{margin:0}
.cv-map{position:relative;width:100%;height:100%;overflow:hidden;border-radius:6px}.cv-map iframe,.cv-map .map{position:absolute;inset:0;width:100%;height:100%;border:0}.cv-map .map{margin:0;max-width:none;aspect-ratio:auto}
.cv-mapbtn{position:absolute;left:8px;top:8px;padding:5px 10px;border-radius:4px;background:#fff;color:#1a73e8;font:600 12px var(--sans,sans-serif);text-decoration:none;box-shadow:0 1px 4px rgba(0,0,0,.25)}
.cv-cover{position:fixed;inset:0;z-index:60;display:grid;place-items:center;overflow:hidden;background-size:cover;background-position:center}
.cv-cover.gone{display:none}
.cv-moi{position:absolute;z-index:60;transform:translateX(-50%);width:max-content;max-width:320px;margin:0;padding:7px 18px 8px;border-radius:4px;background:rgba(255,252,246,.94);color:#3d2f2a;box-shadow:0 8px 18px -8px rgba(40,25,20,.5);font:400 15.5px/1.35 var(--sans);text-align:center;text-wrap:balance;transition:opacity .35s;pointer-events:none}.cv-moi b{font-weight:600}.dang-mo .cv-moi{opacity:0}
.cv-stage{position:relative;width:${W}px;zoom:var(--kc,1);transition:transform 1.1s cubic-bezier(.6,0,.3,1),opacity .9s ease .2s}
/* màn hình rộng: màn mở của mẫu tràn viền nằm gọn trong một cột như tờ thiệp, hai bên là nền ngoài */
@media (min-width:700px){.cv-cover.khung .cv-stage::before,.cv-cover.khung .cv-stage::after{content:"";position:absolute;z-index:999;top:-1500px;bottom:-1500px;width:3000px;background:var(--outer);pointer-events:none}.cv-cover.khung .cv-stage::before{right:calc(100% + 34px);box-shadow:inset -50px 0 50px -40px rgba(0,0,0,.28)}.cv-cover.khung .cv-stage::after{left:calc(100% + 34px);box-shadow:inset 50px 0 50px -40px rgba(0,0,0,.28)}.cv{box-shadow:0 0 60px rgba(0,0,0,.22)}}
.cv-cover.lift-open .cv-stage{transform:translateY(-38px) scale(1.05);opacity:0}
/* chế độ chỉnh sửa */
.cv-edit .lnv-in{opacity:1;transform:none}
.cv-edit .lnv-cardw{top:0}.cv-edit .lnv-card{top:6%;height:94%}
.cv-edit [data-a],.cv-edit .rv,.cv-edit .pre{opacity:1!important;transform:none!important;transition:none!important;filter:none!important}
.cv-edit *,.cv-edit *::before,.cv-edit *::after{animation:none!important}
.cv-edit [data-px]{transform:none!important}
.cv-edit .cv-l,.cv-edit .cv-l.cv-deco{pointer-events:auto;cursor:move}
.cv-edit .cv-l *{pointer-events:none!important}
.cv-edit .cv-flow>.cv-body{pointer-events:none}
.cv-edit .cv-empty{opacity:.45;font-style:italic}
.cv-edit .cv-shide{opacity:.3}
.cv-edit .cv-sec{outline:1px dashed rgba(120,120,120,.35);outline-offset:-1px}
.cv-nowidget{margin:0;padding:28px 20px;text-align:center;font:13px var(--sans,sans-serif);color:var(--soft,#888);border:1px dashed rgba(0,0,0,.2);background:rgba(255,255,255,.4)}`;
  TXC.SCRIPT = `
(function(){
  var cv=document.querySelector('.cv'), st=document.querySelector('.cv-stage');
  function fit(){
    var vw=document.documentElement.clientWidth;
    if(cv){ document.documentElement.style.setProperty('--k',(Math.min(vw,480)/${W}).toFixed(4)); }
    if(st){ var h=parseFloat(st.style.height)||760; st.style.setProperty('--kc',Math.min(vw/${W}, window.innerHeight/h, 1.3).toFixed(4)); }
  }
  fit(); addEventListener('resize',fit);
  /* tên dài: tự co chữ cho vừa một dòng */
  function shrink(){[].slice.call(document.querySelectorAll('[data-fit]')).forEach(function(b){var s=b.firstElementChild;if(!s)return;if(!b._fs)b._fs=parseFloat(getComputedStyle(b).fontSize);s.style.whiteSpace='nowrap';s.style.width='auto';b.style.fontSize=b._fs+'px';var r=document.createRange();r.selectNodeContents(s);var k=b.offsetWidth?b.getBoundingClientRect().width/b.offsetWidth:1,w=Math.max(s.scrollWidth,s.offsetWidth),W0=b.clientWidth;s.style.width='';if(w>W0+1)b.style.fontSize=Math.max(10,b._fs*W0/w*.98)+'px'})}
  /* tên, địa chỉ khách điền dài hơn khung nhiều dòng: thu chữ dần cho vừa khung, không đè lên dòng dưới (nhỏ nhất còn 62%) */
  function vua(){[].slice.call(document.querySelectorAll('[data-vua]')).forEach(function(b){var s=b.firstElementChild,H=b.clientHeight;if(!s||!H)return;if(!b._fs)b._fs=parseFloat(getComputedStyle(b).fontSize);b.style.fontSize=b._fs+'px';var one=parseFloat(getComputedStyle(b).lineHeight)||b._fs*1.2;if(s.offsetHeight<one*1.6)return;for(var k=1;k>.62&&s.offsetHeight>H*1.06+2;k-=.04)b.style.fontSize=(b._fs*(k-.04)).toFixed(2)+'px'})}
  /* lịch trình nhiều dòng hơn chỗ chừa sẵn: nới khung nền, đẩy phần bên dưới và kéo dài mục */
  function noi(){[].slice.call(document.querySelectorAll('.cv-free .cv-sched')).forEach(function(w){
    var L=w.closest('.cv-l'),S=w.closest('.cv-free');if(!L||!S||S._noi)return;
    var T=L.offsetTop,B=T+Math.max(w.scrollHeight,w.offsetHeight),X=L.offsetLeft,R=X+L.offsetWidth,lim=S.offsetHeight-(w.children.length>5?60:16),nen=[],duoi=[];
    [].slice.call(S.querySelectorAll('.cv-l')).forEach(function(q){if(q===L)return;var t=q.offsetTop,b=t+q.offsetHeight,x=q.offsetLeft,r=x+q.offsetWidth;
      if(t<=T+4&&b>T+80&&x<=X+6&&r>=R-6){nen.push(q);if(q.classList.contains('cv-shape')&&b<S.offsetHeight-2)lim=Math.min(lim,b-22)}
      else if(t>T+60&&(t>=T+L.offsetHeight-90)){duoi.push(q);if(!q.classList.contains('cv-deco')&&!q.classList.contains('cv-shape')&&x<R&&r>X)lim=Math.min(lim,t-12)}});
    var d=Math.ceil(B-lim);if(d<=0)return;S._noi=1;
    nen.forEach(function(q){q.style.height=q.offsetHeight+d+'px'});duoi.forEach(function(q){if(!q.style.bottom)q.style.top=q.offsetTop+d+'px'});S.style.height=S.offsetHeight+d+'px'})}
  /* tháng có 6 hàng ngày: thu tờ lịch vừa chỗ của 5 hàng, không đè phần bên dưới */
  function lich(){[].slice.call(document.querySelectorAll('.cv-free .cv-cal')).forEach(function(c){var g=c.querySelector('.grid'),L=c.closest('.cv-l');if(!g||!L||g.children.length<=42||c._l)return;var h=c.scrollHeight,r=g.lastElementChild.offsetHeight||30,k=Math.min(1,Math.max(L.clientHeight,h-r)/h);if(k<.99){c._l=1;c.style.transformOrigin='50% 0';c.style.transform='scale('+Math.max(.8,k).toFixed(3)+')'}})}
  /* tháng 5 hàng: giãn đều các hàng cho đầy tờ lịch, không để trống phía dưới */
  function gian(){[].slice.call(document.querySelectorAll('.cv-free .cv-cal')).forEach(function(c){var g=c.querySelector('.grid'),L=c.closest('.cv-l');if(!g||!L||c._g||g.children.length<8)return;var hd=c.querySelector('.cv-calh'),n=Math.ceil(g.children.length/7),cao=(hd?hd.offsetHeight+(parseFloat(getComputedStyle(hd).marginBottom)||0):0)+g.offsetHeight,du=L.clientHeight-cao;if(du<14)return;c._g=1;g.style.rowGap=(parseFloat(getComputedStyle(g).rowGap)||0)+Math.min(15,du/n)+'px'})}
  /* nút trong phần lời chúc bo góc giống nút Mở thiệp của mẫu */
  function nutBo(){var o=document.querySelector('.cv-free .cv-btn');if(!o)return;var r=getComputedStyle(o).borderTopLeftRadius;[].slice.call(document.querySelectorAll('.xk .btn')).forEach(function(b){b.style.borderRadius=r})}
  function canh(){shrink();vua();lich();gian();nutBo()} canh(); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){canh();noi()});else noi();
  [].slice.call(document.querySelectorAll('[data-go]')).forEach(function(b){b.addEventListener('click',function(){var t=document.querySelector('[data-sid="'+b.dataset.go+'"]');if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})})});
  /* bù cỡ chữ hệ thống (Android / trình duyệt trong app) để chữ không phình ra làm vỡ bố cục */
  try{
    var root=cv||document.body, p=document.createElement('span'), q=document.createElement('i');
    p.textContent='MMMMMMMMMM'; p.style.cssText='position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;font:100px/1 monospace;letter-spacing:0';
    q.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1px;visibility:hidden';
    root.appendChild(p); root.appendChild(q);
    var cx=document.createElement('canvas').getContext('2d'); cx.font='100px monospace';
    var w0=cx.measureText(p.textContent).width, qw=q.getBoundingClientRect().width;
    var z=((w0&&qw)?p.getBoundingClientRect().width/qw*1000/w0:1)*(parseFloat(getComputedStyle(p).fontSize)/100||1);
    p.remove(); q.remove();
    if(Math.abs(z-1)>.04){
      var L=[].slice.call(document.querySelectorAll('body *')).filter(function(e){return !(e instanceof SVGElement)&&!/^(SCRIPT|STYLE|AUDIO|IMG|BR|CANVAS|IFRAME)$/.test(e.tagName)});
      var cs=L.map(function(e){return parseFloat(getComputedStyle(e).fontSize)||0});
      L.forEach(function(e,i){ if(cs[i]) e.style.setProperty('font-size',(cs[i]/z).toFixed(2)+'px','important'); });
    }
  }catch(er){}
})();`;

  /* ---------- bộ hàm viết mẫu gọn (toạ độ theo khổ 430) ---------- */
  TXC.kit = (ink, font) => {
    const nm = h => String(h).replace(/<br>/g, " ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim().slice(0, 28) || "Hoạ tiết";
    const L = (type, id, sec, x, y, w, h, props, extra) => Object.assign({ id, sec, type, x, y, w, h, props }, extra);
    const T = p => Object.assign({ color: ink, font, lineHeight: 1.25, align: "center", size: 15 }, p);
    return {
      tx: (id, sec, x, y, w, h, html, p, ex) => L("text", id, sec, x, y, w, h, Object.assign({ html }, T(p)), Object.assign({ name: nm(html) }, ex)),
      bd: (id, sec, bind, x, y, w, h, p, ex) => L("text", id, sec, x, y, w, h, T(/\.short$/.test(bind) ? Object.assign({ fitText: true }, p) : p), Object.assign({ bind, name: TXC.BINDS[bind] || bind }, ex)),
      im: (id, sec, bind, x, y, w, h, p, ex) => L("image", id, sec, x, y, w, h, p || {}, Object.assign({ bind, name: TXC.BINDS[bind] || "Ảnh cưới" }, ex)),
      dc: (id, sec, src, x, y, w, h, ex, p) => L("deco", id, sec, x, y, w, h, Object.assign({ src }, p), Object.assign({ name: "Trang trí" }, ex)),
      sh: (id, sec, x, y, w, h, p, ex) => L("shape", id, sec, x, y, w, h, Object.assign({ kind: "rect" }, p), Object.assign({ name: "Mảng màu" }, ex)),
      wd: (id, sec, x, y, w, h, p, ex) => L("widget", id, sec, x, y, w, h, p, Object.assign({ name: p.label || p.kind }, ex)),
      A: (type, delay, dur) => ({ anim: { in: { type, delay: delay || 0, dur: dur || 1 } } }),
      /* các cụm chức năng xếp dọc, mẫu tự đặt vị trí và kiểu chữ: ven = nơi tiệc + bản đồ + nút, ngay = giờ + ngày + âm lịch, nut = hai nút trả lời */
      ven: (sec, y, o) => { const x = o.x || 40, w = o.w || 350, mh = o.mh || 200, bw = o.bw || 200, an = d => ({ z: 5, anim: { in: { type: "fade-up", delay: d, dur: 1 } } }), al = (o.name || {}).align; return [
        L("text", "v-v", sec, x, y, w, 36, T(o.name), Object.assign({ bind: "venue", name: "Nơi tổ chức tiệc" }, an(0))), L("text", "v-a", sec, x, y + 38, w, 46, T(o.addr), Object.assign({ bind: "address", name: "Địa chỉ tiệc" }, an(.1))),
        L("widget", "v-m", sec, o.mx || x, y + 96, o.mw || w, mh, { kind: "map" }, { name: "Bản đồ", z: 5 }), L("widget", "v-b", sec, al === "left" ? x : x + (w - bw) / 2, y + 122 + mh, bw, 50, Object.assign({ kind: "mapbtn", label: o.lab || "Xem đường đi" }, o.btn), { name: "Nút chỉ đường", z: 6 })]; },
      ngay: (sec, y, o) => { const x = o.x || 40, w = o.w || 350, th = Math.round(o.time.size * 1.25), an = (t, d) => ({ z: 5, anim: { in: { type: t, delay: d, dur: 1.2 } } }); return [
        L("text", "t-h", sec, x, y, w, th, T(o.time), Object.assign({ bind: "date.time", name: "Giờ tiệc" }, an(o.in || "converge", .1))), L("text", "t-f", sec, x, y + th, w, 30, T(o.full), Object.assign({ bind: "date.full", name: "Ngày cưới" }, an("fade-up", .1))), L("text", "t-l", sec, x, y + th + 30, w, 28, T(o.lunar), Object.assign({ bind: "date.lunar", name: "Ngày âm lịch" }, an("fade-up", .15)))]; },
      nut: (sec, y, o) => { const w = o.w || 260, x = o.x || (430 - w) / 2; return [
        L("widget", "r-1", sec, x, y, w, 52, Object.assign({ kind: "button", action: "rsvp", label: o.la || "Xác nhận tham dự" }, o.a), { name: "Nút tham dự", z: 6 }), L("widget", "r-2", sec, x, y + 66, w, 48, Object.assign({ kind: "button", action: "wishM", label: o.lb || "Gửi lời chúc" }, o.b), { name: "Nút lời chúc", z: 6 })]; },
      /* khối hai nhà: at = { groom: [x, y, rộng], bride: [x, y, rộng] }, st = { cap, name, addr, step, in, z } */
      fam: (sec, at, st) => Object.keys(at).flatMap((k, i) => {
        const [x, y, w] = at[k], g = st.step || 28, z = st.z || 4, an = d => ({ z, anim: { in: { type: st.in || "fade-up", delay: d + i * .08, dur: 1 } } }), t = (o, ex) => L("text", o, sec, 0, 0, 0, 0, T(ex));
        const put = (o, dy, h, props, ex, d) => Object.assign(t(o, props), { x, y: y + dy, w, h }, ex, an(d));
        return [put("fa-t" + k, 0, 26, Object.assign({ html: k === "groom" ? "Nhà trai" : "Nhà gái" }, st.cap), { name: "Nhãn nhà " + (k === "groom" ? "trai" : "gái") }, 0),
          put("fa-f" + k, 32, g, st.name, { bind: k + ".father", name: "Bố" }, .08), put("fa-m" + k, 32 + g, g, st.name, { bind: k + ".mother", name: "Mẹ" }, .14), put("fa-a" + k, 38 + 2 * g, 44, st.addr || st.name, { bind: k + ".addr", name: "Địa chỉ" }, .2)];
      })
    };
  };

  /* CSS chung cho lịch, đếm ngược, lịch trình, album: mẫu chỉ cần khai màu và phông. mark: "heart" | "circle" | đường dẫn ảnh */
  TXC.baseCss = o => {
    const mk = o.mark === "heart" ? `width:32px;height:29px;background:${o.acc};clip-path:path("M16 29C5 20 0 14.5 0 8.6 0 3.8 3.7 0 8.2 0 11.2 0 14.2 1.7 16 4.4 17.8 1.7 20.8 0 23.8 0 28.3 0 32 3.8 32 8.6 32 14.5 27 20 16 29Z")` : o.mark === "circle" ? `width:32px;height:32px;border-radius:50%;background:${o.acc}` : `width:50px;height:50px;background:url('${o.mark}') center/contain no-repeat;opacity:.55`;
    return `
.cv-cal{text-align:center}.cv-calh{margin:0 0 12px;font:500 19px ${o.font};color:${o.ink}}.cv-cal .grid{grid-template-columns:repeat(7,1fr);gap:9px 0;font:400 14px ${o.sans};color:${o.ink}}.cv-cal .grid .h{font-size:11.5px;color:${o.soft}}
.cv-cal .grid .wd{color:${o.markInk || "#fff"}!important;font-weight:700;position:relative;z-index:0}.cv-cal .grid .wd svg{display:none}.cv-cal .grid .wd::before{content:"";position:absolute;z-index:-1;left:50%;top:50%;transform:translate(-50%,-50%);${mk}}
.cv-count .count{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:auto}.cv-count .count>*{background:none;border:0;padding:0;box-shadow:none;text-align:center}.cv-count .count b{display:block;font:500 28px/1.15 ${o.font};color:${o.cnt || o.ink}}.cv-count .count span{font:400 12px ${o.sans};color:${o.soft}}
.cv-sched .row{padding:13px 2px;border-bottom:1px solid ${o.line};font:500 18px ${o.body || o.font};color:${o.ink}}.cv-sched .row b{width:88px;font:500 20px ${o.font};color:${o.acc}}.cv-sched .row i{display:none}.cv-sched .row:last-child{border:0}
.s-album h2{display:none}.s-album{padding:0}.g-stack{height:330px}.g-stack .gk{left:22%;width:56%}`;
  };

  /* ---------- đăng ký một thiết kế thành mẫu của engine ---------- */
  TX.addCanvas = function (meta, design) {
    const pg = design.page || {};
    const order = design.sections.map(s => s.id);
    /* section đầu mang toàn bộ thân thiệp (nền chung + zoom); các id còn lại rỗng để engine giữ thứ tự */
    const all = { [order[0]]: ctx => TXC.body(design, ctx) };
    order.slice(1).forEach(k => { all[k] = () => ""; });
    TX.add(Object.assign({}, meta, {
      kind: "canvas", design,
      fonts: pg.fonts || "family=Be+Vietnam+Pro:wght@400;500;600",
      palette: pg.theme || {},
      anim: { open: (pg.opening || {}).type || "", ambient: (pg.ambient || {}).type || "", sprites: ((pg.ambient || {}).sprites || []).map(TXC.src), gallery: pg.gallery || "strip", giftEnv: pg.giftEnv ? Object.fromEntries(Object.entries(pg.giftEnv).map(([a, b]) => [a, TXC.src(b)])) : null, burst: false },
      order, sections: all,
      cover: ctx => TXC.cover(design, ctx),
      css: TXC.CSS + "\n" + (pg.css || ""),
      script: (pg.script || "") + TXC.SCRIPT
    }));
  };
})();
