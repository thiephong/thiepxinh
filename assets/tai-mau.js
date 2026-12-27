/* Danh mục mẫu nhẹ + chỉ tải mã của mẫu khi cần.
   assets/danh-muc.js (tạo bằng tools/tao-danh-muc.py) khai báo TX_DM: tên, mô tả, màu… của mọi mẫu.
   - TX.list      : mẫu đang mở bán, mới nhất đứng đầu (chỉ thông tin, chưa có thiết kế)
   - TX.info(id)  : thông tin một mẫu, kể cả mẫu ẩn
   - await TX.load(id) : tải templates/<tệp>.js rồi mới gọi TX.doc(id, …). Mã lạ thì tải mẫu đầu danh sách
   - await TX.loadAll(): tải hết (công cụ, kiểm thử)
   Trang nào nhúng sẵn mọi templates/*.js (studio.html) thì không cần tệp này. */
(function () {
  const DM = window.TX_DM || [], cat = Object.fromEntries(DM.map(t => [t.id, t])), wait = {};
  /* mẫu chủ web tạm ẩn trong trang quản trị: rút khỏi danh sách, thiệp đang dùng vẫn mở và sửa bình thường */
  const loc = () => { const an = (window.APP && APP.AN) || []; TX.list.splice(0, TX.list.length, ...DM.filter(t => !t.an && !an.includes(t.id))); };
  loc(); addEventListener("tx-cfg", loc);
  TX.info = id => cat[id] || TX.map[id] || null;
  const file = t => wait[t.file] = wait[t.file] || new Promise((ok, no) => {
    const s = document.createElement("script"); s.src = `templates/${t.file}.js?v=${t.v}`;
    s.onload = ok; s.onerror = () => { delete wait[t.file]; s.remove(); no(new Error("Mạng yếu, chưa tải được mẫu thiệp. Bạn thử lại nhé.")); };
    document.head.appendChild(s);
  });
  TX.load = async id => { const t = cat[id] || TX.list[0]; if (!TX.map[t.id]) await file(t); return TX.map[t.id]; };
  TX.loadAll = () => Promise.all(DM.map(t => TX.load(t.id)));
})();
