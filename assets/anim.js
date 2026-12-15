/* ============================================================
   ANIMATION ENGINE – Thiệp Xinh
   Được nhúng vào trang thiệp (iframe srcdoc) khi mẫu có khai báo `anim`.
   - TXA_SRC.css : CSS dùng chung cho hiệu ứng
   - TXA_SRC.js  : hàm chạy bên trong thiệp, tạo window.TXA
   Mẫu dùng bằng cách:
     • gắn data-a="fade-up|fade|slide-l|slide-r|zoom-in|zoom-out|blur|mask-up|draw|chars|words|type|fall"
       (+ data-d độ trễ ms, data-t thời lượng ms) lên phần tử
     • data-px="0.2" để parallax; data-scene để có biến --p (0→1) khi cuộn; data-progress cho thanh tiến độ
     • anim: { open: "envelope|gate|film", ambient: "petals|snow|sparkle|dust", gallery: "strip|polaroid|…", burst: true }
   Xem docs/how-to-add-animation.md
   ============================================================ */
(function () {
  const css = `
[data-a]{--t:900ms;--d:0ms;transition:opacity var(--t) cubic-bezier(.2,.7,.2,1) var(--d),transform var(--t) cubic-bezier(.2,.7,.2,1) var(--d),filter var(--t) ease var(--d),clip-path calc(var(--t) * 1.2) cubic-bezier(.7,0,.2,1) var(--d)}
.a-pre[data-a=fade]{opacity:0}
.a-pre[data-a=fade-up]{opacity:0;transform:translateY(28px)}
.a-pre[data-a=fade-down]{opacity:0;transform:translateY(-28px)}
.a-pre[data-a=slide-l]{opacity:0;transform:translateX(-40px)}
.a-pre[data-a=slide-r]{opacity:0;transform:translateX(40px)}
.a-pre[data-a=zoom-in]{opacity:0;transform:scale(.9)}
.a-pre[data-a=zoom-out]{opacity:0;transform:scale(1.08)}
.a-pre[data-a=blur]{opacity:0;filter:blur(12px)}
.a-pre[data-a=mask-up]{clip-path:inset(100% -20% -20% -20%)}
[data-a=mask-up]{clip-path:inset(-60% -20% -20% -20%)}
.a-pre[data-a=fall]{opacity:0;transform:translateY(-60px) rotate(calc(var(--r,0deg) * -3))}
[data-a=fall]{transition-timing-function:cubic-bezier(.3,1.4,.5,1)}
[data-a=draw] path,[data-a=draw] line,[data-a=draw] circle,[data-a=draw] ellipse,[data-a=draw] polyline{transition:stroke-dashoffset calc(var(--t) * 1.6) cubic-bezier(.6,0,.2,1) var(--d)}
[data-a=chars] .ch,[data-a=words] .wd{display:inline-block;transition:opacity .7s ease calc(var(--d) + var(--i) * var(--step,35ms)),transform .8s cubic-bezier(.2,.8,.2,1) calc(var(--d) + var(--i) * var(--step,35ms))}
[data-a=words] .wd{--step:80ms}
.a-pre[data-a=chars] .ch,.a-pre[data-a=words] .wd{opacity:0;transform:translateY(.55em)}
[data-a=type] .caret{display:inline-block;width:1px;height:1em;margin-left:2px;background:currentColor;vertical-align:-.12em;animation:txa-blink .9s steps(1) infinite}
.txa-amb{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30}
[data-progress]{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(var(--sp,0));z-index:60;pointer-events:none}
/* ---- màn mở: phong bì ---- */
.env-wrap{position:relative;width:min(84vw,340px);aspect-ratio:1.42;perspective:1200px}
.env-back,.env-front,.env-flap,.env-letter{position:absolute;left:0;right:0}
.env-back{inset:0;background:var(--env2,#e9dfcf);border-radius:6px;box-shadow:0 30px 60px -30px rgba(0,0,0,.45)}
.env-letter{left:6%;right:6%;top:8%;height:86%;background:var(--paper,#fffdf8);border-radius:4px;box-shadow:0 2px 10px rgba(0,0,0,.08);transition:transform 1s cubic-bezier(.3,.7,.2,1);z-index:1;display:grid;place-items:center;text-align:center;padding:10%}
.env-front{inset:0;z-index:2;background:var(--env,#f1e8da);clip-path:polygon(0 0,50% 56%,100% 0,100% 100%,0 100%);border-radius:6px}
.env-flap{top:0;height:58%;z-index:3;background:var(--env3,#e6dac6);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;transition:transform .8s cubic-bezier(.5,0,.3,1),z-index 0s .4s;border-radius:6px 6px 0 0}
.seal{position:absolute;left:50%;top:52%;z-index:4;width:72px;height:72px;margin:-36px 0 0 -36px;border-radius:50%;border:0;padding:0;background:radial-gradient(circle at 38% 32%,var(--seal2,#a5404d),var(--seal,#7d2430) 62%);box-shadow:0 6px 14px rgba(60,10,15,.45),inset 0 -4px 8px rgba(0,0,0,.25);color:#f3dfc6;font:400 30px/72px var(--script,serif);cursor:pointer;animation:txa-pulse 2.2s ease-in-out infinite}
.seal::after{content:"";position:absolute;inset:-10px;border-radius:50%;border:1.5px solid var(--seal,#7d2430);opacity:0;animation:txa-ring 2.2s ease-out infinite}
.env-go .seal{animation:txa-seal .55s cubic-bezier(.4,0,.2,1) forwards}
.env-go .env-flap{transform:rotateX(180deg);z-index:0;transition-delay:.5s,.9s}
.env-go .env-letter{transform:translateY(-58%);transition-delay:1.25s}
.env-go2 .env-wrap{transform:translateY(120vh) rotate(4deg);transition:transform 1s cubic-bezier(.6,0,.4,1)}
/* ---- màn mở: cổng hoa ---- */
.gate{position:absolute;inset:0;perspective:1600px;overflow:hidden}
.gate-l,.gate-r{position:absolute;top:0;bottom:0;width:50%;transition:transform 1.5s cubic-bezier(.6,0,.2,1);backface-visibility:hidden}
.gate-l{left:0;transform-origin:0 50%}.gate-r{right:0;transform-origin:100% 50%}
.gate-go .gate-l{transform:rotateY(105deg)}.gate-go .gate-r{transform:rotateY(-105deg)}
/* ---- màn mở: phim ---- */
.film-count{position:absolute;inset:0;display:grid;place-items:center;opacity:0;pointer-events:none}
.film-count svg{position:absolute;width:min(70vw,300px);height:min(70vw,300px)}
.film-count .sweep{transform-origin:50% 50%;stroke-dasharray:629;stroke-dashoffset:629}
.film-count b{position:relative;font:400 clamp(90px,30vw,150px)/1 var(--display,sans-serif)}
.film-on .film-count{opacity:1}
.film-tick .sweep{animation:txa-sweep .62s linear forwards}
.film-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
.film-flashing .film-flash{animation:txa-flash .45s ease-out}
.shut{position:absolute;left:0;right:0;height:50.5%;background:inherit;transition:transform .8s cubic-bezier(.7,0,.2,1)}
.shut.t{top:0}.shut.b{bottom:0}
.film-open .shut.t{transform:translateY(-101%)}.film-open .shut.b{transform:translateY(101%)}
@keyframes txa-blink{50%{opacity:0}}
@keyframes txa-pulse{50%{transform:scale(1.06)}}
@keyframes txa-ring{0%{transform:scale(.8);opacity:.7}100%{transform:scale(1.6);opacity:0}}
@keyframes txa-seal{60%{transform:scale(1.2) rotate(14deg);filter:brightness(1.25)}100%{transform:scale(0) rotate(20deg);opacity:0}}
@keyframes txa-sweep{to{stroke-dashoffset:0}}
@keyframes txa-flash{0%{opacity:0}20%{opacity:.9}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){[data-a]{transition:none!important}.a-pre{opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important}}`;

  const js = function () {
    const C = window.CARD || {}, cfg = C.anim || {}, O = C.opts || {};
    const THUMB = O.mode === "thumb";
    const nav = navigator, RM = THUMB || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite = RM || !!(nav.connection && nav.connection.saveData) || (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4);
    const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
    const raf = requestAnimationFrame, wait = ms => new Promise(r => setTimeout(r, ms));
    const TXA = window.TXA = { lite, rm: RM, openers: {}, ambient: {}, started: false };

    /* ---------- hiện dần ---------- */
    const split = el => {
      if (el._split) return; el._split = 1;
      const mode = el.dataset.a, txt = el.textContent; el.setAttribute("aria-label", txt.trim());
      if (mode === "chars") el.innerHTML = [...txt].map((c, i) => c === " " ? " " : `<span class="ch" aria-hidden="true" style="--i:${i}">${c.replace(/[&<>]/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[x]))}</span>`).join("");
      if (mode === "words") el.innerHTML = txt.trim().split(/\s+/).map((w, i) => `<span class="wd" aria-hidden="true" style="--i:${i}">${w.replace(/[&<>]/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[x]))}</span>`).join(" ");
    };
    const drawPrep = el => $$("path,line,circle,ellipse,polyline", el).forEach(p => { try { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p._L = L; } catch (er) {} });
    const show = el => {
      el.classList.remove("a-pre");
      if (el.dataset.a === "draw") $$("path,line,circle,ellipse,polyline", el).forEach(p => { p.style.strokeDashoffset = 0; });
      if (el.dataset.a === "type" && !el._typed) {
        el._typed = 1; const full = el.dataset.full; el.textContent = ""; const caret = document.createElement("span"); caret.className = "caret"; let i = 0;
        const step = () => { el.textContent = full.slice(0, ++i); el.appendChild(caret); if (i < full.length) setTimeout(step, 28 + Math.random() * 30); else setTimeout(() => caret.remove(), 1600); };
        setTimeout(step, +(el.dataset.d || 0));
      }
    };
    let io = null;
    const prep = () => {
      $$("[data-a]").forEach(el => {
        if (el._prep) return; el._prep = 1;
        if (el.dataset.d) el.style.setProperty("--d", el.dataset.d + "ms");
        if (el.dataset.t) el.style.setProperty("--t", el.dataset.t + "ms");
        const m = el.dataset.a;
        if (m === "chars" || m === "words") split(el);
        if (m === "type") { el.dataset.full = el.textContent; el.setAttribute("aria-label", el.textContent); }
        if (RM) { if (m === "type") el._typed = 1; return; }
        if (m === "draw") drawPrep(el);
        if (m === "type") el.textContent = "";
        if (el.getBoundingClientRect().bottom < 0) { if (m === "type") { el.textContent = el.dataset.full; el._typed = 1; } if (m === "draw") $$("path,line,circle,ellipse,polyline", el).forEach(p => { p.style.strokeDashoffset = 0; }); return; }  /* đã cuộn qua: hiện luôn */
        el.classList.add("a-pre");
        if (io) io.observe(el);
      });
    };
    TXA.refresh = prep;

    /* ---------- parallax, scene, thanh tiến độ, dải ảnh ---------- */
    let pxEls = [], scenes = [], strips = [], bars = [];
    const onScroll = () => {
      const H = innerHeight;
      if (!lite) pxEls.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > H + 200) return; const k = +el.dataset.px; el.style.transform = `translate3d(0,${((r.top + r.height / 2) - H / 2) * k}px,0)`; });
      scenes.forEach(el => { const r = el.getBoundingClientRect(), span = Math.max(1, r.height - H); el.style.setProperty("--p", lite ? 1 : Math.max(0, Math.min(1, -r.top / span)).toFixed(3)); });
      if (bars.length) { const sp = scrollY / Math.max(1, document.documentElement.scrollHeight - H); bars.forEach(b => b.style.setProperty("--sp", sp.toFixed(4))); }
    };
    const stripTick = s => { const mid = s.scrollLeft + s.clientWidth / 2; [...s.children].forEach(c => { const dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth; c.style.setProperty("--k", Math.max(0, 1 - dd).toFixed(3)); }); };
    let ticking = false;
    const tick = () => { if (ticking) return; ticking = true; raf(() => { ticking = false; onScroll(); }); };

    /* ---------- hiệu ứng nền ---------- */
    const cssList = name => getComputedStyle(document.body).getPropertyValue(name).split(/,(?![^(]*\))/).map(s => s.trim()).filter(Boolean);
    const ambientRun = (kind) => {
      if (RM || !kind) return;
      const cv = document.createElement("canvas"); cv.className = "txa-amb"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
      const x = cv.getContext("2d"); let W, H, dp;
      const size = () => { dp = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dp; cv.height = H * dp; x.setTransform(dp, 0, 0, dp, 0, 0); };
      size(); addEventListener("resize", size);
      const cols = cssList("--petals").length ? cssList("--petals") : ["#ffffff"];
      const N = { petals: [22, 8], snow: [40, 14], sparkle: [18, 6], dust: [26, 8] }[kind] || [20, 8];
      const n = lite ? N[1] : N[0], col = () => cols[Math.random() * cols.length | 0];
      const mk = init => {
        const p = { x: Math.random() * W, y: init ? Math.random() * H : (kind === "dust" ? H + 10 : -10), c: col(), a: Math.random() * 6.28, w: Math.random() * 6.28 };
        if (kind === "petals") Object.assign(p, { r: 4 + Math.random() * 5, vy: .45 + Math.random() * .7, va: (Math.random() - .5) * .05, ws: .01 + Math.random() * .02 });
        if (kind === "snow") Object.assign(p, { r: 1 + Math.random() * 2.4, vy: .25 + Math.random() * .5, ws: .005 + Math.random() * .01, o: .35 + Math.random() * .5 });
        if (kind === "sparkle") Object.assign(p, { r: 1.2 + Math.random() * 2.4, life: Math.random() * 6.28, ls: .02 + Math.random() * .03 });
        if (kind === "dust") Object.assign(p, { r: .6 + Math.random() * 1.6, vy: -(.15 + Math.random() * .35), ws: .004 + Math.random() * .01, o: .2 + Math.random() * .5 });
        return p;
      };
      const P = Array.from({ length: n }, () => mk(true));
      let run = true; document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run) raf(f); });
      function f() {
        if (!run) return;
        x.clearRect(0, 0, W, H);
        P.forEach((p, i) => {
          x.save(); x.fillStyle = p.c;
          if (kind === "petals") { p.w += p.ws; p.y += p.vy; p.x += Math.sin(p.w) * .6; p.a += p.va; if (p.y > H + 20) P[i] = mk(false); x.translate(p.x, p.y); x.rotate(p.a); x.beginPath(); x.moveTo(0, -p.r); x.quadraticCurveTo(p.r, 0, 0, p.r); x.quadraticCurveTo(-p.r * .6, 0, 0, -p.r); x.globalAlpha = .85; x.fill(); }
          else if (kind === "snow" || kind === "dust") { p.w += p.ws; p.y += p.vy; p.x += Math.sin(p.w) * .4; if (p.y > H + 10 || p.y < -10) P[i] = mk(false); x.globalAlpha = p.o; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.29); x.fill(); }
          else if (kind === "sparkle") { p.life += p.ls; const s = Math.max(0, Math.sin(p.life)); if (p.life > 6.28) { P[i] = mk(true); P[i].life = 0; } x.globalAlpha = s; x.translate(p.x, p.y); x.rotate(.785); const r = p.r * (1 + s); x.fillRect(-r / 6, -r * 2, r / 3, r * 4); x.fillRect(-r * 2, -r / 6, r * 4, r / 3); }
          x.restore();
        });
        raf(f);
      }
      raf(f);
    };

    /* ---------- màn mở thiệp ---------- */
    const fadeOut = async cover => { cover.style.transition = "opacity .7s ease"; cover.style.opacity = "0"; await wait(700); };
    TXA.openers.envelope = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("env-go"); await wait(2150);
      cover.classList.add("env-go2"); await wait(350); await fadeOut(cover); done();
    };
    TXA.openers.gate = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("gate-go"); await wait(1200); await fadeOut(cover); done();
    };
    TXA.openers.film = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      const btn = cover.querySelector("#open"); if (btn) btn.style.visibility = "hidden";
      const num = cover.querySelector(".film-count b");
      cover.classList.add("film-on");
      for (const n of lite ? [1] : [3, 2, 1]) { num.textContent = n; cover.classList.remove("film-tick"); void cover.offsetWidth; cover.classList.add("film-tick"); await wait(640); }
      cover.classList.remove("film-on"); cover.classList.add("film-flashing"); await wait(160);
      cover.classList.add("film-open"); await wait(850); cover.style.pointerEvents = "none"; done();
    };

    /* ---------- khởi động (gọi sau khi mở thiệp) ---------- */
    TXA.start = () => {
      if (TXA.started) return; TXA.started = true;
      io = !RM && "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
      prep();
      if (!io) $$("[data-a]").forEach(show);
      pxEls = $$("[data-px]"); scenes = $$("[data-scene]"); bars = $$("[data-progress]"); strips = $$("[data-strip]");
      strips.forEach(s => { s.addEventListener("scroll", () => raf(() => stripTick(s)), { passive: true }); stripTick(s); });
      addEventListener("scroll", tick, { passive: true }); addEventListener("resize", tick); onScroll();
      ambientRun(cfg.ambient);
    };
    /* phần tử data-a đã nằm sẵn trên màn bìa (cover) thì cho chạy ngay */
    $$("#cover [data-a]").forEach(el => { if (el.dataset.a === "chars" || el.dataset.a === "words") split(el); });
    if (THUMB) { TXA.start = () => { $$("[data-a]").forEach(el => { if (el.dataset.a === "chars" || el.dataset.a === "words") split(el); }); }; }
  };

  window.TXA_SRC = { css, js: js.toString() };
})();
