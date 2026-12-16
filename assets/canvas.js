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

  /* ---------- gắn dữ liệu ---------- */
  const pad = n => String(n).padStart(2, "0");
  TXC.BINDS = {
    "groom.short": "Tên chú rể (ngắn)", "groom.full": "Tên chú rể (đầy đủ)", "groom.role": "Vai vế chú rể", "groom.father": "Bố chú rể", "groom.mother": "Mẹ chú rể", "groom.addr": "Địa chỉ nhà trai",
    "bride.short": "Tên cô dâu (ngắn)", "bride.full": "Tên cô dâu (đầy đủ)", "bride.role": "Vai vế cô dâu", "bride.father": "Bố cô dâu", "bride.mother": "Mẹ cô dâu", "bride.addr": "Địa chỉ nhà gái",
    "first.short": "Tên người đứng trước", "second.short": "Tên người đứng sau",
    "date.dmy": "Ngày cưới 16 · 01 · 2027", "date.d": "Ngày", "date.m": "Tháng", "date.y": "Năm", "date.dow": "Thứ", "date.lunar": "Ngày âm lịch", "date.time": "Giờ tiệc", "date.dowtime": "Thứ · giờ tiệc",
    "venue": "Nơi tổ chức tiệc", "address": "Địa chỉ tiệc", "title": "Tiêu đề thiệp", "intro": "Lời báo hỷ", "invite": "Chữ mời", "guest": "Dòng tên khách mời", "thanks": "Lời cảm ơn", "coverNote": "Lời ngỏ",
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
      case "date.time": return H.t(d, d.party.time);
      case "date.dowtime": return [p.dow, H.t(d, d.party.time)].filter(Boolean).join(" · ");
      case "guest": return o.guest || ""; case "invite": return d.invite || "Thân mời";
      case "venue": return (d.party || {}).venue || ""; case "address": return (d.party || {}).address || "";
      case "title": return d.title || ""; case "intro": return d.intro || ""; case "thanks": return d.thanks || ""; case "coverNote": return d.coverNote || "";
    }
    const dp = o.demoPhotos || [];
    if (k1 === "photo") return (d.photos || {})[k2] || (k2 === "cover" && dp[0]) || (k2 === "groom" && dp[9]) || (k2 === "bride" && dp[10]) || "";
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
      return `<div class="cv-text" style="${e(fontCss(p))}"><span>${html}</span></div>`;
    }
    if (L.type === "image" || L.type === "deco") {
      const src = L.bind ? TXC.val(L.bind, ctx) : TXC.src(p.src);
      const c = p.crop || {}, fit = p.fit || (L.type === "deco" ? "contain" : "cover");
      const st = `object-fit:${fit};object-position:${num(c.fx, 50)}% ${num(c.fy, 50)}%${c.zoom > 1 ? `;transform:scale(${c.zoom});transform-origin:${num(c.fx, 50)}% ${num(c.fy, 50)}%` : ""}`;
      const img = src ? `<img src="${e(src)}" alt="" ${L.type === "deco" ? 'aria-hidden="true"' : ""} loading="${L.eager ? "eager" : "lazy"}" decoding="async" style="${st}">` : `<div class="cv-ph">${e(L.name || "Ảnh")}</div>`;
      const box = [p.radius && `border-radius:${px(p.radius)}`, p.boxShadow && `box-shadow:${p.boxShadow}`, p.border && `border:${p.border}`].filter(Boolean).join(";");
      const filt = p.dropShadow ? ` style="filter:drop-shadow(${e(p.dropShadow)})"` : "";
      if (p.frame && p.frame.src) {
        const w = p.frame.win || [0, 0, 100, 100];
        return `<div class="cv-framed"${filt}><div class="cv-win" style="left:${w[0]}%;top:${w[1]}%;width:${w[2]}%;height:${w[3]}%;${e(box)}">${img}</div><img class="cv-frame" src="${e(TXC.src(p.frame.src))}" alt="" aria-hidden="true" loading="lazy"></div>`;
      }
      return `<div class="cv-img${L.type === "deco" ? " deco" : ""}" style="${e(box)}"${filt}>${img}</div>`;
    }
    if (L.type === "shape") {
      const r = p.kind === "ellipse" ? "50%" : px(p.radius || 0);
      if (p.kind === "line") return `<div class="cv-shape" style="border-top:${px(p.strokeWidth || 1)} ${p.strokeStyle || "solid"} ${e(p.stroke || "currentColor")};height:0;margin-top:50%"></div>`;
      return `<div class="cv-shape" style="background:${e(p.fill || "transparent")};border-radius:${r};${p.stroke ? `border:${px(p.strokeWidth || 1)} solid ${e(p.stroke)}` : ""}"></div>`;
    }
    if (L.type === "widget") {
      const { H } = ctx;
      if (p.kind === "open") return `<button class="cv-open" id="open" type="button" style="${e(fontCss(p))}">${e(p.label || "Mở thiệp")}</button>`;
      if (p.kind === "countdown") return `<div class="cv-widget cv-count">${H.count()}</div>`;
      return "";
    }
    return "";
  };

  const ANIM = { "fade-in": "fade", "slide-up": "fade-up", "slide-down": "fade-down", "slide-left": "slide-r", "slide-right": "slide-l" };
  TXC.layer = (L, i, ctx) => {
    if (L.hidden) return ctx.o.edit ? `<div class="cv-l cv-lhide" data-lid="${e(L.id)}" hidden></div>` : "";
    const inner = TXC.content(L, ctx);
    if (inner == null) return "";
    const a = L.anim || {}, ai = a.in || {}, lp = a.loop || {};
    const flip = (L.flipX || L.flipY) ? `transform:scale(${L.flipX ? -1 : 1},${L.flipY ? -1 : 1})` : "";
    let h = `<div class="cv-c" style="${flip}">${inner}</div>`;
    if (lp.type === "sway") h = `<div class="cv-fill" data-sway style="--sa:${num(lp.amp, 1.5)}deg;--so:${e(lp.origin || "50% 100%")}${lp.dur ? `;animation-duration:${lp.dur}s` : ""}">${h}</div>`;
    else if (lp.type === "float") h = `<div class="cv-fill" data-bob>${h}</div>`;
    else if (lp.type === "pulse") h = `<div class="cv-fill cv-pulse"${lp.dur ? ` style="animation-duration:${lp.dur}s"` : ""}>${h}</div>`;
    if (ai.type && ai.type !== "none") h = `<div class="cv-fill" data-a="${e(ANIM[ai.type] || ai.type)}"${ai.delay ? ` data-d="${Math.round(ai.delay * 1000)}"` : ""}${ai.dur ? ` data-t="${Math.round(ai.dur * 1000)}"` : ""}>${h}</div>`;
    if (a.parallax) h = `<div class="cv-fill" data-px="${num(a.parallax)}">${h}</div>`;
    const pos = L.anchor === "bottom" ? `bottom:${px(L.y)}` : `top:${px(L.y)}`;
    const st = `left:${px(L.x)};${pos};width:${px(L.w)};height:${px(L.h)};z-index:${num(L.z, i + 1)}${L.rot ? `;transform:rotate(${num(L.rot)}deg)` : ""}${L.opacity != null && L.opacity < 1 ? `;opacity:${L.opacity}` : ""}`;
    return `<div class="cv-l cv-${L.type}${L.cls ? " " + e(L.cls) : ""}" data-lid="${e(L.id)}" style="${e(st)}">${h}</div>`;
  };

  const bgCss = b => {
    if (!b) return "";
    const img = TXC.src(b.image);
    return [b.color && `background-color:${b.color}`, img && `background-image:url('${img}')`, img && `background-size:${b.size || "cover"}`, img && `background-repeat:${b.repeat || "no-repeat"}`, img && `background-position:${b.position || "center"}`].filter(Boolean).join(";");
  };

  /* ---------- section ---------- */
  const WHEN = {
    note: d => d.show.note && d.coverNote, info: () => true, couple: d => d.show.couple, story: d => d.show.story && d.story.some(x => x.title || x.text),
    album: d => d.show.album, party: d => d.show.sd, venue: d => d.show.events, timeline: d => d.show.timeline && d.timeline.some(r => r[0] || r[1]),
    dress: d => d.show.dress && (d.dress || []).length, rsvp: d => d.show.rsvp && d.rsvp.mode === "inline", wishes: d => d.show.wishes,
    gift: d => d.show.gift && d.banks.some(b => b.num), thanks: d => d.show.thanks
  };
  TXC.widget = (k, ctx) => {
    const { sec, d, o } = ctx, f = sec[k];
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
      return `<section class="cv-sec cv-flow${ed}${s.cls ? " " + e(s.cls) : ""}" data-sid="${e(s.id)}" style="${e(bgCss(s.bg))};padding:${px(num((s.pad || [])[0], 0))} 0 ${px(num((s.pad || [])[1], 0))}">${lay}<div class="cv-body">${body.trim() ? body : `<p class="cv-nowidget">Tiện ích ${e((s.widgets || []).join(", ") || "(chưa có)")} đang ẩn vì thiệp chưa có dữ liệu cho phần này</p>`}</div></section>`;
    }
    return `<section class="cv-sec cv-free${ed}${s.cls ? " " + e(s.cls) : ""}" data-sid="${e(s.id)}" style="height:${px(s.h || 600)};${e(bgCss(s.bg))}">${lay}</section>`;
  };
  TXC.cover = (design, ctx) => {
    const c = design.cover;
    if (!c || ctx.o.edit) return "";
    const ls = design.layers.filter(L => L.sec === "cover");
    return `<div class="cover cv-cover" id="cover" style="${e(bgCss(c.bg))}"><div class="cv-stage" style="height:${px(c.h || 760)}">${ls.map((L, i) => TXC.layer(L, i, ctx)).join("")}</div></div>`;
  };
  TXC.body = (design, ctx) => {
    ctx.design = design;
    /* chế độ chỉnh sửa: bìa hiện như một section đầu tiên (id "cover") để kéo thả được */
    const cov = ctx.o.edit && design.cover ? `<section class="cv-sec cv-free cv-coversec" data-sid="cover" style="height:${px(design.cover.h || 760)};${e(bgCss(design.cover.bg))}">${design.layers.filter(L => L.sec === "cover").map((L, i) => TXC.layer(L, i, ctx)).join("")}</section>` : "";
    return `<div class="cv${ctx.o.edit ? " cv-edit" : ""}" style="${e(bgCss(design.page.bg))}">${cov}${design.sections.map(s => { try { return TXC.section(design, s, ctx); } catch (er) { console.error("section " + s.id, er); return ""; } }).join("\n")}</div>`;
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
.cv{width:${W}px;zoom:var(--k,1);margin:0 auto;position:relative;overflow:hidden}
.cv-sec{position:relative;width:${W}px}
.cv-flow>.cv-body{position:relative;z-index:5}
.cv-l{position:absolute;box-sizing:border-box}
.cv-fill,.cv-c{width:100%;height:100%}
.cv-text{width:100%;height:100%;display:flex;align-items:center;flex-wrap:wrap;align-content:center;white-space:normal;overflow-wrap:break-word}
.cv-text>span{display:block;width:100%}
.cv-text p{margin:0;width:100%}
.cv-img,.cv-framed{position:relative;width:100%;height:100%;overflow:hidden}
.cv-img.deco{overflow:visible}
.cv-img img,.cv-win img{display:block;width:100%;height:100%;max-width:none}
.cv-win{position:absolute;overflow:hidden;background:var(--ph1,#eee)}
.cv-frame{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.cv-ph{width:100%;height:100%;display:grid;place-items:center;background:var(--ph1,#eee);color:var(--soft,#999);font:12px var(--sans,sans-serif)}
.cv-shape{width:100%;height:100%}
.cv-pulse{animation:pulse 1.8s ease-in-out infinite}
.cv-l.cv-deco,.cv-l.cv-deco *{pointer-events:none}
.cv-open{width:100%;height:100%;border:0;cursor:pointer;animation:bob 2.4s ease-in-out infinite}
.cv-count .count{margin:0}
.cv-ico{width:42px;height:42px;object-fit:contain}
.cv-cover{position:fixed;inset:0;z-index:60;display:grid;place-items:center;overflow:hidden;background-size:cover;background-position:center}
.cv-cover.gone{display:none}
.cv-stage{position:relative;width:${W}px;zoom:var(--kc,1);transition:transform 1.1s cubic-bezier(.6,0,.3,1),opacity .9s ease .2s}
.cv-cover.lift-open .cv-stage{transform:translateY(-38px) scale(1.05);opacity:0}
/* chế độ chỉnh sửa */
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
      anim: { open: (pg.opening || {}).type || "", ambient: (pg.ambient || {}).type || "", sprites: ((pg.ambient || {}).sprites || []).map(TXC.src), gallery: pg.gallery || "strip", burst: false },
      order, sections: all,
      cover: ctx => TXC.cover(design, ctx),
      css: TXC.CSS + "\n" + (pg.css || ""),
      script: (pg.script || "") + TXC.SCRIPT
    }));
  };
})();
