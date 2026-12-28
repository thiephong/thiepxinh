/* Chỉ dành cho trang quét mã (quet.html): giữ sẵn trang và mã trong máy để ngày cưới mạng yếu vẫn mở lại được.
   Có mạng thì luôn lấy bản mới. Không đụng tới các trang khác và không giữ dữ liệu khách. */
const TEN = "tx-quet-1", CAN = ["quet.html", "assets/config.js", "assets/util.js", "assets/api.js", "assets/quet.js", "assets/app.css", "assets/vendor/jsqr.js"];
self.addEventListener("install", ev => { self.skipWaiting(); ev.waitUntil(caches.open(TEN).then(c => c.addAll(CAN)).catch(() => {})); });
self.addEventListener("activate", ev => ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("tx-quet-") && k !== TEN).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", ev => {
  const u = new URL(ev.request.url); if (ev.request.method !== "GET" || u.origin !== location.origin) return;
  const khoa = u.origin + u.pathname;   // bỏ phần ?id=… để không lưu mã thiệp
  ev.respondWith((async () => {
    const kho = await caches.open(TEN), cu = await kho.match(khoa);
    const mang = fetch(ev.request).then(r => { if (r.ok) kho.put(khoa, r.clone()); return r; });
    if (!cu) return mang;
    return Promise.race([mang, new Promise((_, k) => setTimeout(k, 3500))]).catch(() => cu);
  })());
});
