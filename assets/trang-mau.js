/* Trang riêng của mẫu: thiệp thật chạy trong khung điện thoại hoặc máy tính, thử với tên khách, mẫu gần giống */
(function () {
  const id = document.body.dataset.mau, t = TX.info(id), e = U.esc, $ = s => document.getElementById(s), K = $("khung");
  App.header("mau");
  const hang = () => { const x = document.querySelector(".nh .tier"); if (x) { x.className = "tier " + (App.premium(id) ? "cc" : "tc"); x.textContent = App.tierName(id); } };
  hang(); addEventListener("tx-cfg", hang);
  let kieu = "dt", ten = "", f = null, phan = "";
  /* các phần khách hay muốn xem trước. Tìm ngay trong thiệp đang chạy, mẫu không có phần nào thì không hiện nút đó */
  const PHAN = [["ngay", "Ngày cưới", ".cal,.lich,[class*=cal]"], ["anh", "Album ảnh", ".s-album,[class*=album]"], ["noi", "Địa điểm", "[class*=map]"], ["dap", "Xác nhận", "[data-open=rsvp]"], ["chuc", "Lời chúc", "#roll,.wish-list"], ["qua", "Mừng cưới", "[data-open=giftM],.box,[data-gift]"]];
  const cho = (d, s) => [...d.querySelectorAll(s)].find(x => !x.closest(".modal,.tx-bar") && x.getClientRects().length);
  const vePhan = d => { const co = PHAN.filter(x => cho(d, x[2])); $("phan").hidden = !co.length; $("phan").innerHTML = [["", "Màn mở"], ...co].map(x => `<button type="button" data-p="${x[0]}" aria-pressed="${x[0] === phan}">${x[1]}</button>`).join(""); };
  const toi = g => { const p = PHAN.find(x => x[0] === phan), d = g.contentDocument, x = p && d && cho(d, p[2]); if (x) { const r = x.getBoundingClientRect(), w = g.contentWindow; d.documentElement.style.scrollBehavior = "auto"; w.scrollTo(0, Math.max(0, w.scrollY + r.top - Math.max(90, (w.innerHeight - r.height) / 2.4))); } };
  const CO = { dt: [390, 760], mt: [1280, 800] };
  const vua = () => { if (!f) return; const [w, h] = CO[kieu], k = K.clientWidth / w; f.style.width = w + "px"; f.style.height = h + "px"; f.style.transform = `scale(${k})`; };
  /* mỗi lúc chỉ một khung thiệp; ra khỏi màn hình thì gỡ để nhẹ máy */
  const chay = () => {
    if (f) f.remove();
    const g = f = document.createElement("iframe"); f.title = "Thiệp mẫu " + t.name;
    K.appendChild(f); vua();
    TX.load(id).then(() => { if (f === g) g.srcdoc = TX.doc(id, null, { mode: "preview", cover: !phan, guest: ten }); App.hienDuoc(g).then(() => { if (f !== g) return; vePhan(g.contentDocument); toi(g); g.classList.add("on"); if (phan) [350, 1100].forEach(ms => setTimeout(() => f === g && !g.contentWindow.__cham && toi(g), ms)); g.contentWindow.addEventListener("pointerdown", () => g.contentWindow.__cham = 1); g.contentWindow.addEventListener("wheel", () => g.contentWindow.__cham = 1, { passive: true }); }); }, er => U.toast(er.message));
  };
  const cat = () => { if (f) { f.remove(); f = null; } };
  new ResizeObserver(vua).observe(K);
  new IntersectionObserver(x => { const on = x[x.length - 1].isIntersecting; if (on && !f) chay(); else if (!on) cat(); }, { rootMargin: "200px" }).observe(K);
  document.querySelector(".doi").onclick = ev => { const b = ev.target.closest("button"); if (!b || b.dataset.k === kieu) return; kieu = b.dataset.k; document.querySelectorAll(".doi button").forEach(x => x.setAttribute("aria-pressed", x === b)); K.className = "khung " + kieu; chay(); };
  $("phan").onclick = ev => { const b = ev.target.closest("button"); if (!b) return; phan = b.dataset.p; $("phan").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); if (f && phan && !f.contentDocument.getElementById("cover")) toi(f); else chay(); };
  $("tenF").onsubmit = ev => { ev.preventDefault(); ten = $("tenI").value.trim() || $("tenI").placeholder; $("tenI").blur(); $("toan").href = `t.html?demo=${id}&k=${encodeURIComponent(ten)}`; chay(); setTimeout(() => { const r = K.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) scrollTo({ top: scrollY + r.top - 130, behavior: "smooth" }); }, 320); };
  $("chep").onclick = () => App.copy(location.origin + location.pathname);
  /* quay lại đúng chỗ đang lọc nếu khách đến từ kho mẫu */
  $("ve").onclick = ev => { if (document.referrer && new URL(document.referrer).origin === location.origin && /(\/|index\.html)(\?[^#]*)?$/.test(document.referrer.split("#")[0]) && history.length > 1) { ev.preventDefault(); history.back(); } };
  const gan = TX.list.filter(x => x.id !== id).map((x, i) => [x.tags.filter(y => t.tags.includes(y)).length * 3 + x.mau.filter(y => t.mau.includes(y)).length * 2 - i / 100, x]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]);
  $("luoi").innerHTML = gan.map(x => `<div class="tile"><a href="mau/${e(x.id)}.html"><div class="mini"></div><b>${e(x.name)}</b><small>${e(x.tags.slice(0, 3).join(", "))}</small></a></div>`).join("");
  [...document.querySelectorAll("#luoi .mini")].forEach((m, i) => App.mini(m, gan[i].id, null, { cover: true }));
  App.hoverPlay(document.body, "#luoi .tile");
})();
