/* =====================================================================
   Thiệp Xinh Studio — trình thiết kế canvas (giai đoạn 2: lõi editor, lưu trong máy)
   Mở: studio.html?tpl=<id mẫu canvas>   (mặc định: tulip-canvas)
   Mô hình: một THIẾT KẾ (JSON, xem research/canvas-editor-architecture.md) hiển thị bằng assets/canvas.js trong iframe
   ở chế độ chỉnh sửa. Thao tác chọn/kéo/đổi cỡ/xoay vẽ trên lớp phủ (#overlay) bên ngoài iframe.
   Thứ tự vẽ (z) của layer = thứ tự trong mảng design.layers (theo từng section).
   ===================================================================== */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const W = 430;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const r1 = v => Math.round(v * 10) / 10;
  const uid = p => p + "-" + Math.random().toString(36).slice(2, 7);
  const frame = $("frame"), work = $("work"), wrap = $("canvasWrap"), box = $("frameBox"), ov = $("overlay");

  /* ---------- trạng thái ---------- */
  const S = {
    tid: q.get("tpl") || "tulip-canvas",
    design: null, name: "", sel: null,          // sel: {k:"layer"|"section"|"page", id}
    scale: 0.9, hist: [], hp: -1, clip: null, saved: "", tab: "sections", libTab: null, lib: null,
    editing: null                                // layer đang sửa chữ trực tiếp
  };
  const DOC = () => frame.contentDocument;
  const KEY = () => "txs:draft:" + S.tid;

  /* ---------- font (Google Fonts có tiếng Việt) ---------- */
  const FONTS = [
    ["Great Vibes", "cursive", "Great+Vibes"], ["Dancing Script", "cursive", "Dancing+Script:wght@400;600;700"], ["Charm", "cursive", "Charm:wght@400;700"],
    ["Pacifico", "cursive", "Pacifico"], ["Lobster", "cursive", "Lobster"],
    ["Imperial Script", "cursive", "Imperial+Script"], ["Hurricane", "cursive", "Hurricane"], ["Ephesis", "cursive", "Ephesis"],
    ["Bodoni Moda", "serif", "Bodoni+Moda:opsz,wght@6..96,400"], ["Spectral", "serif", "Spectral"],
    ["Playfair Display", "serif", "Playfair+Display:ital,wght@0,400;0,600;0,700;1,400"], ["Cormorant Garamond", "serif", "Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500"],
    ["Lora", "serif", "Lora:ital,wght@0,400;0,600;1,400"], ["Noto Serif", "serif", "Noto+Serif:ital,wght@0,400;0,700;1,400"], ["Merriweather", "serif", "Merriweather:ital,wght@0,400;0,700;1,400"],
    ["Be Vietnam Pro", "sans-serif", "Be+Vietnam+Pro:wght@400;500;600;700"], ["Montserrat", "sans-serif", "Montserrat:wght@400;500;600;700"], ["Quicksand", "sans-serif", "Quicksand:wght@400;600"],
    ["Nunito", "sans-serif", "Nunito:wght@400;600;700"], ["Inter", "sans-serif", "Inter:wght@400;500;600;700"]
  ];
  const fontCss = n => { const f = FONTS.find(x => x[0] === n); return f ? `"${f[0]}",${f[1]}` : n; };
  const fontName = css => { const m = String(css || "").match(/^"?([^",]+)"?/); return m ? m[1] : ""; };
  /* bảo đảm font có trong link Google Fonts của thiết kế */
  const ensureFont = n => {
    const f = FONTS.find(x => x[0] === n); if (!f) return false;
    const pg = S.design.page; pg.fonts = pg.fonts || "";
    if (pg.fonts.includes("family=" + f[2].split(":")[0])) return false;
    pg.fonts = (pg.fonts ? pg.fonts + "&" : "") + "family=" + f[2]; return true;
  };

  /* ---------- ngữ cảnh hiển thị ---------- */
  const ctx = () => { const c = TX.ctx(null, { mode: "preview", edit: true, guest: "Anh Nam" }); c.design = S.design; return c; };

  /* ---------- tải thiết kế ---------- */
  const blank = () => ({
    schema: 1, width: W,
    page: { fonts: "family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600", bg: { color: "#faf7f2" }, theme: { accent: "#9b5b6b", "accent-ink": "#fff", ink: "#2b2b2b", soft: "#777", bg: "#faf7f2", block: "#9b5b6b", "block-ink": "#fff", script: '"Great Vibes",cursive', serif: '"Cormorant Garamond",serif', sans: '"Be Vietnam Pro",sans-serif' }, opening: { type: "lift" }, css: "" },
    cover: { bg: { color: "#f3ece4" }, h: 760 },
    sections: [{ id: "s-1", name: "Section 1", type: "free", h: 800, bg: {} }],
    layers: [{ id: "l-open", sec: "cover", type: "widget", name: "Nút mở thiệp", x: 140, y: 560, w: 150, h: 46, props: { kind: "open", label: "Mở thiệp" } }]
  });
  /* chuẩn hoá: thứ tự mảng = thứ tự vẽ, bỏ thuộc tính z */
  const normalize = d => {
    const secs = ["cover", ...d.sections.map(s => s.id)];
    const out = [];
    secs.forEach(sid => {
      const ls = d.layers.map((L, i) => [L, i]).filter(([L]) => L.sec === sid);
      ls.sort((a, b) => (a[0].z != null ? a[0].z : a[1] + 1) - (b[0].z != null ? b[0].z : b[1] + 1) || a[1] - b[1]);
      ls.forEach(([L]) => { delete L.z; out.push(L); });
    });
    d.layers = out; return d;
  };
  /* tải mẫu: bản nháp trên máy chủ → nếu chưa có thì mẫu có sẵn trong mã → bản nháp trong máy (nếu mới hơn) */
  async function load() {
    setStatus("Đang tải mẫu…");
    const t = TX.map[S.tid];
    let d = null, name = t ? t.name : "Thiết kế mới", srvUpdated = 0;
    S.remote = false; S.rev = 0; S.meta = { status: "local", version: 0 };
    try {
      const srv = await API.tplGet(S.tid, "draft");
      d = srv.design; name = srv.name || name; srvUpdated = srv.updated || 0;
      S.remote = true; S.rev = srv.rev;
      /* bản nháp trả version "draft"; số phiên bản đang xuất bản nằm ở currentVersion (máy chủ cũ: hỏi danh sách phiên bản) */
      let cv = typeof srv.version === "number" ? srv.version : srv.currentVersion;
      if (cv == null && srv.status !== "draft") { try { const vs = await API.tplVersions(S.tid); cv = (vs.find(v => v.current) || vs.reduce((m, v) => v.version > (m ? m.version : 0) ? v : m, null) || {}).version; } catch (er) { } }
      S.meta = { status: srv.status, version: cv || 0 };
    } catch (er) {
      if (er.code === "AUTH") return gate("login");
      if (er.code !== "NOTFOUND") { toast("Không kết nối được máy chủ: " + er.message); S.offline = true; }
    }
    if (!d) d = t && t.design ? clone(t.design) : blank();
    let draft = null;
    try { draft = JSON.parse(localStorage.getItem(KEY()) || "null"); } catch (er) { }
    if (draft && draft.design && draft.at > srvUpdated && confirm(`Có bản nháp chưa lưu lên máy chủ của "${draft.name || name}" (lúc ${new Date(draft.at).toLocaleString("vi-VN")}).\nKhôi phục bản nháp này?`)) { d = draft.design; name = draft.name || name; }
    S.design = normalize(d); S.name = name; $("dName").value = name;
    S.hist = []; S.hp = -1; snap();
    /* bản khôi phục từ máy: coi như chưa lưu lên máy chủ */
    S.saved = draft && d === draft.design ? "" : S.hist[0];
    afterChange(); chip();
    render(); select({ k: "page" }); renderTab();
    requestAnimationFrame(fitZoom);
  }

  /* ---------- lịch sử (undo/redo): ảnh chụp JSON ---------- */
  const state = () => JSON.stringify({ d: S.design, n: S.name });
  let pendingSnap = null;
  function snap() {
    clearTimeout(pendingSnap); pendingSnap = null;
    const st = state();
    if (S.hist[S.hp] === st) return;
    S.hist = S.hist.slice(0, S.hp + 1); S.hist.push(st);
    if (S.hist.length > 200) S.hist.shift();
    S.hp = S.hist.length - 1; afterChange();
  }
  const snapSoon = () => { clearTimeout(pendingSnap); pendingSnap = setTimeout(snap, 450); };
  function travel(dir) {
    if (pendingSnap) snap();
    const i = S.hp + dir; if (i < 0 || i >= S.hist.length) return;
    S.hp = i; const st = JSON.parse(S.hist[i]); S.design = st.d; S.name = st.n; $("dName").value = S.name;
    if (S.sel && S.sel.k === "layer" && !layer(S.sel.id)) S.sel = null;
    if (S.sel && S.sel.k === "section" && S.sel.id !== "cover" && !section(S.sel.id)) S.sel = null;
    render(true); refreshPanels(); afterChange();
  }
  /* ---------- tự lưu trong máy ---------- */
  let draftT = null;
  function afterChange() {
    $("bUndo").disabled = S.hp <= 0; $("bRedo").disabled = S.hp >= S.hist.length - 1;
    const dirty = state() !== S.saved;
    if (!S.saving) setStatus(dirty ? (S.remote ? "Có thay đổi chưa lưu lên máy chủ" : "Chưa có trên máy chủ · bấm Lưu để tạo") : (S.remote ? "Đã lưu lên máy chủ" : "Mẫu có sẵn (chưa lưu lên máy chủ)"), dirty && S.offline ? "warn" : "");
    clearTimeout(draftT);
    draftT = setTimeout(() => {
      try {
        if (state() === S.saved) { localStorage.removeItem(KEY()); return; }
        localStorage.setItem(KEY(), JSON.stringify({ design: S.design, name: S.name, at: Date.now(), baseRev: S.rev }));
      } catch (er) { setStatus("Không lưu được bản nháp (bộ nhớ trình duyệt đầy)", "err"); }
    }, 800);
  }
  const setStatus = (t, c) => { const s = $("status"); s.textContent = t; s.className = c || ""; };
  const toast = t => { const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 2400); };

  /* ---------- truy cập mô hình ---------- */
  const layer = id => S.design.layers.find(L => L.id === id);
  const section = id => S.design.sections.find(s => s.id === id);
  const secLayers = sid => S.design.layers.filter(L => L.sec === sid);
  const curSec = () => S.sel ? (S.sel.k === "layer" ? (layer(S.sel.id) || {}).sec : S.sel.k === "section" ? S.sel.id : null) : null;
  const secEl = sid => DOC() && DOC().querySelector(`[data-sid="${CSS.escape(sid)}"]`);
  const layerEl = id => DOC() && DOC().querySelector(`[data-lid="${CSS.escape(id)}"]`);
  const secHeight = sid => { const el = secEl(sid); return el ? el.offsetHeight : (sid === "cover" ? (S.design.cover || {}).h : (section(sid) || {}).h) || 600; };
  /* y theo mép trên (layer neo mép dưới lưu khoảng cách tới đáy section) */
  const topOf = L => L.anchor === "bottom" ? secHeight(L.sec) - L.y - L.h : L.y;
  const setTop = (L, top) => { if (L.anchor === "bottom") L.y = r1(secHeight(L.sec) - top - L.h); else L.y = r1(top); };

  /* ---------- hiển thị ---------- */
  let renderSeq = 0;
  function render(keepScroll) {
    const d = S.design, seq = ++renderSeq;
    const ed = Object.assign({}, d, { page: Object.assign({}, d.page, { ambient: {}, opening: {}, css: (d.page.css || "") + "\n.tx-bar,.tx-play,.tx-toast,.music,#music{display:none!important}" }) });
    TX.addCanvas({ id: "__studio", name: S.name, hidden: true }, ed);
    const sx = work.scrollLeft, sy = work.scrollTop;
    frame.onload = () => {
      if (seq !== renderSeq) return;
      const doc = DOC();
      doc.documentElement.style.overflow = "hidden";
      hookFrame(doc);
      const fit = () => { frame.style.height = Math.max(600, doc.documentElement.scrollHeight) + "px"; layout(); };
      fit(); setTimeout(fit, 300); setTimeout(fit, 1200);
      [...doc.images].forEach(im => im.complete || im.addEventListener("load", fit, { once: true }));
      if (keepScroll) { work.scrollLeft = sx; work.scrollTop = sy; }
      drawOverlay(); renderLayers();
    };
    frame.srcdoc = TX.doc("__studio", null, { mode: "preview", edit: true, guest: "Anh Nam" });
  }
  /* dựng lại riêng 1 layer (nhanh, không nháy) */
  function repaintLayer(id) {
    const el = layerEl(id); if (!el) return render(true);
    const h = TXC.layerHTML(S.design, id, ctx());
    if (!h) { el.remove(); drawOverlay(); return; }
    const t = DOC().createElement("template"); t.innerHTML = h; el.replaceWith(t.content.firstElementChild);
    drawOverlay();
  }
  /* dựng lại riêng 1 section */
  function repaintSection(sid) {
    const el = secEl(sid); if (!el) return render(true);
    const t = DOC().createElement("template"); t.innerHTML = TXC.sectionHTML(S.design, sid, ctx());
    const nu = t.content.firstElementChild; if (!nu) return render(true);
    el.replaceWith(nu); frame.style.height = Math.max(600, DOC().documentElement.scrollHeight) + "px"; layout(); drawOverlay();
  }
  function layout() {
    const s = S.scale, h = frame.offsetHeight;
    box.style.transform = `scale(${s})`;
    wrap.style.width = W * s + "px"; wrap.style.height = h * s + "px";
    ov.style.width = W * s + "px"; ov.style.height = h * s + "px";
    $("zoomPct").value = Math.round(s * 100) + "%";
  }
  function setZoom(s, anchor) {
    s = Math.min(3, Math.max(0.25, s));
    const r = work.getBoundingClientRect(), ax = anchor ? anchor[0] : r.width / 2, ay = anchor ? anchor[1] : r.height / 2;
    const wx = (work.scrollLeft + ax - wrap.offsetLeft) / S.scale, wy = (work.scrollTop + ay - wrap.offsetTop) / S.scale;
    S.scale = s; layout();
    work.scrollLeft = wx * s + wrap.offsetLeft - ax; work.scrollTop = wy * s + wrap.offsetTop - ay;
    drawOverlay();
  }
  const fitZoom = () => setZoom(Math.min(1.2, (work.clientWidth - (MOB.matches ? 20 : 80)) / W));

  /* ---------- điện thoại: các bảng là ngăn kéo từ dưới lên, mở một cái mỗi lần; khung thiệp co lại phía trên ---------- */
  const MOB = matchMedia("(max-width:760px)");
  function sheet(which) {
    const B = document.body.classList, was = ["tab", "props", "layers"].find(k => B.contains("m-" + k)) || null;
    if (!MOB.matches) which = null;
    ["tab", "props", "layers"].forEach(k => B.toggle("m-" + k, k === which));
    B.toggle("m-open", !!which);
    document.querySelectorAll("#mNav button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === which));
    document.querySelectorAll("#tabs button[data-tab]").forEach(b => b.setAttribute("aria-selected", MOB.matches ? which === "tab" && b.dataset.tab === S.tab : b.dataset.tab === S.tab));
    if (!!was !== !!which) {           // vùng làm việc đổi chiều cao → thu nhỏ cho vừa trọn đối tượng đang chọn, đóng bảng thì trả cỡ cũ
      requestAnimationFrame(() => {
        if (which) { S.zoomBeforeSheet = S.scale; fitSel(); }
        else if (S.zoomBeforeSheet) { setZoom(S.zoomBeforeSheet); S.zoomBeforeSheet = 0; keepSelVisible(); }
        drawOverlay();
      });
    }
  }
  /* thu nhỏ (không phóng to) để đối tượng đang chọn lọt trọn vùng nhìn, rồi cuộn tới giữa */
  function fitSel() {
    if (!S.sel || S.sel.k !== "layer") return keepSelVisible();
    const L = layer(S.sel.id), g = L && geom(L); if (!g) return;
    const k = Math.min(S.scale, (work.clientHeight - 56) / g.h, (work.clientWidth - 20) / W);
    if (k < S.scale - 0.01) setZoom(Math.max(0.25, k));
    keepSelVisible(true);
  }
  function keepSelVisible(force) {
    if (!S.sel || S.sel.k !== "layer") return;
    const L = layer(S.sel.id), g = L && geom(L); if (!g) return;
    const top = wrap.offsetTop + g.y * S.scale, bot = top + g.h * S.scale;
    if (force || top < work.scrollTop + 10 || bot > work.scrollTop + work.clientHeight - 10) work.scrollTo({ top: top - Math.max(20, (work.clientHeight - g.h * S.scale) / 2), behavior: "smooth" });
  }
  MOB.addEventListener && MOB.addEventListener("change", () => { sheet(null); fitZoom(); });

  /* ---------- lớp phủ: khung chọn, tay nắm, đường gióng ---------- */
  const HANDLES = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]];
  const CURS = { "-1-1": "nwse", "0-1": "ns", "1-1": "nesw", "10": "ew", "11": "nwse", "01": "ns", "-11": "nesw", "-10": "ew" };
  function geom(L) {   // toạ độ trong tài liệu iframe (px thiết kế)
    const sEl = secEl(L.sec); if (!sEl) return null;
    const sr = sEl.getBoundingClientRect();
    const top = topOf(L);
    return { x: sr.left + L.x, y: sr.top + top, w: L.w, h: L.h, cx: sr.left + L.x + L.w / 2, cy: sr.top + top + L.h / 2, rot: L.rot || 0, sTop: sr.top, sLeft: sr.left };
  }
  function drawOverlay(guides) {
    const s = S.scale; let h = "";
    /* cảm ứng: chỉ layer đang chọn chặn cuộn (kéo được), chỗ khác vuốt để cuộn bình thường */
    const D = DOC(); if (D && D.body) { D.querySelectorAll(".tx-tsel").forEach(e => e.classList.remove("tx-tsel")); const se = S.sel && S.sel.k === "layer" && layerEl(S.sel.id); if (se) se.classList.add("tx-tsel"); }
    if (S.hover && (!S.sel || S.sel.id !== S.hover)) {
      const L = layer(S.hover), g = L && !L.hidden && geom(L);
      if (g) h += `<div class="hbox" style="left:${g.x * s}px;top:${g.y * s}px;width:${g.w * s}px;height:${g.h * s}px;transform:rotate(${g.rot}deg)"></div>`;
    }
    if (S.sel && S.sel.k === "section") {
      const el = secEl(S.sel.id);
      if (el) {
        const r = el.getBoundingClientRect(), sc = S.sel.id === "cover" ? { name: "Bìa (màn mở thiệp)", type: "free" } : section(S.sel.id) || {};
        h += `<div class="secbox" style="left:${r.left * s}px;top:${r.top * s}px;width:${r.width * s}px;height:${r.height * s}px"><span class="tag">${esc(sc.name)}</span>${sc.type === "free" ? '<i class="rs" data-h="sec"></i>' : ""}</div>`;
      }
    }
    if (S.sel && S.sel.k === "layer" && !S.editing) {
      const L = layer(S.sel.id), g = L && !L.hidden && geom(L);
      if (g) {
        const lk = !!L.locked;
        h += `<div class="sbox${lk ? " lock" : ""}" style="left:${g.x * s}px;top:${g.y * s}px;width:${g.w * s}px;height:${g.h * s}px;transform:rotate(${g.rot}deg)">
          <span class="tag">${esc(L.name || L.type)}${lk ? " · đã khoá" : ""}</span>
          ${lk ? "" : HANDLES.map(([dx, dy]) => `<i class="h" data-h="${dx},${dy}" style="left:${(dx + 1) * 50}%;top:${(dy + 1) * 50}%;cursor:${CURS["" + dx + dy]}-resize"></i>`).join("") + `<i class="stem"></i><i class="h r" data-h="rot" style="left:50%;top:-26px;cursor:grab"></i>`}
        </div>`;
      }
    }
    (guides || []).forEach(gd => {
      h += gd.v ? `<div class="guide" style="left:${gd.v * s}px;top:${gd.a * s}px;width:1px;height:${(gd.b - gd.a) * s}px"></div>`
        : `<div class="guide" style="top:${gd.h * s}px;left:${gd.a * s}px;height:1px;width:${(gd.b - gd.a) * s}px"></div>`;
    });
    ov.innerHTML = h;
  }

  /* ---------- chọn ---------- */
  function select(sel, opts = {}) {
    S.sel = sel; finishTextEdit();
    if (sel && sel.k !== "page") {
      const sid = sel.k === "layer" ? (layer(sel.id) || {}).sec : sel.id;
      if (opts.scroll && sid) { const el = secEl(sid); if (el) { const tg = sel.k === "layer" ? geom(layer(sel.id)) : { y: el.getBoundingClientRect().top }; if (tg) work.scrollTo({ top: wrap.offsetTop + tg.y * S.scale - 120, behavior: "smooth" }); } }
    }
    drawOverlay(); refreshPanels();
    if (MOB.matches) {
      const pb = document.querySelector('#mNav [data-m="props"]'); if (pb) pb.classList.toggle("dot", sel.k !== "page");
      if (opts.inserted && document.body.classList.contains("m-tab")) sheet(null);
    }
  }
  const refreshPanels = () => { renderProps(); renderLayers(); if (S.tab === "sections") renderTab(); };

  /* ---------- sự kiện trong iframe ---------- */
  function hookFrame(doc) {
    const st = doc.createElement("style"); st.textContent = ".tx-tsel,.tx-tsel *{touch-action:none}"; doc.head.appendChild(st);
    doc.addEventListener("pointerdown", onFramePointerDown, true);
    doc.addEventListener("dblclick", onFrameDbl, true);
    doc.addEventListener("pointermove", e => {
      if (drag) return;
      const t = e.target.closest && e.target.closest("[data-lid]");
      const id = t ? t.dataset.lid : null;
      if (id !== S.hover) { S.hover = id; drawOverlay(); }
    }, true);
    doc.addEventListener("pointerleave", () => { if (S.hover) { S.hover = null; drawOverlay(); } });
    doc.addEventListener("keydown", onKey, true);
    doc.addEventListener("contextmenu", e => { e.preventDefault(); const r = frame.getBoundingClientRect(); openCtx(r.left + e.clientX * S.scale, r.top + e.clientY * S.scale); }, true);
    doc.addEventListener("wheel", e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); const r = work.getBoundingClientRect(), fr = frame.getBoundingClientRect(); setZoom(S.scale * (e.deltaY < 0 ? 1.1 : 1 / 1.1), [fr.left - r.left + e.clientX * S.scale, fr.top - r.top + e.clientY * S.scale]); } }, { passive: false });
    doc.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a,button,input,textarea,select,label,[data-open]"); if (a && !S.editing) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  /* các layer dưới con trỏ, trên cùng trước (bỏ layer khoá / ẩn) */
  function hits(doc, x, y) {
    return [...new Set(doc.elementsFromPoint(x, y).map(el => el.closest && el.closest("[data-lid]")).filter(Boolean))]
      .map(el => layer(el.dataset.lid)).filter(L => L && !L.hidden);
  }
  function onFramePointerDown(e) {
    if (S.editing) { if (e.target.closest("[data-lid]") && e.target.closest("[data-lid]").dataset.lid === S.editing) return; finishTextEdit(); }
    if (e.button === 2) return;
    if (space) return;
    e.preventDefault(); closeCtx();
    const doc = DOC(), list = hits(doc, e.clientX, e.clientY), free = list.filter(L => !L.locked);
    let L = null;
    if (free.length) {
      /* bấm lại chỗ đang chọn → chọn layer nằm dưới (chọn xuyên lớp) */
      const cur = S.sel && S.sel.k === "layer" ? free.findIndex(x => x.id === S.sel.id) : -1;
      L = cur >= 0 && e.altKey ? free[(cur + 1) % free.length] : (cur >= 0 ? free[cur] : free[0]);
    }
    if (!L) {
      const sEl = e.target.closest("[data-sid]");
      select(sEl ? { k: "section", id: sEl.dataset.sid } : { k: "page" });
      return;
    }
    const was = S.sel && S.sel.id === L.id;
    if (!was) select({ k: "layer", id: L.id });
    if (e.pointerType === "touch" && !was) return;      // chạm lần đầu chỉ chọn; chạm lần nữa rồi kéo để di chuyển (tránh kéo nhầm khi cuộn)
    startMove(L, e.clientX, e.clientY, 1, e.pointerId, e.target, e.pointerType === "touch" && was);
  }
  function onFrameDbl(e) {
    const t = e.target.closest("[data-lid]"); if (!t) return;
    const L = layer(t.dataset.lid); if (!L) return;
    if (L.type === "text") startTextEdit(L);
    else if (L.type === "image") { S.tab = "image"; renderTab(); }
    else if (L.type === "deco") { S.tab = "deco"; renderTab(); }
  }

  /* ---------- kéo / đổi cỡ / xoay ---------- */
  let drag = null;
  const SNAP = 5;
  function snapGuides(L, nx, ny) {
    /* gióng theo mép trái/giữa/phải và trên/giữa/dưới của section và các layer cùng section */
    const sh = secHeight(L.sec), gx = [0, W / 2, W], gy = [0, sh / 2, sh];
    secLayers(L.sec).forEach(o => { if (o.id === L.id || o.hidden || o.rot) return; const t = topOf(o); gx.push(o.x, o.x + o.w / 2, o.x + o.w); gy.push(t, t + o.h / 2, t + o.h); });
    let bx = null, by = null;
    if (!L.rot) {
      [[nx, 0], [nx + L.w / 2, L.w / 2], [nx + L.w, L.w]].forEach(([v, off]) => gx.forEach(g => { const d = Math.abs(v - g); if (d < SNAP && (!bx || d < bx.d)) bx = { d, x: g - off, g }; }));
      [[ny, 0], [ny + L.h / 2, L.h / 2], [ny + L.h, L.h]].forEach(([v, off]) => gy.forEach(g => { const d = Math.abs(v - g); if (d < SNAP && (!by || d < by.d)) by = { d, y: g - off, g }; }));
    } else {
      [[nx + L.w / 2, L.w / 2]].forEach(([v, off]) => { const d = Math.abs(v - W / 2); if (d < SNAP) bx = { d, x: W / 2 - off, g: W / 2 }; });
    }
    return { x: bx ? bx.x : nx, y: by ? by.y : ny, gx: bx && bx.g, gy: by && by.g };
  }
  function startMove(L, x, y, unit, pid, target, tapEdit) {
    if (L.locked) return;
    drag = { mode: "move", L, sx: x, sy: y, unit, x0: L.x, y0: topOf(L), moved: false, pid };
    try { target.setPointerCapture(pid); } catch (er) { }
    const doc = DOC();
    const mv = e => {
      const dx = (e.clientX - drag.sx) / drag.unit, dy = (e.clientY - drag.sy) / drag.unit;
      if (!drag.moved && Math.hypot(dx, dy) < 2) return;
      drag.moved = true;
      let nx = drag.x0 + dx, ny = drag.y0 + dy;
      const sn = e.altKey ? { x: nx, y: ny } : snapGuides(L, nx, ny);
      L.x = r1(sn.x); setTop(L, sn.y);
      const el = layerEl(L.id); if (el) { el.style.left = L.x + "px"; if (L.anchor === "bottom") el.style.bottom = L.y + "px"; else el.style.top = L.y + "px"; }
      const g = geom(L), gl = [];
      if (sn.gx != null) gl.push({ v: g.sLeft + sn.gx, a: g.sTop, b: g.sTop + secHeight(L.sec) });
      if (sn.gy != null) gl.push({ h: g.sTop + sn.gy, a: g.sLeft, b: g.sLeft + W });
      drawOverlay(gl); renderPropsLive();
    };
    const up = () => {
      doc.removeEventListener("pointermove", mv, true); doc.removeEventListener("pointerup", up, true); doc.removeEventListener("pointercancel", up, true);
      if (!drag) return;
      const moved = drag.moved; drag = null;
      if (moved) { repaintLayer(L.id); snap(); renderProps(); } else { drawOverlay(); if (tapEdit && L.type === "text") startTextEdit(L); }
    };
    doc.addEventListener("pointermove", mv, true); doc.addEventListener("pointerup", up, true); doc.addEventListener("pointercancel", up, true);
  }
  /* tấm chắn trong suốt khi kéo tay nắm: giữ sự kiện chuột ở trang chính kể cả khi con trỏ đi qua iframe,
     và không phụ thuộc phần tử tay nắm (lớp phủ được vẽ lại liên tục) */
  function dragShield(cursor, mv, up) {
    const sh = document.createElement("div");
    sh.style.cssText = `position:fixed;inset:0;z-index:999;cursor:${cursor || "default"}`;
    document.body.appendChild(sh);
    const u = ev => { sh.remove(); removeEventListener("pointermove", mv, true); removeEventListener("pointerup", u, true); up(ev); };
    addEventListener("pointermove", mv, true); addEventListener("pointerup", u, true);
  }
  /* tay nắm trên lớp phủ (toạ độ màn hình) */
  ov.addEventListener("pointerdown", e => {
    const hd = e.target.closest("[data-h]"); if (!hd) return;
    e.preventDefault(); e.stopPropagation();
    if (hd.dataset.h === "sec") return startSecResize(e);
    const L = layer(S.sel.id); if (!L || L.locked) return;
    const g = geom(L), fr = frame.getBoundingClientRect();
    const cX = fr.left + g.cx * S.scale, cY = fr.top + g.cy * S.scale;
    const keep = (L.type === "image" || L.type === "deco");
    const st = { x: L.x, top: topOf(L), w: L.w, h: L.h, rot: L.rot || 0, px: e.clientX, py: e.clientY };
    const mv = ev => {
      if (hd.dataset.h === "rot") {
        let a = Math.atan2(ev.clientY - cY, ev.clientX - cX) * 180 / Math.PI + 90;
        a = ((a % 360) + 360) % 360; if (a > 180) a -= 360;
        if (ev.shiftKey) a = Math.round(a / 15) * 15; else[0, 90, -90, 180, -180, 45, -45].forEach(s => { if (Math.abs(a - s) < 3) a = s; });
        L.rot = r1(a);
      } else {
        const [dx, dy] = hd.dataset.h.split(",").map(Number);
        const t = st.rot * Math.PI / 180, cos = Math.cos(t), sin = Math.sin(t);
        const mx = (ev.clientX - st.px) / S.scale, my = (ev.clientY - st.py) / S.scale;
        const lx = mx * cos + my * sin, ly = -mx * sin + my * cos;          // chuyển vào hệ trục của layer
        let w = Math.max(8, st.w + dx * lx), h = Math.max(8, st.h + dy * ly);
        if ((keep && dx && dy && !ev.shiftKey) || (!keep && dx && dy && ev.shiftKey)) { const k = Math.max(w / st.w, h / st.h); w = st.w * k; h = st.h * k; }
        const dw = (w - st.w) * (dx ? dx / 2 : 0), dh = (h - st.h) * (dy ? dy / 2 : 0);
        const ccx = st.x + st.w / 2 + dw * cos - dh * sin, ccy = st.top + st.h / 2 + dw * sin + dh * cos;
        L.w = r1(w); L.h = r1(h); L.x = r1(ccx - w / 2); setTop(L, ccy - h / 2);
        if (L.type === "text" && dx && dy && !dy * 0) { /* chữ: kéo góc giữ nguyên cỡ chữ (giống Canva khi giữ Shift thì phóng chữ) */ }
      }
      const el = layerEl(L.id);
      if (el) Object.assign(el.style, { left: L.x + "px", width: L.w + "px", height: L.h + "px", transform: L.rot ? `rotate(${L.rot}deg)` : "" }, L.anchor === "bottom" ? { bottom: L.y + "px" } : { top: L.y + "px" });
      drawOverlay(); renderPropsLive();
    };
    dragShield(getComputedStyle(hd).cursor, mv, () => { repaintLayer(L.id); snap(); renderProps(); });
  });
  /* kéo cạnh dưới để đổi chiều cao section tự do */
  function startSecResize(e) {
    const sid = S.sel.id, s = sid === "cover" ? S.design.cover : section(sid); if (!s) return;
    const h0 = s.h || 600, y0 = e.clientY, el = secEl(sid);
    const mv = ev => { s.h = Math.max(120, Math.round(h0 + (ev.clientY - y0) / S.scale)); el.style.height = s.h + "px"; frame.style.height = Math.max(600, DOC().documentElement.scrollHeight) + "px"; layout(); drawOverlay(); };
    dragShield("ns-resize", mv, () => { snap(); renderProps(); });
  }

  /* ---------- sửa chữ trực tiếp ---------- */
  function sanitize(html) {
    const t = document.createElement("template"); t.innerHTML = html;
    const OK = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, BR: 1, P: 1, SPAN: 1 };
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) return;
      if (c.nodeType !== 1 || !OK[c.tagName]) { if (c.nodeType === 1 && /^(DIV)$/.test(c.tagName)) { const p = document.createElement("p"); p.append(...c.childNodes); c.replaceWith(p); walk(p); } else if (c.nodeType === 1) { c.replaceWith(...c.childNodes); walk(n); } else c.remove(); return; }
      [...c.attributes].forEach(a => c.removeAttribute(a.name)); walk(c);
    });
    walk(t.content); return t.innerHTML.trim();
  }
  function startTextEdit(L) {
    if (L.bind) { toast(`Chữ này lấy từ dữ liệu thiệp (${TXC.BINDS[L.bind] || L.bind}). Gỡ liên kết ở bảng bên phải để gõ chữ tự do.`); return; }
    if (L.locked) return;
    const el = layerEl(L.id), span = el && el.querySelector(".cv-text>span"); if (!span) return;
    S.editing = L.id; drawOverlay();
    span.contentEditable = "true"; span.style.setProperty("pointer-events", "auto", "important"); span.style.outline = "1.5px dashed #3b82f6"; span.style.cursor = "text";
    span.focus();
    const r = DOC().createRange(); r.selectNodeContents(span); const sl = DOC().getSelection(); sl.removeAllRanges(); sl.addRange(r);
    span.addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.preventDefault(); finishTextEdit(); } ev.stopPropagation(); });
  }
  function finishTextEdit() {
    if (!S.editing) return;
    const L = layer(S.editing), el = layerEl(S.editing), span = el && el.querySelector(".cv-text>span");
    S.editing = null;
    if (L && span) { const v = sanitize(span.innerHTML); if (v !== (L.props.html || "")) { L.props.html = v; snap(); } repaintLayer(L.id); renderProps(); }
  }

  /* ---------- thao tác layer ---------- */
  /* chèn layer vào cuối nhóm section của nó (trên cùng của section) để mảng luôn gọn theo section */
  function insertLayer(n) {
    const a = S.design.layers; let i = -1;
    a.forEach((x, k) => { if (x.sec === n.sec) i = k; });
    if (i < 0) { const order = ["cover", ...S.design.sections.map(s => s.id)], si = order.indexOf(n.sec); a.forEach((x, k) => { if (order.indexOf(x.sec) < si) i = k; }); }
    a.splice(i + 1, 0, n);
  }
  function addLayer(L, sid) {
    sid = sid || curSec() || (S.design.sections[0] || {}).id;
    L.sec = sid; L.id = L.id || uid("l");
    /* đặt giữa vùng đang nhìn của section */
    const el = secEl(sid);
    if (el && L.x == null) {
      const sr = el.getBoundingClientRect(), vTop = (work.scrollTop - wrap.offsetTop) / S.scale + work.clientHeight / S.scale / 2;
      L.x = r1((W - L.w) / 2); L.y = r1(Math.min(Math.max(10, vTop - sr.top - L.h / 2), Math.max(10, el.offsetHeight - L.h - 10)));
    }
    insertLayer(L);
    if (L.props && L.props.font) ensureFont(fontName(L.props.font)) ? render(true) : (el ? el.insertAdjacentHTML("beforeend", TXC.layerHTML(S.design, L.id, ctx())) : render(true));
    else if (el) el.insertAdjacentHTML(section(sid) && section(sid).type === "flow" ? "afterbegin" : "beforeend", TXC.layerHTML(S.design, L.id, ctx())); else render(true);
    snap(); select({ k: "layer", id: L.id }, { inserted: true });
  }
  function delLayer(id) { S.design.layers = S.design.layers.filter(L => L.id !== id); const el = layerEl(id); if (el) el.remove(); snap(); select(null); }
  function dupLayer(id, off = 14) {
    const L = layer(id); if (!L) return;
    const n = clone(L); n.id = uid("l"); n.name = (L.name || L.type) + " (bản sao)"; n.x = r1(L.x + off); n.y = r1(L.y + (L.anchor === "bottom" ? -off : off));
    const i = S.design.layers.indexOf(L); S.design.layers.splice(i + 1, 0, n);
    repaintSectionOrLayer(n); snap(); select({ k: "layer", id: n.id });
  }
  const repaintSectionOrLayer = L => { const s = secEl(L.sec); if (!s) return render(true); repaintSection(L.sec); };
  function zorder(id, how) {
    const L = layer(id); if (!L) return;
    const arr = S.design.layers, same = arr.filter(x => x.sec === L.sec), i = same.indexOf(L);
    let j = { up: i + 1, down: i - 1, front: same.length - 1, back: 0 }[how];
    j = Math.max(0, Math.min(same.length - 1, j)); if (j === i) return;
    same.splice(i, 1); same.splice(j, 0, L);
    /* ghép lại mảng chung giữ thứ tự section */
    let k = 0; S.design.layers = arr.map(x => x.sec === L.sec ? same[k++] : x);
    repaintSection(L.sec); snap(); renderLayers();
  }
  /* cắt ảnh: chỉ đổi kiểu của ảnh đang hiển thị (không vẽ lại → ảnh không bị tải lại, không nháy) */
  function cropImg(L) { const el = layerEl(L.id); return el && el.querySelector("img:not(.cv-frame)"); }
  function cropLive(L) {
    const img = cropImg(L); if (!img) return repaintLayer(L.id);
    const c = L.props.crop || {}, fx = c.fx == null ? 50 : c.fx, fy = c.fy == null ? 50 : c.fy;
    img.style.objectPosition = fx + "% " + fy + "%";
    img.style.transform = c.zoom > 1 ? `scale(${c.zoom})` : ""; img.style.transformOrigin = c.zoom > 1 ? fx + "% " + fy + "%" : "";
  }
  /* ảnh "Lấp đầy" khít đúng một chiều của khung thì chiều đó không còn phần thừa để dịch, trừ khi phóng to */
  function cropAvail(P, L) {
    const img = cropImg(L), box = P.querySelector(".cropNote"); if (!img || !box) return;
    const upd = () => {
      if (!img.naturalWidth || !img.clientWidth) return;
      const c = L.props.crop || {}, zoomed = (c.zoom || 1) > 1.001, fit = L.props.fit || "cover";
      const ar = img.naturalWidth / img.naturalHeight, br = img.clientWidth / img.clientHeight;
      /* Lấp đầy: ảnh hẹp hơn khung → khít bề ngang, dư bề dọc; ảnh rộng hơn → ngược lại; Vừa khung: không dư chiều nào */
      const noX = !zoomed && (fit === "contain" || ar <= br * 1.01), noY = !zoomed && (fit === "contain" || ar >= br * 0.99);
      const set = (k, off) => { const r = P.querySelector(`input[data-k="props.crop.${k}"]`); if (r) { r.disabled = off; r.closest(".f").style.opacity = off ? .45 : ""; } };
      set("fx", noX); set("fy", noY);
      const m = noX && noY ? "Ảnh đang vừa khít khung nên chưa dịch được. Tăng <b>Phóng</b> để dịch ảnh." : noX ? "Ảnh vừa khít bề ngang khung nên chưa dịch ngang được. Tăng <b>Phóng</b> để dịch ngang." : noY ? "Ảnh vừa khít bề dọc khung nên chưa dịch dọc được. Tăng <b>Phóng</b> để dịch dọc." : "";
      box.innerHTML = m; box.hidden = !m;
    };
    if (img.complete) upd(); else img.addEventListener("load", upd, { once: true });
    const z = P.querySelector('input[data-k="props.crop.zoom"]'); if (z) z.addEventListener("input", () => setTimeout(upd));
  }
  function setLayer(id, fn, opts = {}) {
    const L = layer(id); if (!L) return;
    fn(L);
    if (opts.crop) cropLive(L); else if (opts.full) render(true); else repaintLayer(id);
    opts.live ? snapSoon() : snap();
    renderLayers();
  }

  /* ---------- section ---------- */
  function addSection(type, widgets) {
    const cur = curSec(), i = S.design.sections.findIndex(s => s.id === cur);
    const s = type === "flow" ? { id: uid("s"), name: "Tiện ích: " + (widgets || []).join(", "), type: "flow", widgets: widgets || [], pad: [40, 40], bg: {} } : { id: uid("s"), name: "Section mới", type: "free", h: 600, bg: {} };
    S.design.sections.splice(i >= 0 ? i + 1 : S.design.sections.length, 0, s);
    render(true); snap(); select({ k: "section", id: s.id }, { scroll: true });
    setTimeout(() => select({ k: "section", id: s.id }, { scroll: true }), 400);
  }
  function dupSection(sid) {
    const i = S.design.sections.findIndex(s => s.id === sid); if (i < 0) return;
    const s = clone(S.design.sections[i]); s.id = uid("s"); s.name += " (bản sao)";
    S.design.sections.splice(i + 1, 0, s);
    secLayers(sid).forEach(L => { const n = clone(L); n.id = uid("l"); n.sec = s.id; insertLayer(n); });
    render(true); snap(); select({ k: "section", id: s.id });
  }
  function delSection(sid) {
    if (S.design.sections.length <= 1) return toast("Thiệp cần ít nhất một section");
    const s = section(sid); if (!s) return;
    if (!confirm(`Xoá section "${s.name}" cùng ${secLayers(sid).length} layer bên trong?`)) return;
    S.design.sections = S.design.sections.filter(x => x.id !== sid);
    S.design.layers = S.design.layers.filter(L => L.sec !== sid);
    render(true); snap(); select({ k: "page" });
  }
  function moveSection(sid, dir) {
    const a = S.design.sections, i = a.findIndex(s => s.id === sid), j = i + dir;
    if (i < 0 || j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; render(true); snap(); renderTab();
  }

  /* ---------- bảng trái ---------- */
  const ICON = { text: "T", image: "Ả", deco: "✿", shape: "■", widget: "⚙" };
  document.querySelectorAll("#tabs button[data-tab]").forEach(b => b.onclick = () => {
    if (MOB.matches) {
      if (b.dataset.tab === "page") { select({ k: "page" }); return sheet(document.body.classList.contains("m-props") && S.sel.k === "page" ? null : "props"); }
      if (document.body.classList.contains("m-tab") && S.tab === b.dataset.tab) return sheet(null);
      S.tab = b.dataset.tab; renderTab(); return sheet("tab");
    }
    S.tab = b.dataset.tab; renderTab();
  });
  document.querySelectorAll("#mNav button").forEach(b => b.onclick = () => sheet(document.body.classList.contains("m-" + b.dataset.m) ? null : b.dataset.m));
  $("sheetX").onclick = () => sheet(null);
  $("mzOut").onclick = () => setZoom(S.scale / 1.2); $("mzIn").onclick = () => setZoom(S.scale * 1.2);
  $("mzFit").onclick = () => { if (document.body.classList.contains("m-open") && S.sel && S.sel.k === "layer") { setZoom(1); fitSel(); } else fitZoom(); };
  function renderTab() {
    document.querySelectorAll("#tabs button[data-tab]").forEach(b => b.setAttribute("aria-selected", MOB.matches ? document.body.classList.contains("m-tab") && b.dataset.tab === S.tab : b.dataset.tab === S.tab));
    const T = $("tabBody"), cs = curSec();
    const secName = cs ? (cs === "cover" ? "Bìa" : (section(cs) || {}).name) : null;
    const target = `<p class="note">Thêm vào: <b>${esc(secName || (S.design.sections[0] || {}).name || "")}</b>${cs ? "" : " (chọn một section trên thiệp để đổi)"}</p>`;
    if (S.tab === "sections") {
      const row = (id, nm, sub, mov) => `<li data-sid="${esc(id)}" class="${cs === id ? "on" : ""}"><span class="nm">${esc(nm)}<br><small>${esc(sub)}</small></span>
        ${mov ? `<button class="ib" data-sa="up" title="Lên">▲</button><button class="ib" data-sa="down" title="Xuống">▼</button><button class="ib" data-sa="hide" title="Ẩn/hiện">${section(id).hidden ? "◌" : "●"}</button><button class="ib" data-sa="dup" title="Nhân bản">⧉</button><button class="ib" data-sa="del" title="Xoá">✕</button>` : ""}</li>`;
      T.innerHTML = `<p class="ph">Section</p>
        <div class="btnRow" style="margin-bottom:10px"><button class="pill" id="aFree">+ Section tự do</button><button class="pill" id="aFlow">+ Section tiện ích</button></div>
        <ul class="secList">${S.design.cover ? row("cover", "Bìa (màn mở thiệp)", "cố định · " + secLayers("cover").length + " layer", false) : ""}
        ${S.design.sections.map(s => row(s.id, s.name, (s.type === "free" ? "tự do · cao " + (s.h || 600) + "px" : "tiện ích: " + (s.widgets || []).join(", ")) + " · " + secLayers(s.id).length + " layer" + (s.hidden ? " · đang ẩn" : ""), true)).join("")}</ul>`;
      $("aFree").onclick = () => addSection("free");
      $("aFlow").onclick = () => { S.tab = "widget"; renderTab(); };
      T.querySelectorAll(".secList li").forEach(li => li.onclick = ev => {
        const sid = li.dataset.sid, a = ev.target.closest("[data-sa]");
        if (!a) return select({ k: "section", id: sid }, { scroll: true });
        ev.stopPropagation();
        ({ up: () => moveSection(sid, -1), down: () => moveSection(sid, 1), dup: () => dupSection(sid), del: () => delSection(sid), hide: () => { section(sid).hidden = !section(sid).hidden; render(true); snap(); renderTab(); } })[a.dataset.sa]();
      });
    }
    if (S.tab === "text") {
      const P = [
        ["Tiêu đề", "Chữ thư pháp lớn", { html: "Tiêu đề", font: '"Great Vibes",cursive', size: 46, color: "#5a622d", align: "center" }, 360, 64],
        ["Đoạn văn", "Chữ có chân, cỡ vừa", { html: "<p>Nội dung đoạn văn</p>", font: '"Cormorant Garamond",serif', size: 18, color: "#2f3424", align: "center", lineHeight: 1.5 }, 340, 80],
        ["Chữ nhỏ cách đều", "Dòng phụ in hoa", { html: "SAVE THE DATE", font: '"Be Vietnam Pro",sans-serif', size: 12, weight: 600, color: "#6d705c", align: "center", letterSpacing: .3, transform: "uppercase" }, 260, 22],
        ["Nội dung tuỳ chỉnh", "Chữ tự do", { html: "Nhập nội dung", font: '"Be Vietnam Pro",sans-serif', size: 16, color: "#333333", align: "center" }, 260, 40]
      ];
      const B = [["Tên chú rể", "groom.short"], ["Tên cô dâu", "bride.short"], ["Tên đầy đủ chú rể", "groom.full"], ["Tên đầy đủ cô dâu", "bride.full"], ["Ngày cưới", "date.dmy"], ["Ngày âm lịch", "date.lunar"], ["Thứ · giờ", "date.dowtime"], ["Nơi tổ chức", "venue"], ["Địa chỉ", "address"], ["Dòng tên khách mời", "guest"]];
      T.innerHTML = `<p class="ph">Văn bản</p>${target}${P.map((p, i) => `<button class="pill big" data-p="${i}"><b>${esc(p[0])}</b><small>${esc(p[1])}</small></button>`).join("")}
        <p class="sub">Chữ lấy từ thông tin thiệp</p><div class="btnRow">${B.map(b => `<button class="pill" data-b="${esc(b[1])}">${esc(b[0])}</button>`).join("")}</div>
        <p class="note" style="margin-top:12px">Chữ gắn thông tin sẽ tự đổi theo tên, ngày, địa điểm khách nhập ở biểu mẫu.</p>`;
      T.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const p = P[+b.dataset.p]; addLayer({ type: "text", name: p[0], w: p[3], h: p[4], props: clone(p[2]) }); });
      T.querySelectorAll("[data-b]").forEach(b => b.onclick = () => {
        const k = b.dataset.b, scr = /short|full/.test(k);
        addLayer({ type: "text", name: b.textContent, bind: k, w: scr ? 320 : 300, h: scr ? 56 : 28, props: scr ? { font: '"Great Vibes",cursive', size: 42, color: "#5a622d", align: "center", lineHeight: 1 } : { font: '"Cormorant Garamond",serif', size: 17, color: "#2f3424", align: "center" } });
      });
    }
    if (S.tab === "image") {
      const demo = (APP.DEMO_PHOTOS || []);
      const L = S.sel && S.sel.k === "layer" ? layer(S.sel.id) : null, isImg = L && L.type === "image";
      T.innerHTML = `<p class="ph">Ảnh</p>${isImg ? `<p class="note">Đang chọn ảnh <b>${esc(L.name || "")}</b>: bấm một ảnh bên dưới để <b>thay</b>.</p>` : target}
        <label class="pill big" style="text-align:center;cursor:pointer"><b>⬆ Tải ảnh lên</b><small>JPG, PNG, WebP — tự thu nhỏ tối đa 1600px</small><input type="file" id="fUp" accept="image/*" hidden></label>
        <div class="btnRow" style="margin:6px 0 2px"><button class="pill" id="aPhotoBind">+ Ô ảnh cưới (khách thay được)</button><button class="pill" id="aPola">+ Ảnh khung polaroid</button></div>
        <p class="sub">Thư viện ảnh mẫu</p><div class="lib">${demo.map(u => `<button data-u="${esc(u)}" style="background-image:url('${esc(u)}');background-size:cover" title="Ảnh mẫu"></button>`).join("")}</div>`;
      $("fUp").onchange = async ev => { const f = ev.target.files[0]; if (!f) return; const url = await shrink(f); placeImage(url); };
      T.querySelectorAll("[data-u]").forEach(b => b.onclick = () => placeImage(b.dataset.u));
      $("aPhotoBind").onclick = () => addLayer({ type: "image", name: "Ảnh cưới", bind: "photo.cover", w: 300, h: 400, props: { fit: "cover", radius: 8 } });
      $("aPola").onclick = () => addLayer({ type: "image", name: "Ảnh polaroid", bind: "photo.cover", w: 240, h: 282, rot: -3, props: { frame: { src: "lib:frames/polaroid-cream", win: [5.89, 5.93, 87.89, 73.38] }, dropShadow: "0 14px 16px rgba(40,40,20,.28)" } });
    }
    if (S.tab === "deco" || S.tab === "bg") return renderLib(T, target);
    if (S.tab === "widget") {
      const WG = [["note", "Lời ngỏ"], ["info", "Thông tin lễ cưới (gia đình, tên)"], ["couple", "Cô dâu & chú rể"], ["story", "Chuyện tình yêu"], ["party", "Tiệc cưới + lịch + đếm ngược"], ["venue", "Địa điểm + bản đồ"], ["album", "Album ảnh"], ["timeline", "Lịch trình"], ["dress", "Trang phục"], ["rsvp", "Xác nhận tham dự (ngay trên thiệp)"], ["wishes", "Sổ lưu bút"], ["gift", "Hộp quà mừng"], ["thanks", "Lời cảm ơn"]];
      const s = cs && cs !== "cover" ? section(cs) : null;
      T.innerHTML = `<p class="ph">Tiện ích</p>
        <p class="sub">Đặt tự do trên section</p><div class="btnRow"><button class="pill" id="aCount">⏱ Đếm ngược</button><button class="pill" id="aOpen">▶ Nút mở thiệp (bìa)</button></div>
        <p class="sub">Khối tiện ích chạy theo dòng</p>
        <p class="note">${s && s.type === "flow" ? `Bấm để <b>thêm vào section "${esc(s.name)}"</b>, hoặc giữ Shift khi bấm để tạo section mới.` : "Bấm để tạo một section tiện ích mới ngay sau section đang chọn."}</p>
        ${WG.map(w => `<button class="pill big" data-w="${w[0]}"><b>${esc(w[1])}</b><small>${s && (s.widgets || []).includes(w[0]) ? "đã có trong section này" : w[0]}</small></button>`).join("")}`;
      $("aCount").onclick = () => addLayer({ type: "widget", name: "Đếm ngược", w: 330, h: 74, props: { kind: "countdown" } });
      $("aOpen").onclick = () => { if (S.design.layers.some(L => L.props && L.props.kind === "open")) return toast("Thiệp đã có nút mở thiệp"); addLayer({ type: "widget", name: "Nút mở thiệp", w: 150, h: 46, props: { kind: "open", label: "Mở thiệp" } }, "cover"); };
      T.querySelectorAll("[data-w]").forEach(b => b.onclick = ev => {
        const k = b.dataset.w;
        if (s && s.type === "flow" && !ev.shiftKey) { if (!(s.widgets || []).includes(k)) { s.widgets = [...(s.widgets || []), k]; repaintSection(s.id); snap(); renderTab(); renderProps(); } }
        else addSection("flow", [k]);
      });
    }
    if (S.tab === "page") { select({ k: "page" }); T.innerHTML = `<p class="ph">Cài đặt thiệp</p><p class="note">Các cài đặt chung (nền trang, màu chủ đạo, màn mở, hiệu ứng nền, album) hiện ở bảng bên phải.</p>`; }
  }
  /* thư viện ảnh trang trí / nền */
  async function renderLib(T, target) {
    if (!S.lib) { T.innerHTML = `<p class="empty">Đang tải thư viện…</p>`; try { S.lib = await fetch("assets/lib/img/index.json").then(r => r.json()); } catch (er) { T.innerHTML = `<p class="empty">Không tải được thư viện ảnh.</p>`; return; } }
    /* kho ảnh riêng của admin (trang Quản trị, mục Kho ảnh); không tải được thì vẫn dùng thư viện có sẵn */
    if (!S.kho) { S.kho = []; if (!API.demo) API.ad("Assets").then(r => { S.kho = r; if (r.length && /^(bg|deco)$/.test(S.tab)) renderTab(); }, () => {}); }
    const isBg = S.tab === "bg";
    const groups = Object.entries(S.lib).filter(([g]) => isBg ? /backgrounds|textures/.test(g) : !/backgrounds|textures/.test(g));
    const rieng = S.kho.filter(a => (a.cat === "nen") === isBg); if (rieng.length) groups.push(["kho-rieng", { label: "Kho của tôi", items: rieng.map(a => ({ n: a.name, w: a.w, h: a.h, u: a.url })) }]);
    if (!S.libTab || !groups.some(([g]) => g === S.libTab)) S.libTab = groups[0] && groups[0][0];
    const items = ((groups.find(([g]) => g === S.libTab) || [])[1] || { items: [] }).items;
    const L = S.sel && S.sel.k === "layer" ? layer(S.sel.id) : null;
    const tgt = isBg ? (curSec() || "page") : null;
    T.innerHTML = `<p class="ph">${isBg ? "Nền" : "Trang trí"}</p>
      ${isBg ? `<p class="note">Áp nền cho: <b>${esc(tgt === "page" ? "toàn thiệp" : tgt === "cover" ? "Bìa" : (section(tgt) || {}).name)}</b>. Chỉnh màu, kích thước, vị trí nền ở bảng bên phải.</p>` : (L && L.type === "deco" ? `<p class="note">Đang chọn <b>${esc(L.name)}</b>: bấm hình để <b>thay</b>, giữ Shift để thêm mới.</p>` : target)}
      ${!isBg ? `<div class="btnRow" style="margin-bottom:8px"><button class="pill" data-sh="rect">▭ Chữ nhật</button><button class="pill" data-sh="ellipse">◯ Tròn</button><button class="pill" data-sh="line">― Đường kẻ</button><button class="pill" data-sh="glass">◇ Tấm kính</button></div>` : `<label class="pill big" style="text-align:center;cursor:pointer"><b>⬆ Tải ảnh nền</b><input type="file" id="fBg" accept="image/*" hidden></label>`}
      <div class="chips">${groups.map(([g, v]) => `<button data-g="${esc(g)}" aria-pressed="${g === S.libTab}">${esc(v.label)}</button>`).join("")}</div>
      <div class="lib">${items.map(it => `<button data-n="${esc(it.n)}"${it.u ? ` data-u="${esc(it.u)}"` : ""} data-w="${it.w}" data-h="${it.h}" title="${esc(it.n)}" style="background-image:url('${esc(it.u ? it.u.replace(/=w\d+$/, "=w300") : TXL.lib(S.libTab, it.n))}')"></button>`).join("")}</div>`;
    T.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { S.libTab = b.dataset.g; renderTab(); });
    T.querySelectorAll("[data-sh]").forEach(b => b.onclick = () => { const k = b.dataset.sh; addLayer(k === "glass" ? { type: "shape", name: "Tấm kính", w: 240, h: 300, props: { kind: "glass", path: "wave-top", blur: 8, strokeWidth: 1.2 } } : { type: "shape", name: { rect: "Hình chữ nhật", ellipse: "Hình tròn", line: "Đường kẻ" }[k], w: k === "line" ? 240 : 160, h: k === "line" ? 10 : 160, props: { kind: k, fill: k === "line" ? "" : "#e9e1d3", stroke: k === "line" ? "#b49a62" : "", strokeWidth: 1 } }); });
    if ($("fBg")) $("fBg").onchange = async ev => { const f = ev.target.files[0]; if (!f) return; applyBg(await shrink(f, 1400), "cover"); };
    T.querySelectorAll("[data-n]").forEach(b => b.onclick = ev => {
      const src = b.dataset.u || `lib:${S.libTab}/${b.dataset.n}`, w = +b.dataset.w, h = +b.dataset.h;
      if (isBg) return applyBg(src, /paper|texture/.test(b.dataset.n) ? "480px" : "cover");
      if (L && L.type === "deco" && !ev.shiftKey) return setLayer(L.id, X => { X.props.src = src; X.h = r1(X.w * h / w); X.name = b.dataset.n; });
      const ww = Math.min(220, w); addLayer({ type: "deco", name: b.dataset.n, w: ww, h: r1(ww * h / w), props: { src } });
    });
  }
  function applyBg(src, size) {
    const sid = curSec(), tgt = !sid ? S.design.page : sid === "cover" ? S.design.cover : section(sid);
    tgt.bg = Object.assign({}, tgt.bg || {}, { image: src, size, repeat: size === "cover" ? "no-repeat" : "repeat", position: size === "cover" ? "center" : "0 0" });
    render(true); snap(); renderProps();
  }
  /* thu nhỏ ảnh tải lên → dataURL WebP (GĐ3: tải lên Drive) */
  function shrink(file, max = 1600) {
    return new Promise((res, rej) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL("image/webp", .86)); };
      img.onerror = rej; img.src = u;
    });
  }
  function placeImage(src) {
    const L = S.sel && S.sel.k === "layer" ? layer(S.sel.id) : null;
    if (L && L.type === "image") return setLayer(L.id, X => { X.props.src = src; delete X.bind; X.props.crop = { fx: 50, fy: 50, zoom: 1 }; });
    const img = new Image(); img.onload = () => { const w = 260, h = r1(w * img.height / img.width); addLayer({ type: "image", name: "Ảnh", w, h, props: { src, fit: "cover" } }); }; img.src = src;
  }

  /* ---------- bảng thuộc tính ---------- */
  const F = (label, inner) => `<div class="f"><label>${label}</label><div>${inner}</div></div>`;
  const num = (k, v, st = 1, a = "") => `<input type="number" data-k="${k}" value="${v == null ? "" : r1(v)}" step="${st}" ${a}>`;
  const rng = (k, v, mn, mx, st) => `<div class="rg"><input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${v}"><output>${v}</output></div>`;
  const sel = (k, v, opts) => `<select data-k="${k}">${opts.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}"${String(val) === String(v == null ? "" : v) ? " selected" : ""}>${esc(lab)}</option>`; }).join("")}</select>`;
  const col = (k, v) => `<input type="color" data-k="${k}" value="${/^#[0-9a-f]{6}$/i.test(v || "") ? v : "#000000"}">`;
  const txt = (k, v, ph = "") => `<input type="text" data-k="${k}" value="${esc(v || "")}" placeholder="${esc(ph)}">`;
  const ANIMS = [["none", "Không"], ["fade-in", "Hiện dần"], ["fade-up", "Trượt lên"], ["fade-down", "Trượt xuống"], ["slide-left", "Trượt từ phải"], ["slide-right", "Trượt từ trái"], ["zoom-in", "Phóng to dần"], ["drop", "Rơi xuống"], ["flip", "Lật"], ["converge", "Chữ hội tụ (tên)"], ["write", "Viết dần từ trái (chữ ký)"], ["settle", "Thu nhỏ về chỗ (ảnh)"], ["mask-up", "Kéo màn từ dưới"], ["fall", "Lá rơi vào chỗ"], ["roll", "Lăn vào (đĩa nhạc)"]];
  function geoFields(L) {
    return `<div class="g4"><label>X${num("x", L.x)}</label><label>Y${num("top", topOf(L))}</label><label>Rộng${num("w", L.w)}</label><label>Cao${num("h", L.h)}</label></div>
      <div class="g2"><label>Xoay (°)${num("rot", L.rot || 0)}</label><label>Độ mờ (%)${num("opacity", Math.round((L.opacity == null ? 1 : L.opacity) * 100), 5, 'min="0" max="100"')}</label></div>`;
  }
  function animFields(L) {
    const a = L.anim || {}, ai = a.in || {}, lp = a.loop || {};
    return `<details class="sec2"${ai.type || lp.type ? " open" : ""}><summary>Hiệu ứng</summary>
      ${F("Xuất hiện", sel("anim.in.type", ai.type || "none", ANIMS))}
      <div class="g2"><label>Trễ (giây)${num("anim.in.delay", ai.delay || 0, .1)}</label><label>Thời lượng${num("anim.in.dur", ai.dur || 1.1, .1)}</label></div>
      ${F("Chuyển động lặp", sel("anim.loop.type", lp.type || "none", [["none", "Không"], ["sway", "Lắc nhẹ (hoa lá)"], ["float", "Bồng bềnh"], ["pulse", "Nhịp đập"], ["shine", "Ánh kim quét qua"], ["twinkle", "Lấp lánh"], ["spin", "Xoay tròn"]]))}
      ${lp.type === "sway" ? F("Biên độ (°)", num("anim.loop.amp", lp.amp == null ? 1.5 : lp.amp, .5)) : ""}
      ${lp.type === "float" ? `<div class="g2"><label>Biên độ (px)${num("anim.loop.amp", lp.amp == null ? 8 : lp.amp, 1)}</label><label>Chu kỳ (giây)${num("anim.loop.dur", lp.dur || 4, .5)}</label></div>` : ""}
      ${/^(shine|twinkle|spin)$/.test(lp.type) ? F("Chu kỳ (giây)", num("anim.loop.dur", lp.dur || 5, .5)) : ""}
      ${F("Parallax", sel("anim.parallax", a.parallax || 0, [[0, "Không"], [-0.08, "Chậm hơn (nổi)"], [0.06, "Nhanh hơn"]]))}
      ${L.sec === "cover" ? ["pre", "open"].map(k => { const o = a[k] || {}; return `<div class="hint" style="margin-top:8px">${k === "pre" ? "Trước khi mở thiệp" : "Khi chạm mở (màn mở: Hoạt cảnh từng lớp)"}</div><div class="g4"><label>Dời X${num(`anim.${k}.x`, o.x || 0)}</label><label>Dời Y${num(`anim.${k}.y`, o.y || 0)}</label><label>Xoay${num(`anim.${k}.r`, o.r || 0)}</label><label>Phóng${num(`anim.${k}.s`, o.s == null ? 1 : o.s, .05)}</label></div><div class="g4"><label>Đậm (0-1)${num(`anim.${k}.o`, o.o == null ? 1 : o.o, .1)}</label>${k === "open" ? `<label>Dài (giây)${num("anim.open.t", o.t || .9, .1)}</label><label>Trễ${num("anim.open.d", o.d || 0, .1)}</label>` : ""}</div>`; }).join("") : F("Chạm để tới mục", sel("link", L.link || "", [["", "Không"], ...S.design.sections.map(x => [x.id, x.name || x.id])]))}
      <p class="note" style="margin:4px 0 0">Hiệu ứng chạy khi xem thiệp (bấm Xem trước). Trong khung thiết kế, mọi thứ đứng yên để dễ căn chỉnh.</p></details>`;
  }
  function renderProps() {
    const P = $("props"), sl = S.sel;
    if (!sl || sl.k === "page") return renderPageProps(P);
    if (sl.k === "section") return renderSecProps(P, sl.id);
    const L = layer(sl.id); if (!L) return renderPageProps(P);
    const p = L.props || {};
    let h = `<p class="ph">${esc({ text: "Văn bản", image: "Hình ảnh", deco: "Vật trang trí", shape: "Hình dạng", widget: "Tiện ích" }[L.type] || L.type)}</p>
      ${F("Tên layer", txt("name", L.name))}`;
    if (L.type === "text") {
      const bOpts = [["", "— Chữ tự do —"], ...Object.entries(TXC.BINDS).filter(([k]) => !k.startsWith("photo."))];
      h += F("Nội dung", sel("bind", L.bind || "", bOpts));
      h += L.bind ? `<p class="note">Hiển thị: <b>${esc(TXC.val(L.bind, ctx()) || "(trống)")}</b> — tự lấy từ thông tin thiệp.</p>` : F("", `<textarea data-k="props.html" spellcheck="false">${esc(p.html || "")}</textarea><small style="color:var(--soft)">Nháy đúp lên chữ trên thiệp để gõ trực tiếp.</small>`);
      h += F("Font", sel("font", fontName(p.font), [...new Set([fontName(p.font), ...FONTS.map(f => f[0])])].filter(Boolean)));
      h += `<div class="g2"><label>Cỡ chữ${num("props.size", p.size || 16, .5)}</label><label>Màu${col("props.color", p.color)}</label></div>`;
      h += F("Kiểu", `<div class="seg"><button data-tg="props.weight" data-v="700" aria-pressed="${+p.weight >= 600}"><b>B</b></button><button data-tg="props.italic" aria-pressed="${!!p.italic}"><i>I</i></button><button data-tg="props.transform" data-v="uppercase" aria-pressed="${p.transform === "uppercase"}">AA</button></div>`);
      h += F("Căn lề", `<div class="seg">${[["left", "Trái"], ["center", "Giữa"], ["right", "Phải"]].map(([v, t]) => `<button data-set="props.align" data-v="${v}" aria-pressed="${(p.align || "center") === v}">${t}</button>`).join("")}</div>`);
      h += `<div class="g2"><label>Giãn dòng${num("props.lineHeight", p.lineHeight || 1.3, .05)}</label><label>Giãn chữ (em)${num("props.letterSpacing", p.letterSpacing || 0, .01)}</label></div>`;
      h += F("Bóng chữ", sel("props.shadow", p.shadow || "", [["", "Không"], ["0 2px 8px rgba(0,0,0,.35)", "Bóng mềm"], ["0 1px 2px rgba(0,0,0,.5)", "Bóng gọn"], ["0 0 12px rgba(255,255,255,.9)", "Hào quang sáng"]]));
    }
    if (L.type === "image") {
      const c = p.crop || {};
      h += F("Nguồn ảnh", sel("bind", L.bind || "", [["", "— Ảnh cố định —"], ["photo.cover", "Ảnh bìa (khách thay)"], ["photo.groom", "Ảnh chú rể"], ["photo.bride", "Ảnh cô dâu"], ["photo.foot", "Ảnh cuối thiệp"], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ["album." + i, "Ảnh album " + (i + 1)])]));
      h += `<div class="btnRow" style="margin:-2px 0 8px"><button class="pill" data-do="replace">Thay ảnh…</button><button class="pill" data-do="delimg">Xoá ảnh</button></div>`;
      h += F("Hiển thị", `<div class="seg"><button data-set="props.fit" data-v="cover" aria-pressed="${(p.fit || "cover") === "cover"}">Lấp đầy</button><button data-set="props.fit" data-v="contain" aria-pressed="${p.fit === "contain"}">Vừa khung</button></div>`);
      h += `<details class="sec2" open><summary>Cắt ảnh</summary><p class="note cropNote" hidden></p>${F("Ngang (%)", rng("props.crop.fx", c.fx == null ? 50 : c.fx, 0, 100, 1))}${F("Dọc (%)", rng("props.crop.fy", c.fy == null ? 50 : c.fy, 0, 100, 1))}${F("Phóng", rng("props.crop.zoom", c.zoom || 1, 1, 3, .05))}</details>`;
      h += `<div class="g2"><label>Bo góc${num("props.radius", p.radius || 0)}</label><label>Bóng đổ${sel("props.boxShadow", p.boxShadow || "", [["", "Không"], ["0 10px 24px rgba(0,0,0,.18)", "Mềm"], ["0 18px 40px rgba(0,0,0,.28)", "Đậm"]])}</label></div>`;
      h += F("Mặt nạ ảnh", sel("props.mask", p.mask || "", [["", "Không"], ["wave-frame", "Khung lượn sóng"], ["wavy-rect", "Chữ nhật bo sóng"], ["wave-band", "Dải sóng"], ["wave-top", "Mép trên lượn sóng"], ["blob", "Khối hữu cơ"], ["oval", "Oval"], ["arch", "Vòm"], ["rounded", "Bo góc"], ["arch-wave", "Vòm + đáy sóng"], ["fade-bottom", "Tan mép dưới"], ["fade-left-bottom", "Tan mép trái + dưới"], ["fade-edges", "Tan 4 mép"], ["fade-oval", "Tan hình oval"]]));
      h += F("Khung ảnh", sel("frame", p.frame ? "pola" : "", [["", "Không khung"], ["pola", "Polaroid giấy kem"]]));
    }
    if (L.type === "deco") {
      h += `<div class="btnRow" style="margin:-2px 0 8px"><button class="pill" data-do="swap">Thay hình…</button></div>`;
      h += F("Lật", `<div class="seg"><button data-tg="flipX" aria-pressed="${!!L.flipX}">↔ Ngang</button><button data-tg="flipY" aria-pressed="${!!L.flipY}">↕ Dọc</button></div>`);
      h += F("Bóng đổ", sel("props.dropShadow", p.dropShadow || "", [["", "Không"], ["0 6px 8px rgba(40,30,20,.25)", "Mềm"], ["0 16px 20px rgba(40,30,20,.3)", "Nổi cao"]]));
    }
    if (L.type !== "widget") h += F("Làm mờ (px) — tiền cảnh ngoài tiêu điểm", num("props.blur", p.blur || 0, .5, 'min="0" max="20"'));
    if (L.type === "shape" && p.kind === "glass") h += F("Hình tấm kính", sel("props.path", p.path || "rounded", [["", "Không"], ["wave-frame", "Khung lượn sóng"], ["wavy-rect", "Chữ nhật bo sóng"], ["wave-band", "Dải sóng"], ["wave-top", "Mép trên lượn sóng"], ["blob", "Khối hữu cơ"], ["oval", "Oval"], ["arch", "Vòm"], ["rounded", "Bo góc"], ["arch-wave", "Vòm + đáy sóng"], ["fade-bottom", "Tan mép dưới"], ["fade-left-bottom", "Tan mép trái + dưới"], ["fade-edges", "Tan 4 mép"], ["fade-oval", "Tan hình oval"]].slice(1))) + `<div class="g2"><label>Độ mờ kính (px)${num("props.blur", p.blur == null ? 8 : p.blur, 1)}</label><label>Độ dày viền${num("props.strokeWidth", p.strokeWidth || 1.2, .1)}</label></div>` + F("Viền", sel("props.stroke", p.stroke || "gold", [["gold", "Vàng ánh kim"], ["rgba(255,255,255,.85)", "Trắng mờ"], ["none", "Không viền"]])) + F("Lớp kính (CSS background)", txt("props.fill", p.fill || ""));
    else if (L.type === "shape") h += `<div class="g2"><label>Màu nền${col("props.fill", p.fill)}</label><label>Màu viền${col("props.stroke", p.stroke)}</label></div><div class="g2"><label>Độ dày viền${num("props.strokeWidth", p.strokeWidth || 1)}</label><label>Bo góc${num("props.radius", p.radius || 0)}</label></div>`;
    if (L.type === "widget" && p.kind === "open") h += F("Chữ trên nút", txt("props.label", p.label));
    h += `<p class="sub">Vị trí &amp; kích thước</p>${geoFields(L)}`;
    if (L.type !== "image" && L.type !== "text") h += "";
    h += F("Neo theo", sel("anchor", L.anchor || "top", [["top", "Mép trên section"], ["bottom", "Mép dưới section"]]));
    h += `<div class="btnRow" style="margin:6px 0"><button class="pill" data-do="lock">${L.locked ? "🔓 Mở khoá" : "🔒 Khoá"}</button><button class="pill" data-do="hide">${L.hidden ? "Hiện" : "Ẩn"}</button><button class="pill" data-do="center">Căn giữa ngang</button></div>`;
    h += animFields(L);
    h += `<details class="sec2"><summary>Quyền của khách</summary>${F("Khách được", sel("perm.customer", (L.perm || {}).customer || (L.bind ? "content" : "none"), [["none", "Không sửa"], ["content", "Sửa chữ / thay ảnh"], ["full", "Sửa, di chuyển, xoá"]]))}<p class="note" style="margin:0">Áp dụng ở trình chỉnh sửa của khách (giai đoạn 4).</p></details>`;
    P.innerHTML = h; bindProps(P, L);
  }
  /* cập nhật nhanh ô vị trí khi đang kéo */
  function renderPropsLive() {
    const L = S.sel && S.sel.k === "layer" && layer(S.sel.id); if (!L) return;
    const P = $("props"), set = (k, v) => { const i = P.querySelector(`[data-k="${k}"]`); if (i && document.activeElement !== i) i.value = r1(v); };
    set("x", L.x); set("top", topOf(L)); set("w", L.w); set("h", L.h); set("rot", L.rot || 0);
  }
  const getP = (o, path) => path.split(".").reduce((a, k) => a == null ? a : a[k], o);
  const setP = (o, path, v) => { const ks = path.split("."), last = ks.pop(); let a = o; ks.forEach(k => { if (a[k] == null || typeof a[k] !== "object") a[k] = {}; a = a[k]; }); if (v === undefined || v === "") delete a[last]; else a[last] = v; };
  function bindProps(P, L) {
    if (L.type === "image") cropAvail(P, L);
    const apply = (k, raw, live) => {
      const opts = { live, crop: /^props\.crop\./.test(k) };
      setLayer(L.id, X => {
        let v = raw;
        if (k === "name") { X.name = v; return; }
        if (k === "x") { X.x = +v; return; }
        if (k === "top") { setTop(X, +v); return; }
        if (k === "w" || k === "h") { const o = X[k], nv = Math.max(4, +v); if ((X.type === "image" || X.type === "deco") && !live) { const other = k === "w" ? "h" : "w"; X[other] = r1(X[other] * nv / o); } X[k] = nv; return; }
        if (k === "rot") { X.rot = +v || 0; return; }
        if (k === "opacity") { const o = Math.max(0, Math.min(100, +v)) / 100; if (o >= 1) delete X.opacity; else X.opacity = o; return; }
        if (k === "font") { X.props.font = fontCss(v); if (ensureFont(v)) opts.full = true; return; }
        if (k === "bind") { if (v) X.bind = v; else { delete X.bind; if (X.type === "text" && !X.props.html) X.props.html = esc(TXC.val(L.bind || "", ctx()) || "Nội dung"); } return; }
        if (k === "anchor") { const t = topOf(X); if (v === "bottom") X.anchor = "bottom"; else delete X.anchor; setTop(X, t); return; }
        if (k === "frame") { if (v === "pola") X.props.frame = { src: "lib:frames/polaroid-cream", win: [5.89, 5.93, 87.89, 73.38] }; else delete X.props.frame; return; }
        if (k === "anim.parallax") { X.anim = X.anim || {}; if (+v) X.anim.parallax = +v; else delete X.anim.parallax; return; }
        if (/^anim\.(in|loop)\.type$/.test(k) && v === "none") { const part = k.split(".")[1]; if (X.anim) delete X.anim[part]; return; }
        if (k === "props.html") v = sanitize(v);
        const isNum = /^anim\.(pre|open)\.|size|lineHeight|letterSpacing|radius|strokeWidth|delay|dur|amp|crop\./.test(k);
        if (isNum) v = v === "" ? undefined : +v;
        setP(X, k, v);
      }, opts);
      if (!live && !opts.crop) renderPropsSoon();
    };
    P.querySelectorAll("[data-k]").forEach(inp => {
      const k = inp.dataset.k;
      inp.addEventListener("input", () => { if (inp.type === "range") inp.nextElementSibling.textContent = inp.value; if (inp.tagName === "SELECT") return; apply(k, inp.value, true); });
      inp.addEventListener("change", () => { apply(k, inp.value, false); });
      inp.addEventListener("keydown", e => e.stopPropagation());
    });
    P.querySelectorAll("[data-tg]").forEach(b => b.onclick = () => { const k = b.dataset.tg, on = b.getAttribute("aria-pressed") === "true"; setLayer(L.id, X => { if (k === "flipX" || k === "flipY") { if (on) delete X[k]; else X[k] = true; } else setP(X, k, on ? undefined : (b.dataset.v ? (isNaN(b.dataset.v) ? b.dataset.v : +b.dataset.v) : true)); }); renderProps(); });
    P.querySelectorAll("[data-set]").forEach(b => b.onclick = () => { setLayer(L.id, X => setP(X, b.dataset.set, b.dataset.v)); renderProps(); });
    P.querySelectorAll("[data-do]").forEach(b => b.onclick = () => {
      const a = b.dataset.do;
      if (a === "lock") setLayer(L.id, X => { X.locked ? delete X.locked : X.locked = true; });
      if (a === "hide") setLayer(L.id, X => { X.hidden ? delete X.hidden : X.hidden = true; });
      if (a === "center") setLayer(L.id, X => { X.x = r1((W - X.w) / 2); });
      if (a === "replace") { S.tab = "image"; renderTab(); }
      if (a === "swap") { S.tab = "deco"; renderTab(); }
      if (a === "delimg") setLayer(L.id, X => { delete X.props.src; delete X.bind; });
      drawOverlay(); renderProps();
    });
  }
  let rpT = null; const renderPropsSoon = () => { clearTimeout(rpT); rpT = setTimeout(renderProps, 60); };
  const bgFields = (prefix, b) => {
    b = b || {};
    const img = b.image ? `<div style="height:60px;border-radius:8px;border:1px solid var(--line);background:url('${esc(TXC.src(b.image))}') center/cover;margin-bottom:6px"></div>` : "";
    return `${F("Màu nền", `<div class="rg">${col(prefix + "color", b.color)}<button class="ib" data-clr="${prefix}color" title="Bỏ màu">✕</button></div>`)}
      ${img}${F("Ảnh nền", `<div class="btnRow"><button class="pill" data-bgpick>Chọn…</button>${b.image ? `<button class="pill" data-clr="${prefix}image">Bỏ ảnh</button>` : ""}</div>`)}
      ${b.image ? F("Cách hiển thị", sel(prefix + "size", b.size || "cover", [["cover", "Phủ kín"], ["contain", "Vừa khung"], ["auto", "Kích thước gốc"], ["480px", "Lặp ô 480px"], ["300px", "Lặp ô 300px"]])) + F("Vị trí", sel(prefix + "position", b.position || "center", [["center", "Giữa"], ["top", "Trên"], ["bottom", "Dưới"], ["0 0", "Góc trái trên"]])) + F("Lặp lại", sel(prefix + "repeat", b.repeat || "no-repeat", [["no-repeat", "Không"], ["repeat", "Lặp"], ["repeat-y", "Lặp dọc"]])) : ""}`;
  };
  function bindBg(P, obj, after) {
    P.querySelectorAll('[data-k^="bg."]').forEach(inp => {
      const k = inp.dataset.k;
      const go = live => { setP(obj, k, inp.type === "number" ? +inp.value : inp.value); after(live); };
      inp.addEventListener("input", () => { if (inp.type === "color" || inp.type === "range") go(true); });
      inp.addEventListener("change", () => go(false));
      inp.addEventListener("keydown", e => e.stopPropagation());
    });
    P.querySelectorAll("[data-clr]").forEach(b => b.onclick = () => { setP(obj, b.dataset.clr, undefined); after(false); renderProps(); });
    P.querySelectorAll("[data-bgpick]").forEach(b => b.onclick = () => { S.tab = "bg"; renderTab(); });
  }
  function renderSecProps(P, sid) {
    const isC = sid === "cover", s = isC ? S.design.cover : section(sid);
    if (!s) return renderPageProps(P);
    let h = `<p class="ph">${isC ? "Bìa (màn mở thiệp)" : "Section"}</p>`;
    if (!isC) h += F("Tên", txt("name", s.name)) + F("Loại", `<b>${s.type === "free" ? "Tự do (đặt layer tuỳ ý)" : "Tiện ích (chạy theo dòng)"}</b>`);
    if (isC || s.type === "free") h += F("Chiều cao", num("h", s.h || 600, 10));
    else h += `<div class="g2"><label>Lề trên${num("pad.0", (s.pad || [])[0] || 0, 5)}</label><label>Lề dưới${num("pad.1", (s.pad || [])[1] || 0, 5)}</label></div>
      ${F("Tiện ích", `<div>${(s.widgets || []).map((w, i) => `<span class="pill" style="display:inline-flex;gap:6px;margin:0 4px 4px 0;padding:4px 8px">${esc(w)}<button class="ib" data-rw="${i}" title="Bỏ">✕</button></span>`).join("") || "<small>chưa có</small>"}<br><button class="pill" data-addw>+ Thêm tiện ích</button></div>`)}`;
    h += `<p class="sub">Nền section</p>` + bgFields("bg.", s.bg);
    if (!isC) h += F("Lớp CSS", txt("cls", s.cls, "vd: cv-olive")) + `<div class="btnRow" style="margin-top:8px"><button class="pill" data-sa="dup">⧉ Nhân bản</button><button class="pill" data-sa="hide">${s.hidden ? "Hiện" : "Ẩn"} section</button><button class="pill" data-sa="del">✕ Xoá</button></div>`;
    P.innerHTML = h;
    const redraw = live => { isC || s.type === "flow" ? repaintSection(sid) : repaintSection(sid); live ? snapSoon() : snap(); renderTab(); };
    bindBg(P, s, redraw);
    P.querySelectorAll('[data-k="name"],[data-k="h"],[data-k="cls"],[data-k^="pad."]').forEach(inp => {
      inp.oninput = inp.onchange = ev => {
        const k = inp.dataset.k;
        if (k === "name") s.name = inp.value;
        if (k === "h") s.h = Math.max(120, +inp.value || 600);
        if (k === "cls") inp.value ? s.cls = inp.value : delete s.cls;
        if (k.startsWith("pad.")) { s.pad = s.pad || [0, 0]; s.pad[+k.slice(4)] = +inp.value || 0; }
        if (k !== "name") repaintSection(sid);
        ev.type === "change" ? snap() : snapSoon(); renderTab(); drawOverlay();
      };
    });
    P.querySelectorAll("[data-rw]").forEach(b => b.onclick = () => { s.widgets.splice(+b.dataset.rw, 1); repaintSection(sid); snap(); renderProps(); });
    P.querySelectorAll("[data-addw]").forEach(b => b.onclick = () => { S.tab = "widget"; renderTab(); });
    P.querySelectorAll("[data-sa]").forEach(b => b.onclick = () => ({ dup: () => dupSection(sid), del: () => delSection(sid), hide: () => { s.hidden = !s.hidden; render(true); snap(); renderProps(); } })[b.dataset.sa]());
  }
  function renderPageProps(P) {
    const pg = S.design.page, th = pg.theme || (pg.theme = {});
    let h = `<p class="ph">Cài đặt thiệp</p><p class="note">Chưa chọn gì: chỉnh cài đặt chung. Bấm vào một đối tượng hoặc section trên thiệp để sửa riêng.</p>
      <p class="sub">Màu chủ đạo</p><div class="g2"><label>Màu nhấn${col("theme.accent", th.accent)}</label><label>Màu chữ${col("theme.ink", th.ink)}</label></div>
      <div class="g2"><label>Khối nhấn${col("theme.block", th.block)}</label><label>Chữ trên khối${col("theme.block-ink", th["block-ink"])}</label></div>
      <p class="sub">Nền toàn thiệp</p>${bgFields("bg.", pg.bg)}
      <p class="sub">Hiệu ứng</p>
      ${F("Màn mở thiệp", sel("opening.type", (pg.opening || {}).type || "", [["", "Mờ dần"], ["lift", "Thẻ nâng lên"], ["door", "Cửa trượt"], ["envelope", "Phong bì"], ["curtain", "Rèm"], ["gate", "Cổng"], ["book", "Mở sách"], ["envelope-pearl", "Phong bì ngọc (Lan Ngọc)"], ["stage", "Hoạt cảnh từng lớp"], ["fade", "Mờ dần nhẹ"]]))}
      ${F("Hiệu ứng nền", sel("ambient.type", (pg.ambient || {}).type || "", [["", "Không"], ["fall", "Cánh hoa rơi"]]))}
      ${F("Album", sel("gallery", pg.gallery || "strip", [["strip", "Dải trượt"], ["coverflow", "Băng chuyền 3D"], ["polaroid", "Polaroid"], ["grid", "Lưới"], ["mosaic", "Ghép ảnh"], ["stack", "Coverflow phẳng tự chạy"]]))}
      <details class="sec2"><summary>CSS nâng cao (admin)</summary><textarea data-css style="width:100%;min-height:160px;font:12px/1.4 ui-monospace,monospace;border:1px solid var(--line);border-radius:8px;padding:8px" spellcheck="false">${esc(pg.css || "")}</textarea><button class="pill" data-css-apply style="margin-top:6px">Áp dụng CSS</button></details>
      <p class="sub">Thống kê</p><p style="color:var(--soft)">${S.design.sections.length} section · ${S.design.layers.length} layer</p>`;
    P.innerHTML = h;
    P.querySelectorAll("[data-k]").forEach(inp => {
      const k = inp.dataset.k;
      const go = live => { setP(pg, k, inp.value || undefined); render(true); live ? snapSoon() : snap(); };
      if (k.startsWith("bg.")) return;
      inp.addEventListener(inp.type === "color" ? "change" : "change", () => go(false));
      inp.addEventListener("keydown", e => e.stopPropagation());
    });
    bindBg(P, pg, live => { render(true); live ? snapSoon() : snap(); });
    P.querySelector("[data-css-apply]").onclick = () => { pg.css = P.querySelector("[data-css]").value; render(true); snap(); toast("Đã áp dụng CSS"); };
    P.querySelector("[data-css]").addEventListener("keydown", e => e.stopPropagation());
  }

  /* ---------- bảng layer ---------- */
  function renderLayers() {
    const U = $("layerList"), sid = curSec() || (S.design.sections[0] || {}).id;
    const list = secLayers(sid).slice().reverse();
    const sName = sid === "cover" ? "Bìa" : (section(sid) || {}).name || "";
    document.querySelector("#layers .lh span").textContent = `Layer · ${sName}`;
    U.innerHTML = list.length ? list.map(L => `<li data-id="${esc(L.id)}" class="${S.sel && S.sel.id === L.id ? "on" : ""}${L.hidden ? " off" : ""}" draggable="true">
      <span class="ty">${ICON[L.type] || "?"}</span><span class="nm" title="Nháy đúp để đổi tên">${esc(L.name || L.type)}${L.bind ? " ⛓" : ""}</span>
      <button class="ib" data-la="eye" title="${L.hidden ? "Hiện" : "Ẩn"}">${L.hidden ? "◌" : "👁"}</button><button class="ib" data-la="lock" title="${L.locked ? "Mở khoá" : "Khoá"}">${L.locked ? "🔒" : "🔓"}</button></li>`).join("")
      : `<li class="empty" style="display:block">Section này chưa có layer</li>`;
    U.querySelectorAll("li[data-id]").forEach(li => {
      const id = li.dataset.id;
      li.onclick = ev => { const a = ev.target.closest("[data-la]"); if (a) { ev.stopPropagation(); setLayer(id, X => { if (a.dataset.la === "eye") X.hidden ? delete X.hidden : X.hidden = true; else X.locked ? delete X.locked : X.locked = true; }); drawOverlay(); renderProps(); return; } if (S.sel && S.sel.id === id) return; select({ k: "layer", id }, { scroll: true }); };
      li.querySelector(".nm").ondblclick = ev => {
        ev.stopPropagation(); const L = layer(id), inp = document.createElement("input"); inp.value = L.name || ""; ev.target.replaceWith(inp); inp.focus(); inp.select();
        const done = () => { if (inp.value.trim() && inp.value !== L.name) { L.name = inp.value.trim(); snap(); } renderLayers(); renderProps(); };
        inp.onblur = done; inp.onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") inp.blur(); if (e.key === "Escape") { inp.value = L.name; inp.blur(); } };
      };
      /* kéo thả để đổi thứ tự */
      li.ondragstart = e => { e.dataTransfer.setData("text/plain", id); li.style.opacity = .4; };
      li.ondragend = () => { li.style.opacity = ""; };
      li.ondragover = e => e.preventDefault();
      li.ondrop = e => {
        e.preventDefault(); const from = e.dataTransfer.getData("text/plain"); if (!from || from === id) return;
        const same = secLayers(sid), A = layer(from), B = layer(id); if (!A || !B || A.sec !== B.sec) return;
        same.splice(same.indexOf(A), 1); same.splice(same.indexOf(B) + 1, 0, A);
        let k = 0; S.design.layers = S.design.layers.map(x => x.sec === sid ? same[k++] : x);
        repaintSection(sid); snap(); renderLayers();
      };
    });
  }
  document.querySelectorAll("#layers [data-act]").forEach(b => b.onclick = () => {
    if (!S.sel || S.sel.k !== "layer") return toast("Chọn một layer trước");
    const a = b.dataset.act, id = S.sel.id;
    ({ front: () => zorder(id, "front"), up: () => zorder(id, "up"), down: () => zorder(id, "down"), back: () => zorder(id, "back"), dup: () => dupLayer(id), del: () => delLayer(id) })[a]();
  });

  /* ---------- menu chuột phải ---------- */
  let ctxEl = null;
  function openCtx(x, y) {
    closeCtx(); if (!S.sel || S.sel.k !== "layer") return;
    const L = layer(S.sel.id); if (!L) return;
    ctxEl = document.createElement("div"); ctxEl.id = "ctx";
    ctxEl.innerHTML = [["copy", "Sao chép", "Ctrl+C"], ["paste", "Dán", "Ctrl+V"], ["dup", "Nhân bản", "Ctrl+D"], ["del", "Xoá", "Del"], "-", ["front", "Đưa lên đầu", "Ctrl+Shift+]"], ["up", "Đưa lên", "Ctrl+]"], ["down", "Đưa xuống", "Ctrl+["], ["back", "Đưa xuống cuối", "Ctrl+Shift+["], "-", ["lock", L.locked ? "Mở khoá" : "Khoá", "Ctrl+L"], ["hide", L.hidden ? "Hiện" : "Ẩn", "Ctrl+H"]]
      .map(i => i === "-" ? "<hr>" : `<button data-c="${i[0]}">${i[1]}<kbd>${i[2]}</kbd></button>`).join("");
    document.body.appendChild(ctxEl);
    ctxEl.style.left = Math.min(x, innerWidth - 220) + "px"; ctxEl.style.top = Math.min(y, innerHeight - ctxEl.offsetHeight - 10) + "px";
    ctxEl.onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; cmd(b.dataset.c); closeCtx(); };
  }
  const closeCtx = () => { if (ctxEl) { ctxEl.remove(); ctxEl = null; } };
  document.addEventListener("pointerdown", e => { if (ctxEl && !ctxEl.contains(e.target)) closeCtx(); if (!e.target.closest(".menu")) $("mMore").classList.remove("open"); });

  /* ---------- lệnh + phím tắt ---------- */
  function cmd(c) {
    const L = S.sel && S.sel.k === "layer" ? layer(S.sel.id) : null;
    switch (c) {
      case "undo": return travel(-1);
      case "redo": return travel(1);
      case "copy": if (L) { S.clip = clone(L); toast("Đã sao chép " + (L.name || "")); } return;
      case "paste": if (S.clip) { const n = clone(S.clip); n.id = uid("l"); n.name = (n.name || n.type); const sid = curSec() || n.sec; n.sec = sid; n.x = r1(n.x + 14); n.y = r1(n.y + 14); insertLayer(n); repaintSection(sid); snap(); select({ k: "layer", id: n.id }); } return;
      case "dup": if (L) dupLayer(L.id); return;
      case "del": if (L) delLayer(L.id); else if (S.sel && S.sel.k === "section" && S.sel.id !== "cover") delSection(S.sel.id); return;
      case "front": case "up": case "down": case "back": if (L) zorder(L.id, c); return;
      case "lock": if (L) { setLayer(L.id, X => { X.locked ? delete X.locked : X.locked = true; }); drawOverlay(); renderProps(); } return;
      case "hide": if (L) { setLayer(L.id, X => { X.hidden ? delete X.hidden : X.hidden = true; }); drawOverlay(); renderProps(); } return;
      case "save": save(); return;
    }
  }
  let space = false;
  function onKey(e) {
    if (S.editing) return;
    const tag = (e.target.tagName || ""), typing = /INPUT|TEXTAREA|SELECT/.test(tag) || e.target.isContentEditable;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === "s") { e.preventDefault(); save(); return; }
    if (typing) return;
    if (e.code === "Space") { space = true; work.classList.add("pan"); e.preventDefault(); return; }
    if (mod && k === "z" && !e.shiftKey) { e.preventDefault(); return cmd("undo"); }
    if (mod && (k === "y" || (k === "z" && e.shiftKey))) { e.preventDefault(); return cmd("redo"); }
    if (mod && k === "c") { e.preventDefault(); return cmd("copy"); }
    if (mod && k === "v") { e.preventDefault(); return cmd("paste"); }
    if (mod && k === "d") { e.preventDefault(); return cmd("dup"); }
    if (mod && k === "l") { e.preventDefault(); return cmd("lock"); }
    if (mod && k === "h") { e.preventDefault(); return cmd("hide"); }
    if (mod && (e.key === "]" || e.code === "BracketRight")) { e.preventDefault(); return cmd(e.shiftKey ? "front" : "up"); }
    if (mod && (e.key === "[" || e.code === "BracketLeft")) { e.preventDefault(); return cmd(e.shiftKey ? "back" : "down"); }
    if (mod && (k === "=" || k === "+")) { e.preventDefault(); return setZoom(S.scale * 1.2); }
    if (mod && k === "-") { e.preventDefault(); return setZoom(S.scale / 1.2); }
    if (mod && k === "0") { e.preventDefault(); return setZoom(1); }
    if (k === "delete" || k === "backspace") { e.preventDefault(); return cmd("del"); }
    if (k === "escape") { closeCtx(); return select(S.sel && S.sel.k === "layer" ? { k: "section", id: curSec() } : { k: "page" }); }
    if (/^arrow/.test(k) && S.sel && S.sel.k === "layer") {
      e.preventDefault(); const L = layer(S.sel.id); if (!L || L.locked) return;
      const st = e.shiftKey ? 10 : 1, dx = { arrowleft: -st, arrowright: st }[k] || 0, dy = { arrowup: -st, arrowdown: st }[k] || 0;
      setLayer(L.id, X => { X.x = r1(X.x + dx); setTop(X, topOf(X) + dy); }, { live: true }); renderPropsLive();
    }
  }
  document.addEventListener("keydown", onKey);
  const keyUp = e => { if (e.code === "Space") { space = false; work.classList.remove("pan"); } };
  document.addEventListener("keyup", keyUp);
  frame.addEventListener("load", () => DOC().addEventListener("keyup", keyUp));

  /* ---------- kéo vùng làm việc (Space + kéo, hoặc chuột giữa) ---------- */
  work.addEventListener("pointerdown", e => {
    if (!(space || e.button === 1) && e.target !== work && e.target !== wrap) { return; }
    if (!(space || e.button === 1)) { select({ k: "page" }); return; }
    e.preventDefault(); work.classList.add("panning");
    const sx = e.clientX, sy = e.clientY, l0 = work.scrollLeft, t0 = work.scrollTop;
    const mv = ev => { work.scrollLeft = l0 - (ev.clientX - sx); work.scrollTop = t0 - (ev.clientY - sy); };
    const up = () => { work.classList.remove("panning"); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
  });
  /* trong iframe: Space + kéo cũng là kéo vùng */
  frame.addEventListener("load", () => {
    DOC().addEventListener("pointerdown", e => {
      if (!space) return; e.preventDefault(); e.stopPropagation();
      const sx = e.screenX, sy = e.screenY, l0 = work.scrollLeft, t0 = work.scrollTop;
      const mv = ev => { work.scrollLeft = l0 - (ev.screenX - sx); work.scrollTop = t0 - (ev.screenY - sy); };
      const up = () => { DOC().removeEventListener("pointermove", mv); DOC().removeEventListener("pointerup", up); };
      DOC().addEventListener("pointermove", mv); DOC().addEventListener("pointerup", up);
    }, true);
  });
  work.addEventListener("wheel", e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); const r = work.getBoundingClientRect(); setZoom(S.scale * (e.deltaY < 0 ? 1.1 : 1 / 1.1), [e.clientX - r.left, e.clientY - r.top]); } }, { passive: false });
  work.addEventListener("scroll", () => { if (ctxEl) closeCtx(); });

  /* ---------- lưu / xem trước / xuất nhập ---------- */
  /* ảnh tải từ máy (dataURL) → tải lên Drive trước khi lưu (máy chủ không nhận dataURL) */
  async function uploadPending() {
    const refs = [];
    S.design.layers.forEach(L => { if (L.props && /^data:image\//.test(L.props.src || "")) refs.push([L.props, "src"]); });
    [S.design.page, S.design.cover, ...S.design.sections].forEach(o => { if (o && o.bg && /^data:image\//.test(o.bg.image || "")) refs.push([o.bg, "image"]); });
    if (!refs.length) return false;
    const done = {};
    for (let i = 0; i < refs.length; i++) {
      const [o, k] = refs[i], v = o[k];
      setStatus(`Đang tải ảnh lên (${i + 1}/${refs.length})…`);
      if (!done[v]) done[v] = await API.uploadDataURL(v, "studio-" + S.tid + ".webp");
      o[k] = done[v];
    }
    return true;
  }
  async function save(opt = {}) {
    if (S.editing) finishTextEdit();
    if (pendingSnap) snap();
    if (S.saving) return false;
    S.saving = true; setStatus(opt.auto ? "Đang tự lưu…" : "Đang lưu…");
    try {
      if (await uploadPending()) { snap(); render(true); }
      const st0 = state();
      if (!S.remote) {
        const r = await API.tplCreate({ id: S.tid, name: S.name, design: S.design, category: "thiep-cuoi" });
        S.remote = true; S.rev = r.rev; S.meta = { status: "draft", version: 0 };
      } else {
        const r = await API.tplSaveDraft({ id: S.tid, name: S.name, design: S.design, baseRev: S.rev });
        S.rev = r.rev;
      }
      S.saved = st0; S.offline = false; S.conflict = false;
      if (state() === S.saved) localStorage.removeItem(KEY());
      S.saving = false; afterChange(); chip();
      setStatus("Đã lưu lên máy chủ " + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }));
      if (!opt.auto) toast("Đã lưu bản nháp lên máy chủ");
      return true;
    } catch (er) {
      S.saving = false;
      if (er.code === "AUTH") { gate("login"); return false; }
      if (er.code === "CONFLICT") {
        S.conflict = true;
        if (opt.auto) { setStatus("Bản trên máy chủ đã thay đổi ở nơi khác — bấm Lưu để xử lý", "warn"); return false; }
        if (confirm(er.message + "\n\nOK: tải bản trên máy chủ (bỏ thay đổi đang sửa ở đây)\nHủy: GHI ĐÈ bản trên máy chủ bằng bản đang sửa")) { localStorage.removeItem(KEY()); S.saved = state(); location.reload(); return false; }
        S.rev = er.extra && er.extra.rev != null ? er.extra.rev : S.rev; S.conflict = false;
        return save();
      }
      S.offline = true;
      try { localStorage.setItem(KEY(), JSON.stringify({ design: S.design, name: S.name, at: Date.now(), baseRev: S.rev })); } catch (e2) { }
      setStatus("Chưa lưu được lên máy chủ — đã giữ bản nháp trong máy, sẽ thử lại", "err");
      if (!opt.auto) toast("Lưu thất bại: " + er.message);
      clearTimeout(S.retryT); S.retryT = setTimeout(() => { if (state() !== S.saved) save({ auto: true }); }, 20000);
      return false;
    }
  }
  /* tự lưu lên máy chủ mỗi 30 giây khi có thay đổi */
  setInterval(() => { if (S.remote && !S.saving && !S.conflict && !S.editing && state() !== S.saved && navigator.onLine !== false) save({ auto: true }); }, 30000);
  addEventListener("offline", () => { S.offline = true; setStatus("Mất kết nối — thay đổi được giữ trong máy", "warn"); });
  addEventListener("online", () => { if (S.remote && state() !== S.saved) save({ auto: true }); else afterChange(); });

  /* trạng thái mẫu */
  function chip() {
    const c = $("chip"), m = S.meta || {};
    const map = { local: ["Chưa lên máy chủ", "local"], draft: ["Nháp · chưa xuất bản", "draft"], published: ["Đã xuất bản v" + m.version, "pub"], archived: ["Lưu trữ · v" + m.version, "arc"] };
    const [t, k] = map[m.status] || ["", ""]; c.textContent = t; c.className = "chip " + k;
    $("bArchive").textContent = m.status === "archived" ? "Hiện lại mẫu cho khách" : "Lưu trữ mẫu (ẩn với khách)";
    $("bArchive").disabled = !S.remote || !m.version;
  }
  async function publish() {
    if (!S.remote || state() !== S.saved) { if (!(await save())) return; }
    const note = prompt("Ghi chú cho phiên bản mới (khách mới sẽ dùng phiên bản này; thiệp đã tạo không bị ảnh hưởng):", "");
    if (note === null) return;
    setStatus("Đang xuất bản…");
    try {
      const r = await API.tplPublish(S.tid, note, S.rev);
      S.meta = { status: "published", version: r.version }; chip(); afterChange();
      toast(`Đã xuất bản phiên bản ${r.version}`);
    } catch (er) { if (er.code === "AUTH") return gate("login"); setStatus("Xuất bản thất bại", "err"); toast(er.message); }
  }
  async function versions() {
    $("mMore").classList.remove("open");
    if (!S.remote) return toast("Mẫu chưa có trên máy chủ — hãy Lưu trước");
    modal("Lịch sử phiên bản", `<p class="empty">Đang tải…</p>`);
    try {
      const list = await API.tplVersions(S.tid);
      $("mBody").innerHTML = list.length ? `<p class="note">Khôi phục sẽ chép phiên bản cũ thành <b>bản nháp</b> để bạn xem lại; bấm <b>Xuất bản</b> nếu muốn khách dùng lại phiên bản đó. Lịch sử không bị xoá.</p>
        <table class="tbl"><tr><th>Phiên bản</th><th>Ghi chú</th><th>Ngày</th><th>Người xuất bản</th><th></th></tr>
        ${list.map(v => `<tr><td><b>v${v.version}</b>${v.current ? ' <span class="chip pub">hiện hành</span>' : ""}</td><td>${esc(v.note || "—")}</td><td>${new Date(v.created).toLocaleString("vi-VN")}</td><td>${esc(v.by || "")}</td>
        <td style="white-space:nowrap"><button class="pill" data-pv="${v.version}">Xem</button> <button class="pill" data-rs="${v.version}">Khôi phục</button></td></tr>`).join("")}</table>`
        : `<p class="empty">Chưa có phiên bản nào. Bấm <b>Xuất bản</b> để tạo phiên bản đầu tiên.</p>`;
      $("mBody").querySelectorAll("[data-pv]").forEach(b => b.onclick = async () => { const r = await API.tplGet(S.tid, +b.dataset.pv); previewDesign(r.design, S.name + " · v" + b.dataset.pv); });
      $("mBody").querySelectorAll("[data-rs]").forEach(b => b.onclick = async () => {
        if (!confirm(`Khôi phục phiên bản ${b.dataset.rs} thành bản nháp?${state() !== S.saved ? "\nThay đổi chưa lưu ở đây sẽ mất." : ""}`)) return;
        try {
          const r = await API.tplRestore(S.tid, +b.dataset.rs);
          S.design = normalize(r.design); S.rev = r.rev; S.hist = []; S.hp = -1; snap(); S.saved = S.hist[0];
          localStorage.removeItem(KEY()); afterChange(); render(); select({ k: "page" }); closeModal();
          toast(`Đã khôi phục v${b.dataset.rs} thành bản nháp`);
        } catch (er) { toast(er.message); }
      });
    } catch (er) { $("mBody").innerHTML = `<p class="empty">${esc(er.message)}</p>`; }
  }
  async function toggleArchive() {
    $("mMore").classList.remove("open");
    const to = S.meta.status === "archived" ? "published" : "archived";
    if (to === "archived" && !confirm("Ẩn mẫu này khỏi thư viện của khách? Thiệp khách đã tạo vẫn hoạt động bình thường.")) return;
    try { await API.tplStatus(S.tid, to); S.meta.status = to; chip(); toast(to === "archived" ? "Đã lưu trữ mẫu" : "Mẫu đã hiện lại cho khách"); } catch (er) { toast(er.message); }
  }
  /* quản lý mẫu: danh sách trên máy chủ + mẫu canvas có sẵn trong mã */
  const slugify = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36);
  async function openManager(locked) {
    $("mMore").classList.remove("open");
    modal("Quản lý mẫu thiệp", `<p class="empty">Đang tải…</p>`, locked);
    let list = [];
    try { list = await API.tplList(); } catch (er) { if (er.code === "AUTH") return gate("login"); $("mBody").innerHTML = `<p class="empty">${esc(er.message)}</p>`; return; }
    const onSrv = new Set(list.map(t => t.id));
    const builtin = Object.values(TX.map).filter(t => t.kind === "canvas" && t.design && t.id[0] !== "_" && !onSrv.has(t.id));
    const st = t => ({ draft: '<span class="chip draft">Nháp</span>', published: `<span class="chip pub">Xuất bản v${t.version}</span>`, archived: `<span class="chip arc">Lưu trữ v${t.version}</span>` })[t.status] || "";
    $("mBody").innerHTML = `<div class="btnRow" style="margin-bottom:12px"><button class="pill" id="mNew"><b>+ Mẫu mới (trang trắng)</b></button></div>
      <table class="tbl"><tr><th>Mẫu</th><th>Trạng thái</th><th>Cập nhật</th><th></th></tr>
      ${list.map(t => `<tr><td><b>${esc(t.name)}</b><br><small style="color:var(--soft)">${esc(t.id)}</small></td><td>${st(t)}</td><td>${t.updated ? new Date(t.updated).toLocaleString("vi-VN") : ""}<br><small style="color:var(--soft)">${esc(t.updatedBy || "")}</small></td>
        <td style="white-space:nowrap"><a class="pill" href="studio.html?tpl=${encodeURIComponent(t.id)}">Mở</a> <button class="pill" data-dup="${esc(t.id)}">Nhân bản</button></td></tr>`).join("")}
      ${builtin.map(t => `<tr><td><b>${esc(t.name)}</b><br><small style="color:var(--soft)">${esc(t.id)} · mẫu có sẵn trong mã</small></td><td><span class="chip local">Chưa lên máy chủ</span></td><td></td>
        <td><a class="pill" href="studio.html?tpl=${encodeURIComponent(t.id)}">Mở &amp; lưu lên máy chủ</a></td></tr>`).join("")}
      ${!list.length && !builtin.length ? '<tr><td colspan="4" class="empty">Chưa có mẫu nào</td></tr>' : ""}</table>`;
    $("mNew").onclick = async () => {
      const name = prompt("Tên mẫu mới:", "Mẫu mới"); if (!name) return;
      const id = slugify(name) + "-" + Math.random().toString(36).slice(2, 6);
      try { await API.tplCreate({ id, name, design: blank(), category: "thiep-cuoi" }); location.href = "studio.html?tpl=" + encodeURIComponent(id); } catch (er) { toast(er.message); }
    };
    $("mBody").querySelectorAll("[data-dup]").forEach(b => b.onclick = async () => {
      const src = list.find(t => t.id === b.dataset.dup), name = prompt("Tên bản sao:", src.name + " (bản sao)"); if (!name) return;
      try { const r = await API.tplDuplicate(src.id, slugify(name) + "-" + Math.random().toString(36).slice(2, 6), name); location.href = "studio.html?tpl=" + encodeURIComponent(r.id); } catch (er) { toast(er.message); }
    });
  }
  function modal(title, html, locked) {
    $("mTitle").textContent = title; $("mBody").innerHTML = html; $("modal").hidden = false; $("mClose").hidden = !!locked;
  }
  const closeModal = () => { $("modal").hidden = true; };
  $("mClose").onclick = closeModal;
  /* cổng đăng nhập: chỉ admin vào được Studio (máy chủ cũng kiểm tra từng thao tác) */
  function gate(kind, msg) {
    $("gate").hidden = false;
    const m = $("gateMsg"), x = $("gateExtra"), lg = $("gateLogin");
    lg.innerHTML = ""; x.innerHTML = "";
    if (kind === "login") { m.textContent = "Đăng nhập bằng tài khoản admin để thiết kế và xuất bản mẫu."; window.mountLogin(lg, () => location.reload()); }
    if (kind === "noadmin") { m.innerHTML = `Tài khoản <b>${esc(S.me.email)}</b> không có quyền admin.<br>Studio dành cho người thiết kế mẫu.`; x.innerHTML = `<button class="tb" id="gOut">Đăng nhập tài khoản khác</button> <a class="tb" href="index.html">Về trang chủ</a>`; $("gOut").onclick = () => { localStorage.removeItem("tx-session"); location.reload(); }; }
    if (kind === "error") { m.textContent = "Không kết nối được máy chủ: " + (msg || ""); x.innerHTML = `<button class="tb pri" onclick="location.reload()">Thử lại</button>`; }
  }
  async function boot() {
    if (MOB.matches) { try { if (!localStorage.getItem("txs:mhint")) { setTimeout(() => toast("Chạm để chọn · chạm lần nữa rồi kéo để di chuyển · chạm chữ đã chọn để sửa"), 1800); localStorage.setItem("txs:mhint", "1"); } } catch (er) { } }
    if (!API.demo && !API.session()) return gate("login");
    try { S.me = await API.whoami(); }
    catch (er) { return gate(er.code === "AUTH" ? "login" : "error", er.message); }
    if (!S.me.admin) return gate("noadmin");
    if (!q.get("tpl")) return openManager(true);
    await load();
  }
  function previewDesign(design, name) {
    TX.addCanvas({ id: "__preview", name, hidden: true }, design);
    const w = window.open("", "_blank");
    if (!w) return toast("Trình duyệt chặn cửa sổ mới — hãy cho phép cửa sổ bật lên");
    w.document.open(); w.document.write(TX.doc("__preview", null, { mode: "preview", cover: true, guest: "Anh Nam" })); w.document.close();
  }
  function preview() { if (S.editing) finishTextEdit(); previewDesign(S.design, S.name); }
  $("bUndo").onclick = () => cmd("undo"); $("bRedo").onclick = () => cmd("redo");
  $("bZin").onclick = () => setZoom(S.scale * 1.2); $("bZout").onclick = () => setZoom(S.scale / 1.2);
  $("bZ100").onclick = () => setZoom(1); $("bZfit").onclick = fitZoom;
  $("bSave").onclick = () => save(); $("bPreview").onclick = preview; $("bPublish").onclick = publish;
  $("bVers").onclick = versions; $("bMgr").onclick = () => openManager(false); $("bArchive").onclick = toggleArchive;
  $("bMore").onclick = () => $("mMore").classList.toggle("open");
  $("dName").oninput = () => { S.name = $("dName").value; snapSoon(); };
  $("dName").onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") e.target.blur(); };
  $("bExport").onclick = () => {
    const blob = new Blob([JSON.stringify({ name: S.name, tpl: S.tid, design: S.design }, null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = (S.name || "thiet-ke").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".json"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000); $("mMore").classList.remove("open");
  };
  $("fImport").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const o = JSON.parse(await f.text()), d = o.design || o; if (!d.sections || !d.layers) throw 0; S.design = normalize(d); S.name = o.name || S.name; $("dName").value = S.name; render(); snap(); select({ k: "page" }); toast("Đã nhập thiết kế"); }
    catch (er) { toast("File không đúng định dạng thiết kế"); }
    $("mMore").classList.remove("open"); e.target.value = "";
  };
  $("bReset").onclick = () => { if (!confirm("Bỏ các thay đổi chưa lưu lên máy chủ và tải lại bản trên máy chủ?")) return; localStorage.removeItem(KEY()); S.saved = state(); location.reload(); };
  addEventListener("beforeunload", e => { if (S.design && state() !== S.saved) { e.preventDefault(); e.returnValue = ""; } });
  addEventListener("resize", () => { layout(); drawOverlay(); });

  /* ---------- khởi động ---------- */
  window.STUDIO = { S, cmd, select, layer, section, render, setZoom, save, publish, state: () => state() };   // cho kiểm thử tự động
  boot();
})();
