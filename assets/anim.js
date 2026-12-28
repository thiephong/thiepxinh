/* ============================================================
   ANIMATION ENGINE – Thiệp Xinh
   Được nhúng vào trang thiệp (iframe srcdoc) khi mẫu có khai báo `anim`.
   - TXA_SRC.css : CSS dùng chung cho hiệu ứng
   - TXA_SRC.js  : hàm chạy bên trong thiệp, tạo window.TXA
   Mẫu dùng bằng cách:
     • gắn data-a="fade-up|fade|slide-l|slide-r|zoom-in|zoom-out|blur|mask-up|draw|chars|words|type|fall|drop|pin|flip|roll|fly"
     • data-stagger="120" trên khối: con data-a tự lệch thời gian; data-sway / data-bob: lắc / nhún liên tục
       (+ data-d độ trễ ms, data-t thời lượng ms) lên phần tử
     • data-px="0.2" để parallax; data-scene để có biến --p (0→1) khi cuộn; data-progress cho thanh tiến độ
     • anim: { open: "envelope|gate|film|book|flipcard|scroll|ticket|vinyl|curtain|door", ambient: "petals|snow|sparkle|dust|rise|fall", gallery: "strip|polaroid|…", burst: true }
   Xem docs/how-to-add-animation.md
   ============================================================ */
(function () {
  const css = `
@property --mo{syntax:"<percentage>";inherits:false;initial-value:0%}
.mo-he{-webkit-mask-image:radial-gradient(ellipse 100% 78% at 50% 42%,transparent calc(var(--mo) - 34%),#000 var(--mo));mask-image:radial-gradient(ellipse 100% 78% at 50% 42%,transparent calc(var(--mo) - 34%),#000 var(--mo));transition:--mo 1.15s cubic-bezier(.5,.05,.4,1)!important}
[data-a]{--t:1150ms;--d:0ms;transition:opacity var(--t) cubic-bezier(.33,.2,.3,1) var(--d),transform calc(var(--t) * 1.15) cubic-bezier(.22,.61,.24,1) var(--d),filter var(--t) ease var(--d),clip-path calc(var(--t) * 1.2) cubic-bezier(.7,0,.2,1) var(--d)}
.a-pre[data-a=fade]{opacity:0}
.a-pre[data-a=fade-up]{opacity:0;transform:translateY(18px)}
.a-pre[data-a=fade-down]{opacity:0;transform:translateY(-18px)}
.a-pre[data-a=slide-l]{opacity:0;transform:translateX(-24px)}
.a-pre[data-a=slide-r]{opacity:0;transform:translateX(24px)}
.a-pre[data-a=zoom-in]{opacity:0;transform:scale(.965)}
.a-pre[data-a=zoom-out]{opacity:0;transform:scale(1.04)}
.a-pre[data-a=blur]{opacity:0;filter:blur(8px)}
.a-pre[data-a=write]{clip-path:inset(-60% 99% -60% -8%)}
[data-a=write]{clip-path:inset(-60% -8% -60% -8%)}
.a-pre[data-a=settle]{opacity:0;transform:scale(1.07)}
[data-a=settle]{--t:1500ms}
.a-pre[data-a=mask-up]{clip-path:inset(100% -20% -20% -20%)}
[data-a=mask-up]{clip-path:inset(-60% -20% -20% -20%)}
.a-pre[data-a=fall]{opacity:0;transform:translateY(-22px) rotate(calc(var(--r,0deg) * -.4))}
[data-a=draw] path,[data-a=draw] line,[data-a=draw] circle,[data-a=draw] ellipse,[data-a=draw] polyline{transition:stroke-dashoffset calc(var(--t) * 1.6) cubic-bezier(.6,0,.2,1) var(--d)}
[data-a=chars] .ch,[data-a=words] .wd{display:inline-block;transition:opacity .95s ease calc(var(--d) + var(--i) * var(--step,35ms)),transform 1.1s cubic-bezier(.22,.61,.24,1) calc(var(--d) + var(--i) * var(--step,35ms))}
[data-a=words] .wd{--step:80ms}
[data-a=converge] .cg{display:inline-block;transform-origin:center;padding:.5em .75em;margin:-.5em -.75em}
.a-pre[data-a=converge] .cg{opacity:0}
[data-a=converge]:not(.a-pre) .cg{animation:txa-converge calc(var(--t) * .72) cubic-bezier(.25,.46,.45,.94) calc(var(--d) + var(--i) * var(--t) * .04) both}
@keyframes txa-converge{0%{opacity:0;transform:translate(var(--cx,0),var(--cy,0)) rotate(var(--cr,0deg)) scale(.82)}42%{opacity:.58}82%,100%{opacity:1;transform:none}}
.a-pre[data-a=chars] .ch,.a-pre[data-a=words] .wd{opacity:0;transform:translateY(.28em)}
[data-a=type] .caret{display:inline-block;width:1px;height:1em;margin-left:2px;background:currentColor;vertical-align:-.12em;animation:txa-blink .9s steps(1) infinite}
.txa-amb{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30}
[data-progress]{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(var(--sp,0));z-index:60;pointer-events:none}
/* ---- màn mở: phong bì ---- */
.env-wrap{position:relative;width:min(84vw,340px);aspect-ratio:1.42;perspective:1200px}
.env-back,.env-front,.env-flap,.env-letter{position:absolute;left:0;right:0}
.env-back{inset:0;background:var(--env2,#e9dfcf);filter:brightness(.88);border-radius:6px;box-shadow:0 30px 60px -30px rgba(0,0,0,.45)}
.env-letter{left:6%;right:6%;top:8%;height:86%;background:var(--paper,#fffdf8);border-radius:4px;box-shadow:0 3px 14px rgba(60,45,30,.28);transition:transform 1s cubic-bezier(.3,.7,.2,1);z-index:1;display:grid;place-items:center;text-align:center;padding:10%}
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
/* ---- kiểu hiện mới (đợt thieponline-redesign) ---- */
.a-pre[data-a=drop]{opacity:0;transform:translateY(-26px) rotate(calc(var(--r,0deg) + 2.5deg)) scale(1.012)}
.a-pre[data-a=pin]{opacity:0;transform:scale(1.06) rotate(calc(var(--r,0deg) * 1.2))}
.a-pre[data-a=flip]{opacity:0;transform:perspective(700px) rotateX(-24deg)}
.a-pre[data-a=roll]{opacity:0;transform:translateX(-34px) rotate(-14deg)}
.a-pre[data-a=fly]{opacity:0;transform:translate(var(--fx,0px),var(--fy,-50px)) scale(.94) rotate(var(--fr,0deg))}
[data-a=fly]{transition-timing-function:cubic-bezier(.2,.9,.25,1)}
[data-sway]{animation:txa-sway var(--sw,5s) ease-in-out var(--sd,0s) infinite alternate;transform-origin:var(--so,50% 100%)}
@keyframes txa-sway{from{transform:rotate(calc(var(--sa,2deg) * -1))}to{transform:rotate(var(--sa,2deg))}}
[data-bob]{animation:txa-bob var(--sw,4s) ease-in-out var(--sd,0s) infinite alternate}
@keyframes txa-bob{from{transform:translateY(calc(var(--ba,8px) / -2))}to{transform:translateY(calc(var(--ba,8px) / 2))}}
/* ---- màn mở: sổ kraft (book) ---- */
.bk{position:relative;width:min(80vw,330px);aspect-ratio:.75;perspective:1500px}
.bk-page,.bk-cover{position:absolute;inset:0;border-radius:3px 10px 10px 3px}
.bk-cover{transform-origin:0 50%;transition:transform 1.25s cubic-bezier(.55,0,.25,1);transform-style:preserve-3d;z-index:2}
.bk-cover .bk-face,.bk-cover .bk-back{position:absolute;inset:0;border-radius:inherit;backface-visibility:hidden}
.bk-cover .bk-back{transform:rotateY(180deg)}
.bk .tx-twine{position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none}
.bk .tx-twine path{transition:stroke-dashoffset .7s cubic-bezier(.6,0,.4,1),opacity .3s .5s}
.bk-untie .tx-twine .tw-a path{stroke-dasharray:500;stroke-dashoffset:-500}.bk-untie .tx-twine .tw-b path{stroke-dasharray:500;stroke-dashoffset:500}
.bk-untie .tx-twine{opacity:0;transition:opacity .4s .5s}
.bk-untie .bk-knot{transform:scale(0) rotate(40deg);opacity:0}
.bk-knot{transition:transform .45s cubic-bezier(.6,-.4,.6,1),opacity .45s}
.bk-open .bk-cover{transform:rotateY(-168deg)}
.bk-open .bk{transform:translateX(18%);transition:transform 1.25s cubic-bezier(.55,0,.25,1)}
.bk-zoom .bk{transform:translateX(6%) scale(1.35);transition:transform 1.5s cubic-bezier(.45,0,.3,1)}
/* ---- màn mở: thiệp lật (flipcard) ---- */
.fc{position:relative;width:min(78vw,320px);aspect-ratio:.7;perspective:1600px}
.fc-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform 1.1s cubic-bezier(.5,0,.2,1)}
.fc-f,.fc-b{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.fc-b{transform:rotateY(180deg)}
.fc .tx-pearls{transition:transform .8s cubic-bezier(.6,0,.8,.4),opacity .6s .2s}
.fc-drop .tx-pearls{transform:translateY(120vh) rotate(8deg);opacity:0}
.fc-flip .fc-in{transform:rotateY(180deg)}
.fc-go .fc{transform:scale(1.3);transition:transform 1.5s cubic-bezier(.45,0,.3,1)}
/* ---- màn mở: cuộn thư (scroll) ---- */
.sc{position:relative;width:min(84vw,340px);height:min(70vh,520px);display:grid;place-items:center}
.sc-silk{position:absolute;left:6%;right:6%;top:0;bottom:0;clip-path:inset(47% 0 47% 0);transition:clip-path 1.5s cubic-bezier(.6,0,.2,1)}
.sc-rod{position:absolute;left:0;right:0;top:50%;height:22px;margin-top:-11px;transition:transform 1.5s cubic-bezier(.6,0,.2,1);z-index:2}
.sc-rod.t{transform:translateY(-14px)}.sc-rod.b{transform:translateY(14px)}
.sc-tie{transition:opacity .4s,transform .5s cubic-bezier(.6,-.4,.6,1)}
.sc-untie .sc-tie{opacity:0;transform:scale(.4)}
.sc-open .sc-silk{clip-path:inset(0 0 0 0)}
.sc-open .sc-rod.t{transform:translateY(calc(-1 * min(35vh,260px)))}.sc-open .sc-rod.b{transform:translateY(min(35vh,260px))}
.sc-open .sc-draw path,.sc-open .sc-draw rect{stroke-dashoffset:0!important}
.sc-draw path,.sc-draw rect{transition:stroke-dashoffset 1.6s cubic-bezier(.6,0,.2,1) .9s}
/* ---- màn mở: vé máy bay (ticket) ---- */
.tk{position:relative;width:min(86vw,350px);transition:transform 1s cubic-bezier(.6,0,.3,1),opacity .8s .2s}
.tk-stub{transition:transform .9s cubic-bezier(.5,0,.7,.4),opacity .6s .35s;transform-origin:0 0}
.tk-tear .tk-stub{transform:translate(20px,70vh) rotate(28deg);opacity:0}
.tk-fly .tk{transform:translateY(-120vh) rotate(-10deg);opacity:0}
.tk-plane{position:fixed;left:0;top:58%;width:90px;z-index:5;transform:translate(-120px,0);opacity:0;pointer-events:none}
.tk-fly .tk-plane{animation:txa-plane 1.5s cubic-bezier(.5,0,.4,1) forwards}
@keyframes txa-plane{0%{opacity:1;transform:translate(-120px,0) rotate(-8deg)}100%{opacity:1;transform:translate(calc(100vw + 40px),-38vh) rotate(-22deg)}}
/* ---- màn mở: đĩa than (vinyl) ---- */
.vn:not(p){position:relative;width:min(70vw,290px);aspect-ratio:1;transition:transform 1s cubic-bezier(.6,0,.3,1)}
.vn-disc{position:absolute;inset:3%;border-radius:50%;transform:translateX(17%);transition:transform 1.1s cubic-bezier(.4,0,.2,1);box-shadow:0 0 0 1px rgba(255,226,186,.28),0 18px 40px -10px rgba(0,0,0,.7)}
.vn-disc>*{animation:txa-spin 1.8s linear infinite;animation-play-state:paused}
.vn-sleeve{position:absolute;inset:0;z-index:2;transition:transform 1s cubic-bezier(.6,0,.3,1),opacity .8s}
.vn-out .vn-disc{transform:translateX(52%)}.vn-out .vn-disc>*{animation-play-state:running}
.vn-out .vn{transform:translateX(-18%)}
.vn-go .vn-sleeve{transform:translateX(-140%) rotate(-12deg);opacity:0}
.vn-go .vn{transform:none}.vn-go .vn-disc{transform:translate(var(--vx,0),var(--vy,0)) scale(var(--vs,1.2));transition:transform 1.15s cubic-bezier(.55,0,.2,1)}.vn-go .hint{opacity:0}
@keyframes txa-spin{to{transform:rotate(360deg)}}
/* ---- màn mở: rèm sân khấu (curtain) ---- */
.ct-l,.ct-r{position:absolute;top:0;bottom:0;width:52%;z-index:3;transition:transform 1.7s cubic-bezier(.65,0,.25,1)}
.ct-l{left:0;transform-origin:0 0}.ct-r{right:0;transform-origin:100% 0}
.ct-top{position:absolute;left:0;right:0;top:0;z-index:4;transition:transform 1.4s cubic-bezier(.6,0,.3,1) .4s}
.ct-open .ct-l{transform:translateX(-92%) scaleX(.5)}.ct-open .ct-r{transform:translateX(92%) scaleX(.5)}
.ct-open .ct-top{transform:translateY(-100%)}
.ct-mid{transition:opacity .5s,transform .8s}.ct-open .ct-mid{opacity:0;transform:scale(.9)}
@media (prefers-reduced-motion:reduce){[data-sway],[data-bob]{animation:none}}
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
    /* chữ hội tụ: tách ký tự trong các nút chữ (giữ nguyên thẻ bọc), mỗi ký tự lệch một chút rồi hội tụ về chỗ */
    const conv = el => {
      if (el._split) return; el._split = 1; let i = 0;
      const rnd = n => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; let t; while ((t = walk.nextNode())) if (t.textContent.trim()) nodes.push(t);
      nodes.forEach(n => { const f = document.createDocumentFragment(); [...n.textContent].forEach(c => { if (c === " ") { f.appendChild(document.createTextNode(" ")); return; } const s = document.createElement("span"); s.className = "cg"; s.textContent = c; const r1 = rnd(i + 1), r2 = rnd(i + 7.3); s.style.cssText = `--i:${i};--cx:${(-16.5 + r1 * 31.5).toFixed(1)}px;--cy:${(-6 + r2 * 4.5).toFixed(1)}px;--cr:${(-3.8 + r2 * 2.3).toFixed(1)}deg`; i++; f.appendChild(s); }); n.parentNode.replaceChild(f, n); });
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
      $$("[data-stagger]").forEach(box => { if (box._stg) return; box._stg = 1; const st = +box.dataset.stagger || 120; $$("[data-a]", box).forEach((el, i) => { if (!el.dataset.d) el.dataset.d = i * st; }); });
      $$("[data-sway],[data-bob]").forEach(el => { if (el._sw) return; el._sw = 1; const R = Math.random(); if (!el.style.getPropertyValue("--sw")) el.style.setProperty("--sw", (5.5 + R * 3).toFixed(2) + "s"); el.style.setProperty("--sd", (-R * 6).toFixed(2) + "s"); });
      $$("[data-a]").forEach(el => {
        if (el._prep) return; el._prep = 1;
        if (el.dataset.d) el.style.setProperty("--d", el.dataset.d + "ms");
        if (el.dataset.t) el.style.setProperty("--t", el.dataset.t + "ms");
        const m = el.dataset.a;
        if (m === "chars" || m === "words") split(el);
        if (m === "converge") conv(el);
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
    const stripTick = s => { const mid = s.scrollLeft + s.clientWidth / 2; [...s.children].forEach(c => { const dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth; c.style.setProperty("--k", Math.max(0, 1 - dd).toFixed(3)); c.style.setProperty("--s", c.offsetLeft + c.offsetWidth / 2 < mid ? -1 : 1); }); };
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
      const N = { petals: [22, 8], snow: [40, 14], sparkle: [18, 6], dust: [26, 8], rise: [16, 7], fall: [12, 5] }[kind] || [20, 8];
      const n = lite ? N[1] : N[0], col = () => cols[Math.random() * cols.length | 0];
      const mk = init => {
        const p = { x: Math.random() * W, y: init ? Math.random() * H : (kind === "dust" ? H + 10 : -10), c: col(), a: Math.random() * 6.28, w: Math.random() * 6.28 };
        if (kind === "petals") Object.assign(p, { r: 4 + Math.random() * 5, vy: .45 + Math.random() * .7, va: (Math.random() - .5) * .05, ws: .01 + Math.random() * .02 });
        if (kind === "snow") Object.assign(p, { r: 1 + Math.random() * 2.4, vy: .25 + Math.random() * .5, ws: .005 + Math.random() * .01, o: .35 + Math.random() * .5 });
        if (kind === "sparkle") Object.assign(p, { r: 1.2 + Math.random() * 2.4, life: Math.random() * 6.28, ls: .02 + Math.random() * .03 });
        if (kind === "rise") Object.assign(p, { y: init ? Math.random() * H : H + 10, r: 3 + Math.random() * 4, vy: -(.25 + Math.random() * .4), va: (Math.random() - .5) * .03, ws: .008 + Math.random() * .015, o: .35 + Math.random() * .45 });
        if (kind === "fall") Object.assign(p, { r: 3.5 + Math.random() * 4, vy: .25 + Math.random() * .35, va: (Math.random() - .5) * .03, ws: .006 + Math.random() * .012, o: .45 + Math.random() * .35 });
        if (kind === "dust") Object.assign(p, { r: .6 + Math.random() * 1.6, vy: -(.15 + Math.random() * .35), ws: .004 + Math.random() * .01, o: .2 + Math.random() * .5 });
        return p;
      };
      const P = Array.from({ length: n }, () => mk(true));
      /* ảnh cánh hoa thật (cfg.sprites) thay cho hình vẽ */
      const SPR = (cfg.sprites || []).map(u => { const im = new Image(); im.src = u; return im; });
      P.forEach((p, i) => { p.img = SPR.length ? SPR[i % SPR.length] : null; });
      let run = true; document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run) raf(f); });
      function f() {
        if (!run) return;
        x.clearRect(0, 0, W, H);
        P.forEach((p, i) => {
          x.save(); x.fillStyle = p.c;
          if (kind === "petals") { p.w += p.ws; p.y += p.vy; p.x += Math.sin(p.w) * .6; p.a += p.va; if (p.y > H + 20) P[i] = mk(false); x.translate(p.x, p.y); x.rotate(p.a); x.beginPath(); x.moveTo(0, -p.r); x.quadraticCurveTo(p.r, 0, 0, p.r); x.quadraticCurveTo(-p.r * .6, 0, 0, -p.r); x.globalAlpha = .85; x.fill(); }
          else if (kind === "snow" || kind === "dust") { p.w += p.ws; p.y += p.vy; p.x += Math.sin(p.w) * .4; if (p.y > H + 10 || p.y < -10) P[i] = mk(false); x.globalAlpha = p.o; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.29); x.fill(); }
          else if (kind === "rise" || kind === "fall") { p.w += p.ws; p.y += p.vy; p.x += Math.sin(p.w) * .5; p.a += p.va; if (p.y < -20 || p.y > H + 20) { const im = p.img; P[i] = mk(false); P[i].img = im; } x.globalAlpha = p.o; x.translate(p.x, p.y); x.rotate(p.a); if (p.img && p.img.complete && p.img.naturalWidth) { const s = p.r * 4.2, k = p.img.naturalHeight / p.img.naturalWidth; x.globalAlpha = Math.min(1, p.o + .35); x.drawImage(p.img, -s / 2, -s * k / 2, s, s * k); } else { x.beginPath(); x.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.29); x.fill(); } }
          else if (kind === "sparkle") { p.life += p.ls; const s = Math.max(0, Math.sin(p.life)); if (p.life > 6.28) { P[i] = mk(true); P[i].life = 0; } x.globalAlpha = s; x.translate(p.x, p.y); x.rotate(.785); const r = p.r * (1 + s); x.fillRect(-r / 6, -r * 2, r / 3, r * 4); x.fillRect(-r * 2, -r / 6, r * 4, r / 3); }
          x.restore();
        });
        raf(f);
      }
      raf(f);
    };

    /* ---------- màn mở thiệp ---------- */
    /* bìa hé ra từ giữa với mép tan mềm, không mờ chồng hai ảnh lên nhau. Máy cũ không hỗ trợ thì mờ dần như trước */
    const HE = !RM && window.CSS && CSS.registerProperty && CSS.supports("mask-image", "radial-gradient(#000,#000)");
    const fadeOut = async cover => {
      if (HE) { cover.classList.add("mo-he"); void cover.offsetWidth; cover.style.setProperty("--mo", "185%"); await wait(1150); return; }
      cover.style.transition = "opacity .7s ease"; cover.style.opacity = "0"; await wait(700);
    };
    /* mờ dần nhẹ: không có cánh hoa hay hiệu ứng thừa */
    TXA.openers.fade = async (cover, done) => { TXA.start(); cover.style.pointerEvents = "none"; if (RM) { cover.style.opacity = "0"; await wait(60); } else await fadeOut(cover); done(); };
    TXA.openers.envelope = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("env-go"); await wait(2150);
      cover.classList.add("env-go2"); await wait(350); await fadeOut(cover); done();
    };
    TXA.openers.gate = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("gate-go"); await wait(620); await fadeOut(cover); done();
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

    /* sổ kraft: dây tuột → bìa lật → phóng vào trang */
    TXA.openers.book = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("bk-untie"); await wait(lite ? 300 : 800);
      cover.classList.add("bk-open"); await wait(lite ? 700 : 1350);
      cover.classList.add("bk-zoom"); await wait(650); TXA.start(); await fadeOut(cover); done();
    };
    /* thiệp lật: ngọc rơi → lật 180° → bước vào */
    TXA.openers.flipcard = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("fc-drop"); await wait(lite ? 200 : 650);
      cover.classList.add("fc-flip"); await wait(lite ? 900 : 1900);
      cover.classList.add("fc-go"); await wait(550); TXA.start(); await fadeOut(cover); done();
    };
    /* cuộn thư: tháo dây → hai trục mở ra, chữ vẽ dần */
    TXA.openers.scroll = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      $$(".sc-draw path,.sc-draw rect", cover).forEach(p => { try { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; } catch (er) {} });
      cover.classList.add("sc-untie"); await wait(lite ? 250 : 550);
      cover.classList.add("sc-open"); await wait(lite ? 1500 : 2900);
      await fadeOut(cover); done();
    };

    /* vé máy bay: xé cuống → vé bay lên, máy bay lướt qua */
    TXA.openers.ticket = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("tk-tear"); await wait(lite ? 400 : 850);
      cover.classList.add("tk-fly"); await wait(lite ? 700 : 1400); await fadeOut(cover); done();
    };
    /* đĩa than: đĩa trượt khỏi bìa và quay → bìa trượt đi, đĩa phóng to */
    TXA.openers.vinyl = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("vn-out"); await wait(lite ? 900 : 1250);
      /* đĩa bay đúng vào mâm đĩa ở đầu thiệp rồi lớp phủ mới tan, không có nhịp tối */
      const mam = document.querySelector(".hero .tx-vinyl"), hop = cover.querySelector(".vn");
      if (mam && hop) {
        let x = 0, y = 0, el = mam; for (; el; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop; }
        let hx = 0, hy = 0; for (el = hop; el && el !== cover; el = el.offsetParent) { hx += el.offsetLeft; hy += el.offsetTop; }
        const cr = cover.getBoundingClientRect();
        cover.style.setProperty("--vx", (x + mam.offsetWidth / 2 - scrollX - cr.left - hx - hop.offsetWidth / 2) + "px");
        cover.style.setProperty("--vy", (y + mam.offsetHeight / 2 - scrollY - cr.top - hy - hop.offsetHeight / 2) + "px");
        cover.style.setProperty("--vs", (mam.offsetWidth / (hop.offsetWidth * .94)).toFixed(3));
      }
      cover.classList.add("vn-go"); await wait(950); TXA.start(); await wait(250); await fadeOut(cover); done();
    };
    /* rèm sân khấu: hai cánh rèm kéo sang hai bên, diềm rèm kéo lên */
    TXA.openers.curtain = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("ct-open"); await wait(1050); await fadeOut(cover); done();
    };

    /* cửa trượt: hai cánh trượt ra hai bên (cánh và dấu sáp do mẫu vẽ: .dr-l/.dr-r) */
    TXA.openers.door = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("dr-open"); await wait(lite ? 500 : 900); TXA.start(); await wait(lite ? 1100 : 2000);
      cover.style.pointerEvents = "none"; await fadeOut(cover); done();
    };

    /* phong bì ngọc (Lan Ngọc): nút mờ đi → nắp lật → thiệp trượt lên → chữ hiện → giữ để đọc → lớp phủ tan mờ */
    TXA.openers["envelope-pearl"] = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      const k = 1;   /* giữ đúng nhịp mẫu (không rút ngắn trên máy yếu) */
      cover.classList.add("lnv-go"); await wait(400 * k);
      cover.classList.add("lnv-flip"); await wait(1000 * k);
      cover.classList.add("lnv-up", "lnv-txt"); await wait(3300 * k);
      TXA.start(); cover.classList.add("lnv-end"); await wait(1200);
      cover.style.pointerEvents = "none"; done();
    };
    /* hoạt cảnh từng lớp: mỗi lớp bìa tự khai báo chuyển động (data-o: x,y,r,rx,ry,s,o,t,d,z) */
    TXA.openers.stage = async (cover, done) => {
      if (RM) { TXA.start(); await fadeOut(cover); return done(); }
      let max = 0;
      $$(".cv-op", cover).forEach(el => {
        let o = {}; try { o = JSON.parse(el.dataset.o || "{}"); } catch (er) {}
        if (!Object.keys(o).length) return;
        const t = +o.t || .9, d = +o.d || 0, ez = o.e === "out" ? "cubic-bezier(.2,.8,.3,1)" : "cubic-bezier(.45,.05,.25,1)";
        max = Math.max(max, t + d);
        el.style.transition = `transform ${t}s ${ez} ${d}s,opacity ${o.to || Math.min(t, .7)}s ease ${o.od != null ? o.od : d}s`;
        const v = (k, f) => o[k] != null ? o[k] : f;
        el.style.transform = `perspective(1100px) translate(${v("x", 0)}px,${v("y", 0)}px) rotateX(${v("rx", 0)}deg) rotateY(${v("ry", 0)}deg) rotate(${v("r", 0)}deg) scale(${v("s", 1)})`;
        el.style.opacity = v("o", 1);
        if (o.z != null) setTimeout(() => { el.closest(".cv-l").style.zIndex = o.z; }, (d + t * .42) * 1000);
      });
      cover.classList.add("st-go");
      await wait(max * 880 + Math.min(450, +cover.dataset.hold || 0)); TXA.start(); cover.style.pointerEvents = "none"; await fadeOut(cover); done();
    };
    /* thẻ nâng lên: mẫu tự định nghĩa .lift-open (thẻ bay lên, phụ kiện tản ra), nền mờ dần lộ thiệp */
    TXA.openers.lift = async (cover, done) => {
      if (RM) { await fadeOut(cover); return done(); }
      cover.classList.add("lift-open"); await wait(lite ? 600 : 1100); TXA.start();
      cover.style.pointerEvents = "none"; await fadeOut(cover); done();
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
      /* cuộn tới đáy: phần tử nằm sát đáy không bao giờ qua ngưỡng 8% nên cho hiện luôn */
      const day = () => { if (io && innerHeight + scrollY >= document.documentElement.scrollHeight - 24) $$(".a-pre").forEach(el => { if (el.getBoundingClientRect().top < innerHeight) { show(el); io.unobserve(el); } }); };
      addEventListener("scroll", day, { passive: true });
      ambientRun(cfg.ambient);
    };
    /* phần tử data-a đã nằm sẵn trên màn bìa (cover) thì cho chạy ngay */
    $$("#cover [data-a]").forEach(el => { if (el.dataset.a === "chars" || el.dataset.a === "words") split(el); });
    if (THUMB) { TXA.start = () => { $$("[data-a]").forEach(el => { if (el.dataset.a === "chars" || el.dataset.a === "words") split(el); }); }; }
  };

  window.TXA_SRC = { css, js: js.toString() };
})();
