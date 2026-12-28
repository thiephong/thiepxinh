/* Trang quản trị. Trang này chỉ là giao diện: máy chủ kiểm quyền admin ở từng lệnh ad… */
(function () {
  const e = U.esc, $ = (s, r) => (r || document).querySelector(s), than = $("#than");
  App.header("qt");
  const MUC = [["tq", "Tổng quan"], ["don", "Đơn hàng"], ["thiep", "Thiệp"], ["khach", "Khách hàng"], ["mau", "Mẫu và giá"], ["trang", "Trang chủ"], ["dg", "Đánh giá"], ["nhac", "Nhạc"], ["kho", "Kho ảnh"], ["nk", "Nhật ký"], ["loi", "Lỗi"]];
  const LOAI = { moi: "Kích hoạt", nang: "Nâng hạng", giahan: "Gia hạn" }, HANG = t => t === "premium" ? "Cao cấp" : "Tiêu chuẩn";
  const so = n => (n || 0).toLocaleString("vi-VN"), ngay = (t, gio) => t ? new Date(t).toLocaleString("vi-VN", gio ? { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" } : { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  const bo = x => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
  const loi = er => er.code === undefined ? "Mạng yếu, chưa làm được. Bạn thử lại nhé." : er.message, mauTen = id => (TX.info(id) || { name: id }).name;
  const D = {};            /* dữ liệu đã tải: adCards, adOrders… */
  let muc = MUC.some(m => "#" + m[0] === location.hash) ? location.hash.slice(1) : "tq", tim = "", loc = "", banDau = "", sua = null, luot = 0;
  const tai = async (a, moi) => { if (!D[a] || moi) D[a] = await API.ad(a); return D[a]; };
  const O = () => $("#o");

  async function mo() {
    if (!API.session()) { than.innerHTML = `<div class="empty"><p>Đăng nhập bằng tài khoản quản trị.</p><div id="lg" style="display:flex;justify-content:center;margin-top:14px"></div></div>`; mountLogin($("#lg"), () => location.reload()); return; }
    try { await tai("Home"); } catch (er) {
      if (er.code === "AUTH") return mo();
      than.innerHTML = `<div class="empty"><p>${e(er.code === "FORBIDDEN" ? "Tài khoản này không có quyền quản trị. Đăng xuất rồi đăng nhập bằng tài khoản quản trị." : loi(er))}</p>${er.code === "FORBIDDEN" ? `<a class="btn" href="my.html" style="margin-top:14px">Về Thiệp của tôi</a>` : `<button class="btn" type="button" style="margin-top:14px" onclick="location.reload()">Thử lại</button>`}</div>`; return;
    }
    than.innerHTML = `<div class="muc" role="tablist">${MUC.map(([k, n]) => `<button type="button" role="tab" id="t-${k}" aria-controls="o" data-k="${k}">${n}${k === "don" ? `<i id="cho" hidden></i>` : k === "loi" ? `<i id="sl" hidden></i>` : ""}</button>`).join("")}</div><section id="o" role="tabpanel" tabindex="-1"></section>`;
    $(".muc").onclick = ev => { const b = ev.target.closest("[data-k]"); if (b && b.dataset.k !== muc) chuyen(b.dataset.k); };
    ve();
  }
  const daSua = () => sua && JSON.stringify(sua) !== banDau;
  function chuyen(k) {
    if (daSua()) { const d = App.dialog(`<h3>Bỏ phần chưa lưu?</h3><p style="margin-top:8px">Những gì bạn vừa đổi chưa được lưu.</p><div style="display:flex;gap:10px;margin-top:18px"><button class="btn" type="button" data-close>Ở lại</button><button class="btn danger" type="button" id="ok">Bỏ và chuyển mục</button></div>`); $("#ok", d).onclick = () => { App.close(d); sua = null; chuyen(k); }; return; }
    sua = null; muc = k; tim = loc = ""; try { history.replaceState(null, "", "#" + k); } catch (er) {} ve();
  }
  addEventListener("beforeunload", ev => { if (daSua()) { ev.preventDefault(); ev.returnValue = ""; } });

  const VE = { tq: veTq, don: veDon, thiep: veThiep, khach: veKhach, mau: veMau, trang: veTrang, dg: veDg, nhac: veNhac, kho: veKho, nk: veNk, loi: veLoi };
  async function ve() {
    const m = ++luot;
    document.querySelectorAll(".muc [data-k]").forEach(b => { b.setAttribute("aria-selected", b.dataset.k === muc); if (b.dataset.k === muc) b.scrollIntoView({ block: "nearest", inline: "nearest" }); });
    const c = $("#cho"); c.hidden = !D.Home.cho; c.textContent = D.Home.cho; c.setAttribute("aria-label", D.Home.cho + " đơn chờ duyệt");
    const l = $("#sl"); l.hidden = !D.Home.loi; l.textContent = D.Home.loi || ""; l.setAttribute("aria-label", D.Home.loi + " lỗi trong 7 ngày qua");
    O().setAttribute("aria-labelledby", "t-" + muc); O().onclick = O().oninput = null; O().innerHTML = `<div class="empty">Đang tải…</div>`;
    try { await VE[muc](() => m === luot); } catch (er) { if (m !== luot) return; if (er.code === "AUTH") return mo(); O().innerHTML = `<div class="empty"><p>${e(loi(er))}</p><button class="btn" type="button" style="margin-top:14px">Thử lại</button></div>`; $("button", O()).onclick = ve; }
  }
  /* sau khi đổi dữ liệu: tải lại những gì liên quan rồi vẽ lại mục đang mở */
  const lamMoi = async () => { ["Cards", "Orders", "Log", "Users"].forEach(k => delete D[k]); D.Home = await API.ad("Home"); await ve(); };

  /* ---------- tổng quan ---------- */
  async function veTq(con) {
    const h = await tai("Home"); if (!con()) return;
    const ds = Object.entries(h.ngay), dm = k => k.slice(8) + "/" + k.slice(5, 7);
    const cot = (ten, k) => { const max = Math.max(1, ...ds.map(x => x[1][k])), tong = ds.reduce((s, x) => s + x[1][k], 0); return `<div><h3>${ten}: ${so(tong)}</h3><div class="cot" role="img" aria-label="${ten} 14 ngày qua: ${ds.map(x => dm(x[0]) + " " + x[1][k]).join(", ")}">${ds.map(x => `<span title="${dm(x[0])}: ${so(x[1][k])}">${x[1][k] ? so(x[1][k]) : ""}<i style="height:${Math.round(x[1][k] / max * 100)}px"></i></span>`).join("")}</div><div class="tr"><span>${dm(ds[0][0])}</span><span>hôm nay</span></div></div>`; };
    const th = Object.entries(h.thang).sort().reverse();
    O().innerHTML = `<div class="so"><button type="button" class="${h.cho ? "gap" : ""}" data-di="don">đơn chờ duyệt<b>${so(h.cho)}</b></button><button type="button" data-di="thiep" data-l="thu">thiệp dùng thử<b>${so(h.dungThu)}</b></button><button type="button" data-di="thiep" data-l="tra">thiệp đã kích hoạt<b>${so(h.kichHoat)}</b></button><button type="button" data-di="thiep" data-l="het">thiệp hết hạn<b>${so(h.hetHan)}</b></button><button type="button" data-di="khach">khách hàng<b>${so(h.khach)}</b></button></div>
      <h2>14 ngày qua</h2><div class="bd">${cot("Thiệp mới", "thiep")}${cot("Lượt mở thiệp", "xem")}</div>
      <h2>Tiền đã thu theo tháng</h2>${th.length ? `<div class="ds">${th.map(([k, t]) => `<div class="d" style="grid-template-columns:1fr 1fr auto"><b>Tháng ${+k.slice(5)}/${k.slice(0, 4)}</b><span>${so(t.so)} lần xác nhận</span><span class="tien">${U.money(t.tien)}</span></div>`).join("")}</div>` : `<p class="gc">Chưa có khoản nào. Tiền được cộng khi bạn bấm xác nhận một đơn. Thiệp kích hoạt trước khi có trang này không nằm trong số liệu.</p>`}`;
    O().onclick = ev => { const b = ev.target.closest("[data-di]"); if (b) { const l = b.dataset.l || ""; chuyen(b.dataset.di); loc = l; } };
  }

  /* ---------- xác nhận đã nhận tiền ---------- */
  function thu(c, don) {
    const tien = don ? don.amount : c.can, k = c.loai;
    const d = App.dialog(`<h3>${LOAI[k]} thiệp</h3><p style="margin-top:8px"><b>${e(c.ten || c.id)}</b><br>Mã ${e(c.id)}<br>${e(c.owner)}</p>
      <p style="margin-top:10px">${k === "nang" ? "Nâng lên Cao cấp, giữ nguyên ngày hết hạn." : k === "giahan" ? "Cộng thêm 12 tháng." : `Mở 12 tháng, hạng ${HANG(c.tier === "premium" || App.premium(c.template) ? "premium" : "")}, mẫu ${e(mauTen(c.template))}.`} Cần thu <b>${U.money(c.can)}</b>.</p>
      ${don && don.note ? `<p style="margin-top:8px;color:var(--warn)">${e(don.note)}</p>` : ""}
      <label class="field"><span>Số tiền thực nhận (đồng)</span><input id="tien" inputmode="numeric" value="${tien}"></label>
      <label class="field"><span>Ghi chú, không bắt buộc</span><input id="gchu" maxlength="200" placeholder="Ví dụ: chuyển từ tài khoản của mẹ cô dâu"></label>
      <label class="bat" style="margin-top:12px"><input type="checkbox" id="gthu" checked>Gửi email báo khách</label>
      <div style="display:flex;gap:10px;margin-top:18px"><button class="btn" type="button" data-close>Huỷ</button><button class="btn primary" type="button" id="ok">Đã nhận tiền, ${LOAI[k].toLowerCase()}</button></div>`);
    $("#ok", d).onclick = async ev => {
      const b = ev.currentTarget, n = parseInt($("#tien", d).value.replace(/\D/g, ""), 10); if (!(n >= 0)) return U.toast("Nhập số tiền thực nhận, miễn phí thì nhập 0");
      b.disabled = true;
      const gt = $("#gthu", d).checked;
      try { const r = await API.ad("Activate", { id: c.id, kind: k, amount: n, note: $("#gchu", d).value, thu: gt ? 1 : 0 }); App.close(d); U.toast("Đã " + LOAI[k].toLowerCase() + (!gt ? "" : r && r.thu ? ", đã gửi email cho khách" : ", nhưng chưa gửi được email. Bạn nhắn khách giúp nhé.")); await lamMoi(); }
      catch (er) { b.disabled = false; U.toast(loi(er)); if (er.code === "CONFLICT") { App.close(d); lamMoi(); } }
    };
  }
  const hoi = (tit, p, nut, fn, xau) => { const d = App.dialog(`<h3>${tit}</h3><p style="margin-top:8px">${p}</p><div style="display:flex;gap:10px;margin-top:18px"><button class="btn" type="button" data-close>Huỷ</button><button class="btn ${xau ? "danger" : "primary"}" type="button" id="ok">${nut}</button></div>`); $("#ok", d).onclick = async ev => { const b = ev.currentTarget; b.disabled = true; try { await fn(); App.close(d); await lamMoi(); } catch (er) { b.disabled = false; U.toast(loi(er)); } }; };

  /* ---------- đơn hàng ---------- */
  async function veDon(con) {
    const [os, cs] = await Promise.all([tai("Orders"), tai("Cards")]); if (!con()) return;
    const by = Object.fromEntries(cs.map(c => [c.id, c])), cho = os.filter(o => o.status === "cho"), xong = os.filter(o => o.status !== "cho"), moiNhat = {};
    xong.filter(o => o.status === "xong").sort((a, b) => b.doneAt - a.doneAt).forEach(o => moiNhat[o.cardId] = moiNhat[o.cardId] || o.id);
    const dong = o => { const c = by[o.cardId]; return `<div class="d" data-o="${e(o.id)}"><div><b>${e(c && c.ten || o.cardId)}</b><small>${e(o.cardId)}<br>${e(o.email)}</small></div><div>${LOAI[o.kind] || ""}, ${HANG(o.tier)}<small>${o.status === "cho" ? "Báo chuyển lúc " + ngay(o.created, 1) : (o.status === "huy" ? "Đã huỷ " : "Xác nhận ") + ngay(o.doneAt, 1) + (o.by ? "<br>" + e(o.by) : "")}${o.note ? "<br>" + e(o.note) : ""}</small></div><span class="tien"${o.status === "huy" ? ` style="text-decoration:line-through;color:var(--soft)"` : ""}>${U.money(o.amount)}</span><div class="nut">${o.status === "cho" ? `<button class="btn sm primary" type="button" data-thu>Đã nhận tiền</button><button class="btn sm" type="button" data-bo>Bỏ đơn</button>` : o.status === "xong" && moiNhat[o.cardId] === o.id && c ? `<button class="btn sm" type="button" data-hoan>Hoàn tác</button>` : ""}</div></div>`; };
    O().innerHTML = `<h2>Chờ duyệt</h2><p class="gc">Khách bấm “Tôi đã chuyển khoản”. Đối chiếu với tài khoản ngân hàng theo nội dung chuyển khoản rồi mới xác nhận.</p>
      ${cho.length ? `<div class="ds" style="margin-top:14px">${cho.map(dong).join("")}</div>` : `<p style="margin-top:14px">Không có đơn nào đang chờ.</p>`}
      <h2>Đã xử lý</h2>${xong.length ? `<div class="ds" style="margin-top:14px">${xong.map(dong).join("")}</div>` : `<p class="gc">Chưa có đơn nào. Kích hoạt một thiệp ở mục Thiệp cũng tạo đơn ở đây.</p>`}`;
    O().onclick = ev => {
      const r = ev.target.closest("[data-o]"); if (!r) return; const o = os.find(x => x.id === r.dataset.o), c = by[o.cardId];
      if (ev.target.closest("[data-thu]")) return c && !c.deletedAt ? thu(c, o) : U.toast("Thiệp này đã bị xoá hoặc đang ở thùng rác");
      if (ev.target.closest("[data-bo]")) hoi("Bỏ đơn này?", `Dùng khi không thấy tiền về. Thiệp giữ nguyên trạng thái, khách có thể báo lại.`, "Bỏ đơn", () => API.ad("Reject", { order: o.id }), 1);
      if (ev.target.closest("[data-hoan]")) hoi("Hoàn tác xác nhận?", `Thiệp <b>${e(c.ten || c.id)}</b> trở về đúng trạng thái trước khi ${LOAI[o.kind].toLowerCase()}, và ${U.money(o.amount)} bị trừ khỏi tiền đã thu.`, "Hoàn tác", () => API.ad("Undo", { order: o.id }), 1);
    };
  }

  /* ô tìm + lọc dùng chung; chỉ vẽ lại danh sách nên không mất con trỏ */
  function bang(nhan, ds, chu, dong, locs) {
    const DAU = 60; let het = false;
    O().innerHTML = `<div class="tk"><input type="search" id="tim" placeholder="${nhan}" aria-label="${nhan}" value="${e(tim)}">${locs ? `<select id="loc" aria-label="Lọc">${locs.map(([v, n]) => `<option value="${v}"${v === loc ? " selected" : ""}>${n}</option>`).join("")}</select>` : ""}</div><p class="gc" id="dem" role="status"></p><div class="ds" id="ds" style="margin-top:10px"></div><button class="btn" type="button" id="them" style="margin-top:16px" hidden></button>`;
    const k = ds.map(x => [bo(chu(x)), x]);
    const v = () => { const tu = bo(tim).split(/\s+/).filter(Boolean), f = locs && (locs.find(l => l[0] === loc) || locs[0])[2], r = k.filter(([c, x]) => (!f || f(x)) && tu.every(w => c.includes(w))).map(x => x[1]); $("#dem").textContent = r.length ? so(r.length) + " kết quả" : "Không có kết quả nào hợp."; $("#ds").innerHTML = (het ? r : r.slice(0, DAU)).map(dong).join(""); const t = $("#them"); t.hidden = het || r.length <= DAU; t.textContent = `Xem cả ${so(r.length)}`; };
    $("#tim").oninput = ev => { tim = ev.target.value; het = false; v(); }; if (locs) $("#loc").onchange = ev => { loc = ev.target.value; het = false; v(); };
    $("#them").onclick = () => { het = true; v(); }; v();
  }

  /* ---------- thiệp ---------- */
  async function veThiep(con) {
    const cs = await tai("Cards"); if (!con()) return;
    const tt = c => c.deletedAt ? `<span class="pill">Trong thùng rác</span>` : App.status(c);
    bang("Tìm tên cô dâu chú rể, mã thiệp, email", cs, c => [c.ten, c.id, c.owner, mauTen(c.template)].join(" "), c => `<div class="d" data-c="${e(c.id)}"><div><b>${e(c.ten || "Thiệp làm tay")}</b><small>${e(c.id)}<br>${e(c.owner)}</small></div><div>Mẫu ${e(mauTen(c.template))}<small>${c.cuoi ? "Cưới " + e(c.cuoi.split("-").reverse().join("/")) + "<br>" : ""}Tạo ${ngay(c.created)}</small></div><div>${tt(c)}<small style="margin-top:4px">${c.status === "paid" ? `${c.tier ? HANG(c.tier) + ", " : ""}${c.paidUntil ? "đến " + ngay(c.paidUntil) : "không giới hạn ngày"}<br>` : ""}${so(c.views)} lượt mở, ${so(c.rsvp)} trả lời</small></div>
      <div class="nut"><a class="btn sm" href="t.html?id=${encodeURIComponent(c.id)}" target="_blank" rel="noopener">Xem</a>${c.deletedAt ? "" : `<button class="btn sm${c.status === "paid" ? "" : " primary"}" type="button" data-thu>${LOAI[c.loai]}</button><button class="btn sm" type="button" data-khac>Khác</button>`}</div></div>`,
      [["", "Tất cả", c => !c.deletedAt], ["thu", "Đang dùng thử", c => !c.deletedAt && c.status !== "paid" && c.active], ["tra", "Đã kích hoạt", c => !c.deletedAt && c.status === "paid" && c.active], ["het", "Hết hạn", c => !c.deletedAt && !c.active], ["rac", "Trong thùng rác", c => c.deletedAt]]);
    $("#ds").onclick = ev => { const r = ev.target.closest("[data-c]"); if (!r) return; const c = cs.find(x => x.id === r.dataset.c); if (ev.target.closest("[data-thu]")) thu(c); if (ev.target.closest("[data-khac]")) khac(c); };
  }
  function khac(c) {
    const d = App.dialog(`<h3>${e(c.ten || c.id)}</h3><p style="margin-top:6px;color:var(--soft)">${e(c.id)}, ${e(c.owner)}</p>
      <div style="display:grid;gap:10px;margin-top:18px">${c.status !== "paid" ? `<div class="copyrow"><input id="nn" inputmode="numeric" value="3" aria-label="Số ngày dùng thử thêm"><button class="btn" type="button" id="tn">Thêm ngày dùng thử</button></div>` : c.loai === "nang" ? `<p style="color:var(--soft)">Muốn gia hạn sớm thiệp Tiêu chuẩn thì dùng menu Thiệp trong Google Sheet.</p>` : ""}
      <button class="btn" type="button" id="lk">Sao chép link thiệp</button><a class="btn" href="khach.html?id=${encodeURIComponent(c.id)}">Sổ khách mời</a>${c.ten ? `<a class="btn" href="editor.html?id=${encodeURIComponent(c.id)}">Sửa hộ khách</a>` : `<p style="color:var(--soft)">Thiệp làm tay có trang riêng, không sửa bằng trình sửa ở đây.</p>`}<button class="btn danger" type="button" id="xoa">Bỏ vào thùng rác</button></div>`);
    $("#lk", d).onclick = () => App.copy(App.link(c.id));
    const t = $("#tn", d); if (t) t.onclick = async () => { t.disabled = true; try { await API.ad("Trial", { id: c.id, days: $("#nn", d).value }); App.close(d); U.toast("Đã thêm ngày dùng thử"); await lamMoi(); } catch (er) { t.disabled = false; U.toast(loi(er)); } };
    $("#xoa", d).onclick = () => { App.close(d); hoi("Bỏ thiệp vào thùng rác?", `Khách mời không mở được link <b>${e(c.ten || c.id)}</b> nữa. Chủ thiệp khôi phục được trong 30 ngày.`, "Bỏ vào thùng rác", () => API.deleteCard(c.id), 1); };
  }

  /* ---------- khách hàng ---------- */
  async function veKhach(con) {
    const us = await tai("Users"); if (!con()) return;
    bang("Tìm tên hoặc email", us, u => u.name + " " + u.email, u => `<div class="d"><div><b>${e(u.name || u.email)}</b>${u.admin ? ` <span class="pill ok">Quản trị</span>` : ""}<small>${e(u.email)}</small></div><div>${so(u.thiep)} thiệp<small>${so(u.tra)} đã kích hoạt</small></div><small>Tham gia ${ngay(u.created) || "không rõ"}<br>Đăng nhập gần nhất ${ngay(u.vao) || "không rõ"}</small><div class="nut">${u.thiep ? `<button class="btn sm" type="button" data-m="${e(u.email)}">Xem thiệp</button>` : ""}</div></div>`);
    $("#ds").onclick = ev => { const b = ev.target.closest("[data-m]"); if (b) { chuyen("thiep"); tim = b.dataset.m; } };
  }

  /* ---------- mẫu và giá ---------- */
  async function veMau(con) {
    const c = await API.cauHinh(1); if (!con()) return; if (!c) { const er = new Error(); throw er; }
    const ds = TX_DM.filter(t => !t.an); sua = { price: c.price, pricePremium: c.pricePremium, trialDays: c.trialDays, thuKhach: c.thuKhach, thuAnh: c.thuAnh, premium: c.premium.slice().sort(), an: c.an.slice().sort(), noiBat: (c.noiBat || APP.NOI_BAT || []).slice() }; banDau = JSON.stringify(sua);
    O().innerHTML = `<h2>Giá</h2><p class="gc">Đổi giá có hiệu lực với lần kích hoạt sau. Khách đang mở trang có thể còn thấy giá cũ trong khoảng 5 phút.</p>
      <div class="o"><label>Tiêu chuẩn (đồng)<input id="g1" inputmode="numeric" value="${so(sua.price)}"></label><label>Cao cấp (đồng)<input id="g2" inputmode="numeric" value="${so(sua.pricePremium)}"></label></div>
      <h2>Bản dùng thử</h2><p class="gc">Nhập 0 ở số khách hoặc số ảnh nếu không muốn giới hạn. Thiệp đã trả tiền không bị giới hạn. Thiệp dùng thử đã vượt sẵn vẫn giữ nguyên, chỉ không thêm được nữa.</p>
      <div class="o ba"><label>Số ngày<input id="t1" inputmode="numeric" value="${sua.trialDays}"></label><label>Số khách mời<input id="t2" inputmode="numeric" value="${sua.thuKhach}"></label><label>Số ảnh<input id="t3" inputmode="numeric" value="${sua.thuAnh}"></label></div>
      <h2>${ds.length} mẫu thiệp</h2><p class="gc">Bỏ chọn “Đang bán” thì mẫu biến khỏi trang chủ, thiệp khách đã làm bằng mẫu đó vẫn chạy bình thường. Khách đã kích hoạt không bị ảnh hưởng khi bạn đổi hạng.</p>
      <div class="ds" id="dm" style="margin-top:14px">${ds.map(t => `<div class="mau${sua.an.includes(t.id) ? " an" : ""}" data-m="${e(t.id)}"><img src="assets/thumb/${e(t.id)}-c.webp" alt="" loading="lazy" width="52" height="68"><div><b>${e(t.name)}</b><small>${e(t.tags.slice(0, 3).join(", "))}</small></div><div class="chn">${[["ban", "Đang bán", !sua.an.includes(t.id)], ["premium", "Cao cấp", sua.premium.includes(t.id)], ["noiBat", "Nổi bật", sua.noiBat.includes(t.id)]].map(([k, n, on]) => `<label><input type="checkbox" data-k="${k}"${on ? " checked" : ""} aria-label="${n}: ${e(t.name)}">${n}</label>`).join("")}</div></div>`).join("")}</div>
      <div class="luu"><span id="tt" role="status">Chưa có thay đổi</span><button class="btn primary" type="button" id="luu" disabled>Lưu thay đổi</button></div>`;
    const kt = () => { const x = daSua(); $("#luu").disabled = !x; $("#tt").textContent = x ? "Có thay đổi chưa lưu" : "Chưa có thay đổi"; }, tien = i => parseInt(i.value.replace(/\D/g, ""), 10) || 0;
    const bat = (k, id, on) => { sua[k] = on ? sua[k].concat(id) : sua[k].filter(x => x !== id); if (k !== "noiBat") sua[k].sort(); };
    O().oninput = ev => {
      const x = ev.target; if (x.id === "g1") sua.price = tien(x); if (x.id === "g2") sua.pricePremium = tien(x); if (x.id === "t1") sua.trialDays = tien(x); if (x.id === "t2") sua.thuKhach = tien(x); if (x.id === "t3") sua.thuAnh = tien(x);
      if (x.dataset.k) { const r = x.closest("[data-m]"), id = r.dataset.m; if (x.dataset.k === "ban") { bat("an", id, !x.checked); r.classList.toggle("an", !x.checked); } else bat(x.dataset.k, id, x.checked); }
      kt();
    };
    ["#g1", "#g2"].forEach(s => $(s).onblur = ev => { ev.target.value = so(tien(ev.target)); });
    $("#luu").onclick = async ev => {
      const b = ev.currentTarget; if (ds.every(t => sua.an.includes(t.id))) return U.toast("Phải còn ít nhất một mẫu đang bán"); b.disabled = true; $("#tt").textContent = "Đang lưu…";
      try { await API.ad("Conf", { conf: sua, ban: c.ban || 0 }); sua = null; delete D.Log; delete D.Cards; U.toast("Đã lưu"); await ve(); } catch (er) { kt(); U.toast(loi(er)); }
    };
  }

  /* ---------- trang chủ ----------
     Danh sách mục lấy thẳng từ index.html và bang-gia.html (các thẻ có data-nd), nên trang chủ đổi thì ở đây tự có theo */
  async function veTrang(con) {
    const [c, html] = await Promise.all([API.cauHinh(1), Promise.all(["index.html", "bang-gia.html"].map(f => fetch(f + "?x=" + Date.now()).then(r => { if (!r.ok) throw new Error(); return r.text(); }))).then(x => x.join(""))]); if (!con()) return; if (!c) throw new Error();
    const M = [...new DOMParser().parseFromString(html, "text/html").querySelectorAll("[data-nd]")].map(x => ({ k: x.dataset.nd, ten: x.dataset.ten, dai: +x.dataset.dai, anh: x.tagName === "IMG", goc: x.tagName === "IMG" ? x.getAttribute("src") : x.textContent.trim() }));
    sua = { trang: Object.assign({}, c.trang), hoi: (c.hoi || []).map(x => x.slice()), thongBao: c.thongBao || "" }; banDau = JSON.stringify(sua);
    const kt = () => { const x = daSua(); $("#luu").disabled = !x; $("#tt").textContent = x ? "Có thay đổi chưa lưu" : "Chưa có thay đổi"; };
    const muc = m => m.anh ? `<div class="nd" data-k="${e(m.k)}"><b>${e(m.ten)}</b><div class="nda"><img src="${e(sua.trang[m.k] || m.goc)}" alt="" width="96" height="128"><div><label class="btn sm">Đổi ảnh<input type="file" accept="image/*" hidden></label><button class="btn sm" type="button" data-goc${sua.trang[m.k] ? "" : " hidden"}>Về ảnh gốc</button></div></div></div>`
      : `<div class="nd" data-k="${e(m.k)}"><label for="nd-${e(m.k)}">${e(m.ten)}</label><textarea id="nd-${e(m.k)}" rows="${m.dai > 100 ? 3 : 1}" maxlength="${m.dai}">${e(sua.trang[m.k] || m.goc)}</textarea><button type="button" class="vg" data-goc${sua.trang[m.k] ? "" : " hidden"}>Về chữ gốc</button></div>`;
    const cau = () => { $("#cau").innerHTML = sua.hoi.map((x, i) => `<div class="nd" data-i="${i}"><label>Câu hỏi<textarea rows="1" maxlength="120" data-h="0">${e(x[0])}</textarea></label><label>Trả lời<textarea rows="3" maxlength="600" data-h="1">${e(x[1])}</textarea></label><button type="button" class="vg" data-bo>Bỏ câu này</button></div>`).join(""); $("#themcau").hidden = sua.hoi.length >= 12; };
    O().innerHTML = `<h2>Dòng thông báo</h2><p class="gc">Hiện trên cùng trang chủ. Để trống thì ẩn.</p><div class="nd"><textarea id="tb" rows="1" maxlength="160" aria-label="Dòng thông báo" placeholder="Ví dụ: Tết này vẫn kích hoạt thiệp bình thường">${e(sua.thongBao)}</textarea></div>
      <h2>Chữ và ảnh</h2><p class="gc">Khách thấy bản mới trong khoảng 5 phút sau khi lưu. <a href="index.html" target="_blank" rel="noopener">Mở trang chủ</a></p><div id="nds">${M.map(muc).join("")}</div>
      <h2>Câu hỏi thường gặp thêm</h2><p class="gc">Xếp sau các câu có sẵn. Câu chưa đủ cả hỏi và trả lời thì không lưu.</p><div id="cau"></div><button class="btn sm" type="button" id="themcau" style="margin-top:14px">Thêm câu hỏi</button>
      <div class="luu"><span id="tt" role="status">Chưa có thay đổi</span><button class="btn primary" type="button" id="luu" disabled>Lưu thay đổi</button></div>`;
    cau();
    const dat = (r, m, v) => { if (v && v !== m.goc) sua.trang[m.k] = v; else delete sua.trang[m.k]; $("[data-goc]", r).hidden = !sua.trang[m.k]; kt(); }, cua = x => { const r = x.closest("[data-k]"); return r && [r, M.find(m => m.k === r.dataset.k)]; };
    O().oninput = ev => { const x = ev.target; if (x.id === "tb") { sua.thongBao = x.value.trim(); return kt(); } if (x.dataset.h) { sua.hoi[x.closest("[data-i]").dataset.i][+x.dataset.h] = x.value; return kt(); } const p = x.tagName === "TEXTAREA" && cua(x); if (p) dat(p[0], p[1], x.value.trim()); };
    O().onclick = ev => {
      const x = ev.target; if (x.id === "themcau") { sua.hoi.push(["", ""]); cau(); $("#cau .nd:last-child textarea").focus(); return kt(); }
      if (x.closest("[data-bo]")) { sua.hoi.splice(+x.closest("[data-i]").dataset.i, 1); cau(); return kt(); }
      if (x.closest("[data-goc]")) { const [r, m] = cua(x); if (m.anh) $("img", r).src = m.goc; else $("textarea", r).value = m.goc; dat(r, m, ""); }
    };
    $("#nds").onchange = async ev => { const x = ev.target; if (x.type !== "file" || !x.files[0]) return; const [r, m] = cua(x); U.toast("Đang tải ảnh lên…"); try { const u = await API.upload(x.files[0]); $("img", r).src = u; dat(r, m, u); U.toast("Đã tải ảnh, bấm Lưu thay đổi để đưa lên trang chủ"); } catch (er) { U.toast(loi(er)); } x.value = ""; };
    $("#luu").onclick = async ev => { const b = ev.currentTarget; b.disabled = true; $("#tt").textContent = "Đang lưu…"; try { await API.ad("Conf", { conf: sua, ban: c.ban || 0 }); sua = null; delete D.Log; U.toast("Đã lưu"); await ve(); } catch (er) { kt(); U.toast(loi(er)); } };
  }

  /* ---------- nhạc ---------- */
  async function veNhac(con) {
    let ds = await API.music(); if (!con()) return;
    const v = () => {
      O().innerHTML = `<h2>Thư viện nhạc</h2><p class="gc">Khách chọn các bài này trong trình sửa. Chỉ thêm bài bạn có quyền sử dụng.</p>
        <form class="o" id="nf"><label>Tên bài<input id="nt" maxlength="80" required></label><label>Tác giả<input id="na" maxlength="80"></label><label class="dai">Link tệp nhạc (https), hoặc tải tệp MP3 lên<input id="nu" type="url" placeholder="https://…"></label><div class="dai" style="display:flex;flex-wrap:wrap;gap:10px"><label class="btn" style="font-size:15px">Chọn tệp MP3<input type="file" id="nfi" accept="audio/*" style="display:none"></label><button class="btn primary">Thêm bài</button></div></form>
        ${ds.length ? `<div class="ds" style="margin-top:24px">${ds.map((m, i) => `<div class="d" style="grid-template-columns:minmax(0,1fr) auto"><div><b>${e(m.title)}</b><small>${e(m.artist)}</small><audio controls preload="none" src="${e(m.url)}" style="width:100%;max-width:340px;margin-top:8px"></audio></div><div class="nut"><button class="btn sm danger" type="button" data-x="${i}">Xoá</button></div></div>`).join("")}</div>` : `<p style="margin-top:24px">Chưa có bài nào.</p>`}`;
      $("#nfi").onchange = async ev => { const f = ev.target.files[0]; if (!f) return; U.toast("Đang tải lên…"); try { $("#nu").value = await API.upload(f, "audio"); if (!$("#nt").value) $("#nt").value = f.name.replace(/\.\w+$/, ""); U.toast("Đã tải lên, bấm Thêm bài để lưu"); } catch (er) { U.toast(loi(er)); } };
      $("#nf").onsubmit = async ev => { ev.preventDefault(); const b = $("#nf button"); b.disabled = true; try { ds = await API.ad("Music", { title: $("#nt").value, artist: $("#na").value, url: $("#nu").value.trim() }); delete D.Log; U.toast("Đã thêm bài"); v(); } catch (er) { b.disabled = false; U.toast(loi(er)); } };
      O().onclick = ev => { const b = ev.target.closest("[data-x]"); if (!b) return; const m = ds[b.dataset.x]; hoi("Xoá bài nhạc?", `<b>${e(m.title)}</b> không còn trong thư viện. Thiệp đang dùng bài này vẫn phát bình thường.`, "Xoá", async () => { await API.ad("Music", { url: m.url, title: m.title, xoa: 1 }); }, 1); };
    };
    v();
  }

  /* ---------- đánh giá của khách ---------- */
  async function veDg(con) {
    let ds = await tai("Reviews"); if (!con()) return;
    const v = () => {
      const n = ds.filter(x => x.show).length;
      O().innerHTML = `<h2>Đánh giá của khách</h2><p class="gc">Chép lại lời khách nhắn cho bạn và chỉ đăng khi khách đồng ý. Trang chủ hiện 6 lời mới nhất đang bật; chưa có lời nào thì phần này tự ẩn.</p>
        <button class="btn primary" type="button" data-moi style="margin-top:14px">Thêm đánh giá</button>
        ${ds.length ? `<p class="gc" style="margin-top:22px">${so(ds.length)} đánh giá, ${so(n)} đang bật</p><div class="ds" style="margin-top:8px">${ds.map(x => `<div class="d dgd" data-i="${e(x.id)}"><div><b>${e(x.name)}</b><small>${e(x.date)}</small></div><div class="loi">${e(x.text)}</div><label class="bat"><input type="checkbox" data-bat${x.show ? " checked" : ""} aria-label="Hiện trên trang chủ: ${e(x.name)}">Hiện</label><div class="nut"><button class="btn sm" type="button" data-sua>Sửa</button><button class="btn sm danger" type="button" data-xoa>Xoá</button></div></div>`).join("")}</div>` : `<p style="margin-top:22px">Chưa có đánh giá nào.</p>`}`;
      O().onclick = ev => { const r = ev.target.closest("[data-i]"), x = r && ds.find(y => y.id === r.dataset.i); if (ev.target.closest("[data-moi]")) form(); if (ev.target.closest("[data-sua]")) form(x); if (ev.target.closest("[data-xoa]")) hoi("Xoá đánh giá?", `Lời của <b>${e(x.name)}</b> biến khỏi trang chủ và không khôi phục được.`, "Xoá", async () => { D.Reviews = await API.ad("Review", { id: x.id, xoa: 1 }); }, 1); };
      O().onchange = async ev => { const t = ev.target; if (t.dataset.bat === undefined) return; const x = ds.find(y => y.id === t.closest("[data-i]").dataset.i); t.disabled = true; try { ds = D.Reviews = await API.ad("Review", Object.assign({}, x, { show: t.checked ? 1 : 0 })); delete D.Log; U.toast(t.checked ? "Đã bật. Khách thấy trong khoảng 5 phút" : "Đã tắt"); v(); } catch (er) { t.checked = !t.checked; t.disabled = false; U.toast(loi(er)); } };
    };
    const form = x => {
      const g = x || { name: "", text: "", date: "", photo: "", show: 1 }; let anh = g.photo;
      const d = App.dialog(`<h3>${x ? "Sửa đánh giá" : "Thêm đánh giá"}</h3><form id="rf"><label class="field"><span>Tên hiển thị</span><input id="rn" maxlength="60" value="${e(g.name)}" placeholder="Ví dụ: Minh Anh &amp; Quang Huy"></label>
        <label class="field"><span>Lời của khách</span><textarea id="rt" rows="5" maxlength="400">${e(g.text)}</textarea></label><label class="field"><span>Ngày cưới hoặc nơi cưới, không bắt buộc</span><input id="rd" maxlength="40" value="${e(g.date)}" placeholder="Ví dụ: Cưới tháng 11/2026, Hà Nội"></label>
        <div class="nda" style="margin-top:14px;align-items:center"><img id="ra" alt="" width="64" height="64"${anh ? ` src="${e(anh)}"` : " hidden"}><label class="btn sm">Chọn ảnh<input type="file" accept="image/*" hidden id="rfi"></label><button class="btn sm" type="button" id="rb"${anh ? "" : " hidden"}>Bỏ ảnh</button></div>
        ${x ? "" : `<label class="bat" style="margin-top:14px"><input type="checkbox" id="ry">Khách đã đồng ý cho đăng lời và ảnh này</label>`}
        <p class="err" id="re" role="alert" hidden style="margin-top:10px"></p><div style="display:flex;gap:10px;margin-top:18px"><button class="btn" type="button" data-close>Huỷ</button><button class="btn primary" id="rl">Lưu</button></div></form>`);
      const xau = t => { const p = $("#re", d); p.textContent = t; p.hidden = !t; }, dat = u => { anh = u; $("#ra", d).hidden = $("#rb", d).hidden = !u; if (u) $("#ra", d).src = u; };
      $("#rb", d).onclick = () => dat(""); $("#rfi", d).onchange = async ev => { const f = ev.target.files[0]; if (!f) return; const b = $("#rl", d); b.disabled = true; b.textContent = "Đang tải ảnh…"; try { dat(await API.upload(f)); } catch (er) { xau(loi(er)); } b.disabled = false; b.textContent = "Lưu"; ev.target.value = ""; };
      $("#rf", d).onsubmit = async ev => {
        ev.preventDefault(); const o = { id: g.id, name: $("#rn", d).value.trim(), text: $("#rt", d).value.trim(), date: $("#rd", d).value.trim(), photo: anh, show: g.show, dongY: x || $("#ry", d).checked ? 1 : 0 };
        if (!o.name || !o.text) return xau("Cần có tên và lời của khách."); if (!o.dongY) return xau("Hỏi khách trước, được đồng ý thì đánh dấu vào ô phía trên.");
        const b = $("#rl", d); b.disabled = true; try { ds = D.Reviews = await API.ad("Review", o); delete D.Log; App.close(d); U.toast(x ? "Đã lưu" : "Đã thêm. Khách thấy trong khoảng 5 phút"); v(); } catch (er) { b.disabled = false; xau(loi(er)); }
      };
    };
    v();
  }

  /* ---------- kho ảnh trang trí riêng, dùng trong Studio ---------- */
  const NHOMA = [["hoa", "Hoa"], ["khung", "Khung"], ["phukien", "Phụ kiện"], ["nen", "Nền"], ["khac", "Khác"]];
  async function veKho(con) {
    let ds = await tai("Assets"); if (!con()) return; let nh = "hoa";
    const thu = f => new Promise((ok, hong) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok([c.toDataURL("image/webp", .88), c.width, c.height]); }; i.onerror = () => { URL.revokeObjectURL(u); hong(Object.assign(new Error("Tệp này không phải ảnh"), { code: "FILE" })); }; i.src = u; });
    const v = () => {
      const l = ds.filter(x => !loc || x.cat === loc);
      O().innerHTML = `<h2>Kho ảnh trang trí</h2><p class="gc">Hoa, khung, phụ kiện của riêng bạn. Trong Studio, mở Trang trí hoặc Nền rồi chọn nhóm “Kho của tôi”. Ảnh PNG hoặc WebP nền trong suốt giữ nguyên độ trong. Chỉ dùng ảnh bạn có quyền sử dụng.</p>
        <div class="tk" style="margin-top:14px"><select id="kn" aria-label="Nhóm cho ảnh sắp thêm">${NHOMA.map(([k, t]) => `<option value="${k}"${k === nh ? " selected" : ""}>${t}</option>`).join("")}</select><label class="btn primary">Thêm ảnh<input type="file" id="kf" accept="image/*" multiple hidden></label></div>
        <p class="gc" id="kt" role="status"></p>
        ${ds.length ? `<div class="tk" style="margin-top:20px"><select id="kl" aria-label="Lọc theo nhóm"><option value="">Tất cả, ${so(ds.length)} ảnh</option>${NHOMA.map(([k, t]) => [k, t, ds.filter(x => x.cat === k).length]).filter(x => x[2]).map(([k, t, n]) => `<option value="${k}"${k === loc ? " selected" : ""}>${t}, ${n} ảnh</option>`).join("")}</select></div>
        <div class="khoa">${l.map(x => `<figure data-i="${e(x.id)}"><img src="${e(x.url.replace(/=w\d+$/, "=w400"))}" alt="" loading="lazy"><input value="${e(x.name)}" maxlength="60" aria-label="Tên ảnh" data-ten><div><select data-cat aria-label="Nhóm của ${e(x.name)}">${NHOMA.map(([k, t]) => `<option value="${k}"${k === x.cat ? " selected" : ""}>${t}</option>`).join("")}</select><button class="btn sm" type="button" data-xoa aria-label="Bỏ ${e(x.name)} khỏi kho">Bỏ</button></div></figure>`).join("")}</div>` : `<p style="margin-top:20px">Kho đang trống.</p>`}`;
      $("#kn").onchange = ev => { nh = ev.target.value; }; if ($("#kl")) $("#kl").onchange = ev => { loc = ev.target.value; v(); };
      $("#kf").onchange = async ev => {
        const fs = [...ev.target.files]; if (!fs.length) return; let n = 0; const hong = []; ev.target.disabled = true;
        for (const f of fs) { $("#kt").textContent = `Đang thêm ${n + hong.length + 1}/${fs.length}…`; try { const [b64, w, h] = await thu(f); const url = await API.uploadDataURL(b64, f.name.replace(/\.\w+$/, "") + ".webp"); ds = D.Assets = await API.ad("Asset", { name: f.name.replace(/\.\w+$/, ""), cat: nh, url, w, h }); n++; } catch (er) { hong.push(f.name + ": " + loi(er)); } if (muc !== "kho") return; }
        delete D.Log; loc = ""; v(); $("#kt").textContent = (n ? `Đã thêm ${n} ảnh. ` : "") + (hong.length ? "Chưa thêm được " + hong.join("; ") : "");
      };
      O().onchange = async ev => { const t = ev.target, r = t.closest("[data-i]"); if (!r) return; const x = ds.find(y => y.id === r.dataset.i); t.disabled = true; try { ds = D.Assets = await API.ad("Asset", { id: x.id, name: $("[data-ten]", r).value, cat: $("[data-cat]", r).value }); delete D.Log; U.toast("Đã lưu"); v(); } catch (er) { t.disabled = false; U.toast(loi(er)); } };
      O().onclick = ev => { const b = ev.target.closest("[data-xoa]"); if (!b) return; const x = ds.find(y => y.id === b.closest("[data-i]").dataset.i); hoi("Bỏ ảnh khỏi kho?", `<b>${e(x.name)}</b> không còn trong Studio. Mẫu đang dùng ảnh này vẫn giữ nguyên.`, "Bỏ khỏi kho", async () => { D.Assets = await API.ad("Asset", { id: x.id, xoa: 1 }); }, 1); };
    };
    v();
  }

  async function veNk(con) {
    const l = await tai("Log"); if (!con()) return;
    O().innerHTML = `<h2>Nhật ký</h2><p class="gc">300 thao tác gần nhất trong trang quản trị.</p>${l.length ? `<div class="ds" style="margin-top:14px">${l.map(x => `<div class="d" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1.6fr) auto"><b>${e(x.what)}</b><div>${e(x.target)}<small>${e(x.detail)}</small></div><small>${ngay(x.at, 1)}<br>${e(x.by)}</small></div>`).join("")}</div>` : `<p style="margin-top:14px">Chưa có thao tác nào.</p>`}`;
  }

  /* ---------- lỗi trang web gặp trên máy người dùng ---------- */
  async function veLoi(con) {
    const l = await tai("Errors"); if (!con()) return;
    const T = { "may-chu": "Máy chủ", "index.html": "Trang chủ", "t.html": "Thiệp khách xem", "editor.html": "Trình sửa thiệp", "my.html": "Thiệp của tôi", "khach.html": "Sổ khách mời", "quet.html": "Đón khách", "quan-tri.html": "Quản trị", "bang-gia.html": "Bảng giá", "studio.html": "Studio" }, ten = t => T[t] || (/^mau\//.test(t) ? "Trang mẫu " + t.slice(4, -5) : t);
    O().innerHTML = `<h2>Lỗi gần đây</h2><p class="gc">Trang web tự báo khi gặp lỗi trên máy người dùng, giữ 30 ngày. Không ghi tên khách hay nội dung thiệp. Cần sửa thì sao chép rồi gửi cho người làm web.</p>
      ${l.length ? `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px"><button class="btn sm" type="button" data-chep>Sao chép tất cả</button><button class="btn sm" type="button" data-het>Xoá hết</button></div><div class="ds" style="margin-top:14px">${l.map((x, i) => `<div class="d" data-i="${i}"><div><b>${e(ten(x.trang))}</b><small>${so(x.so)} lần, gần nhất ${ngay(x.cuoi, 1)}</small></div><div>${e(x.ten)}<small>${e(x.cho)}</small></div><small>${e(x.may.join("; "))}</small><div class="nut"><button class="btn sm" type="button" data-xong>Đã xử lý</button></div></div>`).join("")}</div>` : `<p style="margin-top:14px">Chưa ghi nhận lỗi nào.</p>`}`;
    const xoa = async (b, o) => { b.disabled = true; try { D.Errors = await API.ad("ErrorXoa", o); D.Home.loi = D.Errors.filter(x => x.cuoi > Date.now() - 7 * 864e5).length; await ve(); } catch (er) { b.disabled = false; U.toast(loi(er)); } };
    O().onclick = ev => {
      const b = ev.target.closest("button"), r = b && b.closest("[data-i]"); if (!b) return;
      if (r) xoa(b, { k: l[r.dataset.i].k, toi: l[r.dataset.i].cuoi });
      else if (b.matches("[data-chep]")) App.copy(l.map(x => [ten(x.trang) + " (" + x.trang + ")", x.ten, x.cho, x.so + " lần, gần nhất " + ngay(x.cuoi, 1), x.may.join("; ")].filter(Boolean).join(" | ")).join("\n"));
      else if (b.matches("[data-het]")) { const toi = Math.max(...l.map(x => x.cuoi)); hoi("Xoá hết lỗi đã ghi?", "Lỗi nào còn thì trang web sẽ tự báo lại.", "Xoá hết", async () => { D.Errors = await API.ad("ErrorXoa", { toi }); }, 1); }
    };
  }
  mo();
})();
