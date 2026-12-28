/* Sổ khách mời: tab Bàn tiệc và tab Check-in. Dùng chung dữ liệu với assets/khach.js qua K */
window.TX_BAN = function (K) {
  const { e, id, bo, ten, tt } = K, S = () => K.S(), ban = () => S().tables, $ = s => K.than().querySelector(s);
  /* một khách chiếm mấy ghế: đã trả lời thì theo câu trả lời, chưa thì theo số người mời */
  const ghe = g => g.arrived ? g.arrived : tt(g) === "ko" ? 0 : g.rsvp ? K.soN(g.rsvp) : g.max || 1;
  const o = t => S().guests.filter(g => g.table === t), chua = () => { const co = new Set(ban().map(t => t.id)); return S().guests.filter(g => !co.has(g.table) && tt(g) !== "ko"); }, tong = gs => gs.reduce((s, g) => s + ghe(g), 0);
  let tim = "";

  /* ghi lên máy chủ sau, hiện ngay; lỗi thì trả lại như cũ */
  async function xep(gs, t) {
    const cu = gs.map(g => [g, g.table]); gs.forEach(g => g.table = t); ve();
    try { await K_api("seat", { items: gs.map(g => ({ id: g.id, table: t })) }); } catch (er) { cu.forEach(([g, x]) => g.table = x); K.baoLoi(er); ve(); }
  }
  const K_api = (a, x) => API.so(a, id, x), ve = () => { if (K.dangXem() === "b" && K.than()) veBan(); };
  const hinh = (n, co) => { const m = Math.min(n, 30); return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="17" fill="#f0e8d8" stroke="#cdb27c"/>${Array.from({ length: m }, (_, i) => { const a = i / m * 2 * Math.PI - Math.PI / 2, c = co / n * m > i; return `<circle cx="${(32 + 26 * Math.cos(a)).toFixed(1)}" cy="${(32 + 26 * Math.sin(a)).toFixed(1)}" r="${m > 18 ? 2.2 : 3.2}" fill="${c ? (co > n ? "#a5301f" : "#5f7a33") : "#fffefa"}" stroke="${c ? "none" : "#b9ad90"}"/>`; }).join("")}</svg>`; };
  const nut = g => `<button type="button" class="ng${tt(g) === "ko" ? " ko" : ""}" draggable="true" data-g="${g.id}"><span>${e(ten(g))}</span><small>${tt(g) === "ko" ? "không đến" : ghe(g) + " người"}</small></button>`;

  function veBan() {
    const T = ban(), C = chua(), than = K.than();
    if (!S().guests.length) { than.innerHTML = `<div class="trong"><h2>Thêm khách trước đã</h2><p>Có danh sách khách rồi mới xếp bàn được. Mở tab Khách mời để thêm hoặc nhập từ Excel.</p></div>`; return; }
    if (!T.length) { than.innerHTML = `<div class="trong"><h2>Chưa có bàn nào</h2><p>Tạo sẵn các bàn, rồi kéo khách vào hoặc để máy xếp thử theo nhóm.</p><button class="btn primary" type="button" data-b="them">Tạo bàn</button></div>`; than.onclick = bam; return; }
    const ghs = T.reduce((s, t) => s + t.seats, 0), da = tong(S().guests.filter(g => T.some(t => t.id === g.table))), w = bo(tim).split(/\s+/).filter(Boolean), L = C.filter(g => w.every(x => (" " + bo(ten(g) + " " + g.group)).includes(" " + x))), y = than.querySelector(".dsc") ? than.querySelector(".dsc").scrollTop : 0;
    than.innerHTML = `<p class="cap" style="margin-top:18px" role="status">${T.length} bàn, ${ghs} ghế. Đã xếp ${da} người, còn ${tong(C)} người chưa có bàn.</p>
      <div class="lam"><button class="btn primary" type="button" data-b="them">Thêm bàn</button><div class="phu">${C.length ? `<button class="btn" type="button" data-b="tu">Xếp thử theo nhóm</button>` : ""}<button class="btn" type="button" data-b="in">In danh sách bàn</button></div></div>
      <div class="bt"><section class="cx" data-t=""><h2>Chưa xếp bàn (${C.length})</h2>${C.length > 8 ? `<input type="search" id="btim" placeholder="Tìm khách" aria-label="Tìm khách chưa xếp bàn" value="${e(tim)}">` : ""}<div class="dsc" style="margin-top:8px">${L.slice(0, 200).map(nut).join("") || `<p class="dem2">${C.length ? "Không tìm thấy." : "Mọi khách đều đã có bàn."}</p>`}${L.length > 200 ? `<p class="dem2" style="margin-top:8px">Còn ${L.length - 200} khách, gõ tên để tìm.</p>` : ""}</div></section>
      <div class="luoib">${T.map(t => { const gs = o(t.id), n = tong(gs); return `<section class="banh" data-t="${t.id}" aria-label="${e(t.name)}"><div class="dau">${hinh(t.seats, n)}<button type="button" data-b="sua" aria-label="Sửa ${e(t.name)}"><h3>${e(t.name)}</h3><span class="sl${n > t.seats ? " qua" : ""}">${n > t.seats ? `Quá ${n - t.seats} người (${n}/${t.seats})` : `${n}/${t.seats} ghế`}</span></button></div>${gs.map(nut).join("")}<button class="btn sm" type="button" data-b="xep">Xếp khách vào bàn</button></section>`; }).join("")}</div></div>`;
    if (y) than.querySelector(".dsc").scrollTop = y;
    than.onclick = bam; keo(than);
    const i = $("#btim"); if (i) i.oninput = () => { tim = i.value; const v = i.selectionStart; veBan(); const n = $("#btim"); if (n) { n.focus(); n.setSelectionRange(v, v); } };
  }
  function keo(than) {
    let g = null; const vung = ev => ev.target.closest("[data-t]");
    than.ondragstart = ev => { const b = ev.target.closest("[data-g]"); if (!b) return; g = S().guests.find(x => x.id === b.dataset.g); ev.dataTransfer.setData("text/plain", ten(g)); ev.dataTransfer.effectAllowed = "move"; b.classList.add("keo"); };
    than.ondragover = ev => { const v = vung(ev); if (!g || !v) return; ev.preventDefault(); than.querySelectorAll(".tren").forEach(x => x !== v && x.classList.remove("tren")); if (v.dataset.t) v.classList.add("tren"); };
    than.ondrop = ev => { const v = vung(ev); if (!g || !v) return; ev.preventDefault(); const x = g; g = null; if (x.table !== v.dataset.t) xep([x], v.dataset.t); };
    than.ondragend = () => { g = null; than.querySelectorAll(".tren,.keo").forEach(x => x.classList.remove("tren", "keo")); };
  }
  function bam(ev) {
    const k = ev.target.closest("[data-g]"), b = ev.target.closest("[data-b]"), t = ev.target.closest("[data-t]");
    if (k) return chuyen(S().guests.find(x => x.id === k.dataset.g));
    if (b) ({ them: themBan, tu: xepThu, in: inBan, sua: () => suaBan(ban().find(x => x.id === t.dataset.t)), xep: () => xepVao(ban().find(x => x.id === t.dataset.t)) })[b.dataset.b]();
  }
  function chuyen(g) {
    const d = App.dialog(`<h3>${e(ten(g))}</h3><p class="dem2" style="margin-top:4px">${tt(g) === "ko" ? "Khách báo không đến." : ghe(g) + " người" + (g.group ? ", " + e(g.group) : "")}</p><div class="chonk">${ban().map(t => { const n = tong(o(t.id)); return `<button type="button" class="ng" data-x="${t.id}"${g.table === t.id ? " disabled" : ""}><span>${e(t.name)}</span><small>${g.table === t.id ? "đang ngồi" : `còn ${Math.max(0, t.seats - n)} ghế`}</small></button>`; }).join("")}</div>${g.table ? `<div class="cuoid"><button class="btn" type="button" data-x="">Bỏ khỏi bàn</button></div>` : ""}`);
    d.addEventListener("click", ev => { const b = ev.target.closest("[data-x]"); if (!b) return; App.close(d); xep([g], b.dataset.x); });
  }
  function xepVao(t) {
    const d = App.dialog(`<h3>Xếp khách vào ${e(t.name)}</h3><p class="dem2" id="xs" style="margin-top:4px" role="status"></p><input type="search" id="xt" placeholder="Tìm tên hoặc nhóm" aria-label="Tìm khách" style="width:100%;height:46px;margin-top:12px;padding:0 14px;border:1px solid var(--line);border-radius:3px;font:16px var(--sans)"><div class="chonk"></div><div class="cuoid"><button class="btn primary" type="button" id="ok">Xếp vào bàn</button></div>`), chon = new Set(), H = d.querySelector(".chonk");
    const so = () => { const n = tong(o(t.id)) + tong(S().guests.filter(g => chon.has(g.id))); d.querySelector("#xs").innerHTML = n > t.seats ? `<b style="color:var(--bad)">Quá ${n - t.seats} người so với ${t.seats} ghế</b>` : `${n}/${t.seats} ghế`; };
    const veX = () => { const w = bo(d.querySelector("#xt").value).split(/\s+/).filter(Boolean); H.innerHTML = chua().filter(g => w.every(x => (" " + bo(ten(g) + " " + g.group)).includes(" " + x))).slice(0, 200).map(g => `<label><input type="checkbox" value="${g.id}"${chon.has(g.id) ? " checked" : ""}><span>${e(ten(g))}${g.group ? `<br><small>${e(g.group)}</small>` : ""}</span><small>${ghe(g)} người</small></label>`).join("") || `<p class="dem2" style="padding:14px 0">Không còn khách nào chưa xếp.</p>`; };
    veX(); so(); d.querySelector("#xt").oninput = veX; H.onchange = ev => { ev.target.checked ? chon.add(ev.target.value) : chon.delete(ev.target.value); so(); };
    d.querySelector("#ok").onclick = () => { const gs = S().guests.filter(g => chon.has(g.id)); App.close(d); if (gs.length) xep(gs, t.id); };
  }
  const oSo = (i, nh, v, max) => `<label class="field"><span>${nh}</span><input id="${i}" type="number" inputmode="numeric" min="1" max="${max}" value="${v}"></label>`;
  function themBan() {
    const n = ban().length, d = App.dialog(`<h3>Thêm bàn</h3><div class="hai">${oSo("bn", "Thêm mấy bàn", n ? 1 : 10, 100)}${oSo("bg", "Mỗi bàn mấy ghế", n ? ban()[n - 1].seats : 10, 60)}</div><label class="field"><span>Đặt tên theo</span><input id="bt" maxlength="30" value="Bàn"><small id="bx"></small></label><div class="cuoid"><button class="btn primary" type="button" id="ok">Thêm bàn</button></div>`), v = s => d.querySelector(s).value;
    const dau = () => { let k = 0; const p = v("#bt").trim() || "Bàn"; ban().forEach(t => { const m = t.name.match(/^(.*?)\s*(\d+)$/); if (m && bo(m[1]) === bo(p)) k = Math.max(k, +m[2]); }); return k; }, so = () => Math.max(1, Math.min(100, parseInt(v("#bn"), 10) || 1));
    const x = () => { const k = dau(), p = v("#bt").trim() || "Bàn"; d.querySelector("#bx").textContent = so() > 1 ? `${p} ${k + 1} đến ${p} ${k + so()}` : `${p} ${k + 1}`; }; x(); d.oninput = x;
    d.querySelector("#ok").onclick = async ev => { ev.target.disabled = true; const k = dau(), p = v("#bt").trim() || "Bàn"; try { S().tables = await K_api("tableSave", { tables: Array.from({ length: so() }, (_, i) => ({ name: p + " " + (k + i + 1), seats: +v("#bg") || 10 })) }); App.close(d); ve(); } catch (er) { ev.target.disabled = false; K.baoLoi(er); } };
  }
  function suaBan(t) {
    const d = App.dialog(`<h3>Sửa bàn</h3><div class="hai" style="grid-template-columns:1fr 110px"><label class="field"><span>Tên bàn</span><input id="sn" maxlength="40" value="${e(t.name)}"></label>${oSo("sg", "Số ghế", t.seats, 60)}</div><div class="cuoid"><button class="btn danger" type="button" id="sx">Xoá bàn</button><button class="btn primary" type="button" id="ok">Lưu</button></div>`);
    d.querySelector("#ok").onclick = async ev => { const n = d.querySelector("#sn").value.trim(); if (!n) return U.toast("Nhập tên bàn"); ev.target.disabled = true; try { S().tables = await K_api("tableSave", { tables: [{ id: t.id, name: n, seats: +d.querySelector("#sg").value || 10 }] }); App.close(d); ve(); } catch (er) { ev.target.disabled = false; K.baoLoi(er); } };
    d.querySelector("#sx").onclick = () => { App.close(d); const n = o(t.id).length; K.hoi(`Xoá ${e(t.name)}?`, n ? `${n} khách ở bàn này sẽ trở về danh sách chưa xếp.` : "Bàn này chưa có khách.", "Xoá bàn", async () => { S().tables = await K_api("tableDelete", { table: t.id }); S().guests.forEach(g => { if (g.table === t.id) g.table = ""; }); ve(); }); };
  }
  /* xếp thử: khách cùng nhóm ngồi gần nhau, nhà đông người xếp trước, không vượt số ghế. Chỉ động tới khách chưa có bàn */
  function xepThu() {
    const cho = ban().map(t => ({ t, con: t.seats - tong(o(t.id)), nh: new Set(o(t.id).map(g => g.group)) })), nhom = {}, kq = []; let sot = 0;
    chua().forEach(g => (nhom[g.group || ""] = nhom[g.group || ""] || []).push(g));
    Object.entries(nhom).sort((a, b) => tong(b[1]) - tong(a[1])).forEach(([n, gs]) => gs.sort((a, b) => ghe(b) - ghe(a)).forEach(g => { const k = ghe(g), x = cho.filter(c => c.con >= k).sort((a, b) => (b.nh.has(n) - a.nh.has(n)) || ((b.nh.size === 0) - (a.nh.size === 0)) || b.con - a.con)[0]; if (!x) { sot++; return; } x.con -= k; x.nh.add(n); kq.push([g, x.t.id]); }));
    if (!kq.length) return U.toast("Không còn ghế trống. Hãy thêm bàn.");
    const d = App.dialog(`<h3>Xếp thử ${kq.length} khách?</h3><p style="margin-top:8px">Khách cùng nhóm được xếp gần nhau, không bàn nào quá số ghế.${sot ? ` Thiếu ghế cho ${sot} khách, bạn thêm bàn sau.` : ""} Những khách đã có bàn không bị đổi chỗ.</p><div class="cuoid"><button class="btn" type="button" data-close>Để tôi tự xếp</button><button class="btn primary" type="button" id="ok">Xếp thử</button></div>`);
    d.querySelector("#ok").onclick = async ev => { ev.target.disabled = true; try { await K_api("seat", { items: kq.map(([g, t]) => ({ id: g.id, table: t })) }); kq.forEach(([g, t]) => g.table = t); App.close(d); ve(); U.toast(`Đã xếp ${kq.length} khách`); } catch (er) { ev.target.disabled = false; K.baoLoi(er); } };
  }
  function inBan() {
    const w = document.getElementById("in"); w.classList.add("bang");
    w.innerHTML = ban().map(t => { const gs = o(t.id).filter(g => tt(g) !== "ko"); return `<div><b>${e(t.name)}</b><p>${tong(gs)}/${t.seats} người</p><ol>${gs.map(g => `<li>${e(ten(g))}${ghe(g) > 1 ? ` (${ghe(g)})` : ""}</li>`).join("")}</ol></div>`; }).join("");
    addEventListener("afterprint", () => { w.classList.remove("bang"); w.innerHTML = ""; }, { once: true }); setTimeout(() => print(), 60);
  }

  /* ---------- check-in ---------- */
  let hen = 0;
  const linkQuet = m => new URL("quet.html?id=" + encodeURIComponent(id) + (m ? "#ma=" + m : ""), location.href).href;
  function veQuet() {
    clearTimeout(hen); const than = K.than(), gs = S().guests, vao = gs.filter(g => g.checkinAt).sort((a, b) => b.checkinAt - a.checkinAt), n = vao.reduce((s, g) => s + (g.arrived || 1), 0), du = tong(gs.filter(g => g.rsvp || g.checkinAt)), tb = {}; ban().forEach(t => tb[t.id] = t.name); const m = S().maQuet;
    than.innerHTML = `<div class="ci"><div><div class="to" role="status"><b>${n}</b>người đã tới${du ? `, dự kiến ${du}` : ""}</div>${du ? `<div class="vach" aria-hidden="true"><i style="width:${Math.min(100, n / du * 100).toFixed(1)}%"></i></div>` : ""}
      <div class="lam" style="margin-top:20px"><a class="btn primary" href="${e(linkQuet(""))}">Mở máy quét</a><div class="phu"><button class="btn" type="button" data-q="moi">Tải lại</button></div></div></div>
      <aside><h2>Nhờ người khác đón khách</h2>${m ? `<p>Ai cầm link này quét được mã và thấy tên, bàn của khách. Họ không thấy số điện thoại hay ghi chú.</p><div class="copyrow"><input readonly value="${e(linkQuet(m))}" aria-label="Link quét mã"><button class="btn sm primary" type="button" data-q="chep">Sao chép</button></div><div class="cuoid" style="margin-top:12px"><button class="btn sm" type="button" data-q="doi">Đổi link</button><button class="btn sm danger" type="button" data-q="tat">Tắt link</button></div>` : `<p>Gửi link cho bạn bè đứng cửa. Họ mở trên điện thoại là quét được, không cần tài khoản.</p><button class="btn" type="button" data-q="tao">Tạo link quét mã</button>`}</aside></div>
      ${vao.length ? `<ul class="vao">${vao.slice(0, 100).map(g => `<li><time>${new Date(g.checkinAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</time><span>${e(ten(g))}<br><small>${e(tb[g.table] || "Chưa xếp bàn")}</small></span><small>${g.arrived || 1} người</small></li>`).join("")}</ul>` : `<div class="trong"><h2>Chưa có khách nào tới</h2><p>Khách đưa mã QR trên thiệp, người đón quét là xong. Không có mã thì tìm theo tên.</p></div>`}`;
    than.onclick = async ev => {
      const b = ev.target.closest("[data-q]"); if (!b) return; const q = b.dataset.q;
      if (q === "chep") return App.copy(linkQuet(m));
      if (q === "tat") return K.hoi("Tắt link quét?", "Người đang cầm link sẽ không quét được nữa. Khách đã check-in vẫn giữ nguyên.", "Tắt link", async () => { S().maQuet = await K_api("quetLink", { tat: 1 }); veQuet(); });
      b.disabled = true; try { if (q === "moi") { await K.tai(true); U.toast("Đã cập nhật"); } else { S().maQuet = await K_api("quetLink", { doi: q === "doi" ? 1 : "" }); veQuet(); if (q === "doi") U.toast("Đã đổi link, link cũ hết dùng được"); } } catch (er) { K.baoLoi(er); b.disabled = false; }
    };
    /* đang mở tab này thì nửa phút tự cập nhật một lần */
    hen = setTimeout(() => { if (K.dangXem() === "q" && !document.hidden && !document.querySelector(".dlg")) K.tai(true); }, 3e4);
  }
  return { ban: veBan, quet: veQuet };
};
