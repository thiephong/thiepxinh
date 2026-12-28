/* Phần dùng chung cho các trang quản lý: thanh trên, đăng nhập, hộp thoại, thanh toán, thiệp thu nhỏ */
(function () {
  const A = window.APP, e = U.esc;
  const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 12h32v21H4z" fill="#fffefa" stroke="#535f2e" stroke-width="1.6"/><path d="M4 12l16 12 16-12" fill="#ebedda" stroke="#535f2e" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="23.5" r="4.6" fill="#535f2e"/><path d="M20 26s-2.6-1.6-2.6-3.3a1.3 1.3 0 0 1 2.6-.5 1.3 1.3 0 0 1 2.6.5c0 1.700-2.600 3.300-2.600 3.300z" fill="#fffefa"/></svg>`;
  const THUMB_V = 12;   /* tăng số này mỗi khi chụp lại ảnh bìa */
  window.App = {
    LOGO,
    header(active) {
      document.title = document.title.replace("{BRAND}", A.BRAND);
      const top = document.createElement("header");
      top.className = "top";
      top.innerHTML = `${API.demo ? `<div class="demo-bar">Đang chạy chế độ demo: dữ liệu chỉ lưu trên trình duyệt này. Điền API_URL trong assets/config.js để chạy thật.</div>` : ""}
      <div class="wrap"><a class="logo" href="index.html">${LOGO}<span>${e(A.BRAND)}</span></a>
      <nav><a class="lnk" href="index.html#tatca">Mẫu thiệp</a><a class="lnk" href="my.html">Thiệp của tôi</a><a class="lnk" href="bang-gia.html">Bảng giá</a><span id="who"></span></nav></div>`;
      document.body.prepend(top);
      const tab = document.createElement("nav");
      tab.className = "tabbar";
      tab.innerHTML = `<a href="index.html#tatca" class="${active === "mau" ? "on" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>Mẫu thiệp</a><a href="my.html" class="${active === "my" ? "on" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>Thiệp của tôi</a><a href="bang-gia.html" class="${active === "gia" ? "on" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12.500 3.500H20.500V11.500L11.500 20.500L3.500 12.500Z"/><circle cx="16" cy="8" r="1.300"/></svg>Bảng giá</a>`;
      document.body.appendChild(tab);
      document.body.classList.add("has-tab");
      App.drawWho();
      API.cauHinh();
    },
    drawWho() {
      const w = document.getElementById("who"); if (!w) return;
      const s = API.session();
      if (s) {
        w.className = "user";
        w.innerHTML = `${s.picture ? `<img src="${e(s.picture)}" alt="">` : ""}<button class="btn sm" type="button" id="logout">Đăng xuất</button>`;
        document.getElementById("logout").onclick = () => API.logout();
      } else {
        w.className = "";
        mountLogin(w, () => location.reload());
      }
    },
    /* yêu cầu đăng nhập trước khi làm tiếp */
    needLogin(msg) {
      return new Promise(res => {
        if (API.session()) return res(API.session());
        const d = App.dialog(`<h3>Đăng nhập</h3><p style="margin-top:8px;color:var(--soft)">${e(msg || "Đăng nhập để lưu thiệp và quản lý danh sách khách mời.")}</p><div id="lg" style="margin-top:18px;display:flex;justify-content:center"></div>`);
        mountLogin(d.querySelector("#lg"), s => { App.close(d); App.drawWho(); res(s); });
      });
    },
    dialog(html, onClose) {
      const d = document.createElement("div");
      d.className = "dlg";
      d.innerHTML = `<div class="box" role="dialog" aria-modal="true"><button class="x" type="button" aria-label="Đóng">×</button>${html}</div>`;
      document.body.appendChild(d);
      requestAnimationFrame(() => d.classList.add("show"));
      d.addEventListener("click", ev => { if (ev.target === d || ev.target.closest(".x,[data-close]")) { App.close(d); onClose && onClose(); } });
      d._key = ev => { if (ev.key === "Escape") { App.close(d); onClose && onClose(); } };
      addEventListener("keydown", d._key);
      setTimeout(() => { const f = d.querySelector("input,button:not(.x)"); f && f.focus(); }, 80);
      return d;
    },
    close(d) { d.classList.remove("show"); removeEventListener("keydown", d._key); setTimeout(() => d.remove(), 300); },
    copy(text, btn) {
      navigator.clipboard.writeText(text).then(() => { U.toast("Đã sao chép"); }, () => { U.toast("Hãy chọn và sao chép thủ công"); });
    },
    status(c) {
      if (c.an) return `<span class="pill bad">Đang tạm ẩn</span>`;
      if (c.status === "paid") return c.active === false ? `<span class="pill bad">Hết hạn 12 tháng</span>` : `<span class="pill ok">Đã kích hoạt</span>`;
      const left = c.trialEnd - Date.now();
      if (left > 0) { const h = Math.ceil(left / 3600e3); return `<span class="pill warn">Dùng thử còn ${h > 24 ? Math.ceil(h / 24) + " ngày" : h + " giờ"}</span>`; }
      return `<span class="pill bad">Hết hạn dùng thử</span>`;
    },
    /* link riêng theo mã khách trong sổ */
    linkMa(id, ma) { return new URL("t.html?id=" + encodeURIComponent(id) + "&g=" + ma, location.href).href; },
    link(id, guest) { return new URL("t.html?id=" + encodeURIComponent(id) + (guest ? "&k=" + encodeURIComponent(guest) : ""), location.href).href; },
    /* hạng mẫu và giá: danh sách mẫu Cao cấp nằm trong config.js */
    premium: tid => (A.PREMIUM || []).includes(tid),
    price: tid => App.premium(tid) ? A.PRICE_PREMIUM : A.PRICE,
    tierName: tid => App.premium(tid) ? "Cao cấp" : "Tiêu chuẩn",
    /* thiệp đã kích hoạt hạng Tiêu chuẩn muốn dùng mẫu Cao cấp thì phải nâng hạng (thiệp kích hoạt trước khi có hạng: paidTier trống, dùng mẫu nào cũng được) */
    needUpgrade: (c, tid) => !!c && c.status === "paid" && c.paidTier === "standard" && App.premium(tid),
    /* bản dùng thử có tối đa bao nhiêu: "20 khách và 5 ảnh", trống nếu không giới hạn */
    hanThu: () => [A.THU_KHACH && A.THU_KHACH + " khách mời", A.THU_ANH && A.THU_ANH + " ảnh"].filter(Boolean).join(" và "),
    /* vượt giới hạn dùng thử: nói rõ và đưa thẳng nút kích hoạt. c = thiệp {id, template}, chưa có thì chỉ báo */
    hetHan(p, c, onDone) {
      const d = App.dialog(`<h3>Đã hết phần dùng thử</h3><p style="margin-top:8px">${e(p)}</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">${c && c.id ? `<button class="btn primary" type="button" id="kh">Kích hoạt ${U.money(App.price(c.template))}</button>` : ""}<button class="btn" type="button" data-close>Để sau</button></div>`), b = d.querySelector("#kh");
      if (b) b.onclick = () => { App.close(d); App.pay(c, onDone); };
    },
    /* hộp thoại kích hoạt / nâng hạng: hiện QR chuyển khoản đúng số tiền và nội dung. c = thiệp {id, template} */
    async pay(c, onDone, upTo) {
      await Promise.race([API.cauHinh(), new Promise(r => setTimeout(r, 4000))]);   /* giá trên mã QR phải là giá mới nhất */
      const id = c.id, B = A.BANK, tid = upTo || c.template, giaHan = !upTo && c.status === "paid", info = (upTo ? "NANG " : "TX ") + id, sum = upTo ? A.PRICE_PREMIUM - A.PRICE : c.paidTier === "premium" ? A.PRICE_PREMIUM : App.price(tid);
      const name = (TX.info(tid) || { name: tid }).name;
      const qr = `https://img.vietqr.io/image/${B.bin}-${B.account}-compact2.png?amount=${sum}&addInfo=${encodeURIComponent(info)}&accountName=${encodeURIComponent(B.name)}`;
      const d = App.dialog(`<h3>${upTo ? "Nâng lên hạng Cao cấp" : giaHan ? "Gia hạn thiệp" : "Kích hoạt thiệp"}</h3>
        <p style="margin-top:6px;color:var(--soft)">${upTo ? `Mẫu ${e(name)} thuộc hạng Cao cấp. Bạn chỉ trả thêm phần chênh lệch, sau đó dùng được mọi mẫu.` : `Mẫu ${e(name)} · hạng ${App.tierName(tid)}. ${e(A.PRICE_NOTE)}.`}</p>
        <div class="pay"><img src="${qr}" alt="Mã QR chuyển khoản ${U.money(sum)}"><div>
          <p style="font:700 28px var(--display);color:var(--brand)">${U.money(sum)}</p>
          <p>Ngân hàng: <b>${e(B.code === "VCB" ? "Vietcombank" : B.code)}</b></p><p>Chủ tài khoản: <b>${e(B.name)}</b></p></div></div>
        ${[["Số tài khoản", B.account], ["Nội dung chuyển khoản", info], ["Số tiền", String(sum)]].map(x => `<div class="chep"><div><small>${x[0]}</small><b>${e(x[1])}</b></div><button class="btn sm" type="button" data-chep="${e(x[1])}" aria-label="Sao chép ${x[0].toLowerCase()}">Sao chép</button></div>`).join("")}
        <p class="cam">Dùng app ngân hàng ngay trên điện thoại này: chạm giữ mã để lưu ảnh rồi chọn ảnh đó trong mục quét mã, hoặc sao chép từng dòng ở trên.</p>
        <p style="margin-top:14px" id="payP">${API.demo ? "" : "Chuyển xong thì bấm nút dưới đây để chúng tôi kiểm tra. "}Muốn nhanh hơn, nhắn Zalo <b>${e(A.ZALO)}</b> kèm mã thiệp <b>${e(id)}</b>.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">${API.demo ? "" : `<button class="btn primary" type="button" id="daChuyen">Tôi đã chuyển khoản</button>`}<a class="btn" href="https://zalo.me/${e(A.ZALO)}" target="_blank" rel="noopener">Nhắn Zalo</a>${API.demo ? `<button class="btn ghost" type="button" id="fake">Giả lập đã kích hoạt (demo)</button>` : ""}</div>`);
      d.querySelectorAll("[data-chep]").forEach(b => b.onclick = () => App.copy(b.dataset.chep));
      const dc = d.querySelector("#daChuyen");
      if (dc) dc.onclick = async () => {
        dc.disabled = true; dc.textContent = "Đang báo…";
        try { await API.payReport(id, sum); dc.remove(); d.querySelector("#payP").innerHTML = `<b>Đã ghi nhận.</b> Chúng tôi kiểm tra tài khoản rồi ${upTo ? "nâng hạng" : giaHan ? "gia hạn" : "kích hoạt"}. Mục Thiệp của tôi sẽ hiện trạng thái mới. Cần gấp thì nhắn Zalo <b>${e(A.ZALO)}</b>.`; onDone && onDone(); }
        catch (er) { dc.disabled = false; dc.textContent = "Tôi đã chuyển khoản"; U.toast(er.code === undefined ? "Mạng yếu, chưa báo được. Bạn thử lại nhé." : er.message); }
      };
      const f = d.querySelector("#fake");
      if (f) f.onclick = async () => { await API.demoActivate(id, upTo); App.close(d); U.toast("Đã kích hoạt (demo)"); onDone && onDone(); };
    },
    /* Hình thiệp thu nhỏ. Dữ liệu mẫu thì dùng ảnh chụp sẵn assets/thumb (tạo bằng tools/chup-anh-bia.py);
       có dữ liệu riêng (thiệp của khách) hoặc chưa có ảnh thì chạy thiệp thật trong iframe, CHỈ khi khung gần màn hình.
       Không đặt nhiều iframe cùng lúc: mỗi thiệp tốn hàng chục MB ảnh, Safari trên iPhone sẽ sập trang. */
    mini(el, tid, data, opts) {
      const name = "Xem trước mẫu " + (TX.info(tid) || { name: "" }).name;
      if (data) return App.miniLive(el, tid, data, opts, name);
      el.dataset.tid = tid;
      const im = new Image();
      im.alt = name; im.loading = "lazy"; im.decoding = "async"; im.draggable = false; im.width = 560; im.height = 862;
      im.onerror = () => { im.remove(); App.miniLive(el, tid, data, opts, name); };
      el.appendChild(im);
      im.src = `assets/thumb/${encodeURIComponent(tid)}-${opts && opts.cover ? "c" : "p"}.webp?v=${THUMB_V}`;
    },
    /* Chờ khung thiệp đủ để hiện: trang đã dựng và ảnh của phần bìa đã tải. Không chờ mọi ảnh bên dưới (sự kiện load), vì mạng chậm sẽ mất nhiều giây */
    hienDuoc(f, toiDa = 5000) {
      const t0 = performance.now();
      return new Promise(ok => (function xem() {
        let d = null; try { d = f.contentDocument; } catch (er) {}
        const co = d && d.URL === "about:srcdoc" && d.readyState !== "loading" && d.body, c = co && d.getElementById("cover");
        const anh = co ? [...(c || d.body).querySelectorAll("img")].filter(i => i.getAttribute("src") && i.loading !== "lazy") : [];
        if ((co && anh.every(i => i.complete)) || !f.isConnected || performance.now() - t0 > toiDa) ok(); else setTimeout(xem, 80);
      })());
    },
    /* Máy tính: để chuột lên thiệp thì thiệp tự mở rồi tự cuộn ngay trong khung, rời chuột thì về ảnh bìa.
       Điện thoại, máy tính bảng: ngừng cuộn thì các thiệp đang hiện rõ lần lượt tự chạy, mỗi thiệp vài giây.
       Mỗi lúc chỉ chạy MỘT thiệp, không tiếng. Máy nào từng sập khi đang chạy thì lần sau tự tắt (khoá tx_phat). */
    hoverPlay(root, itemSel) {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const chuot = matchMedia("(hover:hover) and (pointer:fine)").matches;
      const kho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (er) {} return null; };
      if (!chuot) { if (kho("tx_phat") === "chay") kho("tx_phat", "tat"); if (kho("tx_phat") === "tat" || (navigator.connection && navigator.connection.saveData)) return; }
      let cur = null, run = null;
      const stop = () => {
        if (!run) return; const r = run; run = null; r.off = true; clearTimeout(r.t); cancelAnimationFrame(r.raf); r.el.classList.remove("wait");
        if (!chuot) kho("tx_phat", null);
        if (r.f) { r.f.classList.remove("on"); setTimeout(() => { r.f.remove(); if (!run || run.el !== r.el) r.el.classList.remove("phat"); }, 260); }
      };
      const play = (item, xong) => {
        const el = item.querySelector(".mini[data-tid]"); if (!el) return;
        const r = run = { el, off: false, f: null, t: 0, raf: 0 };
        const wait = ms => new Promise(ok => { r.t = setTimeout(ok, ms); });
        r.t = setTimeout(async () => {
          el.classList.add("wait");
          try { await TX.load(el.dataset.tid); } catch (er) { el.classList.remove("wait"); return; }
          if (r.off) return; if (!chuot) kho("tx_phat", "chay");
          const f = r.f = document.createElement("iframe"), k = el.clientWidth / 390;
          f.className = "hv"; f.title = "Thiệp đang chạy thử"; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
          f.style.transform = `scale(${k})`; f.style.height = Math.ceil(el.clientHeight / k) + "px";
          f.srcdoc = TX.doc(el.dataset.tid, null, { mode: "preview", cover: true, silent: true }).replace("</head>", "<style>html{scrollbar-width:none;scroll-behavior:auto!important}::-webkit-scrollbar{display:none}.tx-bar,.music,.tx-play,.tx-toast{display:none!important}</style></head>");
          el.appendChild(f);
          await App.hienDuoc(f); if (r.off) return;
          const w = f.contentWindow, d = f.contentDocument;
          try { await Promise.race([d.fonts.ready, wait(1200)]); } catch (er) {}
          if (r.off) return;
          el.classList.remove("wait"); el.classList.add("phat"); f.classList.add("on");
          await wait(650); if (r.off) return;
          const b = d.getElementById("open"); if (b) b.click();
          /* chờ màn mở chạy xong (bìa biến mất) rồi mới cuộn */
          for (let i = 0; i < 60 && !r.off; i++) { const c = d.getElementById("cover"); if (!d.body.classList.contains("locked") && (!c || c.classList.contains("gone"))) break; await wait(150); }
          await wait(900); if (r.off) return;
          let y = 0, last = performance.now(), v = 0; const t0 = last;
          const go = now => {
            if (r.off || !f.isConnected) return;
            const dt = Math.min(60, now - last) / 1000; last = now; v = Math.min(150, v + 140 * dt); y += v * dt;
            w.scrollTo(0, y);
            if (xong && now - t0 > 7000) { stop(); xong(); return; }
            if (y < d.documentElement.scrollHeight - w.innerHeight) r.raf = requestAnimationFrame(go);
          };
          r.raf = requestAnimationFrame(go);
        }, 220);
      };
      if (!chuot) {
        let hen = 0, hang = [];
        const thoi = () => { clearTimeout(hen); hang = []; stop(); };
        const tiep = () => { const it = hang.shift(); if (it && it.isConnected && !document.hidden && !document.querySelector(".dlg")) play(it, () => { hen = setTimeout(tiep, 700); }); };
        const chon = () => {
          /* vùng nhìn thấy thật: trừ thanh trên và thanh dưới. Lấy mọi thiệp hiện rõ từ 60% trở lên, hàng gần giữa chạy trước */
          const W = innerWidth, tren = 76, duoi = innerHeight - 64, giua = (tren + duoi) / 2;
          hang = [...root.querySelectorAll(itemSel)].map(it => { const m = it.querySelector(".mini[data-tid]"); if (!m) return null; const r = m.getBoundingClientRect(); return { it, r, xa: Math.round(Math.abs((r.top + r.bottom) / 2 - giua) / 60) }; })
            .filter(x => x && x.r.width && x.r.left > -W * .08 && x.r.right < W * 1.08 && Math.min(x.r.bottom, duoi) - Math.max(x.r.top, tren) >= x.r.height * .6)
            .sort((p, q) => p.xa - q.xa || p.r.left - q.r.left).map(x => x.it).slice(0, 4);
          tiep();
        };
        const doi = () => { thoi(); hen = setTimeout(chon, 400); };
        addEventListener("scroll", doi, { passive: true, capture: true });
        addEventListener("touchstart", thoi, { passive: true }); addEventListener("touchend", doi, { passive: true });
        addEventListener("pagehide", thoi); document.addEventListener("visibilitychange", () => document.hidden ? thoi() : doi());
        doi(); return;
      }
      root.addEventListener("pointerover", ev => {
        if (ev.pointerType !== "mouse") return;
        const it = ev.target.closest(itemSel); if (it === cur) return;
        cur = it; stop(); if (it && !ev.buttons) play(it);
      });
      root.addEventListener("pointerdown", stop);
      document.documentElement.addEventListener("pointerleave", () => { cur = null; stop(); });
      document.addEventListener("visibilitychange", () => { if (document.hidden) { cur = null; stop(); } });
    },
    miniLive(el, tid, data, opts, name) {
      let f = null;
      const fit = () => { if (!f) return; const k = el.clientWidth / 390; if (!k) return; f.style.transform = `scale(${k})`; if (el.clientHeight) f.style.height = Math.ceil(el.clientHeight / k) + "px"; };
      new ResizeObserver(fit).observe(el);
      new IntersectionObserver(es => {
        const on = es[es.length - 1].isIntersecting;
        if (on && !f) {
          const g = f = document.createElement("iframe"); f.title = name; f.setAttribute("tabindex", "-1"); el.appendChild(f); fit();
          TX.load(tid).then(() => { if (f === g) f.srcdoc = TX.doc(tid, data, Object.assign({ mode: "thumb" }, opts)).replace("</head>", "<style>html{scrollbar-width:none}::-webkit-scrollbar{display:none}</style></head>"); }, () => {});
        } else if (!on && f) { f.remove(); f = null; }
      }, { rootMargin: "150px" }).observe(el);
    }
  };
})();
