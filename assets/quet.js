/* Đón khách ở cửa tiệc: quét mã QR trên thiệp hoặc tìm tên, rồi ghi khách đã tới.
   quet.html?id=MÃ_THIỆP#ma=MÃ_QUÉT (người được nhờ) hoặc quet.html?id=MÃ_THIỆP (chủ thiệp đã đăng nhập).
   Mạng chập chờn vẫn dùng được: danh sách và các lượt chưa gửi giữ trên máy, có mạng thì tự gửi. */
(function () {
  const $ = s => document.getElementById(s), e = U.esc, q = new URLSearchParams(location.search), id = q.get("id") || "", ma = (location.hash.match(/ma=([a-z0-9]{20})/) || [])[1] || "", KHO = "tx-quet-" + id;
  const bo = x => String(x == null ? "" : x).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();
  let D = null, cho = [], dangGui = false, hen = 0, lan = 0, mo = null;
  const goi = (a, o) => API.so(a, id, Object.assign(ma ? { ma } : {}, o));
  const cat = () => { try { localStorage.setItem(KHO, JSON.stringify({ D, cho, at: Date.now() })); } catch (er) {} };
  try { const k = JSON.parse(localStorage.getItem(KHO)); if (k && Date.now() - k.at < 4 * 864e5) { D = k.D; cho = k.cho || []; } else localStorage.removeItem(KHO); } catch (er) {}
  const gio = t => new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }), ban = g => { const t = D.tables.find(x => x.id === g.table); return t ? t.name : ""; };
  /* các lượt chưa gửi được phủ lên danh sách của máy chủ */
  const phu = () => cho.forEach(x => { let g = D.guests.find(y => y.id === x.g); if (!g && x.moi) D.guests.push(g = { id: x.g, ten: x.name, group: "", table: "", max: 0, tl: 0, at: 0, n: 0 }); if (g) { g.n = x.arrived; g.at = x.arrived ? g.at || x.at : 0; } });

  function chan(t, p, nut) { $("lam").hidden = true; const c = $("chan"); c.hidden = false; c.innerHTML = `<p><b>${e(t)}</b></p><p style="margin-top:6px">${e(p)}</p>${nut || ""}`; $("phu").textContent = ""; tatCam(); }
  const loiQuyen = er => { if (er.code === "QUET") chan("Link quét đã hết dùng được", er.message + (cho.length ? ` Còn ${cho.length} lượt trên máy này chưa gửi được.` : "")); else if (er.code === "AUTH" || er.code === "FORBIDDEN") chan("Cần đăng nhập", "Trang này dành cho chủ thiệp. Nếu bạn được nhờ đón khách, hãy xin link quét từ cô dâu chú rể.", `<a class="btn primary" style="margin-top:14px" href="my.html">Đăng nhập</a>`); else return false; return true; };
  async function tai() {
    try { const n = await goi("quetMo"); D = n; phu(); cat(); ve(); lan = 0; }
    catch (er) { if (loiQuyen(er)) return; if (!D) return chan(er.code === undefined ? "Mạng yếu, chưa mở được danh sách" : "Chưa mở được danh sách", er.code === undefined ? "Cần có mạng ở lần mở đầu tiên. Sau đó mất mạng vẫn quét được." : er.message, `<button class="btn primary" type="button" style="margin-top:14px" onclick="location.reload()">Thử lại</button>`); }
    mang();
  }
  function mang() { const m = $("mang"), n = cho.length; m.hidden = !D; m.className = "mang" + (n ? " cho" : ""); m.textContent = n ? `${n} lượt chờ gửi` : "Đã lưu"; }
  async function gui() {
    if (dangGui || !cho.length) return; dangGui = true; clearTimeout(hen); const goiDi = cho.slice(0, 200);
    try { await goi("quetGhi", { items: goiDi }); cho = cho.filter(x => !goiDi.includes(x)); lan = 0; cat(); }
    catch (er) { if (loiQuyen(er)) { dangGui = false; return; } lan++; hen = setTimeout(gui, Math.min(60, 4 * Math.pow(2, lan)) * 1000); }
    dangGui = false; mang(); if (cho.length && !lan) gui();
  }
  addEventListener("online", () => { lan = 0; gui(); }); addEventListener("beforeunload", ev => { if (cho.length) { ev.preventDefault(); ev.returnValue = ""; } });
  function ghi(g, n, ngoai) {
    const at = Date.now(), cu = cho.find(x => x.g === g.id); ngoai = ngoai || !!(cu && cu.moi); cho = cho.filter(x => x !== cu); cho.push(Object.assign({ g: g.id, arrived: n, at: g.at || at }, ngoai ? { moi: 1, name: g.ten } : {}));
    g.at = n ? g.at || at : 0; g.n = n; cat(); ve(); mang(); gui(); if (navigator.vibrate) navigator.vibrate(60);
  }

  /* ---------- vẽ ---------- */
  const dong = g => `<li class="${g.at ? "roi" : ""}"><button type="button" data-g="${g.id}">${e(g.ten)}<small>${e([ban(g) || "Chưa xếp bàn", g.group].filter(Boolean).join(", "))}</small><em>${g.at ? `${gio(g.at)}, ${g.n} người` : g.tl > 0 ? `${g.tl} người` : g.tl < 0 ? "báo không đến" : ""}</em></button></li>`;
  function ve() {
    $("lam").hidden = false; $("ten").textContent = D.ten || "Đón khách"; $("phu").textContent = "Đón khách ở cửa tiệc";
    const v = D.guests.filter(g => g.at).sort((a, b) => b.at - a.at), n = v.reduce((s, g) => s + (g.n || 1), 0), du = D.guests.reduce((s, g) => s + Math.max(g.tl, 0), 0);
    $("dem").innerHTML = `<b>${n}</b><span>người đã tới${du ? `, dự kiến ${du}` : ""}</span>`; $("vao").innerHTML = v.slice(0, 30).map(dong).join(""); timTen();
  }
  function timTen() {
    const w = bo($("tim").value).split(/\s+/).filter(Boolean), k = $("kq"); if (!w.length) return k.innerHTML = "";
    const ds = D.guests.filter(g => w.every(x => (" " + bo(g.ten + " " + g.group)).includes(" " + x))).slice(0, 20); k.innerHTML = ds.length ? `<ul>${ds.map(dong).join("")}</ul>` : `<p style="padding:14px 0;color:var(--soft)">Không có tên này trong danh sách.</p>`;
  }
  $("tim").oninput = timTen;
  $("q").addEventListener("click", ev => { const b = ev.target.closest("[data-g]"); if (b) the(D.guests.find(g => g.id === b.dataset.g)); });
  const dongThe = () => { $("the").hidden = true; $("the").className = "the"; mo = null; };
  function hienThe(h, cls) { const t = $("the"); t.className = "the " + (cls || ""); t.firstElementChild.innerHTML = h; t.hidden = false; const f = t.querySelector(".primary") || t.querySelector("button"); f && f.focus({ preventScroll: true }); t.querySelectorAll("[data-dong]").forEach(b => b.onclick = dongThe); return t; }
  function the(g) {
    mo = g; let n = g.n || (g.tl > 0 ? g.tl : g.max || 1); const roi = !!g.at;
    const t = hienThe(`${roi ? `<p class="nh">Đã check-in lúc ${gio(g.at)}, ${g.n} người</p>` : g.tl < 0 ? `<p class="nh">Khách từng báo không đến</p>` : ""}<h2>${e(g.ten)}</h2><div class="ban">${e(ban(g) || "Chưa xếp bàn")}</div><p>${e([g.group, g.tl > 0 ? `báo đến ${g.tl} người` : g.max ? `mời ${g.max} người` : ""].filter(Boolean).join(", "))}</p>
      <div class="sn"><button type="button" data-n="-1" aria-label="Bớt một người">−</button><b aria-live="polite">${n}</b><button type="button" data-n="1" aria-label="Thêm một người">+</button><span>người tới</span></div>
      <div class="nutc"><button class="btn" type="button" data-dong>Đóng</button><button class="btn primary" type="button" id="xn">${roi ? "Sửa số người" : "Xác nhận đã tới"}</button></div>${roi ? `<p style="margin-top:14px"><button class="btn sm danger" type="button" id="bo">Bỏ check-in</button></p>` : ""}`, roi || g.tl < 0 ? "canh" : "");
    t.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { n = Math.max(1, Math.min(50, n + +b.dataset.n)); t.querySelector(".sn b").textContent = n; });
    t.querySelector("#xn").onclick = () => { ghi(g, n); dongThe(); $("tim").value = ""; timTen(); U.toast(`${g.ten} đã tới${ban(g) ? ", " + ban(g) : ""}`); };
    const x = t.querySelector("#bo"); if (x) x.onclick = () => { ghi(g, 0); dongThe(); };
  }
  $("ngoai").onclick = () => {
    const t = hienThe(`<h2>Khách ngoài danh sách</h2><label class="field"><span>Tên khách</span><input id="nt" maxlength="60" autocomplete="off"></label><label class="field"><span>Số người</span><input id="nn" type="number" inputmode="numeric" min="1" max="50" value="1"></label><div class="nutc"><button class="btn" type="button" data-dong>Đóng</button><button class="btn primary" type="button" id="xn">Ghi đã tới</button></div>`); mo = 1; t.querySelector("#nt").focus();
    t.querySelector("#xn").onclick = () => { const ten = t.querySelector("#nt").value.trim(); if (!ten) return t.querySelector("#nt").focus(); const A = "abcdefghjkmnpqrstuvwxyz23456789", g = { id: Array.from(crypto.getRandomValues(new Uint8Array(10)), x => A[x % A.length]).join(""), ten, group: "", table: "", max: 0, tl: 0, at: 0, n: 0 }; D.guests.push(g); ghi(g, Math.max(1, Math.min(50, parseInt(t.querySelector("#nn").value, 10) || 1)), true); dongThe(); U.toast("Đã ghi " + ten); };
  };

  /* ---------- máy ảnh ---------- */
  let luong = null, doc = "", docLuc = 0, chay = 0, may = null, khoa = null; const v = $("v"), c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  function tatCam() { clearTimeout(chay); if (luong) luong.getTracks().forEach(t => t.stop()); luong = null; $("cam").classList.add("tat"); $("bao").hidden = false; if (khoa) { khoa.release().catch(() => {}); khoa = null; } }
  async function batCam() {
    const b = $("bat"), t = $("baot"); b.disabled = true;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("khong");
      luong = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false });
      v.srcObject = luong; await v.play(); $("cam").classList.remove("tat"); $("bao").hidden = true;
      if (!may) { if ("BarcodeDetector" in window && (await BarcodeDetector.getSupportedFormats().catch(() => [])).includes("qr_code")) { const bd = new BarcodeDetector({ formats: ["qr_code"] }); may = async () => { const r = await bd.detect(v); return r[0] && r[0].rawValue; }; } else { if (!window.jsQR) await new Promise((ok, k) => { const s = document.createElement("script"); s.src = "assets/vendor/jsqr.js?v=1"; s.onload = ok; s.onerror = k; document.head.appendChild(s); }); may = async () => { const k = Math.min(1, 720 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); const r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: "dontInvert" }); return r && r.data; }; } }
      if (navigator.wakeLock) navigator.wakeLock.request("screen").then(k => khoa = k, () => {});
      quet();
    } catch (er) { tatCam(); t.textContent = er.name === "NotAllowedError" ? "Bạn chưa cho phép dùng máy ảnh. Mở cài đặt trình duyệt, cho phép máy ảnh với trang này rồi bấm lại. Trong lúc đó vẫn tìm được theo tên." : "Máy này chưa mở được máy ảnh. Bạn tìm khách theo tên ở ô bên dưới nhé."; b.textContent = "Thử lại"; }
    b.disabled = false;
  }
  async function quet() { if (!luong) return; try { if (v.readyState >= 2) { /* mã vẫn nằm trong khung thì không đọc lại; rời khung 3 giây mới tính là lượt mới */
      const s = await may(), lau = Date.now() - docLuc > 3000, moi = s && (s !== doc || lau); if (s) { doc = s; docLuc = Date.now(); } if (moi && !mo && document.activeElement !== $("tim")) nhan(s);  } } catch (er) {} chay = setTimeout(quet, 130); }
  function nhan(s) {
    let g = "", t = ""; try { const u = new URL(s), p = u.searchParams; g = p.get("g") || ""; t = p.get("id") || ""; } catch (er) {}
    const bao = (h, p) => { mo = 1; if (navigator.vibrate) navigator.vibrate([80, 60, 80]); hienThe(`<h2>${h}</h2><p>${p}</p><div class="nutc"><button class="btn primary" type="button" data-dong>Quét tiếp</button></div>`, "loi"); };
    if (!t) return bao("Mã này không phải thiệp mời", "Khách mở thiệp trên điện thoại rồi đưa đúng mã QR, hoặc bạn tìm theo tên.");
    if (t !== id) return bao("Mã của đám cưới khác", "Mã đúng là thiệp mời nhưng không phải của tiệc này.");
    const k = D.guests.find(y => y.id === g); if (!k) return bao(g ? "Khách không còn trong danh sách" : "Mã chung, không có tên khách", "Hỏi tên rồi tìm ở ô bên dưới nhé.");
    if (navigator.vibrate) navigator.vibrate(40); the(k);
  }
  $("bat").onclick = batCam;
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (luong) tatCam(); } else if (D) { gui(); tai(); } });
  window.TXQ = { nhan };   // cho bài kiểm thử

  if (!id) return chan("Link chưa đúng", "Hãy mở lại link quét mà cô dâu chú rể gửi cho bạn.");
  if (!ma && !API.session()) return loiQuyen({ code: "AUTH" });
  if (D) { phu(); ve(); mang(); }
  tai().then(gui); setInterval(() => { if (!document.hidden && !$("lam").hidden && !mo && !cho.length) tai(); }, 45000);
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("quet-sw.js", { scope: "quet.html" }).catch(() => {});
})();
