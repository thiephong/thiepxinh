/* Gọi backend Apps Script. Khi APP.API_URL để trống thì chạy chế độ demo (lưu trong trình duyệt). */
(function () {
  const A = window.APP, DEMO = !A.API_URL;
  const SKEY = "tx-session", DKEY = "tx-demo-db";
  const ls = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };

  async function call(a, body = {}) {
    const s = ls.get(SKEY, null);
    const res = await fetch(A.API_URL, { method: "POST", body: JSON.stringify({ a, token: s && s.token, ...body }) });
    const j = await res.json();
    if (!j.ok) {
      if (j.code === "AUTH") { localStorage.removeItem(SKEY); }
      throw new Error(j.error || "Lỗi máy chủ");
    }
    return j.data;
  }

  /* ---------- chế độ demo ---------- */
  const db = () => ls.get(DKEY, { cards: {}, rsvp: {}, wishes: {} });
  const save = d => { if (!ls.set(DKEY, d)) throw new Error("Bộ nhớ trình duyệt đã đầy, hãy dùng ảnh nhỏ hơn"); };
  const isActive = c => c.status === "paid" || Date.now() < c.trialEnd;
  const demo = {
    async getCard(id) {
      const d = db(), c = d.cards[id];
      if (!c) throw new Error("Không tìm thấy thiệp");
      return { ...c, active: isActive(c), wishes: (d.wishes[id] || []).slice().reverse() };
    },
    async myCards() { return Object.values(db().cards).sort((a, b) => b.updated - a.updated).map(c => ({ ...c, active: isActive(c), rsvpCount: (db().rsvp[c.id] || []).length })); },
    async saveCard({ id, template, data }) {
      const d = db(), now = Date.now();
      if (!id) {
        id = (U.slugify(data.groom && data.groom.short) + "-" + U.slugify(data.bride && data.bride.short)).replace(/^-|-$/g, "") || "thiep";
        id += "-" + Math.random().toString(36).slice(2, 6);
        d.cards[id] = { id, created: now, trialEnd: now + A.TRIAL_DAYS * 864e5, status: "trial" };
      }
      Object.assign(d.cards[id], { template, data, updated: now });
      save(d);
      return { ...d.cards[id], active: isActive(d.cards[id]) };
    },
    async upload(dataURL) { return dataURL; },
    async rsvp(id, r) { const d = db(); (d.rsvp[id] = d.rsvp[id] || []).push({ ...r, at: Date.now() }); save(d); return true; },
    async wish(id, w) { const d = db(); (d.wishes[id] = d.wishes[id] || []).push({ ...w, at: Date.now() }); save(d); return (d.wishes[id] || []).slice().reverse(); },
    async guests(id) { const d = db(); return { rsvp: d.rsvp[id] || [], wishes: (d.wishes[id] || []).filter(w => !w.hidden) }; },
    async hideWish(id, at) { const d = db(); (d.wishes[id] || []).forEach(w => { if (String(w.at) === String(at)) w.hidden = 1; }); save(d); return true; },
    async deleteCard(id) { const d = db(); delete d.cards[id]; delete d.rsvp[id]; delete d.wishes[id]; save(d); return true; },
    async activate(id) { const d = db(); if (d.cards[id]) { d.cards[id].status = "paid"; save(d); } return true; }
  };

  window.API = {
    demo: DEMO,
    session: () => ls.get(SKEY, null),
    logout() { localStorage.removeItem(SKEY); location.href = "index.html"; },
    async loginGoogle(credential) { const s = await call("login", { idToken: credential }); ls.set(SKEY, s); return s; },
    loginDemo() { const s = { token: "demo", name: "Khách demo", email: "demo@local" }; ls.set(SKEY, s); return s; },
    getCard: id => DEMO ? demo.getCard(id) : call("card", { id }),
    myCards: () => DEMO ? demo.myCards() : call("myCards"),
    saveCard: c => DEMO ? demo.saveCard(c) : call("save", c),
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
    hideWish: (id, at) => DEMO ? demo.hideWish(id, at) : call("hideWish", { id, at }),
    music: () => DEMO ? Promise.resolve([]) : call("music"),
    deleteCard: id => DEMO ? demo.deleteCard(id) : call("delete", { id }),
    demoActivate: id => demo.activate(id),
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
