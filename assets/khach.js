/* Sổ khách mời của một thiệp: khach.html?id=MÃ
   Dữ liệu nằm ở máy chủ (trang Guests, RSVP, Views, Wishes). Trình duyệt chỉ nhớ câu nhắn mẫu và nhóm dùng gần nhất. */
(function () {
  const e = U.esc, $ = s => document.querySelector(s), noi = $("#noi"), id = new URLSearchParams(location.search).get("id") || "";
  const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (er) {} return null; };
  const bo = x => String(x == null ? "" : x).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().trim();
  const NHOM = ["Nhà trai", "Nhà gái", "Gia đình", "Bạn bè", "Đồng nghiệp"], ten = g => [g.title, g.name].filter(Boolean).join(" ");
  const IC = { gui: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M21 3L3 10.500l7 2.500 2.500 7z"/><path d="M21 3L10 13"/></svg>', qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v6h-6"/></svg>' };
  let S = { guests: [], khac: [], wishes: [], tables: [], views: 0 }, card = null, doi = "", loc = "", nhom = "", tim = "", hien = 60, tab = "k", moc = 0;
  const chon = new Set();

  /* ---------- trạng thái ---------- */
  const TT = { chua: "Chưa gửi", gui: "Đã gửi", xem: "Đã xem", den: "Sẽ đến", ko: "Không đến" };
  const tt = g => g.rsvp ? (g.rsvp.attend === "Có" ? "den" : "ko") : g.views ? "xem" : g.sentAt ? "gui" : "chua";
  const soN = r => Math.max(1, parseInt(r.count, 10) || 1);
  const luc = t => { const p = Date.now() - t; if (p < 6e4) return "vừa xong"; if (p < 36e5) return Math.floor(p / 6e4) + " phút trước"; if (p < 864e5) return Math.floor(p / 36e5) + " giờ trước"; return new Date(t).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" }); };
  const nhan = g => { const t = tt(g);
    if (t === "den") return `<span class="pill ok">Sẽ đến, ${soN(g.rsvp)}${/\+/.test(g.rsvp.count) ? "+" : ""} người</span>`;
    if (t === "ko") return `<span class="pill bad">Không đến được</span>`;
    if (t === "xem") return `<span class="pill warn">Đã xem</span> ${g.nhacAt ? "đã nhắc " + luc(g.nhacAt) : luc(g.lastView)}`;
    return t === "gui" ? `<span class="pill">Đã gửi</span> ${g.nhacAt ? "đã nhắc " + luc(g.nhacAt) : luc(g.sentAt)}` : `<span class="pill">Chưa gửi</span>`; };
  const danh = () => { const tu = bo(tim).split(/\s+/).filter(Boolean); return S.guests.filter(g => {
    if (nhom && (g.group || "") !== (nhom === "-" ? "" : nhom)) return false;
    const t = tt(g); if (loc === "chuatl" ? g.rsvp : loc === "chua" ? g.sentAt || g.views || g.rsvp : loc === "dagui" ? !(g.sentAt || g.views || g.rsvp) : loc === "daxem" ? !(g.views || g.rsvp) : loc && t !== loc) return false;
    const chu = " " + bo(ten(g) + " " + g.note + " " + g.group); return tu.every(w => chu.includes(" " + w) || g.phone.replace(/\D/g, "").includes(w.replace(/\D/g, "") || "x")); }); };
  const nhoms = () => [...new Set([...NHOM, ...S.guests.map(g => g.group).filter(Boolean)])];

  /* ---------- gọi máy chủ ---------- */
  const baoLoi = er => er.code === "LIMIT" ? App.hetHan(er.message, card, () => tai(1)) : U.toast(er.code === undefined ? "Mạng yếu, chưa làm được. Bạn thử lại nhé." : er.message);
  async function tai(im) {
    try { S = Object.assign({ khac: [], wishes: [], tables: [] }, await API.so("guestList", id, card ? {} : { kem: 1 })); if (!card) nhanThe(S.card || await API.getCard(id, { fresh: 1 })); delete S.card; moc = Date.now(); [...chon].forEach(x => S.guests.some(g => g.id === x) || chon.delete(x)); ve(); }
    catch (er) { if (er.code === "AUTH") return dangNhap(); if (!im) noi.innerHTML = `<div class="trong"><h2>Chưa mở được sổ khách</h2><p>${e(er.code === undefined ? "Mạng yếu, chưa tải được danh sách." : er.message)}</p><button class="btn primary" type="button" onclick="location.reload()">Thử lại</button></div>`; }
  }
  function nhanThe(c) {
    card = c; const D = card.data = card.data || {}, a = D.groom && D.groom.short, b = D.bride && D.bride.short;
    doi = (D.brideFirst ? [b, a] : [a, b]).filter(Boolean).join(" & ") || id; document.title = "Sổ khách mời " + doi;
  }
  const dangNhap = () => { noi.innerHTML = `<div class="trong"><h2>Đăng nhập để mở sổ khách</h2><p>Chỉ chủ thiệp xem được danh sách khách mời.</p><div id="lg"></div></div>`; mountLogin($("#lg"), () => location.reload()); };

  /* ---------- vẽ ---------- */
  function ve() {
    noi.innerHTML = `<h1>Sổ khách mời</h1><p class="cap">${e(doi)}${S.views ? ` · ${S.views.toLocaleString("vi-VN")} lượt mở thiệp` : ""}</p>
      <div class="tabs" role="tablist"><button type="button" role="tab" data-tab="k" aria-selected="${tab === "k"}">Khách mời</button><button type="button" role="tab" data-tab="b" aria-selected="${tab === "b"}">Bàn tiệc</button><button type="button" role="tab" data-tab="q" aria-selected="${tab === "q"}">Check-in</button><button type="button" role="tab" data-tab="c" aria-selected="${tab === "c"}">Lời chúc (${S.wishes.length})</button></div><div id="than"></div>`;
    noi.querySelector(".tabs").onclick = ev => { const b = ev.target.closest("[data-tab]"); if (b && b.dataset.tab !== tab) { tab = b.dataset.tab; ve(); } };
    $("#than").onclick = null; ({ k: veKhach, b: BAN.ban, q: BAN.quet, c: veChuc })[tab]();
  }
  function veChuc() {
    $("#than").innerHTML = S.wishes.length ? `<ul class="chuc">${S.wishes.slice().reverse().map(w => `<li><div><b>${e(w.name)}</b><p>${e(w.msg)}</p></div><button class="btn sm" type="button" data-an="${w.at}">Ẩn khỏi thiệp</button></li>`).join("")}</ul>` : `<div class="trong"><h2>Chưa có lời chúc</h2><p>Lời chúc khách gửi trên thiệp sẽ hiện ở đây.</p></div>`;
    $("#than").onclick = async ev => { const b = ev.target.closest("[data-an]"); if (!b) return; b.disabled = true; try { await API.hideWish(id, b.dataset.an); S.wishes = S.wishes.filter(w => String(w.at) !== b.dataset.an); ve(); U.toast("Đã ẩn lời chúc"); } catch (er) { b.disabled = false; baoLoi(er); } };
  }
  /* tab Bàn tiệc và Check-in nằm trong assets/ban.js */
  const BAN = window.TX_BAN({ e, id, bo, ten, tt, soN, nhoms, luc, baoLoi: er => baoLoi(er), hoi: (...a) => hoi(...a), S: () => S, than: () => $("#than"), dangXem: () => tab, doi: () => doi, tai: im => tai(im) });
  /* ---------- việc chính theo từng lúc: gửi thiệp, nhắc trả lời, rồi cảm ơn ---------- */
  const daCuoi = () => { const d = new Date((TX.norm(card.data).party.date || "") + "T23:59:59"); return !isNaN(d) && d < new Date(); };
  const canGui = () => S.guests.filter(g => tt(g) === "chua"), canNhac = () => S.guests.filter(g => !g.rsvp && (g.sentAt || g.views) && Date.now() - g.nhacAt > 2 * 864e5), canCam = () => S.guests.filter(g => !g.camAt && (g.checkinAt || (g.rsvp && g.rsvp.attend === "Có")));
  const viec = () => {
    const nut = (l, chu, chinh) => `<button class="btn${chinh ? " primary" : ""}" type="button" data-l="${l}">${chu}</button>`;
    if (daCuoi()) return nut("cam", "Gửi lời cảm ơn", true);
    const n = canNhac().length, g = canGui().length; return (g || !n ? nut("gui", "Gửi thiệp cho khách chưa nhận", true) : "") + (n ? nut("nhac", `Nhắc ${n} khách chưa trả lời`, !g) : "");
  };
  function camOn() {
    const ds = canCam(); if (!ds.length) return U.toast(S.guests.some(g => g.camAt) ? "Đã gửi lời cảm ơn cho mọi khách đến dự" : "Chưa có khách nào báo đến hoặc check-in. Chọn khách trong danh sách rồi bấm Cảm ơn");
    batRoi(() => gui(ds, "cam"));
  }
  /* lời cảm ơn chưa bật mà đã gửi link thì khách chỉ thấy lại thiệp mời */
  function batRoi(fn) {
    if ((card.data.camOn || {}).bat) return fn();
    const d = App.dialog(`<h3>Lời cảm ơn chưa bật</h3><p style="margin-top:8px">Khách bấm link sẽ chỉ thấy lại thiệp mời. Bạn thêm vài tấm ảnh, bật lời cảm ơn và xuất bản trước nhé.</p><div class="cuoid"><button class="btn" type="button" id="vg">Vẫn gửi</button><a class="btn primary" href="editor.html?id=${encodeURIComponent(id)}#camOn">Soạn lời cảm ơn</a></div>`); d.querySelector("#vg").onclick = () => { App.close(d); fn(); };
  }
  function veKhach() {
    const co = S.guests.length, den = S.guests.filter(g => tt(g) === "den"), kDen = S.khac.filter(r => r.attend === "Có"), nguoi = [...den.map(g => g.rsvp), ...kDen].reduce((s, r) => s + soN(r), 0);
    const da = S.guests.filter(g => g.sentAt || g.views || g.rsvp).length, xem = S.guests.filter(g => g.views || g.rsvp).length;
    const O = [["", co, "khách mời"], ["dagui", da, "đã gửi thiệp"], ["daxem", xem, "đã xem"], ["den", nguoi, "người sẽ đến" + (kDen.length ? "*" : "")], ["chuatl", S.guests.filter(g => !g.rsvp).length, "khách chưa trả lời"]];
    $("#than").innerHTML = (co ? `<div class="so" role="group" aria-label="Lọc theo trạng thái">${O.map(([k, n, t]) => `<button type="button" data-loc="${k}" aria-pressed="${loc === k}"><b>${n.toLocaleString("vi-VN")}</b>${t}</button>`).join("")}</div>${kDen.length ? `<p class="dem2" style="margin-top:8px">* Gồm ${kDen.reduce((s, r) => s + soN(r), 0)} người trả lời qua link chung, xem cuối trang.</p>` : ""}
      <div class="cc"><div class="tim"><input type="search" id="tim" placeholder="Tìm tên hoặc số điện thoại" aria-label="Tìm khách" value="${e(tim)}" autocomplete="off"></div>
      <select id="lnhom" aria-label="Lọc theo nhóm"><option value="">Mọi nhóm</option>${nhoms().filter(n => S.guests.some(g => g.group === n)).map(n => `<option${n === nhom ? " selected" : ""}>${e(n)}</option>`).join("")}${S.guests.some(g => !g.group) ? `<option value="-"${nhom === "-" ? " selected" : ""}>Chưa xếp nhóm</option>` : ""}</select>
      <select id="lloc" aria-label="Lọc theo trạng thái"><option value="">Mọi trạng thái</option>${Object.entries(TT).map(([k, t]) => `<option value="${k}"${k === loc ? " selected" : ""}>${t}</option>`).join("")}</select></div>` : "")
      + `<div class="lam">${co ? viec() : ""}${co ? "" : `<button class="btn primary" type="button" data-l="them">Thêm khách</button>`}<div class="phu">${co ? `<button class="btn" type="button" data-l="them">Thêm khách</button>` : ""}<button class="btn" type="button" data-l="nhap">Nhập từ Excel</button>${co ? `<button class="btn" type="button" data-l="xuat">Xuất Excel</button><button class="btn" type="button" data-l="mqr">Mã QR hàng loạt</button><button class="btn" type="button" data-l="cau">Câu nhắn mẫu</button>` : ""}<button class="btn" type="button" data-l="moi">Tải lại</button></div></div>
      <div id="thanh"></div><div id="ds"></div>`
      + (S.khac.length ? `<section class="khac"><h2>Trả lời qua link chung</h2><p>Những khách này không mở bằng link riêng nên chưa biết là ai trong sổ. Gắn vào đúng khách để không đếm hai lần.</p><ul>${S.khac.map((r, i) => `<li><div><b>${e(r.name)}</b><small>${r.attend === "Có" ? `Sẽ đến, ${e(r.count || 1)} người` : "Không đến được"}, khách ${e(r.side).toLowerCase() || "chưa rõ bên"}${r.answers ? "<br>" + e(r.answers) : ""}</small></div><div class="nut"><button class="btn sm" type="button" data-gan="${i}">Gắn vào khách</button><button class="btn sm" type="button" data-taok="${i}">Thêm vào sổ</button><button class="btn sm danger" type="button" data-xoar="${i}">Xoá</button></div></li>`).join("")}</ul></section>` : "");
    if (S.toiDa) { $("#thanh").insertAdjacentHTML("beforebegin", `<p class="thu"><span>Bản dùng thử: ${co}/${S.toiDa} khách</span><button type="button" id="mothem">Kích hoạt để mời thêm</button></p>`); $("#mothem").onclick = () => App.pay(card, () => tai(1)); }
    if (!co) $("#ds").innerHTML = `<div class="trong"><h2>Bắt đầu với danh sách khách</h2><p>Mỗi khách có một link và mã QR riêng, mở ra là thấy tên mình. Bạn sẽ biết ai đã xem và ai sẽ đến.</p><p>Có sẵn danh sách trong Excel hay ghi chú điện thoại? Chọn <b>Nhập từ Excel</b> để đưa vào một lần.</p></div>`;
    else veDs();
    $("#than").onclick = bam;
    if ($("#tim")) { let h = 0; $("#tim").oninput = ev => { clearTimeout(h); h = setTimeout(() => { tim = ev.target.value; hien = 60; veDs(); }, 150); }; $("#lnhom").onchange = ev => { nhom = ev.target.value; hien = 60; veDs(); }; $("#lloc").onchange = ev => { loc = ev.target.value; hien = 60; dauLoc(); veDs(); }; }
  }
  const dauLoc = () => { document.querySelectorAll(".so button").forEach(b => b.setAttribute("aria-pressed", b.dataset.loc === loc)); if ($("#lloc")) $("#lloc").value = TT[loc] ? loc : ""; };
  function veDs() {
    const ds = danh(), het = ds.slice(0, hien);
    $("#ds").innerHTML = ds.length ? `<label class="tatca"><input type="checkbox" id="tatca"${ds.every(g => chon.has(g.id)) ? " checked" : ""}>Chọn cả ${ds.length} khách đang hiện</label><div class="ds">${het.map(g => `<div class="k" data-id="${g.id}"><label class="cb"><input type="checkbox"${chon.has(g.id) ? " checked" : ""} aria-label="Chọn ${e(ten(g))}"></label><button type="button" class="ten" data-sua>${e(ten(g))}<small>${g.group ? `<i>${e(g.group)}${g.phone || g.note ? ", " : ""}</i>` : ""}${e([g.phone, g.note].filter(Boolean).join(", "))}</small></button><span class="nh">${e(g.group || "")}</span><span class="tt">${nhan(g)}</span><span class="vi"><button type="button" class="vuong" data-qr aria-label="Mã QR của ${e(ten(g))}">${IC.qr}</button><button type="button" class="vuong" data-gui aria-label="Gửi thiệp cho ${e(ten(g))}">${IC.gui}</button></span></div>`).join("")}</div>${ds.length > hien ? `<div class="cuoid"><button class="btn" type="button" data-l="nua">Hiện thêm (còn ${ds.length - hien})</button></div>` : ""}`
      : `<div class="trong"><p>Không có khách nào hợp với lựa chọn này.</p><button class="btn" type="button" data-l="boloc">Bỏ lọc</button></div>`;
    veThanh();
  }
  function veThanh() {
    const n = chon.size; $("#thanh").innerHTML = n ? `<div class="chon" role="region" aria-label="Việc với khách đã chọn"><span>Đã chọn ${n} khách</span><button class="btn sm" type="button" data-l="cgui">Gửi thiệp</button>${daCuoi() ? `<button class="btn sm" type="button" data-l="ccam">Cảm ơn</button>` : `<button class="btn sm" type="button" data-l="cnhac">Nhắc trả lời</button>`}<button class="btn sm" type="button" data-l="cqr">Mã QR</button><button class="btn sm" type="button" data-l="cdau">Đánh dấu đã gửi</button><button class="btn sm" type="button" data-l="cnhom">Đổi nhóm</button><button class="btn sm" type="button" data-l="cxoa">Xoá</button><button class="btn sm" type="button" data-l="cbo">Bỏ chọn</button></div>` : "";
  }
  const cacChon = () => S.guests.filter(g => chon.has(g.id));
  function bam(ev) {
    const L = ev.target.closest("[data-l]"), o = ev.target.closest("[data-loc]"), k = ev.target.closest(".k"), g = k && S.guests.find(x => x.id === k.dataset.id);
    if (ev.target.id === "tatca") { danh().forEach(x => ev.target.checked ? chon.add(x.id) : chon.delete(x.id)); return veDs(); }
    if (g && ev.target.matches("input[type=checkbox]")) { ev.target.checked ? chon.add(g.id) : chon.delete(g.id); return veThanh(); }
    if (g && ev.target.closest("[data-sua]")) return sua(g);
    if (g && ev.target.closest("[data-qr]")) return qr(g);
    if (g && ev.target.closest("[data-gui]")) return gui([g]);
    if (o) { loc = loc === o.dataset.loc ? "" : o.dataset.loc; hien = 60; dauLoc(); return veDs(); }
    const gan = ev.target.closest("[data-gan]"), tk = ev.target.closest("[data-taok]"), xr = ev.target.closest("[data-xoar]");
    if (gan) return ganKhach(S.khac[gan.dataset.gan]);
    if (tk) return taoTuTraLoi(S.khac[tk.dataset.taok], tk);
    if (xr) return xoaTraLoi(S.khac[xr.dataset.xoar]);
    if (!L) return;
    ({ them: () => sua(null), nhap, xuat, cau: () => cau(), moi: async () => { L.disabled = true; await tai(true); U.toast("Đã cập nhật"); }, nua: () => { hien += 120; veDs(); }, boloc: () => { loc = nhom = tim = ""; ve(); },
      gui: () => { const ds = S.guests.filter(x => tt(x) === "chua"); ds.length ? gui(ds) : U.toast("Mọi khách trong sổ đều đã được gửi thiệp"); },
      nhac: () => gui(canNhac(), "nhac"), cam: camOn, ccam: () => batRoi(() => gui(cacChon(), "cam")),
      cnhac: () => { const ds = cacChon().filter(g => !g.rsvp); ds.length ? gui(ds, "nhac") : U.toast("Những khách này đều đã trả lời"); },
      cgui: () => gui(cacChon()), cqr: () => qrLoat(cacChon()), mqr: () => qrLoat(danh()), cdau: () => danhDau(cacChon(), true).then(() => { chon.clear(); ve(); }), cnhom: doiNhom, cxoa: () => xoa(cacChon()), cbo: () => { chon.clear(); veDs(); } })[L.dataset.l]();
  }

  /* ---------- thêm / sửa ---------- */
  function chonNhom(d, dau) { let v = dau || ""; const h = d.querySelector(".nhomn"), i = d.querySelector("#gn"), veN = () => h.innerHTML = nhoms().map(n => `<button type="button" aria-pressed="${n === v}">${e(n)}</button>`).join(""); veN(); h.onclick = ev => { const b = ev.target.closest("button"); if (!b) return; v = v === b.textContent ? "" : b.textContent; i.value = ""; veN(); }; i.oninput = () => { v = i.value.trim() || ""; h.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.textContent === v)); }; return () => v; }
  const oNhom = `<div class="field"><span>Nhóm</span><div class="nhomn"></div><input id="gn" maxlength="40" placeholder="Hoặc gõ tên nhóm khác" aria-label="Nhóm khác" style="margin-top:8px"></div>`;
  function sua(g) {
    const c = g || { title: "", name: "", phone: "", note: "", max: 0, group: nho("tx-nhom") || "" };
    const d = App.dialog(`<h3>${g ? "Sửa khách" : "Thêm khách"}</h3><form id="gf" onsubmit="return false">
      <div class="hai" style="grid-template-columns:110px 1fr"><label class="field"><span>Xưng hô</span><input id="gt" maxlength="30" list="xh" value="${e(c.title)}" placeholder="Cô"></label><label class="field"><span>Tên khách</span><input id="gten" maxlength="60" required value="${e(c.name)}" placeholder="Lan và gia đình"></label></div>
      <datalist id="xh">${["Ông", "Bà", "Bác", "Cô", "Chú", "Dì", "Cậu", "Mợ", "Thím", "Anh", "Chị", "Em", "Bạn", "Gia đình"].map(x => `<option>${x}</option>`).join("")}</datalist>
      <p class="dem2" id="gx" style="margin-top:8px"></p>${oNhom}
      <div class="hai"><label class="field"><span>Số điện thoại</span><input id="gp" type="tel" inputmode="tel" maxlength="20" value="${e(c.phone)}"></label><label class="field"><span>Mời tối đa mấy người</span><select id="gm"><option value="0">Khách tự chọn</option>${Array.from({ length: 20 }, (_, i) => `<option${c.max === i + 1 ? " selected" : ""}>${i + 1}</option>`).join("")}</select></label></div>
      <label class="field"><span>Ghi chú (chỉ bạn thấy)</span><input id="gc" maxlength="200" value="${e(c.note)}"></label>
      <p class="err" id="ge" role="alert" hidden style="margin-top:14px"></p>
      <div class="cuoid">${g ? `<button class="btn danger" type="button" id="gxoa">Xoá khách</button>` : `<button class="btn" type="button" id="gnua">Lưu và thêm nữa</button>`}<button class="btn primary" type="submit" id="gl">Lưu</button></div></form>
      ${g ? `<div class="tl"><b>Trả lời của khách</b><p class="dem2" style="margin-top:4px">${g.rsvp ? nhan(g) + (g.rsvp.answers ? "<br>" + e(g.rsvp.answers) : "") : "Chưa trả lời."}${g.views ? ` Đã mở thiệp ${g.views} lần.` : ""}</p><p class="dem2">Khách báo qua điện thoại? Ghi giúp khách ở đây.</p><div class="cuoid" style="margin-top:8px"><select id="rn" aria-label="Số người" style="flex:0 0 110px;height:44px;border:1px solid var(--line);border-radius:3px;background:#fff;font:16px var(--sans);padding:0 8px">${Array.from({ length: 20 }, (_, i) => `<option value="${i + 1}"${g.rsvp && soN(g.rsvp) === i + 1 ? " selected" : ""}>${i + 1} người</option>`).join("")}</select><button class="btn" type="button" data-r="Có">Sẽ đến</button><button class="btn" type="button" data-r="Không">Không đến</button></div></div>` : ""}`);
    const v = s => d.querySelector(s).value.trim(), lay = chonNhom(d, c.group), xt = () => d.querySelector("#gx").textContent = v("#gten") ? `Trên thiệp: ${(card.data.invite || "Thân mời").trim()} ${[v("#gt"), v("#gten")].filter(Boolean).join(" ")}` : "";
    d.querySelector("#gt").oninput = d.querySelector("#gten").oninput = xt; xt(); setTimeout(() => d.querySelector("#gten").focus(), 120);
    const luu = async nua => {
      const er = d.querySelector("#ge"), o = { id: g ? g.id : "", title: v("#gt"), name: v("#gten"), phone: v("#gp"), max: +v("#gm") || 0, note: v("#gc"), group: lay() }; er.hidden = true;
      if (!o.name) { er.textContent = "Nhập tên khách trước khi lưu."; er.hidden = false; return d.querySelector("#gten").focus(); }
      const trung = !g && S.guests.find(x => bo(ten(x)) === bo(ten(o)) && (!o.phone || !x.phone || x.phone === o.phone));
      if (trung && d.dataset.trung !== ten(o)) { d.dataset.trung = ten(o); er.textContent = `Trong sổ đã có “${ten(trung)}”. Bấm Lưu lần nữa nếu đây là người khác.`; er.hidden = false; return; }
      const bs = [...d.querySelectorAll("#gf .cuoid button")]; bs.forEach(b => b.disabled = true); d.querySelector("#gl").textContent = "Đang lưu…";
      try {
        const [ma] = await API.so("guestSave", id, { guests: [o] }); nho("tx-nhom", o.group);
        if (g) Object.assign(g, o); else S.guests.push(Object.assign({ sentAt: 0, views: 0, firstView: 0, lastView: 0, rsvp: null, created: Date.now() }, o, { id: ma }));
        ve(); U.toast(g ? "Đã lưu" : "Đã thêm " + ten(o));
        if (nua) { ["#gten", "#gp", "#gc", "#gt"].forEach(s => d.querySelector(s).value = ""); xt(); d.querySelector("#gten").focus(); } else App.close(d);
      } catch (x) { er.textContent = x.code === undefined ? "Mạng yếu, chưa lưu được. Chữ vẫn còn đây, bạn bấm Lưu lại nhé." : x.message; er.hidden = false; }
      bs.forEach(b => b.disabled = false); d.querySelector("#gl").textContent = "Lưu";
    };
    d.querySelector("#gf").onsubmit = ev => { ev.preventDefault(); luu(false); };
    if (g) {
      d.querySelector("#gxoa").onclick = () => { App.close(d); xoa([g]); };
      d.querySelectorAll("[data-r]").forEach(b => b.onclick = async () => { const bs = d.querySelectorAll("[data-r]"); bs.forEach(x => x.disabled = true); const r = { name: ten(g), attend: b.dataset.r, count: d.querySelector("#rn").value, side: g.group === "Nhà gái" ? "Nhà gái" : "Nhà trai", answers: g.rsvp && g.rsvp.answers || "" }; try { await API.rsvp(id, Object.assign({ g: g.id }, r)); g.rsvp = Object.assign(r, { at: Date.now() }); App.close(d); ve(); U.toast("Đã ghi trả lời"); } catch (er) { baoLoi(er); bs.forEach(x => x.disabled = false); } });
    } else d.querySelector("#gnua").onclick = () => luu(true);
  }
  function hoi(tieu, chu, nut, lam) { const d = App.dialog(`<h3>${tieu}</h3><p style="margin-top:8px">${chu}</p><div class="cuoid"><button class="btn" type="button" data-close>Giữ lại</button><button class="btn danger" type="button" id="ok">${nut}</button></div>`); d.querySelector("#ok").onclick = async ev => { ev.target.disabled = true; ev.target.textContent = "Đang xoá…"; try { await lam(); App.close(d); } catch (er) { ev.target.disabled = false; ev.target.textContent = nut; baoLoi(er); } }; }
  const xoa = gs => hoi(gs.length > 1 ? `Xoá ${gs.length} khách khỏi sổ?` : `Xoá ${e(ten(gs[0]))} khỏi sổ?`, `Link riêng của khách vẫn mở được thiệp nhưng không còn hiện tên. ${gs.some(g => g.rsvp) ? "Câu trả lời đã gửi được chuyển xuống mục Trả lời qua link chung." : ""}`, "Xoá", async () => { await API.so("guestDelete", id, { ids: gs.map(g => g.id) }); gs.forEach(g => { chon.delete(g.id); if (g.rsvp) S.khac.push(g.rsvp); }); const x = new Set(gs); S.guests = S.guests.filter(g => !x.has(g)); ve(); U.toast("Đã xoá"); });
  function doiNhom() { const d = App.dialog(`<h3>Đổi nhóm cho ${chon.size} khách</h3>${oNhom}<div class="cuoid"><button class="btn primary" type="button" id="ok">Lưu</button></div>`), lay = chonNhom(d, ""); d.querySelector("#ok").onclick = async ev => { const gs = cacChon(), n = lay(); ev.target.disabled = true; try { await API.so("guestSave", id, { guests: gs.map(g => Object.assign({}, g, { group: n, rsvp: undefined })) }); gs.forEach(g => g.group = n); chon.clear(); App.close(d); ve(); U.toast("Đã đổi nhóm"); } catch (er) { ev.target.disabled = false; baoLoi(er); } }; }

  /* ---------- trả lời qua link chung ---------- */
  function ganKhach(r) {
    const d = App.dialog(`<h3>${e(r.name)} là ai trong sổ?</h3><label class="field"><span>Tìm khách</span><input id="q" autocomplete="off" value="${e(r.name)}"></label><div id="kq" class="ds"></div>`), veK = () => { const w = bo(d.querySelector("#q").value).split(/\s+/).filter(Boolean), diem = g => w.filter(x => (" " + bo(ten(g))).includes(" " + x)).length; const ds = S.guests.filter(g => !g.rsvp && (!w.length || diem(g))).sort((a, b) => diem(b) - diem(a)).slice(0, 12); d.querySelector("#kq").innerHTML = ds.map(g => `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)"><span>${e(ten(g))}<small style="display:block;color:var(--soft)">${e(g.group || "")}</small></span><button class="btn sm" type="button" data-id="${g.id}">Chọn</button></div>`).join("") || `<p class="dem2" style="padding:12px 0">Không thấy ai trùng tên. Xoá bớt chữ để tìm rộng hơn.</p>`; };
    veK(); d.querySelector("#q").oninput = veK;
    d.querySelector("#kq").onclick = async ev => { const b = ev.target.closest("[data-id]"); if (!b) return; b.disabled = true; const g = S.guests.find(x => x.id === b.dataset.id); try { await API.so("rsvpLink", id, { at: r.at, name: r.name, guest: g.id }); g.rsvp = r; S.khac = S.khac.filter(x => x !== r); App.close(d); ve(); U.toast("Đã gắn vào " + ten(g)); } catch (er) { b.disabled = false; baoLoi(er); } };
  }
  async function taoTuTraLoi(r, b) { b.disabled = true; try { const o = { title: "", name: r.name.slice(0, 60), phone: "", max: 0, note: "", group: NHOM.includes(r.side) ? r.side : "" }, [ma] = await API.so("guestSave", id, { guests: [o] }), g = Object.assign({ sentAt: 0, views: 0, lastView: 0, rsvp: null }, o, { id: ma }); S.guests.push(g); await API.so("rsvpLink", id, { at: r.at, name: r.name, guest: ma }); g.rsvp = r; S.khac = S.khac.filter(x => x !== r); U.toast("Đã thêm vào sổ"); } catch (er) { baoLoi(er); } ve(); }
  const xoaTraLoi = r => hoi(`Xoá câu trả lời của ${e(r.name)}?`, "Dùng khi khách gửi trùng hoặc gửi thử. Không khôi phục được.", "Xoá", async () => { await API.so("rsvpDelete", id, { at: r.at, name: r.name }); S.khac = S.khac.filter(x => x !== r); ve(); });

  /* ---------- câu nhắn và gửi ---------- */
  /* ba loại tin: moi (gửi thiệp), nhac (nhắc trả lời), cam (cảm ơn). Mỗi loại một câu mẫu và một cột giờ gửi */
  const COT_GUI = { moi: "sentAt", nhac: "nhacAt", cam: "camAt" }, KHOA = { moi: "tx-cau-", nhac: "tx-cau-nhac-", cam: "tx-cau-cam-" };
  const goc = loai => { if (loai === "cam") return "Cảm ơn {tên} đã dành tình cảm cho hai đứa mình trong ngày cưới. Gửi {tên} lời cảm ơn và vài tấm ảnh: {link}"; if (loai === "nhac") { const p = U.parts(TX.norm(card.data).party.date); return `Thân gửi {tên}, nhà mình đang chốt số bàn cho ngày cưới${p ? ` ${+p.d}/${+p.m}` : ""}. Nhờ {tên} bấm vào link này báo giúp có đến được không nhé: {link}`; } return "Thân mời {tên} đến chung vui cùng hai đứa mình trong ngày cưới.\nThiệp và chỉ đường ở đây: {link}"; };
  const cauMau = loai => nho(KHOA[loai] + id) || goc(loai), link = g => App.linkMa(id, g.id), dien = (c, g) => (c.includes("{link}") ? c : c + "\n{link}").replace(/\{tên\}|\{ten\}/gi, ten(g)).replace("{link}", link(g)), tin = (g, loai) => dien(cauMau(loai), g);
  function cau(xong, loai = "moi") {
    const d = App.dialog(`<h3>Câu nhắn mẫu</h3><p class="dem2" style="margin-top:6px">{tên} được thay bằng tên khách, {link} thay bằng link riêng. Câu này lưu trên máy đang dùng.</p><div class="nhomn" id="cloai" role="group" aria-label="Loại tin" style="margin-top:12px">${[["moi", "Gửi thiệp"], ["nhac", "Nhắc trả lời"], ["cam", "Cảm ơn"]].map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === loai}">${t}</button>`).join("")}</div><textarea id="ct" rows="5" maxlength="600" aria-label="Câu nhắn mẫu" style="width:100%;margin-top:12px;padding:12px 14px;border:1px solid var(--line);border-radius:3px;font:16px/1.5 var(--sans)">${e(cauMau(loai))}</textarea><div class="tin" id="cx"></div><div class="cuoid"><button class="btn" type="button" id="cd">Dùng câu gốc</button><button class="btn primary" type="button" id="cl">Lưu</button></div>`), t = d.querySelector("#ct"), g = S.guests[0], x = () => { d.querySelector("#cx").textContent = dien(t.value, g); };
    const luu = () => { const v = t.value.trim(); nho(KHOA[loai] + id, v === goc(loai) ? "" : v); };
    x(); t.oninput = x; d.querySelector("#cd").onclick = () => { t.value = goc(loai); x(); }; d.querySelector("#cl").onclick = () => { luu(); App.close(d); U.toast("Đã lưu câu nhắn"); if (typeof xong === "function") xong(); };
    d.querySelector("#cloai").onclick = ev => { const b = ev.target.closest("[data-k]"); if (!b || b.dataset.k === loai) return; luu(); loai = b.dataset.k; d.querySelectorAll("#cloai button").forEach(y => y.setAttribute("aria-pressed", y === b)); t.value = cauMau(loai); x(); };
  }
  const chep = async s => { try { await navigator.clipboard.writeText(s); return true; } catch (er) { return false; } };
  /* đánh dấu đã gửi: hiện ngay, ghi lên máy chủ phía sau theo gói, lỗi thì trả lại như cũ */
  let cho = [], dangGhi = false;
  async function xaDau() {
    if (dangGhi || !cho.length) return; dangGhi = true; const loai = cho[0].loai, gs = cho.filter(x => x.loai === loai); cho = cho.filter(x => x.loai !== loai);
    try { await API.so("guestSent", id, { ids: gs.map(x => x.g.id), sent: true, loai }); } catch (er) { gs.forEach(x => x.g[COT_GUI[loai]] = x.cu); baoLoi(er); if (!document.querySelector(".dlg")) ve(); }
    dangGhi = false; xaDau();
  }
  /* gửi lại thiệp thì giữ giờ gửi đầu; nhắc lại thì ghi giờ nhắc mới nhất */
  const danhDau = async (gs, loai = "moi") => { const c = COT_GUI[loai]; gs = gs.filter(g => loai === "nhac" || !g[c]).map(g => ({ g, loai, cu: g[c] || 0 })); gs.forEach(x => x.g[c] = Date.now()); cho.push(...gs); xaDau(); };
  addEventListener("beforeunload", ev => { if (cho.length || dangGhi) { ev.preventDefault(); ev.returnValue = ""; } });
  /* gửi lần lượt từng khách: chia sẻ xong tự sang người kế tiếp */
  function gui(gs, loai = "moi") {
    const VIEC = { moi: "Gửi", nhac: "Nhắc", cam: "Cảm ơn" }[loai];
    let i = 0, n = 0; const d = App.dialog(`<div id="gg"></div>`, () => ve()), H = d.querySelector("#gg"), dt = matchMedia("(pointer:coarse)").matches && !!navigator.share;
    const tiep = da => { if (da) { danhDau([gs[i]], loai); n++; } i++; i < gs.length ? buoc() : gs.length > 1 ? (H.innerHTML = `<h3>Xong ${gs.length} khách</h3><p style="margin-top:8px">Đã đánh dấu ${{ moi: "gửi", nhac: "nhắc", cam: "cảm ơn" }[loai]} ${n} khách${n < gs.length ? `, bỏ qua ${gs.length - n}` : ""}.${loai === "moi" ? " Khi khách mở link, trạng thái tự đổi thành Đã xem." : loai === "nhac" ? " Khách vừa nhắc sẽ không hiện lại trong hai ngày." : ""}</p><div class="cuoid"><button class="btn primary" type="button" id="dong">Đóng</button></div>`, H.querySelector("#dong").onclick = () => { App.close(d); ve(); }) : (App.close(d), ve()); };
    const buoc = () => {
      const g = gs[i], so = g.phone.replace(/\D/g, "").replace(/^84/, "0");
      H.innerHTML = `<h3>${VIEC} ${e(ten(g))}</h3>${gs.length > 1 ? `<p class="dem2" style="margin-top:4px">Khách ${i + 1} trong ${gs.length}</p>` : ""}<div class="tin">${e(tin(g, loai))}</div>
        <div class="cuoid"><button class="btn lg primary" type="button" id="b1">${dt ? "Chia sẻ" : "Sao chép tin nhắn"}</button>${so.length >= 9 ? `<button class="btn lg" type="button" id="b2">Mở Zalo</button>` : ""}</div>
        <p class="dem2" id="gd" style="margin-top:12px" role="status">${so.length >= 9 ? `Mở Zalo của số ${e(g.phone)}, tin nhắn được sao chép sẵn để bạn dán vào khung chat.` : dt ? "Chọn Zalo, Messenger hoặc tin nhắn, rồi chọn người nhận." : "Dán vào Zalo hoặc Messenger của khách."}</p>
        <div class="cuoid" style="margin-top:14px"><button class="btn sm" type="button" id="b3">Sửa câu nhắn</button>${dt ? `<button class="btn sm" type="button" id="b4">Sao chép</button>` : ""}<button class="btn sm" type="button" id="b5">${gs.length > 1 ? "Bỏ qua" : "Đóng"}</button></div>`;
      const xong = t => { H.querySelector("#gd").textContent = t; const b = H.querySelector("#b1"); b.textContent = gs.length > 1 && i < gs.length - 1 ? "Đã gửi, sang khách kế tiếp" : "Đã gửi xong"; b.onclick = () => tiep(true); };
      const sao = async () => (await chep(tin(g, loai))) ? xong("Đã sao chép. Dán vào khung chat của khách rồi bấm nút xanh.") : (H.querySelector("#gd").textContent = "Máy không cho sao chép tự động. Hãy giữ tay lên tin nhắn ở trên để chép.");
      H.querySelector("#b1").onclick = async () => { if (!dt) return sao(); try { await navigator.share({ text: tin(g, loai) }); tiep(true); } catch (er) { if (er.name !== "AbortError") sao(); } };
      if (H.querySelector("#b2")) H.querySelector("#b2").onclick = () => { chep(tin(g, loai)); open("https://zalo.me/" + so, "_blank", "noopener"); xong("Tin nhắn đã được sao chép. Dán vào khung chat Zalo rồi quay lại bấm nút xanh."); };
      H.querySelector("#b3").onclick = () => cau(buoc, loai); if (H.querySelector("#b4")) H.querySelector("#b4").onclick = sao; H.querySelector("#b5").onclick = () => gs.length > 1 ? tiep(false) : (App.close(d), ve());
    };
    buoc();
  }

  /* ---------- mã QR ---------- */
  const maQR = s => { const q = qrcode(0, "M"); q.addData(s, "Byte"); q.make(); return q; };
  const veQR = (q, w) => { const n = q.getModuleCount(), o = Math.floor(w / (n + 8)), L = o * (n + 8), c = document.createElement("canvas"); c.width = c.height = L; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, L, L); x.fillStyle = "#26281c"; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + 4) * o, (i + 4) * o, o, o); return c; };
  function qr(g) {
    const c = veQR(maQR(link(g)), 720), d = App.dialog(`<h3>Mã QR của ${e(ten(g))}</h3><p class="dem2" style="margin-top:6px">Quét là mở thiệp có tên khách. Dán lên thiệp giấy hoặc gửi ảnh qua tin nhắn.</p><img class="qr" alt="Mã QR mở thiệp của ${e(ten(g))}"><div class="cuoid"><button class="btn primary" type="button" id="qt">Tải ảnh</button><button class="btn" type="button" id="qi">In</button><button class="btn" type="button" id="ql">Sao chép link</button></div>`);
    d.querySelector("img").src = c.toDataURL();
    d.querySelector("#ql").onclick = () => App.copy(link(g)); d.querySelector("#qi").onclick = () => inQR([g]);
    d.querySelector("#qt").onclick = async () => XL.tai(await anhQR(g), tepQR(g));
  }
  const tepQR = (g, i) => (i ? String(i).padStart(3, "0") + " " : "QR ") + (bo(ten(g)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "khach") + ".png";
  async function anhQR(g) {
      const c = veQR(maQR(link(g)), 720);
      await document.fonts.load('500 40px "Noto Serif Display"', ten(g)).catch(() => {});
      const o = document.createElement("canvas"); o.width = 900; o.height = 1120; const x = o.getContext("2d"); x.fillStyle = "#fffefa"; x.fillRect(0, 0, 900, 1120); x.drawImage(c, (900 - c.width) / 2, 60); x.textAlign = "center"; x.fillStyle = "#26281c"; let s = 58; const F = () => x.font = `500 ${s}px "Noto Serif Display",serif`; F(); while (x.measureText(ten(g)).width > 800 && s > 26) { s -= 2; F(); } x.fillText(ten(g), 450, 890); x.fillStyle = "#646350"; x.font = '400 30px "Be Vietnam Pro",sans-serif'; x.fillText("Quét mã để mở thiệp cưới", 450, 960); x.fillText(doi, 450, 1010);
      return new Promise(ok => o.toBlob(ok, "image/png"));
  }
  /* nhiều khách một lúc: in ra giấy, hoặc tải một tệp nén chứa ảnh từng người */
  function qrLoat(gs) {
    if (!gs.length) return U.toast("Chưa có khách nào để làm mã QR");
    const d = App.dialog(`<h3>Mã QR của ${gs.length} khách</h3><p class="dem2" style="margin-top:6px">Mỗi khách một mã riêng: quét để mở thiệp, và để check-in ở cửa tiệc.</p><div class="cuoid"><button class="btn primary" type="button" id="qin">In ra giấy A4</button><button class="btn" type="button" id="qzip">Tải ảnh từng khách</button></div><p class="dem2" id="qs" role="status" style="margin-top:12px">Ảnh tải về là một tệp nén .zip, mở ra có đủ ảnh theo tên khách.</p>`);
    d.querySelector("#qin").onclick = () => inQR(gs);
    d.querySelector("#qzip").onclick = async ev => {
      ev.target.disabled = true; const fs = [];
      try { for (let i = 0; i < gs.length && d.isConnected; i++) { fs.push([tepQR(gs[i], i + 1), new Uint8Array(await (await anhQR(gs[i])).arrayBuffer())]); if (i % 5 === 0) { d.querySelector("#qs").textContent = `Đang làm ${i + 1} trong ${gs.length} ảnh…`; await new Promise(r => setTimeout(r)); } }
        if (!d.isConnected) return; XL.tai(XL.zip(fs), `Ma QR ${bo(doi).replace(/[^a-z0-9]+/g, "-")}.zip`); d.querySelector("#qs").textContent = `Đã tải ${fs.length} ảnh.`; }
      catch (er) { d.querySelector("#qs").textContent = "Máy không đủ bộ nhớ. Hãy lọc theo nhóm rồi tải từng phần."; }
      ev.target.disabled = false;
    };
  }
  function inQR(gs) {
    $("#in").innerHTML = gs.map(g => { const q = maQR(link(g)), n = q.getModuleCount(); let p = ""; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) p += `M${j} ${i}h1v1h-1z`; return `<div><svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><path d="${p}"/></svg><b>${e(ten(g))}</b>Quét mã để mở thiệp</div>`; }).join("");
    document.querySelectorAll(".dlg").forEach(d => d.remove()); setTimeout(() => print(), 60);
  }

  /* ---------- Excel ---------- */
  const COT = [["title", "Xưng hô", /^(xung ho|danh xung|vai ve)/], ["name", "Tên khách", /^(ho va ten|ho ten|ten|khach|name|full ?name|nguoi nhan)/], ["group", "Nhóm", /^(nhom|ben|nha|phan loai|quan he|group)/], ["phone", "Số điện thoại", /^(so dien thoai|dien thoai|sdt|so dt|dt|phone|tel|mobile|zalo)/], ["max", "Số người mời", /^(so nguoi|so luong|sl|so khach|toi da|so ghe)/], ["note", "Ghi chú", /^(ghi chu|note|chu thich|dia chi)/]];
  function xuat() {
    const tenBan = {}; (S.tables || []).forEach(t => tenBan[t.id] = t.name);
    const ds = danh(), rows = [["Xưng hô", "Tên khách", "Nhóm", "Số điện thoại", "Số người mời", "Ghi chú", "Trạng thái", "Số người đến", "Trả lời thêm", "Ngày gửi", "Số lần mở", "Bàn", "Giờ tới tiệc", "Số người tới", "Link riêng"]], ng = t => t ? new Date(t).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "";
    ds.forEach(g => rows.push([g.title, g.name, g.group, g.phone, g.max || "", g.note, TT[tt(g)], tt(g) === "den" ? soN(g.rsvp) : "", g.rsvp ? g.rsvp.answers : "", ng(g.sentAt), g.views || "", tenBan[g.table] || "", ng(g.checkinAt), g.arrived || "", link(g)]));
    if (!loc && !nhom && !tim) S.khac.forEach(r => rows.push(["", r.name, r.side, "", "", "Trả lời qua link chung", r.attend === "Có" ? TT.den : TT.ko, r.attend === "Có" ? soN(r) : "", r.answers, "", "", "", "", "", ""]));
    XL.tai(XL.write("Khách mời", rows, [10, 28, 14, 16, 13, 24, 14, 13, 28, 18, 10, 14, 18, 12, 60]), `Khach moi ${bo(doi).replace(/[^a-z0-9]+/g, "-")}.xlsx`); U.toast(`Đã xuất ${rows.length - 1} dòng`);
  }
  const sua0 = p => { let x = String(p || "").trim(); const so = x.replace(/[\s.\-()]/g, ""); if (/^[35789]\d{8}$/.test(so)) x = "0" + so; else if (/^84\d{9}$/.test(so)) x = "0" + so.slice(2); return x; };   // Excel hay làm mất số 0 đầu
  function nhap() {
    const d = App.dialog(`<h3>Nhập danh sách khách</h3><div id="nb"><p style="margin-top:8px;color:var(--soft)">Chọn tệp Excel (.xlsx) hoặc .csv. Tệp được đọc ngay trên máy bạn, xem trước rồi mới lưu.</p><div class="cuoid"><label class="btn primary" style="cursor:pointer">Chọn tệp<input type="file" id="nf" accept=".xlsx,.csv,.tsv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" style="position:absolute;opacity:0;width:1px;height:1px"></label><button class="btn" type="button" id="nm">Tải tệp mẫu</button></div>
      <label class="field"><span>Hoặc dán danh sách vào đây</span><textarea id="nd" rows="6" placeholder="Cô Lan và gia đình&#10;Anh Nam&#10;Bạn Tuấn" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:3px;font:16px/1.5 var(--sans)"></textarea><small>Mỗi dòng một khách, hoặc chép cả bảng từ Excel.</small></label><p class="err" id="ne" role="alert" hidden style="margin-top:12px"></p><div class="cuoid"><button class="btn" type="button" id="nx">Xem trước</button></div></div>`);
    d.querySelector(".box").style.maxWidth = "760px"; const loi = m => { const x = d.querySelector("#ne"); x.textContent = m; x.hidden = false; };
    d.querySelector("#nm").onclick = () => XL.tai(XL.write("Khách mời", [COT.map(c => c[1]), ["Cô", "Lan và gia đình", "Nhà gái", "0912345678", 4, ""], ["Anh", "Nam", "Bạn bè", "", 2, "Bạn đại học"]], [10, 28, 14, 16, 14, 24]), "Mau danh sach khach.xlsx");
    d.querySelector("#nf").onchange = async ev => { const f = ev.target.files[0]; if (!f) return; try { xemTruoc(d, await XL.read(f)); } catch (er) { loi(er.xl ? er.message : "Không đọc được tệp này. Hãy mở bằng Excel rồi lưu lại dạng .xlsx."); } ev.target.value = ""; };
    d.querySelector("#nx").onclick = () => { const s = d.querySelector("#nd").value; s.trim() ? xemTruoc(d, XL.text(s)) : loi("Chưa có gì để nhập. Chọn tệp hoặc dán danh sách."); };
    function xemTruoc(d, raw) {
      /* tìm dòng tiêu đề trong 10 dòng đầu; không có thì coi cột nhiều chữ nhất là tên */
      let h = -1, cot = {}; const nhanCot = r => { const m = {}; r.forEach((c, i) => { const k = COT.find(x => !(x[0] in m) && x[2].test(bo(c))); if (k) m[k[0]] = i; }); return m; };
      for (let i = 0; i < Math.min(10, raw.length); i++) { const m = nhanCot(raw[i]), o = "name" in m ? bo(raw[i][m.name]).replace(/\(.*|[*:.]+$/g, "").trim() : "";
        /* phải chắc là tiêu đề, không thì khách ở dòng đầu bị mất: ô tên đúng là tên cột, hoặc có từ ba tên cột trở lên và không có số */
        if (o && (/^(ho va ten|ho ten|ten|ten (day du|khach|khach moi|nguoi nhan|goi)|ho ten khach|ho va ten khach|khach|khach moi|name|full ?name|nguoi nhan)$/.test(o) || Object.keys(m).length > 2 && !/\d/.test(raw[i].join("")))) { h = i; cot = m; break; } }
      const nc = Math.max(0, ...raw.map(r => r.length)); if (!nc || !raw.some(r => r.some(Boolean))) return loi("Tệp không có dòng nào.");
      /* không có tiêu đề: đoán từng cột theo nội dung. Tên là cột nhiều chữ khác nhau nhất trong những cột còn lại */
      if (h < 0) {
        const C = Array.from({ length: nc }, (_, i) => raw.map(r => bo(r[i])).filter(Boolean)), het = (i, r) => C[i].length > 0 && C[i].every(x => r.test(x)), nhan = (k, r) => { const i = C.findIndex((_, j) => !Object.values(cot).includes(j) && het(j, r)); if (i >= 0) cot[k] = i; };
        if (nc > 1) { nhan("title", /^(anh|chi|co|chu|bac|ong|ba|ban|em|cau|mo|di|duong|thim|gia dinh|anh chi|co chu|ong ba|vo chong)$/); nhan("group", /^(khach |ben )?(nha trai|nha gai|gia dinh|ban be|dong nghiep)$/); nhan("phone", /^\+?[\d\s.\-()]{9,}$/); }
        const diem = C.map((x, i) => Object.values(cot).includes(i) ? -1 : new Set(x.filter(y => /[a-z]{2}/.test(y))).size); cot.name = diem.indexOf(Math.max(...diem));
      }
      let boTrung = true, macDinh = "";
      const co = {}; S.guests.forEach(g => co[bo(ten(g))] = 1);
      const doc = () => { const thay = {}; return raw.map((r, i) => ({ r, i })).filter(x => x.i > h && x.r.some(Boolean)).map(({ r, i }) => {
        const v = k => k in cot ? String(r[cot[k]] || "").replace(/\s+/g, " ").trim() : "", g = { title: v("title").slice(0, 30), name: v("name"), group: (v("group") || macDinh).slice(0, 40), phone: sua0(v("phone")), max: 0, note: v("note").slice(0, 200) }, bad = [], canh = [];
        const gn = nhoms().find(n => bo(n) === bo(g.group)); if (gn) g.group = gn;
        if (!g.name) bad.push("Thiếu tên khách"); else if (g.name.length > 60) bad.push("Tên dài quá 60 chữ");
        const m = v("max"); if (m) { const s = parseInt(m, 10); if (!(s >= 0 && s <= 20) || !/^\d+(\.0+)?$/.test(m)) bad.push(`Số người “${m}” phải từ 1 đến 20`); else g.max = s; }
        if (g.phone && g.phone.replace(/\D/g, "").length < 9) canh.push("Số điện thoại có vẻ thiếu số"); if (g.phone.length > 20) bad.push("Số điện thoại quá dài");
        const k = bo(ten(g)), trung = k && (co[k] ? "Đã có trong sổ" : thay[k] ? `Trùng với dòng ${thay[k]}` : ""); if (k && !thay[k]) thay[k] = i + 1;
        return { g, dong: i + 1, bad, canh, trung }; }); };
      const veX = () => {
        const ds = doc(), xau = ds.filter(x => x.bad.length), tr = ds.filter(x => !x.bad.length && x.trung), ok = ds.filter(x => !x.bad.length && !(boTrung && x.trung)), dau = r => [...r].sort((a, b) => (b.bad.length ? 2 : b.trung ? 1 : 0) - (a.bad.length ? 2 : a.trung ? 1 : 0) || a.dong - b.dong).slice(0, 200), dau0 = h >= 0 ? raw[h] : [];
        d.querySelector("#nb").innerHTML = `<p style="margin-top:8px"><b>${ok.length} khách sẽ được thêm.</b>${xau.length ? ` ${xau.length} dòng có lỗi sẽ bỏ qua.` : ""}${tr.length ? ` ${tr.length} dòng trùng tên.` : ""}${h >= 0 ? ` Dòng ${h + 1} là tiêu đề cột.` : ""}</p>
          ${nc > 1 ? `<div class="hai">${COT.map(c => `<label class="field"><span>${c[1]}</span><select data-c="${c[0]}"><option value="">Không có</option>${Array.from({ length: nc }, (_, i) => `<option value="${i}"${cot[c[0]] === i ? " selected" : ""}>${e("Cột " + (i + 1) + (dau0[i] ? ": " + dau0[i].slice(0, 24) : ""))}</option>`).join("")}</select></label>`).join("")}</div>` : ""}
          <label class="field"><span>Khách chưa ghi nhóm thì xếp vào</span><select id="nmd"><option value="">Để trống</option>${nhoms().map(n => `<option${n === macDinh ? " selected" : ""}>${e(n)}</option>`).join("")}</select></label>
          ${tr.length ? `<label style="display:flex;gap:10px;align-items:center;margin-top:14px;min-height:44px"><input type="checkbox" id="nt" style="width:20px;height:20px"${boTrung ? " checked" : ""}>Bỏ qua ${tr.length} dòng trùng tên</label>` : ""}
          <div class="xemt" tabindex="0" aria-label="Xem trước danh sách"><table><thead><tr><th>Dòng</th><th>Khách</th><th>Nhóm</th><th>Điện thoại</th><th>Số người</th></tr></thead><tbody>${dau(ds).map(x => `<tr class="${x.bad.length ? "bad" : x.trung ? "trung" : ""}"><td>${x.dong}</td><td>${e(ten(x.g)) || "–"}${[...x.bad, x.trung, ...x.canh].filter(Boolean).map(t => `<em>${e(t)}</em>`).join("")}</td><td>${e(x.g.group)}</td><td>${e(x.g.phone)}</td><td>${x.g.max || ""}</td></tr>`).join("")}</tbody></table></div>${ds.length > 200 ? `<p class="dem2" style="margin-top:6px">Hiện 200 dòng đầu, dòng có lỗi xếp trước.</p>` : ""}
          <p class="err" id="ne" role="alert" hidden style="margin-top:12px"></p><div class="cuoid"><button class="btn" type="button" id="nl">Chọn tệp khác</button><button class="btn primary" type="button" id="no"${ok.length ? "" : " disabled"}>Thêm ${ok.length} khách</button></div>`;
        d.querySelectorAll("[data-c]").forEach(s => s.onchange = () => { s.value === "" ? delete cot[s.dataset.c] : cot[s.dataset.c] = +s.value; veX(); }); d.querySelector("#nmd").onchange = ev => { macDinh = ev.target.value; veX(); }; if (d.querySelector("#nt")) d.querySelector("#nt").onchange = ev => { boTrung = ev.target.checked; veX(); };
        d.querySelector("#nl").onclick = () => { App.close(d); nhap(); };
        const du = S.toiDa ? Math.max(0, S.toiDa - S.guests.length) : Infinity, no = d.querySelector("#no");
        if (ok.length > du) { loi(`Bản dùng thử có tối đa ${S.toiDa} khách, sổ đang có ${S.guests.length}. ${du ? `Bạn thêm trước ${du} khách đầu, kích hoạt xong nhập lại danh sách này, ai có rồi sẽ được bỏ qua.` : "Kích hoạt thiệp để thêm khách."}`); d.querySelector("#ne").removeAttribute("role"); no.textContent = `Thêm ${du} khách đầu`; no.disabled = !du; ok.length = du; }
        no.onclick = async ev => {
          if (S.guests.length + ok.length > 1000) return loi(`Mỗi thiệp tối đa 1.000 khách. Sổ đang có ${S.guests.length}, bạn chỉ thêm được ${1000 - S.guests.length}.`);
          const b = ev.target; b.disabled = true; b.textContent = "Đang lưu…";
          try { const ds = ok.map(x => x.g), ma = await API.so("guestSave", id, { guests: ds }); ds.forEach((g, i) => S.guests.push(Object.assign({ sentAt: 0, views: 0, firstView: 0, lastView: 0, rsvp: null }, g, { id: ma[i] }))); App.close(d); loc = nhom = tim = ""; ve(); U.toast(`Đã thêm ${ds.length} khách`); }
          catch (er) { b.disabled = false; b.textContent = `Thêm ${ok.length} khách`; if (er.code === undefined) { loi("Mạng yếu, chưa biết đã lưu xong chưa. Hãy bấm Tải lại ở sổ khách để kiểm tra trước khi nhập lần nữa."); } else loi(er.message); }
        };
      };
      veX();
    }
  }

  /* ---------- khởi động ---------- */
  App.header("my");
  if (!id) { location.replace("my.html"); return; }
  if (!API.session()) return dangNhap();
  tai().then(() => { if (location.hash === "#camon" && card) { try { history.replaceState(null, "", location.pathname + location.search); } catch (er) {} camOn(); } });
  /* quay lại tab sau hơn một phút thì cập nhật trạng thái đã xem, đã trả lời */
  document.addEventListener("visibilitychange", () => { if (!document.hidden && moc && Date.now() - moc > 6e4 && !document.querySelector(".dlg") && !cho.length && !dangGhi) tai(true); });
})();
