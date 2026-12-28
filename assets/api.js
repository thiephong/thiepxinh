/* Gọi backend Apps Script. Khi APP.API_URL để trống thì chạy chế độ demo (lưu trong trình duyệt). */
(function () {
  const A = window.APP, DEMO = !A.API_URL;
  const SKEY = "tx-session", DKEY = "tx-demo-db";
  const ls = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };

  /* Google thỉnh thoảng treo một yêu cầu. Lệnh chỉ đọc: quá 7 giây thì gọi thêm một lượt, lượt nào xong trước dùng lượt đó.
     Lệnh ghi: chỉ gửi một lần để không ghi hai lần, quá hạn thì báo để người dùng bấm lại */
  const DOC = /^(card|myCards|guestList|guests|cauHinh|whoami|music|quetMo|tplList|tplGet|tplVersions|adHome|adErrors|adCards|adOrders|adUsers|adLog|adReviews|adAssets)$/;
  const mot = async (body, han) => { const c = new AbortController(), h = setTimeout(() => c.abort(), han); try { return await (await fetch(A.API_URL, { method: "POST", body, signal: c.signal })).json(); } finally { clearTimeout(h); } };
  const gui = (a, body) => !DOC.test(a) ? mot(body, a === "upload" ? 12e4 : 6e4) : new Promise((ok, hong) => {
    let so = 0, dang = 0, het = false, hen = 0;
    const ban = () => {
      clearTimeout(hen); if (het) return; so++; dang++; if (so < 3) hen = setTimeout(ban, so === 1 ? 7000 : 9000);
      mot(body, 25000).then(j => { if (!het) { het = true; clearTimeout(hen); ok(j); } }, er => {
        dang--; if (het) return;
        if (so < 3 && navigator.onLine !== false) { clearTimeout(hen); hen = setTimeout(ban, 300 * so); } else if (!dang) { het = true; clearTimeout(hen); hong(er); }
      });
    };
    ban();
  });

  /* ---------- tự báo lỗi về trang quản trị ----------
     Chỉ gửi: tên trang, tên lỗi, tệp và dòng, loại máy. Không gửi link đầy đủ, mã thiệp, tên hay email. Mỗi lượt mở trang báo tối đa 4 lỗi khác nhau */
  const GOC = new URL(".", (document.currentScript || {}).src || location.href).href.replace(/assets\/$/, ""), daBao = {}; let soBao = 0;
  const TAT = DEMO || (/^(localhost|127\.|\[::1)/.test(location.hostname) && !window.THU_LOI);
  const may = () => {
    const u = navigator.userAgent, v = (r, t) => { const m = r.exec(u); return m ? t + " " + m[1] : ""; };
    const m = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : "Máy khác";
    return m + ", " + (/Zalo/i.test(u) ? "trong Zalo" : /FBAN|FBAV|Messenger/.test(u) ? "trong Facebook" : v(/Edg\/(\d+)/, "Edge") || v(/(?:Chrome|CriOS)\/(\d+)/, "Chrome") || v(/(?:Firefox|FxiOS)\/(\d+)/, "Firefox") || v(/Version\/(\d+)/, "Safari") || "trình duyệt khác");
  };
  function baoLoi(ten, cho) {
    ten = String(ten || "").slice(0, 400); const trang = location.href.split(/[?#]/)[0].replace(GOC, "") || "index.html", k = ten;
    if (TAT || !ten || daBao[k] || soBao >= 4 || navigator.onLine === false) return; daBao[k] = 1; soBao++;
    try { fetch(A.API_URL, { method: "POST", keepalive: true, body: JSON.stringify({ a: "loi", trang, ten, cho: String(cho || "").replace(GOC, "").slice(0, 200), may: may() }) }).catch(() => {}); } catch (e) {}
  }
  window.BaoLoi = baoLoi;   /* thiệp chạy trong khung riêng, engine.js chuyển lỗi ra đây */
  const cuaMinh = x => String(x || "").includes(GOC);   /* bỏ lỗi của tiện ích trình duyệt và của trang khác */
  const viTri = st => (String(st || "").split("\n").find(cuaMinh) || "").replace(/^.*?(https?:)/, "$1").replace(/\?[^:)]*/, "").replace(/\)$/, "");
  addEventListener("error", ev => {
    const t = ev.target;
    if (t && t.tagName === "SCRIPT") { if (cuaMinh(t.src)) setTimeout(() => baoLoi("Không tải được tệp " + t.src.split("?")[0].replace(GOC, "")), 1500); return; }
    if (!ev.message || /ResizeObserver loop/.test(ev.message) || !cuaMinh(ev.filename)) return;
    baoLoi(ev.message.replace(/^Uncaught /, ""), ev.filename.split("?")[0] + ":" + ev.lineno);
  }, true);
  addEventListener("unhandledrejection", ev => {
    const r = ev.reason; if (!r || !r.stack || r.code !== undefined || r.name === "AbortError" || r.name === "NotAllowedError" || !cuaMinh(r.stack)) return;
    if (/Failed to fetch|Load failed|NetworkError|network connection/i.test(r.message)) return;   /* mạng yếu, không phải lỗi web */
    baoLoi(r.name + ": " + r.message, viTri(r.stack));
  });

  async function call(a, body = {}) {
    const s = ls.get(SKEY, null); let j;
    try { j = await gui(a, JSON.stringify({ a, token: s && s.token, ...body })); }
    catch (er) { if (navigator.onLine !== false && (er.name === "AbortError" || er.name === "SyntaxError")) baoLoi(er.name === "AbortError" ? "Máy chủ không trả lời, lệnh " + a : "Máy chủ trả lời sai dạng, lệnh " + a); throw er; }
    if (!j.ok) {
      if (j.code === "AUTH") { localStorage.removeItem(SKEY); }
      const er = new Error(j.error || "Lỗi máy chủ"); er.code = j.code || ""; er.extra = j.extra || null;
      throw er;
    }
    return j.data;
  }

  /* ---------- chế độ demo ---------- */
  const db = () => ls.get(DKEY, { cards: {}, rsvp: {}, wishes: {} });
  const save = d => { if (!ls.set(DKEY, d)) throw new Error("Bộ nhớ trình duyệt đã đầy, hãy dùng ảnh nhỏ hơn"); };
  const isActive = c => c.status === "paid" || Date.now() < c.trialEnd;
  const ra = c => ({ ...c, active: isActive(c), mine: 1, moc: c.draftAt || c.updated, draft: c.draft || null, draftAt: c.draftAt || 0 });
  const demo = {
    async getCard(id) {
      const d = db(), c = d.cards[id];
      if (!c || c.deletedAt) throw new Error("Không tìm thấy thiệp");
      return { ...ra(c), wishes: (d.wishes[id] || []).slice().reverse() };
    },
    async myCards(o) { return Object.values(db().cards).filter(c => !!c.deletedAt === !!(o && o.trash)).sort((a, b) => b.updated - a.updated).map(c => ({ ...ra(c), hetHan: c.deletedAt + 30 * 864e5, rsvpCount: (db().rsvp[c.id] || []).length })); },
    async saveCard({ id, template, data, base, nhap }) {
      const d = db(), now = Date.now();
      if (!id) {
        id = (U.slugify(data.groom && data.groom.short) + "-" + U.slugify(data.bride && data.bride.short)).replace(/^-|-$/g, "") || "thiep";
        id += "-" + Math.random().toString(36).slice(2, 6);
        d.cards[id] = { id, created: now, trialEnd: now + A.TRIAL_DAYS * 864e5, status: "trial" };
      }
      if (d.cards[id].status === "paid" && d.cards[id].paidTier === "standard" && (A.PREMIUM || []).includes(template)) { const er = new Error("Mẫu này thuộc hạng Cao cấp, thiệp cần nâng hạng trước khi đổi"); er.code = "UPGRADE"; throw er; }
      if (base && d.cards[id].updated && base !== (d.cards[id].draftAt || d.cards[id].updated)) { const er = new Error("Thiệp vừa được sửa ở nơi khác"); er.code = "CONFLICT"; throw er; }
      Object.assign(d.cards[id], nhap ? { draft: { template, data }, draftAt: now } : { template, data, updated: now, draft: null, draftAt: 0 });
      save(d);
      return ra(d.cards[id]);
    },
    async upload(dataURL) { return dataURL; },
    async rsvp(id, r) { const d = db(); (d.rsvp[id] = d.rsvp[id] || []).push({ ...r, at: Date.now() }); save(d); return true; },
    async wish(id, w) { const d = db(); (d.wishes[id] = d.wishes[id] || []).push({ ...w, at: Date.now() }); save(d); return (d.wishes[id] || []).slice().reverse(); },
    async guests(id) { const d = db(); return { rsvp: d.rsvp[id] || [], wishes: (d.wishes[id] || []).filter(w => !w.hidden) }; },
    async hideWish(id, at) { const d = db(); (d.wishes[id] || []).forEach(w => { if (String(w.at) === String(at)) w.hidden = 1; }); save(d); return true; },
    async deleteCard(id) { const d = db(); d.cards[id].deletedAt = Date.now(); save(d); return true; },
    async restoreCard(id) { const d = db(); delete d.cards[id].deletedAt; save(d); return true; },
    async hideCard(id, an) { const d = db(); d.cards[id].an = an ? 1 : 0; save(d); return !!an; },
    async purgeCard(id) { const d = db(); delete d.cards[id]; delete d.rsvp[id]; delete d.wishes[id]; save(d); return true; },
    async dropDraft(id) { const d = db(), c = d.cards[id]; c.draft = null; c.draftAt = 0; save(d); return ra(c); },
    async copyCard(id) { const c = db().cards[id], n = c.draft || c; return demo.saveCard({ template: n.template, data: n.data }); },
    async activate(id, up) { const d = db(), c = d.cards[id]; if (c) { c.status = "paid"; c.paidTier = up || c.paidTier === "premium" || (A.PREMIUM || []).includes(c.template) ? "premium" : "standard"; save(d); } return true; }
  };

  /* ---------- giá, hạng mẫu, mẫu ẩn, thông báo: chủ web đổi trong trang quản trị ----------
     Trang mở lên dùng ngay bản nhớ trên máy (hoặc config.js), rồi hỏi máy chủ; có thay đổi thì phát sự kiện "tx-cfg" để trang vẽ lại */
  const CKEY = "tx-cfg", apDung = c => { if (!c || !c.price) return; Object.assign(A, { PRICE: c.price, PRICE_PREMIUM: c.pricePremium, PREMIUM: c.premium, AN: c.an || [], THONG_BAO: c.thongBao || "", TRANG: c.trang || {}, HOI: c.hoi || [], DANH_GIA: c.danhGia || [] }); ["trialDays:TRIAL_DAYS", "thuKhach:THU_KHACH", "thuAnh:THU_ANH"].forEach(x => { const [k, t] = x.split(":"); if (c[k] !== undefined) A[t] = c[k]; }); if (c.noiBat) A.NOI_BAT = c.noiBat; };
  A.AN = []; A.THONG_BAO = ""; A.DANH_GIA = []; A.THU_KHACH = 20; A.THU_ANH = 5;   /* giới hạn bản dùng thử, giống Code.gs; 0 là không giới hạn */
  let cfg = DEMO ? null : ls.get(CKEY, null), hoi = null; if (cfg) apDung(cfg.c);
  const nhanCfg = c => { const moi = JSON.stringify(c) !== JSON.stringify(cfg && cfg.c); cfg = { c, at: Date.now() }; ls.set(CKEY, cfg); apDung(c); if (moi) dispatchEvent(new Event("tx-cfg")); return c; };

  /* ---------- mẫu canvas (chế độ demo: lưu trong trình duyệt, coi như admin) ---------- */
  const TKEY = "tx-demo-tpl";
  const tdb = () => ls.get(TKEY, { t: {}, v: {} });
  const tsave = d => { if (!ls.set(TKEY, d)) throw new Error("Bộ nhớ trình duyệt đã đầy"); };
  const terr = (m, code, extra) => { const e = new Error(m); e.code = code; e.extra = extra || null; return e; };
  const demoTpl = {
    whoami: () => ({ email: "demo@local", name: "Admin demo", admin: true }),
    tplList: () => Object.values(tdb().t).map(t => ({ ...t, design: undefined })).sort((a, b) => b.updated - a.updated),
    tplGet: ({ id, version }) => {
      const d = tdb(), t = d.t[id]; if (!t) throw terr("Không tìm thấy mẫu", "NOTFOUND");
      if (version === "draft") return { ...t, version: "draft", currentVersion: t.version || 0, design: JSON.parse(JSON.stringify(t.design)) };
      const v = version == null || version === "current" ? t.version : +version, row = (d.v[id] || []).find(x => x.version === v);
      if (!row) throw terr("Mẫu chưa có phiên bản xuất bản", "NOTFOUND");
      return { ...t, version: v, design: row.design };
    },
    tplCreate: b => { const d = tdb(), id = b.id; if (d.t[id]) throw terr("Đã có mẫu với mã " + id, "EXISTS"); const now = Date.now(); d.t[id] = { id, name: b.name || id, category: b.category || "thiep-cuoi", status: "draft", version: 0, rev: 1, design: b.design, created: now, updated: now, updatedBy: "demo@local" }; tsave(d); return { ...d.t[id], design: undefined }; },
    tplSaveDraft: b => { const d = tdb(), t = d.t[b.id]; if (!t) throw terr("Không tìm thấy mẫu", "NOTFOUND"); if (b.baseRev != null && b.baseRev !== t.rev) throw terr("Bản nháp đã được lưu ở nơi khác. Hãy tải lại để tránh ghi đè.", "CONFLICT", { rev: t.rev }); Object.assign(t, { design: b.design, rev: t.rev + 1, updated: Date.now() }, b.name ? { name: b.name } : {}); tsave(d); return { rev: t.rev, updated: t.updated }; },
    tplPublish: b => { const d = tdb(), t = d.t[b.id]; if (b.baseRev != null && b.baseRev !== t.rev) throw terr("Bản nháp trên máy chủ mới hơn", "CONFLICT"); const list = d.v[b.id] = d.v[b.id] || []; const v = list.reduce((m, x) => Math.max(m, x.version), 0) + 1; list.push({ version: v, note: b.note || "", created: Date.now(), by: "demo@local", design: JSON.parse(JSON.stringify(t.design)) }); Object.assign(t, { version: v, status: "published", updated: Date.now() }); tsave(d); return { version: v }; },
    tplVersions: b => { const d = tdb(), t = d.t[b.id]; return (d.v[b.id] || []).map(x => ({ version: x.version, note: x.note, created: x.created, by: x.by, current: x.version === t.version })).sort((a, b) => b.version - a.version); },
    tplRestore: b => { const d = tdb(), t = d.t[b.id], row = (d.v[b.id] || []).find(x => x.version === +b.version); if (!row) throw terr("Không tìm thấy phiên bản", "NOTFOUND"); t.design = JSON.parse(JSON.stringify(row.design)); t.rev++; t.updated = Date.now(); tsave(d); return { rev: t.rev, design: t.design }; },
    tplStatus: b => { const d = tdb(); d.t[b.id].status = b.status; tsave(d); return true; },
    tplDuplicate: b => { const t = tdb().t[b.id]; return demoTpl.tplCreate({ id: b.newId, name: b.name || t.name + " (bản sao)", design: t.design }); }
  };
  const tpl = (a, b = {}) => DEMO ? Promise.resolve().then(() => demoTpl[a](b)) : call(a, b);

  window.API = {
    demo: DEMO,
    session: () => ls.get(SKEY, null),
    logout() { localStorage.removeItem(SKEY); location.href = "index.html"; },
    async loginGoogle(credential) { const s = await call("login", { idToken: credential }); ls.set(SKEY, s); return s; },
    loginDemo() { const s = { token: "demo", name: "Khách demo", email: "demo@local" }; ls.set(SKEY, s); return s; },
    /* trình sửa: fresh để luôn đọc bản mới nhất. Khách mở thiệp: g là mã trên link riêng */
    getCard: (id, o) => DEMO ? demo.getCard(id) : call("card", Object.assign({ id }, o)),
    /* đọc cấu hình mới nhất, 5 phút hỏi lại một lần; mất mạng thì dùng bản đang có */
    cauHinh(gap) { if (DEMO || (!gap && cfg && Date.now() - cfg.at < 3e5)) return Promise.resolve(cfg && cfg.c); return hoi = hoi || call("cauHinh").then(nhanCfg, () => cfg && cfg.c).finally(() => { hoi = null; }); },
    payReport: (id, amount) => DEMO ? Promise.resolve({}) : call("payReport", { id, amount }),
    /* quản trị: máy chủ kiểm quyền từng lệnh */
    ad: (a, o) => DEMO ? Promise.reject(Object.assign(new Error("Chế độ demo không có trang quản trị"), { code: "DEMO" })) : call("ad" + a, o).then(r => a === "Conf" ? nhanCfg(r) : r),
    /* email nhắc hạn: không truyền bat thì chỉ đọc */
    thuNhac: bat => call("thuNhac", bat === undefined ? {} : { bat }),
    seen: (id, g) => DEMO ? Promise.resolve() : call("seen", { id, g }),
    myCards: o => DEMO ? demo.myCards(o) : call("myCards", o),
    saveCard: c => DEMO ? demo.saveCard(c) : call("save", Object.assign({ v: 2 }, c)),                                    /* xuất bản: khách thấy ngay */
    saveDraft: c => DEMO ? demo.saveCard(Object.assign({ nhap: 1 }, c)) : call("saveDraft", c),   /* tự lưu: chỉ vào bản nháp */
    hideCard: (id, an) => DEMO ? demo.hideCard(id, an) : call("hideCard", { id, an }),
    dropDraft: id => DEMO ? demo.dropDraft(id) : call("dropDraft", { id }),
    copyCard: id => DEMO ? demo.copyCard(id) : call("copyCard", { id }),
    restoreCard: id => DEMO ? demo.restoreCard(id) : call("restoreCard", { id }),
    purgeCard: id => DEMO ? demo.purgeCard(id) : call("purgeCard", { id }),
    async upload(file, kind) {
      if (kind === "audio") {
        if (file.size > 8 * 1024 * 1024) throw new Error("File nhạc tối đa 8 MB");
        const b64 = await U.fileToDataURL(file);
        return DEMO ? b64 : call("upload", { name: file.name, b64 });
      }
      const b64 = await U.compress(file, DEMO ? 1000 : 1600, DEMO ? .72 : .82);
      return DEMO ? b64 : call("upload", { name: file.name.replace(/\.\w+$/, "") + ".jpg", b64 });
    },
    rsvp: (id, r) => DEMO ? demo.rsvp(id, r) : call("rsvp", { id, ...r }),
    wish: (id, w) => DEMO ? demo.wish(id, w) : call("wish", { id, ...w }),
    guests: id => DEMO ? demo.guests(id) : call("guests", { id }),
    /* sổ khách mời: cần máy chủ thật */
    so: (a, id, o) => DEMO ? Promise.reject(Object.assign(new Error("Chế độ demo chưa có sổ khách mời"), { code: "DEMO" })) : call(a, Object.assign({ id }, o)),
    hideWish: (id, at) => DEMO ? demo.hideWish(id, at) : call("hideWish", { id, at }),
    music: () => DEMO ? Promise.resolve([]) : call("music"),
    deleteCard: id => DEMO ? demo.deleteCard(id) : call("delete", { id }),
    /* mẫu canvas (giai đoạn 3) */
    whoami: () => tpl("whoami"),
    tplList: () => tpl("tplList"),
    tplGet: (id, version) => tpl("tplGet", { id, version }),
    tplCreate: o => tpl("tplCreate", o),
    tplSaveDraft: o => tpl("tplSaveDraft", o),
    tplPublish: (id, note, baseRev) => tpl("tplPublish", { id, note, baseRev }),
    tplVersions: id => tpl("tplVersions", { id }),
    tplRestore: (id, version) => tpl("tplRestore", { id, version }),
    tplStatus: (id, status) => tpl("tplStatus", { id, status }),
    tplDuplicate: (id, newId, name) => tpl("tplDuplicate", { id, newId, name }),
    /* tải ảnh dạng dataURL (trình thiết kế) */
    uploadDataURL: (b64, name) => DEMO ? Promise.resolve(b64) : call("upload", { name: name || "anh.webp", b64 }),
    demoActivate: (id, up) => demo.activate(id, up),
    /* đọc toạ độ từ link Google Maps; link rút gọn cần máy chủ mở hộ */
    async mapCoords(url) {
      const m = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || url.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
      if (m) return { lat: +m[1], lng: +m[2] };
      if (DEMO) return null;
      return call("mapCoords", { url });
    }
  };

  /* Nút đăng nhập Google (Google Identity Services) */
  window.mountLogin = function (el, onDone) {
    if (DEMO || !A.CLIENT_ID) {
      el.innerHTML = `<button class="btn primary" type="button">Đăng nhập${DEMO ? " (demo)" : ""}</button>`;
      el.firstChild.onclick = () => { if (!DEMO) return U.toast("Chưa cấu hình CLIENT_ID trong config.js"); onDone(API.loginDemo()); };
      return;
    }
    const go = () => {
      google.accounts.id.initialize({
        client_id: A.CLIENT_ID,
        callback: async r => { try { onDone(await API.loginGoogle(r.credential)); } catch (e) { U.toast(e.message); } }
      });
      google.accounts.id.renderButton(el, { theme: "outline", size: "large", shape: "pill", text: "signin_with", locale: "vi" });
    };
    if (window.google && google.accounts) go();
    else { const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.onload = go; document.head.appendChild(s); }
  };
})();
