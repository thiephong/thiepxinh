/* Thiệp Xinh — Asset Library (TXL / ctx.A)
   Tài nguyên trang trí dùng chung cho mọi mẫu, sinh bằng SVG/CSS thuần:
   giấy có vân, dấu sáp, băng keo washi, tem răng cưa, ngọc trai, chữ ánh kim, hoa khô line-art,
   mây tường vân, đèn lồng, chữ Hỷ, khung art-deco, dây gai, nơ.
   Mọi hàm trả về CHUỖI (HTML/SVG/CSS) để mẫu chèn khi dựng thiệp. Màu truyền vào hoặc dùng biến CSS của mẫu.
   Ảnh thật (AI/sưu tầm) khai báo trong TXL.manifest → A.img(id, fallback) tự dùng ảnh nếu có.
   Xem research/thieponline/04-asset-library.md và 07-architecture.md. */
(function () {
  const A = {};
  let uid = 0;
  const id = p => p + (++uid).toString(36);
  /* số ngẫu nhiên ổn định theo seed: cùng thiệp → cùng hình */
  A.rng = seed => { let s = typeof seed === "number" ? seed : [...String(seed || "tx")].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261); return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const f1 = n => Math.round(n * 10) / 10;
  const svgUrl = s => `url("data:image/svg+xml,${encodeURIComponent(s.replace(/\s+/g, " "))}")`;
  A.svgUrl = svgUrl;

  /* ---------- giấy ---------- */
  /* vân sợi giấy: lớp noise trong suốt phủ lên màu nền. k = độ đậm (0.03–0.12) */
  A.grain = (k = .06, tint = "60,40,20", freq = .85) => {
    const [r, g, b] = tint.split(",").map(x => (+x / 255).toFixed(3));
    return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${k} 0'/></filter><rect width='160' height='160' filter='url(#n)'/></svg>`);
  };
  /* sợi dài (giấy dó, kraft) */
  A.fibers = (k = .08, tint = "90,60,30") => {
    const [r, g, b] = tint.split(",").map(x => (+x / 255).toFixed(3));
    return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='.012 .18' numOctaves='2' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${k * 9} -${k * 4.2}'/></filter><rect width='300' height='300' filter='url(#f)'/></svg>`);
  };
  /* nền giấy hoàn chỉnh (dùng cho background) */
  A.paper = ({ tone = "#f4ecdd", grain = .06, tint = "60,40,20", fibers = 0, vignette = .08 } = {}) =>
    [A.grain(grain, tint), fibers ? A.fibers(fibers, tint) : "", vignette ? `radial-gradient(ellipse at 50% 40%,transparent 55%,rgba(${tint},${vignette}))` : "", tone].filter(Boolean).join(",");

  /* ---------- mép chuyển mục (mặt nạ): "song" lượn mềm | "xe" giấy xé | "vom" vòm cong | "mo" tan dần ---------- */
  const MEP = {};
  A.mep = (kind, seed) => MEP[kind + seed] || (MEP[kind + seed] = (() => {
    if (kind === "vom") return `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 430 60' preserveAspectRatio='none'><path d='M0 60C70 18 140 1 215 1S360 18 430 60Z'/></svg>")}")`;
    if (kind === "mo") return "linear-gradient(transparent,rgba(0,0,0,.18) 22%,rgba(0,0,0,.72) 66%,#000)";
    let n = seed * 7919 + 13; const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    const xe = kind === "xe", N = xe ? 74 : 5, P = [], a = r() * 6, b = r() * 6;
    for (let i = 0; i <= N; i++) { const t = i / N; P.push([t * 430, xe ? 20 + Math.sin(t * 7 + a) * 5 + Math.sin(t * 17 + b) * 3.4 + (r() - .5) * 6.5 : 20 + Math.sin(t * 5.2 + a) * 13 + (r() - .5) * 12]); }
    let d = `M0 60V${P[0][1].toFixed(1)}`;
    if (xe) d += P.map(p => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
    else for (let i = 1; i <= N; i++) { const m = (P[i - 1][0] + P[i][0]) / 2; d += `C${m.toFixed(1)} ${P[i - 1][1].toFixed(1)} ${m.toFixed(1)} ${P[i][1].toFixed(1)} ${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)}`; }
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 430 60' preserveAspectRatio='none'><path d='${d}V60Z'/></svg>`)}")`;
  })());
  /* cắt mép trên/dưới của một mục nền màu trong mẫu CSS; canh: "tb" cả hai, "t" chỉ trên, "b" chỉ dưới */
  A.catMep = (sel, kind = "xe", seed = 1, h = 40, canh = "tb") => {
    const t = canh.includes("t"), b = canh.includes("b"), L = [];
    const top = A.mep(kind, seed), bot = A.mepDuoi(kind, seed + 7);
    if (t) L.push(`${top} 0 0/100% ${h}px no-repeat`);
    L.push(`linear-gradient(#000,#000) 0 ${t ? h - 1 + "px" : 0}/100% calc(100% - ${(t ? h - 1 : 0) + (b ? h - 1 : 0)}px) no-repeat`);
    if (b) L.push(`${bot} 0 100%/100% ${h}px no-repeat`);
    return `${sel}{-webkit-mask:${L.join(",")};mask:${L.join(",")};margin-block:-${Math.round(h / 3)}px;padding-block:calc(64px + ${Math.round(h / 2)}px)}`;
  };
  A.mepDuoi = (kind, seed) => kind === "mo" ? "linear-gradient(#000,rgba(0,0,0,.72) 34%,rgba(0,0,0,.18) 78%,transparent)" : A.mep(kind, seed).replace(/%3Cpath%20/, "%3Cpath%20transform%3D'matrix(1%200%200%20-1%200%2060)'%20");
  /* nền có vân cho mẫu CSS: màu + ánh sáng nhẹ + vân giấy/vải */
  /* sang: độ sáng của quầng sáng phía trên */
  A.nen = (color, tex = "van-giay", sang = .1) => `background:radial-gradient(120% 420px at 50% 0,rgba(255,255,255,${sang}),transparent 72%) 0 0/100% 100% no-repeat,url('${A.lib("textures", tex)}') 0 0/430px auto,${color};background-blend-mode:normal,soft-light`;
  /* thay biểu tượng nét của lịch trình bằng hình minh hoạ thật: bo = "gold" | "ivory" | "burgundy" | "romantic-pink" */
  const ICO = { rings: "rings", camera: "camera", cake: "cake", cheers: "cheers", dinner: "cheers", dance: "cheers", car: "car", music: "cheers" };
  A.icoLich = (h, c, bo) => { let k = 0; const keys = c.d.timeline.filter(r => (r[0] || r[1]) && c.H.icons[r[2]]).map(r => r[2]); return h && h.replace(/<em class="ic">[\s\S]*?<\/em>/g, m => { const n = ICO[keys[k++]]; return n ? `<em class="ic"><img src="${A.lib("illustrations", bo + "-" + n)}" alt="" aria-hidden="true" loading="lazy"></em>` : m; }); };
  A.icoCss = `.tl .ic{width:44px;height:44px;margin:-8px 8px -8px 0}.tl .ic img{width:44px;height:44px;object-fit:contain}`;
  /* hộp quà ảnh thật thay hộp vẽ bằng khối phẳng */
  A.quaCss = (n, d) => `.box{width:178px;height:190px;background:url('${A.lib(d || "decorations", n)}') center 4px/contain no-repeat}.box .base,.box .lid,.box .rib,.box .bow{display:none}.box .shadow{left:32px;right:32px}`;

  /* ---------- dấu sáp ---------- */
  A.seal = ({ text = "", c1 = "#9b2b2b", c2 = "#5e1414", ink = "rgba(255,235,220,.55)", size = 84, seed = 1, font = "Georgia,serif" } = {}) => {
    const R = A.rng(seed), k = id("sl"), n = 16, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = 44 + (R() - .5) * 6 + (i % 4 === 0 ? 2.5 : 0); pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]); }
    const path = pts.map((p, i) => { const q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return (i ? "" : `M${f1((pts[n - 1][0] + p[0]) / 2)} ${f1((pts[n - 1][1] + p[1]) / 2)}`) + `Q${f1(p[0])} ${f1(p[1])} ${f1(m[0])} ${f1(m[1])}`; }).join("") + "Z";
    const fs = text.length > 2 ? 22 : text.length > 1 ? 27 : 34;
    return `<svg class="tx-seal" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
<defs><radialGradient id="${k}g" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${c1}" stop-opacity="1"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
<radialGradient id="${k}h" cx="35%" cy="28%" r="40%"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="${k}e" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="b"/><feSpecularLighting in="b" surfaceScale="3" specularConstant=".7" specularExponent="18" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="40"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k2="1" k3=".55"/></filter></defs>
<path d="${path}" fill="${c2}" transform="translate(1.5 2.5)" opacity=".55"/>
<path d="${path}" fill="url(#${k}g)" filter="url(#${k}e)"/>
<circle cx="50" cy="50" r="31" fill="none" stroke="${c2}" stroke-width="3" opacity=".55"/><circle cx="50" cy="50" r="31" fill="none" stroke="${ink}" stroke-width=".8" transform="translate(-.8 -.8)"/>
<circle cx="50" cy="50" r="27" fill="${c2}" opacity=".18"/>
${text ? `<text x="50" y="50" dy=".35em" text-anchor="middle" font-family='${font}' font-size="${fs}" fill="${c2}" opacity=".7" transform="translate(.8 .9)">${text}</text><text x="50" y="50" dy=".35em" text-anchor="middle" font-family='${font}' font-size="${fs}" fill="${ink}">${text}</text>` : ""}
<ellipse cx="38" cy="30" rx="20" ry="13" fill="url(#${k}h)"/></svg>`;
  };

  /* ---------- băng keo washi ---------- */
  A.tape = ({ c = "rgba(214,196,160,.78)", pat = "", w = 104, h = 28, rot = -4, cls = "" } = {}) =>
    `<i class="tx-tape ${cls}" aria-hidden="true" style="--tw:${w}px;--th:${h}px;--tr:${rot}deg;--tc:${c}${pat ? `;--tp:${pat}` : ""}"></i>`;
  A.tapePat = {
    stripe: c => `repeating-linear-gradient(90deg,${c} 0 6px,transparent 6px 14px)`,
    dot: c => `radial-gradient(${c} 1.6px,transparent 2px) 0 0/10px 10px`,
    grid: c => `linear-gradient(${c} 1px,transparent 1px) 0 0/9px 9px,linear-gradient(90deg,${c} 1px,transparent 1px) 0 0/9px 9px`
  };

  /* ---------- ngọc trai ---------- */
  /* chuỗi ngọc rủ theo đường cong bậc 2: từ (x0,y0) qua đáy võng sag tới (x1,y1) trong khung W×Hh */
  A.pearls = ({ W = 300, Hh = 120, x0 = 0, y0 = 6, x1 = 300, y1 = 6, sag = 90, r = 5.2, gap = 1.06, seed = 3, cls = "" } = {}) => {
    const k = id("pl"), cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + sag * 2 - (y0 + y1) / 2;
    const P = t => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
    /* chia đều theo độ dài cung */
    const S = []; let L = 0, prev = P(0); for (let i = 1; i <= 400; i++) { const q = P(i / 400); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); S.push([L, q]); prev = q; }
    const step = r * 2 * gap, out = []; let want = r, j = 0, R = A.rng(seed);
    while (want < L - r) { while (S[j][0] < want) j++; const rr = r * (.9 + R() * .2); out.push(`<circle cx="${f1(S[j][1][0])}" cy="${f1(S[j][1][1])}" r="${f1(rr)}" fill="url(#${k})"/>`); want += step; }
    return `<svg class="tx-pearls ${cls}" viewBox="0 0 ${W} ${Hh}" aria-hidden="true" preserveAspectRatio="xMidYMin meet"><defs><radialGradient id="${k}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#f6f1ea"/><stop offset=".75" stop-color="#dcd2c6"/><stop offset="1" stop-color="#b8aa9c"/></radialGradient></defs><path d="M${x0} ${y0}Q${f1(cx)} ${f1(cy)} ${x1} ${y1}" fill="none" stroke="rgba(160,140,120,.35)" stroke-width=".6"/>${out.join("")}</svg>`;
  };
  A.pearl = (r = 8) => `<svg class="tx-pearl" viewBox="0 0 20 20" width="${r * 2}" height="${r * 2}" aria-hidden="true"><defs><radialGradient id="pp${r}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#f4eee6"/><stop offset="1" stop-color="#b5a797"/></radialGradient></defs><circle cx="10" cy="10" r="9.5" fill="url(#pp${r})"/></svg>`;

  /* ---------- hoa khô line-art (màu nước) ---------- */
  /* mỗi cành trả về <g>; A.spray ghép nhiều cành thành bó */
  const stem = (x, y, len, bend, ang) => { const a = ang * Math.PI / 180, ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len, mx = (x + ex) / 2 + Math.cos(a) * bend, my = (y + ey) / 2 + Math.sin(a) * bend; return { d: `M${f1(x)} ${f1(y)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}`, at: t => [(1 - t) ** 2 * x + 2 * (1 - t) * t * mx + t * t * ex, (1 - t) ** 2 * y + 2 * (1 - t) * t * my + t * t * ey], ex, ey }; };
  const BOT = {
    /* cỏ lau (pampas): thân + chùm lông */
    pampas(R, x, y, len, ang, c) {
      const s = stem(x, y, len, (R() - .5) * 30, ang); let g = `<path d="${s.d}" stroke="${c.stem}" stroke-width="1.3" fill="none"/>`;
      for (let i = 0; i < 46; i++) { const t = .45 + i / 46 * .55, [px, py] = s.at(t), side = i % 2 ? 1 : -1, l = 10 + R() * 14 * (1 - Math.abs(t - .78) * 1.6), a = (ang + side * (35 + R() * 25)) * Math.PI / 180;
        g += `<path d="M${f1(px)} ${f1(py)}q${f1(Math.sin(a) * l * .5 + side * 2)} ${f1(-Math.cos(a) * l * .4)} ${f1(Math.sin(a) * l)} ${f1(-Math.cos(a) * l)}" stroke="${c.plume}" stroke-width="${f1(1 + R() * 1.6)}" stroke-linecap="round" fill="none" opacity="${f1(.5 + R() * .4)}"/>`; }
      return g;
    },
    /* hoa baby: cành chẻ nhánh, chùm chấm tròn */
    baby(R, x, y, len, ang, c) {
      const s = stem(x, y, len, (R() - .5) * 20, ang); let g = `<path d="${s.d}" stroke="${c.stem}" stroke-width="1" fill="none"/>`;
      for (let i = 0; i < 9; i++) { const t = .35 + R() * .65, [px, py] = s.at(t), a = (ang + (R() - .5) * 110) * Math.PI / 180, l = 12 + R() * 22, ex = px + Math.sin(a) * l, ey = py - Math.cos(a) * l;
        g += `<path d="M${f1(px)} ${f1(py)}L${f1(ex)} ${f1(ey)}" stroke="${c.stem}" stroke-width=".7"/>`;
        for (let j = 0; j < 5; j++) g += `<circle cx="${f1(ex + (R() - .5) * 9)}" cy="${f1(ey + (R() - .5) * 9)}" r="${f1(1.6 + R() * 1.6)}" fill="${c.flower}" stroke="${c.edge}" stroke-width=".4"/>`; }
      return g;
    },
    /* cành lá tròn (bạch đàn) */
    leaf(R, x, y, len, ang, c) {
      const s = stem(x, y, len, (R() - .5) * 26, ang); let g = `<path d="${s.d}" stroke="${c.stem}" stroke-width="1.2" fill="none"/>`;
      for (let i = 0; i < 9; i++) { const t = .15 + i / 9 * .85, [px, py] = s.at(t), side = i % 2 ? 1 : -1, rr = 7 + (1 - t) * 6 + R() * 2, a = ang + side * 50;
        g += `<ellipse cx="${f1(px + side * rr * .8)}" cy="${f1(py)}" rx="${f1(rr)}" ry="${f1(rr * .72)}" transform="rotate(${f1(a)} ${f1(px)} ${f1(py)})" fill="${c.leaf}" stroke="${c.leafEdge}" stroke-width=".6" opacity="${f1(.75 + R() * .2)}"/>`; }
      return g;
    },
    /* nhánh lá nhọn (oải hương/ lúa) */
    sprig(R, x, y, len, ang, c) {
      const s = stem(x, y, len, (R() - .5) * 22, ang); let g = `<path d="${s.d}" stroke="${c.stem}" stroke-width="1" fill="none"/>`;
      for (let i = 0; i < 16; i++) { const t = .4 + i / 16 * .6, [px, py] = s.at(t), side = i % 2 ? 1 : -1, l = 9 - t * 4;
        g += `<ellipse cx="${f1(px + side * 2.5)}" cy="${f1(py)}" rx="${f1(l * .32)}" ry="${f1(l)}" transform="rotate(${f1(ang + side * 28)} ${f1(px)} ${f1(py)})" fill="${c.bud}" opacity=".85"/>`; }
      return g;
    },
    /* hoa hồng khô: búp cánh xoắn */
    rose(R, x, y, len, ang, c) {
      const s = stem(x, y, len, (R() - .5) * 16, ang), [hx, hy] = [s.ex, s.ey], r = 13 + R() * 5;
      let g = `<path d="${s.d}" stroke="${c.stem}" stroke-width="1.4" fill="none"/>`;
      g += `<ellipse cx="${f1(hx + 9)}" cy="${f1(hy + 14)}" rx="9" ry="4" transform="rotate(${f1(ang - 30)} ${f1(hx)} ${f1(hy)})" fill="${c.leaf}" stroke="${c.leafEdge}" stroke-width=".6"/>`;
      g += `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="${f1(r)}" fill="${c.rose}" opacity=".9"/>`;
      for (let i = 0; i < 4; i++) { const rr = r * (1 - i * .22); g += `<path d="M${f1(hx - rr)} ${f1(hy)}a${f1(rr)} ${f1(rr * .8)} 0 0 1 ${f1(rr * 1.6)} ${f1(-rr * .35)}" stroke="${c.roseEdge}" stroke-width="1" fill="none" transform="rotate(${i * 70 + R() * 30} ${f1(hx)} ${f1(hy)})" opacity=".8"/>`; }
      return g;
    }
  };
  /* bó hoa khô: kinds = danh sách loại cành; trả SVG (gốc bó ở giữa đáy) */
  A.spray = ({ kinds = ["pampas", "leaf", "baby", "rose", "sprig", "pampas", "baby"], colors = {}, W = 260, Hh = 300, fan = 70, seed = 7, cls = "", wobble = true } = {}) => {
    const c = Object.assign({ stem: "#8a6e4f", plume: "#d9c2a0", flower: "#fbf6ec", edge: "#c9b79c", leaf: "#a9b39a", leafEdge: "#7f8b70", bud: "#b98f6a", rose: "#c98f7d", roseEdge: "#8d5244" }, colors);
    const R = A.rng(seed), k = id("sp"), bx = W / 2, by = Hh - 6;
    const parts = kinds.map((kd, i) => { const ang = -fan / 2 + fan * (kinds.length > 1 ? i / (kinds.length - 1) : .5) + (R() - .5) * 12, len = Hh * (.62 + R() * .3); return (BOT[kd] || BOT.leaf)(R, bx + (R() - .5) * 10, by, len, ang, c); });
    return `<svg class="tx-spray ${cls}" viewBox="0 0 ${W} ${Hh}" aria-hidden="true">${wobble ? `<defs><filter id="${k}"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></defs>` : ""}<g${wobble ? ` filter="url(#${k})"` : ""} stroke-linecap="round">${parts.join("")}</g></svg>`;
  };

  /* ---------- truyền thống ---------- */
  /* chữ Hỷ (囍) vẽ bằng nét — dùng được với data-a="draw" */
  A.xi = ({ c = "currentColor", sw = 5.5, cls = "" } = {}) => {
    const one = x => `<path d="M${x + 4} 7H${x + 40}M${x + 22} 0V19M${x + 10} 19H${x + 34}"/><rect x="${x + 10}" y="26" width="24" height="14"/><path d="M${x + 14} 46l3 6M${x + 30} 46l-3 6"/><rect x="${x + 10}" y="64" width="24" height="26"/>`;
    return `<svg class="tx-xi ${cls}" viewBox="-4 -4 104 100" aria-hidden="true" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="square" stroke-linejoin="miter">${one(0)}${one(52)}<path d="M2 57H94"/><path d="M40 7H56M34 19H62" /></svg>`;
  };
  /* mây tường vân */
  A.cloud = ({ c = "currentColor", fill = "none", sw = 2, cls = "" } = {}) =>
    `<svg class="tx-cloud ${cls}" viewBox="0 0 200 80" aria-hidden="true" fill="${fill}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"><path d="M10 64h176"/><path d="M30 64c-16 0-20-22-4-26 2-14 22-16 28-4 6-18 34-18 38 2 10-12 32-6 30 10 16-4 24 16 10 18"/><path d="M46 40c4-6 14-6 16 2s-8 12-12 6"/><path d="M92 34c6-8 20-6 20 6s-14 12-16 4"/><path d="M134 46c4-6 12-4 12 2s-8 8-10 4"/></svg>`;
  /* đèn lồng */
  A.lantern = ({ c = "#b3261e", c2 = "#7a1410", gold = "#d6b26a", cls = "", text = "" } = {}) => {
    const k = id("ln");
    return `<svg class="tx-lantern ${cls}" viewBox="0 0 80 190" aria-hidden="true"><defs><radialGradient id="${k}" cx="40%" cy="40%" r="70%"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".9"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
<path d="M40 0V30" stroke="${gold}" stroke-width="1.5"/><rect x="24" y="30" width="32" height="9" rx="2" fill="${gold}"/>
<ellipse cx="40" cy="82" rx="36" ry="44" fill="url(#${k})"/>
<g fill="none" stroke="${c2}" stroke-width="1" opacity=".55"><path d="M40 38c-30 16-30 72 0 88"/><path d="M40 38c30 16 30 72 0 88"/><path d="M40 38c-14 16-14 72 0 88"/><path d="M40 38c14 16 14 72 0 88"/></g>
${text ? `<text x="40" y="92" text-anchor="middle" font-size="26" font-family="serif" fill="${gold}">${text}</text>` : ""}
<rect x="24" y="124" width="32" height="9" rx="2" fill="${gold}"/><path d="M40 133v10" stroke="${gold}" stroke-width="2"/><circle cx="40" cy="146" r="4" fill="${gold}"/>
<g stroke="${c}" stroke-width="1.6"><path d="M34 150v34M37 150v38M40 150v40M43 150v38M46 150v34"/></g></svg>`;
  };
  /* hoa văn góc (vuông gãy kiểu cổ) */
  A.cornerFret = ({ c = "currentColor", s = 64, cls = "" } = {}) =>
    `<svg class="tx-fret ${cls}" viewBox="0 0 64 64" width="${s}" height="${s}" aria-hidden="true" fill="none" stroke="${c}" stroke-width="1.6"><path d="M2 62V2h60"/><path d="M8 62V8h54"/><path d="M14 40V14h26v18H22V22h10"/></svg>`;

  /* ---------- sang trọng ---------- */
  /* khung art-deco vòm: viewBox 300×420, đường kép + bậc góc. data-a="draw" để vẽ dần */
  A.decoFrame = ({ c = "currentColor", sw = 1, cls = "" } = {}) =>
    `<svg class="tx-deco ${cls}" viewBox="0 0 300 420" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="${c}" stroke-width="${sw}" vector-effect="non-scaling-stroke">
<path vector-effect="non-scaling-stroke" d="M8 412V150A142 142 0 0 1 292 150V412Z"/>
<path vector-effect="non-scaling-stroke" d="M16 404V152A134 134 0 0 1 284 152V404Z"/>
<path vector-effect="non-scaling-stroke" d="M150 2V-0M150 8l6 6-6 6-6-6z"/>
<path vector-effect="non-scaling-stroke" d="M2 418h22v-8h-8v-8M298 418h-22v-8h8v-8"/></svg>`;
  A.diamondRule = ({ c = "currentColor", cls = "" } = {}) =>
    `<svg class="tx-drule ${cls}" viewBox="0 0 240 14" aria-hidden="true" fill="none" stroke="${c}" stroke-width=".9"><path d="M0 7H100M140 7H240"/><path d="M120 1l6 6-6 6-6-6z"/><path d="M108 7h-4M136 7h-4"/><circle cx="120" cy="7" r="1.2" fill="${c}"/></svg>`;

  /* ---------- dây gai / ruy băng / nơ ---------- */
  A.twine = ({ c = "#8b6a44", c2 = "#b8956a", cls = "" } = {}) =>
    `<svg class="tx-twine ${cls}" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke-linecap="round"><g class="tw-a"><path d="M-10 190C80 220 220 270 310 300" stroke="${c}" stroke-width="3.2"/><path d="M-10 190C80 220 220 270 310 300" stroke="${c2}" stroke-width="1.2" stroke-dasharray="3 4"/></g><g class="tw-b"><path d="M310 180C220 210 80 280 -10 320" stroke="${c}" stroke-width="3.2"/><path d="M310 180C220 210 80 280 -10 320" stroke="${c2}" stroke-width="1.2" stroke-dasharray="3 4"/></g></svg>`;
  A.bow = ({ c = "#b9a48a", c2 = "#8f7a62", cls = "" } = {}) => {
    const k = id("bw");
    return `<svg class="tx-bow ${cls}" viewBox="0 0 120 90" aria-hidden="true"><defs><linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="${c}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><path d="M58 36C40 8 6 10 10 30s34 18 48 8z" fill="url(#${k})"/><path d="M62 36C80 8 114 10 110 30S76 48 62 38z" fill="url(#${k})"/><path d="M55 40L36 86l10-4 6 8 8-48z" fill="${c2}"/><path d="M65 40l19 46-10-4-6 8-8-48z" fill="${c2}"/><rect x="52" y="30" width="16" height="16" rx="5" fill="${c}"/></svg>`;
  };


  /* ---------- du lịch / âm nhạc / sân khấu ---------- */
  A.plane = ({ c = "currentColor", cls = "" } = {}) =>
    `<svg class="tx-plane ${cls}" viewBox="0 0 100 60" aria-hidden="true"><path fill="${c}" d="M95 30c0 3-4 5-9 5H62L40 58h-7l14-23H20l-7 9H7l4-14-4-14h6l7 9h27L33 2h7l22 23h24c5 0 9 2 9 5z"/></svg>`;
  /* đĩa than: label = HTML đặt giữa (ảnh/tên) */
  A.vinyl = (label = "", cls = "") => `<div class="tx-vinyl ${cls}" aria-hidden="true"><div class="tx-vl">${label}</div></div>`;
  A.tonearm = ({ c = "#c9c2b6", cls = "" } = {}) =>
    `<svg class="tx-arm ${cls}" viewBox="0 0 60 200" aria-hidden="true"><circle cx="40" cy="20" r="16" fill="#2a2522"/><circle cx="40" cy="20" r="8" fill="${c}"/><path d="M40 20L44 150 30 178" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="18" y="172" width="22" height="16" rx="3" transform="rotate(25 29 180)" fill="#2a2522"/></svg>`;
  /* rèm nhung: HTML 1 cánh rèm (nếp gấp bằng gradient), dùng 2 lần */
  A.velvet = (cls = "") => `<div class="tx-velvet ${cls}" aria-hidden="true"></div>`;


  /* ---------- bộ trang trí bằng ảnh (asset pack) ----------
     Mỗi bộ là một thư mục assets/lib/img/<bộ>/ có các file theo VỊ TRÍ CHUẨN (xem research/thieponline/04-asset-library.md):
     nen-giay, goc-tren, goc-duoi, bo-hoa, vong-hoa, day-hoa, canh-doc, hop-qua, dau-sap, no, icon-*, le-1..n (hoa lẻ), canh-1..n (cánh rơi).
     Mẫu gọi A.pk(bộ, vị trí) → URL tuyệt đối; A.pimg(bộ, vị trí, lớp) → thẻ <img>. */
  const SCRIPT = document.currentScript;
  A.base = SCRIPT && SCRIPT.src ? new URL(".", SCRIPT.src).href : "assets/";
  A.packs = {
    "hoa-kho-nau": { name: "Hoa khô nâu đất", le: 6, canh: 8, has: ["nen-giay", "goc-tren", "goc-duoi", "bo-hoa", "vong-hoa", "day-hoa", "canh-doc", "hop-qua", "dau-sap", "no"],
      icons: { camera: "camera", rings: "rings", cake: "cake", cheers: "cheers", music: "music", car: "car", dinner: "cheers", dance: "music" } }
  };
  A.pk = (pack, key) => `${A.base}lib/img/${pack}/${key}.webp`;
  A.pimg = (pack, key, cls = "", style = "") => `<img class="tx-pk ${cls}" src="${A.pk(pack, key)}" alt="" aria-hidden="true" decoding="async"${style ? ` style="${style}"` : ""}>`;
  /* thay icon nét mảnh của lịch trình (H.icons) bằng icon màu nước của bộ */
  A.packIcons = (pack, html, icons) => { const P = A.packs[pack]; if (!P || !P.icons || !html) return html; Object.entries(P.icons).forEach(([k, f]) => { if (icons[k]) html = html.split(icons[k]).join(`<img class="tx-pk tx-ico" src="${A.pk(pack, "icon-" + f)}" alt="" aria-hidden="true">`); }); return html; };
  A.petals = pack => { const P = A.packs[pack]; return P && P.canh ? Array.from({ length: P.canh }, (_, i) => A.pk(pack, "canh-" + (i + 1))) : []; };

  /* ---------- ảnh thật (nếu có) ---------- */
  /* thư viện ảnh theo nhóm: backgrounds | textures | flowers | dried-flowers | decorations | frames | illustrations
     A.lib("flowers","tulip-olive-spray") → URL; A.limg(nhóm, tên, lớp, style, lazy) → <img> trang trí (ẩn với trình đọc màn hình) */
  A.lib = (group, name) => `${A.base}lib/img/${group}/${name}.webp`;
  A.limg = (group, name, cls = "", style = "", lazy = true) => `<img class="tx-lib ${cls}" src="${A.lib(group, name)}" alt="" aria-hidden="true" decoding="async"${lazy ? ' loading="lazy"' : ""}${style ? ` style="${style}"` : ""}>`;
  A.manifest = window.TXL_MANIFEST || {};
  A.img = (key, fallback = "", cls = "") => { const m = A.manifest[key]; return m ? `<img class="tx-img ${cls}" src="${m.src}" alt="" aria-hidden="true" loading="lazy">` : fallback; };

  /* ---------- CSS dùng chung (mẫu chèn ${TXL.css} vào css của mình) ---------- */
  A.css = `
.tx-tape{position:absolute;width:var(--tw);height:var(--th);transform:rotate(var(--tr));background:var(--tp,none),var(--tc);z-index:3;pointer-events:none;clip-path:polygon(0 0.0%,4px 12.5%,0 25.0%,4px 37.5%,0 50.0%,4px 62.5%,0 75.0%,4px 87.5%,0 100.0%,100% 100.0%,calc(100% - 4px) 87.5%,100% 75.0%,calc(100% - 4px) 62.5%,100% 50.0%,calc(100% - 4px) 37.5%,100% 25.0%,calc(100% - 4px) 12.5%,100% 0.0%);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.tx-stamp{--sr:6px;position:relative;background:var(--stamp-bg,#fbf7ef);padding:18px;-webkit-mask:radial-gradient(var(--sr) at var(--sr) var(--sr),#0000 97%,#000) calc(-1*var(--sr)) calc(-1*var(--sr))/calc(2.5*var(--sr)) calc(2.5*var(--sr)) round,linear-gradient(#000 0 0) 50%/calc(100% - 2.5*var(--sr)) calc(100% - 2.5*var(--sr)) no-repeat;mask:radial-gradient(var(--sr) at var(--sr) var(--sr),#0000 97%,#000) calc(-1*var(--sr)) calc(-1*var(--sr))/calc(2.5*var(--sr)) calc(2.5*var(--sr)) round,linear-gradient(#000 0 0) 50%/calc(100% - 2.5*var(--sr)) calc(100% - 2.5*var(--sr)) no-repeat}
.tx-pola{background:#fdfbf6;padding:9px 9px 34px;box-shadow:0 1px 1px rgba(0,0,0,.12),0 10px 24px -8px rgba(50,30,10,.35);transform:rotate(var(--r,0deg))}
.tx-pola .ph{border-radius:0;aspect-ratio:1}
.tx-foil{background:linear-gradient(100deg,var(--f1,#9c7a43) 0%,var(--f2,#e9d29c) 22%,var(--f3,#b48c4f) 40%,var(--f2,#e9d29c) 52%,var(--f1,#9c7a43) 70%,var(--f2,#e9d29c) 88%,var(--f3,#b48c4f) 100%) 0 0/250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:tx-shine 7s ease-in-out infinite}
@keyframes tx-shine{0%,55%{background-position:100% 0}100%{background-position:-150% 0}}
.tx-xi,.tx-cloud,.tx-lantern,.tx-spray,.tx-pearls,.tx-deco,.tx-twine,.tx-bow,.tx-drule{display:block;overflow:visible}
.tx-plane,.tx-arm{display:block;overflow:visible}
.tx-pk,.tx-lib{display:block;width:100%;height:auto;pointer-events:none;user-select:none;-webkit-user-drag:none}
.tx-vinyl{position:relative;border-radius:50%;aspect-ratio:1;background:radial-gradient(circle,transparent 31%,#111 31.5%,#111 33%,transparent 33.5%),repeating-radial-gradient(circle,#161413 0 1.5px,#221f1d 2px 3px),#151312;box-shadow:0 18px 40px -12px rgba(0,0,0,.6)}
.tx-vinyl::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg,transparent 0 40deg,rgba(255,255,255,.13) 60deg,transparent 80deg 200deg,rgba(255,255,255,.1) 225deg,transparent 245deg)}
.tx-vl{position:absolute;inset:32%;border-radius:50%;overflow:hidden;display:grid;place-items:center;text-align:center;background:var(--vl,#c8553d)}
.tx-vl::after{content:"";position:absolute;left:50%;top:50%;width:7%;height:7%;margin:-3.5% 0 0 -3.5%;border-radius:50%;background:#111}
.tx-velvet{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.05),rgba(0,0,0,.3)),repeating-linear-gradient(90deg,var(--v1,#7d0f1c) 0,var(--v2,#b3202f) 6%,var(--v1,#7d0f1c) 12%,var(--v3,#4a0811) 16%,var(--v1,#7d0f1c) 20%)}
.tx-velvet::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 120%,rgba(0,0,0,.45),transparent 60%)}
@media (prefers-reduced-motion:reduce){.tx-foil{animation:none}}`;
  /* ================= HỆ MÀN CHỜ (mc) =================
     Bốn lớp, từ sau ra trước: nền chất liệu + ánh sáng → vật chính (mỗi mẫu tự dựng) → hoa nhoè tiền cảnh → nút mở.
     Mọi kiểu đều nằm trong .cover nên không ảnh hưởng nội dung thiệp. Nguyên tắc: research/vivu-opening-screen-design-principles.md */
  A.mc = {
    /* nền phủ kín: ảnh chất liệu, một nguồn sáng trên trái, tối dần ra mép. o: {src, sang, toi} */
    nen: ({ src, sang = "rgba(255,250,240,.55)", toi = "rgba(70,50,30,.28)" }) => `<div class="mc-nen" aria-hidden="true" style="background-image:radial-gradient(90% 60% at 32% 22%,${sang},transparent 70%),radial-gradient(120% 80% at 50% 45%,transparent 55%,${toi}),url('assets/lib/img/${src}.webp')"></div>`,
    /* vật trang trí trong khung 480px giữa màn hình. ra: hướng bay ra khi mở, "x y" */
    vat: (src, css, ra = "0 0", sway = "") => `<div class="mc-vat" aria-hidden="true" style="${css};--rx:${ra.split(" ")[0]};--ry:${ra.split(" ")[1]}"><img src="assets/lib/img/${src}.webp" alt="" loading="eager" decoding="async"${sway ? ` data-sway style="${sway}"` : ""}></div>`,
    nut: (nhan, khach = "") => `<div class="mc-nut${khach ? " co-khach" : ""}"><button id="open" type="button">${nhan}</button>${khach}</div>`,
    css: `
.cover .mc-nen{position:absolute;inset:0;z-index:0;background-size:cover;background-position:center}
.cover .mc-khung{position:absolute;inset:0;margin:0 auto;width:min(100vw,480px);z-index:3;pointer-events:none}
.cover .mc-khung.sau{z-index:1}.cover .mc-khung.truoc{z-index:6}
.cover .mc-vat{position:absolute;transition:transform 1.5s cubic-bezier(.5,0,.25,1),opacity 1.1s .25s}
.cover .mc-vat img{display:block;width:100%}
.cover.dang-mo .mc-vat{transform:translate(var(--rx),var(--ry));opacity:0}
.cover .mc-nut{position:absolute;z-index:7;left:0;right:0;bottom:max(11vh,64px);text-align:center;transition:opacity .4s,transform .5s}
.cover .mc-nut button{min-width:228px;min-height:50px;padding:0 30px;border-radius:999px;border:1px solid var(--mcv,rgba(255,255,255,.55));background:var(--mcn,var(--accent));color:var(--mcc,var(--accent-ink));font:500 15.5px var(--mcf,var(--sans));letter-spacing:.09em;box-shadow:0 10px 22px -8px var(--mcb,rgba(60,30,20,.5)),inset 0 1px 0 rgba(255,255,255,.3);cursor:pointer;animation:mcNoi 3s ease-in-out infinite}
.cover .mc-nut button:hover{filter:brightness(1.06)}.cover .mc-nut button:active{transform:scale(.97);animation:none}
.cover .mc-nut .guest{margin:14px auto 0;padding:0;width:min(82vw,330px);font:400 15.5px/1.4 var(--mcf,var(--sans));color:var(--mcp,var(--ink));text-wrap:balance}
.cover .mc-nut .guest b{display:block;margin-top:1px;font-size:1.22em;font-weight:600;color:inherit}.cover .mc-nut.co-khach{bottom:max(5vh,24px)}
.cover .mc-nut.co-khach::before{content:"";position:absolute;z-index:-1;left:50%;bottom:-34px;width:400px;height:150px;transform:translateX(-50%);background:radial-gradient(closest-side,var(--mcm,transparent) 45%,transparent)}
.cover.dang-mo .mc-nut{opacity:0;transform:translateY(12px);pointer-events:none}
@keyframes mcNoi{50%{transform:translateY(-4px);box-shadow:0 16px 26px -8px var(--mcb,rgba(60,30,20,.42)),inset 0 1px 0 rgba(255,255,255,.3)}}
@media (max-height:640px){.cover .mc-nut{bottom:30px}.cover .mc-nut.co-khach{bottom:16px}.cover .mc-nut .guest{margin-top:9px}}
@media (prefers-reduced-motion:reduce){.cover .mc-nut button{animation:none}}`
  };
  A.css += A.mc.css;
  window.TXL = A;
})();
