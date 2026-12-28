/**
 * BACKEND THIỆP ONLINE — Google Apps Script + Google Sheet
 * Cách cài: xem README.md (mục "Cài backend").
 * Sheet tự tạo các trang: Users, Cards, RSVP, Wishes, Music, Templates, TemplateVersions.
 * Thiết kế mẫu canvas lưu thành file JSON trên Drive (mỗi phiên bản 1 file) — xem research/canvas-editor-architecture.md mục 4.
 */
const CLIENT_ID = '1085532673245-89i2eco44eqvo94c4rna8221o6bj3im1.apps.googleusercontent.com';          // giống APP.CLIENT_ID trong assets/config.js
const TRIAL_DAYS = 3;          // giống APP.TRIAL_DAYS
const THU_KHACH = 20, THU_ANH = 5;   // bản dùng thử: số khách trong sổ, số ảnh tải lên. 0 là không giới hạn. Trang quản trị đổi được, xem conf()
const PAID_DAYS = 365;         // thiệp đã kích hoạt hoạt động bao nhiêu ngày
const ADMINS = ['vhdvip@gmail.com', 'duongcool.official@gmail.com'];   // email admin: sửa mọi thiệp, thiết kế & xuất bản mẫu (so sánh không phân biệt hoa thường)
const WEB = 'https://thiephong.github.io/thiepxinh/';   // địa chỉ trang, dùng trong email báo đơn
const PRICE = 99000, PRICE_PREMIUM = 149000;      // giá gốc; trang quản trị đổi được, xem conf()
/* mã các mẫu hạng Cao cấp — giống APP.PREMIUM trong assets/config.js */
const PREMIUM = ['lan-ngoc', 'lavender', 'da-kim', 'so-dac-biet', 'thu-phong', 'song-hy', 'hop-thu-hong', 'sen-som', 'suong-cam-tu', 'lua-ngoc', 'phong-tranh', 'phung-kim', 'ren-hong'];
const MAX_UPLOAD_MB = 10;
const DEFAULT_SHEET_ID = '';   // mã Google Sheet nếu script tạo riêng (không gắn với Sheet)

const COLS = {
  Users: ['email', 'name', 'picture', 'token', 'tokenExp', 'created', 'khongNhac'],   // khongNhac = 1: tài khoản tắt email nhắc hạn
  Cards: ['id', 'owner', 'template', 'data', 'status', 'trialEnd', 'paidUntil', 'created', 'updated', 'paidTier', 'draft', 'draftAt', 'deletedAt', 'an', 'maQuet', 'nhacHan'],   // template + data = bản khách đang xem; draft = bản nháp chưa xuất bản; nhacHan = mốc hết hạn đã gửi email nhắc
  RSVP: ['cardId', 'name', 'attend', 'count', 'side', 'at', 'answers', 'gid'],
  Wishes: ['cardId', 'name', 'msg', 'at', 'hidden'],
  Music: ['title', 'artist', 'url'],
  Guests: ['id', 'cardId', 'group', 'title', 'name', 'phone', 'max', 'note', 'sentAt', 'created', 'table', 'checkinAt', 'arrived', 'nhacAt', 'camAt'],   // id = mã trên link riêng của khách (&g=)
  Tables: ['id', 'cardId', 'name', 'seats', 'created'],                                              // bàn tiệc; Guests.table = id bàn
  Views: ['cardId', 'gid', 'at', 'n'],                                                              // lượt mở thiệp; mỗi đêm gộp lại theo ngày
  Orders: ['id', 'cardId', 'email', 'kind', 'tier', 'amount', 'status', 'created', 'doneAt', 'by', 'note', 'before'],   // kind: moi | nang | giahan; status: cho | xong | huy
  Settings: ['key', 'value', 'updated', 'by'],
  Files: ['id', 'email', 'size', 'at', 'bo'],   // tệp khách tải lên; bo = lúc thiệp dùng tệp này bị xoá hẳn, chờ dọn
  Reviews: ['id', 'name', 'text', 'date', 'photo', 'show', 'created', 'by'],   // đánh giá thật của khách, admin nhập; show = 1 thì hiện ở trang chủ
  Assets: ['id', 'name', 'cat', 'url', 'w', 'h', 'created', 'by'],             // kho ảnh trang trí riêng, dùng trong Studio
  Errors: ['at', 'trang', 'ten', 'cho', 'may'],   // lỗi trang web gặp trên máy người dùng; không ghi tên, email hay mã thiệp
  Log: ['at', 'by', 'what', 'target', 'detail'],   // nhật ký thao tác của admin
  Templates: ['id', 'name', 'category', 'status', 'currentVersion', 'draftFileId', 'draftRev', 'thumb', 'desc', 'tags', 'created', 'updated', 'updatedBy'],
  TemplateVersions: ['templateId', 'version', 'fileId', 'note', 'created', 'by']
};
const MAX_REVIEWS = 60, REVIEWS_HOME = 6;   // số đánh giá lưu tối đa / hiện ở trang chủ
const MAX_ASSETS = 500;
const MAX_DESIGN_KB = 600;      // giới hạn 1 thiết kế
const MAX_LAYERS = 600;
const MAX_GUEST_ROWS = 3000;    // số dòng xác nhận (và số lời chúc) tối đa mỗi thiệp
const MAX_GUESTS = 1000;        // số khách mời tối đa mỗi thiệp
const MAX_TABLES = 200;         // số bàn tiệc tối đa mỗi thiệp
const CARD_CACHE = 600;         // giữ tạm nội dung thiệp (giây). Sửa tay trong Sheet thì chậm nhất từng này giây khách mới thấy
const TRASH_DAYS = 30;          // thiệp trong thùng rác giữ bao nhiêu ngày rồi xoá hẳn
const KEEP_BACKUPS = 14;        // số bản sao lưu giữ lại
const MAX_FILES = 1500, MAX_FILES_DAY = 200;   // số tệp mỗi tài khoản: tổng cộng / mỗi ngày
const RATE_CARD = 200, RATE_GUEST = 10;   // số lần gửi tối đa trong 10 phút: mỗi thiệp / mỗi khách

const NHAC_THU = 36, NHAC_NAM = 14;   // email nhắc hạn: trước khi hết dùng thử bao nhiêu giờ / trước khi hết 12 tháng bao nhiêu ngày
const CHUA_LUOT = 20;           // số lượt gửi email mỗi ngày luôn chừa lại cho email báo đơn và báo kích hoạt
const MAX_LOI = 40, MAX_LOI_MOT = 5, LOI_NGAY = 30, LOI_DONG = 3000;   // lỗi ghi tối đa trong 10 phút: tất cả / mỗi loại; giữ bao nhiêu ngày, bao nhiêu dòng

/* ---------------- cổng vào ---------------- */
function doGet() { return out({ ok: true, data: 'Thiệp Online API đang chạy' }); }

function doPost(e) {
  let a = '';
  try {
    const b = JSON.parse(e.postData.contents || '{}');
    const fn = ACTIONS[b.a]; if (fn) a = b.a;
    if (!fn) throw new Error('Yêu cầu không hợp lệ');
    return out({ ok: true, data: fn(b) });
  } catch (err) {
    /* lỗi của mã hoặc của Google (không phải lời báo cho người dùng) thì ghi lại để admin thấy */
    if (a && !err.code && err.name && err.name !== 'Error') ghiLoi('may-chu', err.name + ': ' + (err.message || err), 'lệnh ' + a, '');
    return out({ ok: false, error: String(err.message || err), code: err.code || '', extra: err.extra || null });
  }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------------- các hành động ---------------- */
const ACTIONS = {
  login(b) {
    const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(b.idToken), { muteHttpExceptions: true });
    const t = JSON.parse(r.getContentText());
    if (r.getResponseCode() !== 200 || t.aud !== CLIENT_ID || t.email_verified !== 'true') throw new Error('Đăng nhập không hợp lệ');
    const token = Utilities.getUuid() + Utilities.getUuid().slice(0, 8);
    const exp = Date.now() + 30 * 864e5;
    withLock(() => {
      const u = find('Users', 'email', t.email);
      if (u) update('Users', u.row, { name: t.name || '', picture: t.picture || '', token: hash(token), tokenExp: exp });
      else append('Users', { email: t.email, name: t.name || '', picture: t.picture || '', token: hash(token), tokenExp: exp, created: Date.now() });
    });
    return { token, email: t.email, name: t.name || '', picture: t.picture || '', admin: isAdmin({ email: t.email }) };
  },

  /* khách mở thiệp. Nội dung lấy từ bộ nhớ tạm nên phần lớn lượt mở không phải đụng tới Sheet. b.fresh: trình sửa luôn đọc bản mới nhất */
  card(b) {
    const h = hotCard(b.id, b.fresh);
    if (!h) throw new Error('Không tìm thấy thiệp');
    /* đang tạm ẩn: người không phải chủ thiệp không nhận được chút nội dung nào */
    if (Number(h.c.an)) { const u = b.fresh && optAuth(b); if (!(u && h.x && (h.x.owner === u.email || isAdmin(u)))) return { id: h.c.id, an: 1, active: false, template: h.c.template, data: {}, wishes: [] }; }
    const g = b.g ? guestOf(h.c.id, b.g) : null;
    const u = b.fresh && optAuth(b), chu = u && h.x && (h.x.owner === u.email || isAdmin(u)) ? ownerPart(h.x) : {};   // chỉ chủ thiệp nhận bản nháp
    const o = pub(h.c, Object.assign({ wishes: h.wishes }, chu, g ? { guest: { title: g.title, name: g.name, max: g.max } } : {}));
    if (!chu.mine) { o.data.banks = (o.data.banks || []).filter(x => !laMau(x)); bocMucAn(o.data); if (o.data.show && o.data.show.wishes === false) o.wishes = []; }
    return o;
  },

  /* đếm một lượt mở thiệp. Chỉ ghi thêm một dòng, không khoá, để lúc đông khách không chặn việc xác nhận tham dự */
  seen(b) {
    const h = hotCard(b.id);
    if (!h || !mo(h.c)) return false;
    const c = CacheService.getScriptCache(), k = 'sv:' + h.c.id + ':' + Math.floor(Date.now() / 6e5), n = Number(c.get(k) || 0);
    if (n >= 1000) return false;
    c.put(k, String(n + 1), 900);
    append('Views', { cardId: h.c.id, gid: b.g && guestOf(h.c.id, b.g) ? String(b.g) : '', at: Date.now(), n: 1 });
    return true;
  },

  /* trang web báo lỗi gặp trên máy người dùng. Mở cho mọi người nên giới hạn số lượt và lọc kỹ từng ô */
  loi(b) { return ghiLoi(b.trang, b.ten, b.cho, b.may); },
  /* bật tắt email nhắc hạn của chính tài khoản đang đăng nhập; không gửi b.bat thì chỉ đọc */
  thuNhac(b) {
    const u = auth(b), x = find('Users', 'email', u.email); if (!x) throw authErr();
    if (b.bat === undefined) return { bat: !Number(x.khongNhac) };
    withLock(() => { const y = find('Users', 'email', u.email); if (y) update('Users', y.row, { khongNhac: b.bat ? '' : 1 }); });
    return { bat: !!b.bat };
  },

  /* danh sách cho Thiệp của tôi; b.trash: các thiệp trong thùng rác. Admin cũng chỉ thấy thiệp của mình, thiệp của khách nằm ở trang quản trị */
  myCards(b) {
    const u = auth(b), cs = pick('Cards', 'owner', u.email).filter(c => !!Number(c.deletedAt) === !!b.trash);
    if (!cs.length) return [];
    if (b.trash) return cs.sort((x, y) => y.deletedAt - x.deletedAt).map(c => pub(c, { deletedAt: Number(c.deletedAt), hetHan: Number(c.deletedAt) + TRASH_DAYS * 864e5 }));
    const rs = sumBy('RSVP'), vs = sumBy('Views', 'n'), gs = sumBy('Guests'), den = comingBy(), tl = replyBy(), toi = sumBy('Guests', 'arrived', 0), cho = {};
    pick('Orders', 'email', u.email).forEach(o => { if (o.status === 'cho') cho[o.cardId] = Number(o.created); });
    return cs.sort((x, y) => mark(y) - mark(x)).map(c => pub(c, Object.assign({ rsvpCount: rs[c.id] || 0, views: vs[c.id] || 0, guestCount: gs[c.id] || 0, den: den[c.id] || 0, tl: tl[c.id] || null, toi: toi[c.id] || 0, draftAt: Number(c.draftAt) || 0, choDuyet: cho[c.id] || 0 })));
  },

  /* ---------- sổ khách mời (chủ thiệp) ---------- */
  guestList(b) {
    const c = mine(b), rs = {}, vs = {}, khac = []; let tong = 0;
    const gs = pick('Guests', 'cardId', c.id), co = {}; gs.forEach(g => co[g.id] = 1);
    /* câu trả lời qua link riêng thì gắn vào khách; qua link chung thì để ở mục riêng (khac) */
    pick('RSVP', 'cardId', c.id).forEach(r => { const o = { name: String(r.name), attend: r.attend, count: String(r.count), side: r.side, answers: String(r.answers || ''), at: Number(r.at) }; if (co[r.gid]) rs[r.gid] = o; else khac.push(o); });
    pick('Views', 'cardId', c.id).forEach(v => {
      const n = Number(v.n) || 1, at = Number(v.at); tong += n; if (!v.gid) return;
      const o = vs[v.gid] = vs[v.gid] || { n: 0, first: at, last: at }; o.n += n; o.first = Math.min(o.first, at); o.last = Math.max(o.last, at);
    });
    return { card: b.kem ? pub(c) : undefined, views: tong, khac, tables: banCua(c.id), maQuet: String(c.maQuet || ''), toiDa: hanKhach(c, auth(b)), wishes: pick('Wishes', 'cardId', c.id).filter(w => !w.hidden).map(w => ({ name: String(w.name), msg: String(w.msg), at: Number(w.at) })), guests: gs.map(g => Object.assign(guestPub(g), { rsvp: rs[g.id] || null, views: vs[g.id] ? vs[g.id].n : 0, firstView: vs[g.id] ? vs[g.id].first : 0, lastView: vs[g.id] ? vs[g.id].last : 0 })) };
  },
  /* thêm hoặc sửa nhiều khách một lần: khách có id thì sửa, chưa có thì thêm. Có một dòng sai thì không ghi dòng nào */
  guestSave(b) {
    const c = mine(b), toiDa = hanKhach(c, auth(b)), list = Array.isArray(b.guests) ? b.guests : [];
    if (!list.length || list.length > 1000) throw new Error('Danh sách khách không hợp lệ');
    const clean = list.map((g, i) => {
      const o = { group: clip(g.group, 40), title: clip(g.title, 30), name: clip(g.name, 60), phone: clip(g.phone, 20), max: Math.max(0, Math.min(20, parseInt(g.max, 10) || 0)) || '', note: clip(g.note, 200) };
      if (!o.name) throw codeErr('Dòng ' + (i + 1) + ' chưa có tên khách', 'ROW');
      return Object.assign(o, { id: g.id ? String(g.id) : '' });
    });
    return withLock(() => {
      const co = pick('Guests', 'cardId', c.id), by = {}; co.forEach(g => by[g.id] = g);
      const moi = clean.filter(g => !g.id), sua = clean.filter(g => g.id);
      sua.forEach(g => { if (!by[g.id]) throw codeErr('Khách "' + g.name + '" không còn trong sổ, hãy tải lại trang', 'NOTFOUND'); });
      /* bản dùng thử: chỉ chặn thêm mới. Sổ đã vượt sẵn thì khách cũ vẫn sửa, gửi, xếp bàn như thường */
      if (moi.length && toiDa && co.length + moi.length > toiDa) throw codeErr('Bản dùng thử có tối đa ' + toiDa + ' khách mời, sổ đang có ' + co.length + '. Kích hoạt thiệp để thêm khách.', 'LIMIT');
      if (co.length + moi.length > MAX_GUESTS) throw codeErr('Mỗi thiệp tối đa ' + MAX_GUESTS + ' khách mời', 'FULL');
      const now = Date.now();
      moi.forEach(g => Object.assign(g, { id: newCode(), cardId: c.id, created: now }));
      if (moi.length) appendMany('Guests', moi);
      sua.forEach(g => { putRow('Guests', by[g.id].row, Object.assign({}, by[g.id], g)); CacheService.getScriptCache().remove('gu:' + g.id); });
      return clean.map(g => g.id);
    });
  },
  /* loai: moi (gửi thiệp), nhac (nhắc trả lời), cam (gửi lời cảm ơn). Mỗi loại một cột giờ gửi riêng */
  guestSent(b) {
    const c = mine(b), ids = idSet(b.ids), cot = { nhac: 'nhacAt', cam: 'camAt' }[b.loai] || 'sentAt';
    return withLock(() => { const at = b.sent === false ? '' : Date.now(), o = {}; o[cot] = at; pick('Guests', 'cardId', c.id).forEach(g => { if (ids[g.id]) update('Guests', g.row, o); }); return at; });
  },
  /* gắn một câu trả lời gửi qua link chung vào khách trong sổ */
  rsvpLink(b) {
    const c = mine(b);
    return withLock(() => {
      const g = pick('Guests', 'cardId', c.id).find(x => x.id === String(b.guest)); if (!g) throw codeErr('Khách này không còn trong sổ', 'NOTFOUND');
      const rs = pick('RSVP', 'cardId', c.id), r = rs.find(x => String(x.at) === String(b.at) && String(x.name) === String(b.name)); if (!r) throw codeErr('Không tìm thấy câu trả lời', 'NOTFOUND');
      if (rs.some(x => x.gid === g.id)) throw codeErr('Khách này đã có câu trả lời', 'EXISTS');
      update('RSVP', r.row, { gid: g.id }); return true;
    });
  },
  rsvpDelete(b) {
    const c = mine(b);
    return withLock(() => { const r = pick('RSVP', 'cardId', c.id).find(x => String(x.at) === String(b.at) && String(x.name) === String(b.name)); if (!r) throw codeErr('Không tìm thấy câu trả lời', 'NOTFOUND'); dropRows('RSVP', [r.row]); return true; });
  },
  /* xoá khách khỏi sổ. Câu trả lời khách đã gửi vẫn giữ trong RSVP */
  guestDelete(b) {
    const c = mine(b), ids = idSet(b.ids);
    return withLock(() => { const rs = pick('Guests', 'cardId', c.id).filter(g => ids[g.id]); dropRows('Guests', rs.map(g => g.row)); rs.forEach(g => CacheService.getScriptCache().remove('gu:' + g.id)); return rs.length; });
  },

  /* ---------- bàn tiệc ---------- */
  /* thêm hoặc sửa nhiều bàn một lần */
  tableSave(b) {
    const c = mine(b), ds = (Array.isArray(b.tables) ? b.tables : []).slice(0, MAX_TABLES).map(t => ({ id: t.id ? String(t.id) : '', name: clip(t.name, 40), seats: Math.max(1, Math.min(60, parseInt(t.seats, 10) || 10)) }));
    if (!ds.length || ds.some(t => !t.name)) throw new Error('Bàn chưa có tên');
    return withLock(() => {
      const co = pick('Tables', 'cardId', c.id), by = {}; co.forEach(t => by[t.id] = t); const moi = ds.filter(t => !t.id);
      ds.forEach(t => { if (t.id && !by[t.id]) throw codeErr('Bàn "' + t.name + '" không còn, hãy tải lại trang', 'NOTFOUND'); });
      if (co.length + moi.length > MAX_TABLES) throw codeErr('Mỗi thiệp tối đa ' + MAX_TABLES + ' bàn', 'FULL');
      ds.filter(t => t.id).forEach(t => update('Tables', by[t.id].row, { name: t.name, seats: t.seats }));
      if (moi.length) appendMany('Tables', moi.map(t => Object.assign(t, { id: newCode(), cardId: c.id, created: Date.now() })));
      return banCua(c.id);
    });
  },
  tableDelete(b) {
    const c = mine(b), id = String(b.table || '');
    return withLock(() => { pick('Guests', 'cardId', c.id).filter(g => String(g.table) === id).forEach(g => update('Guests', g.row, { table: '' })); dropRows('Tables', pick('Tables', 'cardId', c.id).filter(t => t.id === id).map(t => t.row)); return banCua(c.id); });
  },
  /* xếp khách vào bàn: items = [{ id, table }], table rỗng là bỏ khỏi bàn */
  seat(b) {
    const c = mine(b), to = {}; (Array.isArray(b.items) ? b.items : []).slice(0, 1000).forEach(x => to[String(x.id)] = String(x.table || ''));
    return withLock(() => {
      const ban = {}; pick('Tables', 'cardId', c.id).forEach(t => ban[t.id] = 1);
      Object.keys(to).forEach(k => { if (to[k] && !ban[to[k]]) throw codeErr('Bàn này không còn, hãy tải lại trang', 'NOTFOUND'); });
      let n = 0; pick('Guests', 'cardId', c.id).forEach(g => { if (g.id in to && String(g.table || '') !== to[g.id]) { update('Guests', g.row, { table: to[g.id] }); n++; } }); return n;
    });
  },

  /* ---------- check-in ngày cưới ----------
     Hai người dùng được: chủ thiệp đã đăng nhập, hoặc người đón khách cầm link có mã quét (Cards.maQuet). Người cầm link chỉ thấy tên, nhóm, bàn, số người */
  quetLink(b) { const c = mine(b); return withLock(() => { const m = b.tat ? '' : b.doi || !c.maQuet ? newCode() + newCode() : String(c.maQuet); if (m !== String(c.maQuet || '')) update('Cards', c.row, { maQuet: m }); return m; }); },
  quetMo(b) { return quetDs(quyenQuet(b)); },
  /* items = [{ g, arrived, at }]: ghi khách đã tới; arrived 0 là bỏ check-in. Khách ngoài sổ: { g: mã mới, moi: 1, name, arrived, at }.
     Gửi lại nhiều lần không sao: cùng một khách chỉ có một dòng, giữ giờ tới sớm nhất */
  quetGhi(b) {
    const c = quyenQuet(b), ds = (Array.isArray(b.items) ? b.items : []).slice(0, 300), now = Date.now();
    return withLock(() => {
      rateLimit('quet:' + c.id, '');
      const by = {}, co = pick('Guests', 'cardId', c.id); co.forEach(g => by[g.id] = g); const moi = {}, ra = {};
      ds.forEach(x => {
        const k = String(x.g || ''), n = Math.max(0, Math.min(50, parseInt(x.arrived, 10) || 0)), at = Math.min(now, Math.max(now - 3 * 864e5, Number(x.at) || now)), g = by[k];
        if (g) { const cu = Number(g.checkinAt) || 0; g.checkinAt = n ? (cu ? Math.min(cu, at) : at) : ''; g.arrived = n || ''; ra[k] = [g.checkinAt || 0, n]; }
        else if (x.moi && n && /^[a-z0-9]{10}$/.test(k) && clip(x.name, 60)) { moi[k] = { id: k, cardId: c.id, name: clip(x.name, 60), note: 'Khách tới ngoài danh sách', created: now, checkinAt: at, arrived: n }; ra[k] = [at, n]; }
      });
      Object.keys(ra).forEach(k => { if (by[k]) update('Guests', by[k].row, { checkinAt: by[k].checkinAt, arrived: by[k].arrived }); });
      const ms = Object.keys(moi).map(k => moi[k]); if (ms.length) { if (co.length + ms.length > MAX_GUESTS + 200) throw codeErr('Sổ khách đã đầy', 'FULL'); if (ms.some(m => find('Guests', 'id', m.id))) throw new Error('Mã khách bị trùng'); appendMany('Guests', ms); }
      return ra;
    });
  },
  /* tạm ẩn hoặc mở lại thiệp: khách mở link không thấy nội dung, dữ liệu còn nguyên */
  hideCard(b) { const c = mine(b); return withLock(() => { update('Cards', c.row, { an: b.an ? Date.now() : '' }); touch(c.id); return !!b.an; }); },

  /* xuất bản: khách thấy ngay. Không có id thì tạo thiệp mới. Bản nháp (nếu có) được dọn đi */
  save(b) {
    const u = auth(b), json = checkCard(b);
    return withLock(() => {
      if (b.id) {
        /* v: trang sửa có hiểu bản nháp. Tab mở từ trước khi nâng cấp thì không, để nó tải lại thay vì ghi đè nháp */
        const cu = cardRow(b.id); if (!b.v && cu && cu.owner === u.email && Number(cu.draftAt)) throw codeErr('Thiệp đang có bản nháp mới hơn. Hãy tải lại trang này rồi sửa tiếp.', 'RELOAD');
        const c = canEdit(u, b), now = Math.max(Date.now(), mark(c) + 1); xetAnh(u, c, b.data);
        update('Cards', c.row, { template: b.template, data: json, updated: now, draft: '', draftAt: '' });
        touch(c.id);
        return ownerPub(find('Cards', 'id', c.id));
      }
      xetAnh(u, null, b.data);
      return newCard(u, b.template, json, b.data);
    });
  },
  /* tự lưu khi đang sửa: chỉ vào bản nháp, khách vẫn thấy bản cũ */
  saveDraft(b) {
    const u = auth(b), json = checkCard(b);
    return withLock(() => {
      const c = canEdit(u, b), now = Math.max(Date.now(), mark(c) + 1); xetAnh(u, c, b.data);
      if (json === c.data && b.template === c.template) update('Cards', c.row, { draft: '', draftAt: '' });   // sửa rồi trả lại như cũ: coi như không có nháp
      else update('Cards', c.row, { draft: JSON.stringify({ template: b.template, data: b.data }), draftAt: now });
      return ownerPub(find('Cards', 'id', c.id));
    });
  },
  /* bỏ bản nháp, quay về bản khách đang xem */
  dropDraft(b) { const u = auth(b); return withLock(() => { const c = canEdit(u, { id: b.id }); update('Cards', c.row, { draft: '', draftAt: '' }); return ownerPub(find('Cards', 'id', c.id)); }); },
  /* nhân bản nội dung mới nhất (kể cả nháp) thành thiệp dùng thử mới. Không chép khách, lời chúc, trả lời */
  copyCard(b) {
    const u = auth(b);
    return withLock(() => { const c = mine(b), n = readDraft(c) || { template: c.template, data: JSON.parse(c.data || '{}') }; return newCard(u, n.template, JSON.stringify(n.data), n.data); });
  },

  upload(b) {
    const u = auth(b);
    const m = String(b.b64 || '').match(/^data:([\w\/+.-]+);base64,(.+)$/);
    if (!m) throw new Error('File không hợp lệ');
    if (!/^(image\/(jpeg|png|webp)|audio\/(mpeg|mp3|mp4|x-m4a|aac|wav))$/.test(m[1])) throw new Error('Chỉ nhận ảnh JPG/PNG/WebP hoặc nhạc MP3');
    const bytes = Utilities.base64Decode(m[2]);
    if (bytes.length > MAX_UPLOAD_MB * 1024 * 1024) throw new Error('File quá lớn (tối đa ' + MAX_UPLOAD_MB + ' MB)');
    const blob = Utilities.newBlob(bytes, m[1], String(b.name || 'file').slice(0, 80));
    if (!isAdmin(u)) {
      const cu = pick('Files', 'email', u.email), nay = Date.now() - 864e5;
      if (cu.length >= MAX_FILES) throw codeErr('Tài khoản đã tải lên quá nhiều tệp. Nhắn Zalo cho chúng tôi để được hỗ trợ nhé.', 'FULL');
      if (cu.filter(x => Number(x.at) > nay).length >= MAX_FILES_DAY) throw codeErr('Hôm nay bạn đã tải lên ' + MAX_FILES_DAY + ' tệp, mai tải tiếp nhé', 'RATE');
    }
    const f = folder().createFile(blob);
    f.setDescription(u.email);
    append('Files', { id: f.getId(), email: u.email, size: bytes.length, at: Date.now() });
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return /^image/.test(m[1]) ? 'https://lh3.googleusercontent.com/d/' + f.getId() + '=w1600' : 'https://drive.google.com/uc?export=download&id=' + f.getId();
  },

  mapCoords(b) {
    const u = auth(b); rateLimit('map:' + u.email, '');
    let url = String(b.url || '').trim();
    if (!/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)/.test(url)) throw new Error('Không phải link Google Maps');
    for (let i = 0; i < 6; i++) {
      const hit = parseCoords(url);
      if (hit) return hit;
      const r = UrlFetchApp.fetch(url, { followRedirects: false, muteHttpExceptions: true });
      const loc = r.getHeaders()['Location'] || r.getHeaders()['location'];
      if (!loc) { const html = r.getContentText().slice(0, 200000); return parseCoords(html); }
      if (!/^https:\/\/([a-z0-9-]+\.)*(google\.[a-z.]+|goo\.gl)\//.test(loc)) return null;   // chỉ đi theo link của Google
      url = loc;
    }
    return null;
  },

  rsvp(b) {
    const c = cardRow(b.id);
    if (!c || !mo(c)) throw new Error(c && Number(c.an) ? 'Cô dâu chú rể đang tạm ẩn thiệp này' : 'Thiệp không còn hoạt động');
    const g = b.g ? guestOf(c.id, b.g) : null, name = clip(b.name, 60) || (g ? g.name : ''), gid = g ? String(b.g) : guestId(b.gid);
    if (!name) throw new Error('Thiếu tên khách');
    const o = { cardId: c.id, name, attend: b.attend === 'Không' ? 'Không' : 'Có', count: clip(b.count, 4), side: clip(b.side, 20), at: Date.now(), answers: clip(b.answers, 1000), gid };
    return withLock(() => {
      rateLimit(c.id, gid);
      const all = pick('RSVP', 'cardId', c.id);
      /* cùng một khách gửi lại (cùng link riêng, hoặc cùng máy và cùng tên): sửa dòng cũ, không cộng đôi số người */
      const old = gid && all.find(r => r.gid === gid && (g || sameName(r.name, name)));
      if (old) { update('RSVP', old.row, o); return true; }
      if (all.length >= MAX_GUEST_ROWS) throw codeErr('Sổ xác nhận của thiệp đã đầy, bạn báo giúp cô dâu chú rể nhé', 'FULL');
      append('RSVP', o);
      return true;
    });
  },

  wish(b) {
    const c = cardRow(b.id);
    if (!c || !mo(c)) throw new Error(c && Number(c.an) ? 'Cô dâu chú rể đang tạm ẩn thiệp này' : 'Thiệp không còn hoạt động');
    if (!String(b.name || '').trim() || !String(b.msg || '').trim()) throw new Error('Thiếu tên hoặc lời chúc');
    const name = clip(b.name, 40), msg = clip(b.msg, 300);
    withLock(() => {
      rateLimit(c.id, guestId(b.gid));
      const all = pick('Wishes', 'cardId', c.id);
      if (all.some(w => String(w.name) === name && String(w.msg) === msg)) return;   // gửi lại do mạng chậm: không ghi trùng
      if (all.length >= MAX_GUEST_ROWS) throw codeErr('Sổ lưu bút của thiệp đã đầy', 'FULL');
      append('Wishes', { cardId: c.id, name, msg, at: Date.now(), hidden: '' });
      touch(c.id);
    });
    return ACTIONS.card({ id: b.id }).wishes;
  },

  guests(b) {
    const u = auth(b), c = cardRow(b.id);
    if (!c || (c.owner !== u.email && !isAdmin(u))) throw new Error('Không có quyền xem');
    return {
      rsvp: pick('RSVP', 'cardId', b.id).map(r => ({ name: r.name, attend: r.attend, count: r.count, side: r.side, at: r.at, answers: r.answers || '' })),
      wishes: pick('Wishes', 'cardId', b.id).filter(w => !w.hidden).map(w => ({ name: w.name, msg: w.msg, at: w.at }))
    };
  },

  /* ẩn một lời chúc khỏi thiệp (chủ thiệp) */
  hideWish(b) {
    const u = auth(b), c = cardRow(b.id);
    if (!c || (c.owner !== u.email && !isAdmin(u))) throw new Error('Không có quyền');
    const w = pick('Wishes', 'cardId', b.id).find(x => String(x.at) === String(b.at));
    if (!w) throw new Error('Không tìm thấy lời chúc');
    update('Wishes', w.row, { hidden: 1 });
    touch(c.id);
    return true;
  },
  /* thư viện nhạc: admin tự thêm bài (có quyền sử dụng) vào trang Music: title, artist, url */
  music() {
    return rows('Music').filter(m => m.url).map(m => ({ title: String(m.title), artist: String(m.artist || ''), url: String(m.url) }));
  },
  /* xoá = bỏ vào thùng rác: link đóng ngay, dữ liệu còn nguyên TRASH_DAYS ngày */
  delete(b) {
    const u = auth(b);
    return withLock(() => {
      const c = cardRow(b.id);
      if (!c || (c.owner !== u.email && !isAdmin(u))) throw new Error('Không có quyền xoá');
      update('Cards', c.row, { deletedAt: Date.now() }); touch(c.id);
      return true;
    });
  },
  restoreCard(b) { const u = auth(b); return withLock(() => { const c = trashed(u, b.id); update('Cards', c.row, { deletedAt: '' }); touch(c.id); return true; }); },
  /* xoá hẳn, chỉ làm được với thiệp đang ở thùng rác */
  purgeCard(b) { const u = auth(b); return withLock(() => { purge(trashed(u, b.id)); return true; }); },

  /* ================= MẪU THIỆP CANVAS (giai đoạn 3) =================
     Phân quyền kiểm tra tại đây (server), không dựa vào giao diện:
     - Khách / chưa đăng nhập: chỉ xem danh sách & nội dung PHIÊN BẢN ĐÃ XUẤT BẢN của mẫu đang published.
     - Admin (ADMINS): xem bản nháp, lưu nháp, xuất bản, xem lịch sử, khôi phục, đổi trạng thái, nhân bản, tạo mẫu. */
  /* ================= ĐƠN HÀNG, CẤU HÌNH, QUẢN TRỊ ================= */
  /* giá, hạng mẫu, mẫu tạm ẩn, dòng thông báo: ai cũng đọc được */
  cauHinh() { return Object.assign({}, conf(), { danhGia: danhGia() }); },
  /* khách báo đã chuyển khoản: ghi một đơn chờ duyệt, chưa mở thiệp. Mỗi thiệp chỉ có một đơn chờ */
  payReport(b) {
    const c = mine(b), u = auth(b); let moi = null;
    const kq = withLock(() => {
      const kind = loaiDon(c), can = canThu(c, kind), noi = Math.max(0, Math.min(1e8, parseInt(b.amount, 10) || 0)) || can;
      const co = pick('Orders', 'cardId', c.id).find(o => o.status === 'cho');
      const o = { cardId: c.id, email: c.owner, kind, tier: kind === 'nang' ? 'premium' : tierOf(c.template), amount: noi, status: 'cho', created: Date.now(), note: noi !== can ? 'Khách thấy giá ' + noi + ', giá hiện tại ' + can : '' };
      if (co) update('Orders', co.row, { kind: o.kind, tier: o.tier, amount: o.amount, note: o.note });
      else { rateLimit('pay:' + u.email, 'pay'); moi = Object.assign({ id: 'DH' + newCode().slice(0, 7).toUpperCase() }, o); append('Orders', moi); }
      return { amount: noi, kind };
    });
    if (moi) baoDon(moi, c);   // sau khi đã ghi xong và nhả khoá; khách bấm lại lần nữa thì không gửi thêm
    return kq;
  },

  adHome(b) {
    needAdmin(b);
    const now = Date.now(), cs = rows('Cards'), song = cs.filter(c => !Number(c.deletedAt)), os = rows('Orders'), vn = at => new Date(Number(at) + 7 * 36e5).toISOString().slice(0, 10);
    const ngay = {}, thang = {};
    for (let i = 13; i >= 0; i--) ngay[vn(now - i * 864e5)] = { thiep: 0, xem: 0 };
    cs.forEach(c => { const n = ngay[vn(c.created)]; if (n) n.thiep++; });
    rows('Views').forEach(v => { const n = Number(v.at) > now - 15 * 864e5 && ngay[vn(v.at)]; if (n) n.xem += Number(v.n) || 1; });
    os.filter(o => o.status === 'xong').forEach(o => { const k = vn(o.doneAt).slice(0, 7), t = thang[k] = thang[k] || { so: 0, tien: 0 }; t.so++; t.tien += Number(o.amount) || 0; });
    return { tong: song.length, kichHoat: song.filter(c => c.status === 'paid' && active(c)).length, dungThu: song.filter(c => c.status !== 'paid' && active(c)).length, hetHan: song.filter(c => !active(c)).length, rac: cs.length - song.length,
      khach: Math.max(0, sheet('Users').getLastRow() - 1), cho: os.filter(o => o.status === 'cho').length, loi: gomLoi(now - 7 * 864e5).length, ngay, thang };
  },
  adCards(b) {
    needAdmin(b);
    const rs = sumBy('RSVP'), vs = sumBy('Views', 'n'), gs = sumBy('Guests');
    return rows('Cards').sort((x, y) => Number(y.created) - Number(x.created)).slice(0, 3000).map(c => {
      let d = {}; try { d = JSON.parse(c.data || '{}'); } catch (e) {}
      const ev = Array.isArray(d.events) ? d.events[d.sd && d.sd.event || 0] || d.events[0] || {} : d.party || {};
      return { id: c.id, owner: c.owner, ten: [(d.groom || {}).short, (d.bride || {}).short].filter(Boolean).join(' & '), cuoi: String(ev.date || ''), template: c.template, status: c.status, tier: c.paidTier || '', active: active(c), trialEnd: Number(c.trialEnd) || 0, paidUntil: Number(c.paidUntil) || 0, created: Number(c.created) || 0, updated: mark(c), deletedAt: Number(c.deletedAt) || 0, views: vs[c.id] || 0, rsvp: rs[c.id] || 0, guests: gs[c.id] || 0, loai: loaiDon(c), can: canThu(c, loaiDon(c)) };
    });
  },
  adOrders(b) { needAdmin(b); return rows('Orders').sort((x, y) => (y.status === 'cho') - (x.status === 'cho') || Number(y.doneAt || y.created) - Number(x.doneAt || x.created)).slice(0, 1000).map(orderPub); },
  /* xác nhận đã nhận tiền: kích hoạt, nâng hạng hoặc gia hạn. Ghi lại trạng thái cũ để hoàn tác được */
  adActivate(b) {
    const u = needAdmin(b), xong = withLock(() => {
      const c = cardRow(b.id); if (!c) throw codeErr('Không tìm thấy thiệp', 'NOTFOUND');
      const kind = String(b.kind || ''); if (['moi', 'nang', 'giahan'].indexOf(kind) < 0) throw new Error('Thao tác không hợp lệ');
      if (kind !== loaiDon(c)) throw codeErr('Thiệp vừa thay đổi trạng thái, hãy tải lại danh sách', 'CONFLICT');
      const tien = parseInt(b.amount, 10); if (!(tien >= 0 && tien <= 1e8)) throw new Error('Số tiền không hợp lệ');
      const id = ghiDon(c, kind, tien, u.email, clip(b.note, 200)); kichHoatThiep(c, kind);
      ghi(u, { moi: 'Kích hoạt', nang: 'Nâng hạng', giahan: 'Gia hạn' }[kind], c.id, tien + ' đồng');
      return { id, kind };
    });
    /* gửi email sau khi đã nhả khoá; gửi không được thì thiệp vẫn kích hoạt */
    return { id: xong.id, thu: b.thu === 0 ? false : baoKichHoat(cardRow(b.id), xong.kind) };
  },
  /* bấm nhầm: trả thiệp về trạng thái trước lần đó, đơn chuyển thành đã huỷ. Chỉ hoàn tác được lần mới nhất của thiệp */
  adUndo(b) {
    const u = needAdmin(b);
    return withLock(() => {
      const o = find('Orders', 'id', b.order); if (!o || o.status !== 'xong') throw codeErr('Không tìm thấy đơn đã xác nhận', 'NOTFOUND');
      const moi = pick('Orders', 'cardId', o.cardId).filter(x => x.status === 'xong').sort((x, y) => Number(y.doneAt) - Number(x.doneAt) || y.row - x.row)[0];
      if (moi.id !== o.id) throw codeErr('Chỉ hoàn tác được lần xác nhận mới nhất của thiệp này', 'OLD');
      const c = find('Cards', 'id', o.cardId); let t = null; try { t = JSON.parse(o.before); } catch (e) {}
      if (c && t) { update('Cards', c.row, { status: t.status, paidUntil: t.paidUntil, paidTier: t.paidTier }); touch(c.id); }
      update('Orders', o.row, { status: 'huy', doneAt: Date.now(), by: u.email }); ghi(u, 'Hoàn tác xác nhận', o.cardId, o.id); return true;
    });
  },
  adReject(b) { const u = needAdmin(b); return withLock(() => { const o = find('Orders', 'id', b.order); if (!o || o.status !== 'cho') throw codeErr('Đơn này không còn chờ duyệt', 'NOTFOUND'); update('Orders', o.row, { status: 'huy', doneAt: Date.now(), by: u.email, note: clip(b.note, 200) }); ghi(u, 'Bỏ đơn chờ', o.cardId, o.id); return true; }); },
  adTrial(b) {
    const u = needAdmin(b), n = parseInt(b.days, 10); if (!(n >= 1 && n <= 60)) throw new Error('Số ngày từ 1 đến 60');
    return withLock(() => { const c = cardRow(b.id); if (!c || c.status === 'paid') throw codeErr('Chỉ thêm ngày cho thiệp dùng thử', 'NOTFOUND'); const t = Math.max(Date.now(), Number(c.trialEnd) || 0) + n * 864e5; update('Cards', c.row, { trialEnd: t }); touch(c.id); ghi(u, 'Thêm ngày dùng thử', c.id, n + ' ngày'); return t; });
  },
  adUsers(b) {
    needAdmin(b); const n = {}, p = {}; rows('Cards').forEach(c => { if (Number(c.deletedAt)) return; n[c.owner] = (n[c.owner] || 0) + 1; if (c.status === 'paid') p[c.owner] = (p[c.owner] || 0) + 1; });
    return rows('Users').sort((x, y) => Number(y.tokenExp) - Number(x.tokenExp)).slice(0, 3000).map(x => ({ email: x.email, name: String(x.name || ''), created: Number(x.created) || 0, vao: Number(x.tokenExp) ? Number(x.tokenExp) - 30 * 864e5 : 0, thiep: n[x.email] || 0, tra: p[x.email] || 0, admin: isAdmin(x) }));
  },
  adConf(b) {
    const u = needAdmin(b), g = b.conf || {}, gia = x => { const n = parseInt(x, 10); if (!(n >= 1000 && n <= 1e7)) throw new Error('Giá từ 1.000 đến 10.000.000 đồng'); return n; };
    const so = (x, a, z, ten) => { const n = Number(x); if (!(Math.floor(n) === n && n >= a && n <= z)) throw new Error(ten + ' từ ' + a + ' đến ' + z); return n; };
    const ma = (a, ten) => { if (!Array.isArray(a) || a.length > 300) throw new Error(ten + ' không hợp lệ'); return a.map(cleanId).filter((x, i, l) => l.indexOf(x) === i); };
    /* mục nào không gửi lên thì giữ nguyên */
    const co = k => g[k] !== undefined, cu0 = conf(), o = { price: co('price') ? gia(g.price) : cu0.price, pricePremium: co('pricePremium') ? gia(g.pricePremium) : cu0.pricePremium, premium: co('premium') ? ma(g.premium, 'Danh sách mẫu Cao cấp') : cu0.premium, trialDays: co('trialDays') ? so(g.trialDays, 1, 60, 'Số ngày dùng thử') : cu0.trialDays, thuKhach: co('thuKhach') ? so(g.thuKhach, 0, MAX_GUESTS, 'Số khách dùng thử') : cu0.thuKhach, thuAnh: co('thuAnh') ? so(g.thuAnh, 0, 20, 'Số ảnh dùng thử') : cu0.thuAnh, an: co('an') ? ma(g.an, 'Danh sách mẫu ẩn') : cu0.an, noiBat: co('noiBat') ? ma(g.noiBat, 'Danh sách nổi bật') : cu0.noiBat, thongBao: co('thongBao') ? clip(g.thongBao, 160) : cu0.thongBao, trang: co('trang') ? trangSach(g.trang) : cu0.trang, hoi: co('hoi') ? hoiSach(g.hoi) : cu0.hoi };
    if (o.pricePremium < o.price) throw new Error('Giá Cao cấp phải bằng hoặc cao hơn giá Tiêu chuẩn');
    return withLock(() => {
      const c = find('Settings', 'key', 'cauHinh'), cu = conf(), now = Date.now(), v = Object.assign(o, { ban: now });
      if (b.ban !== undefined && Number(b.ban) !== Number(cu.ban || 0)) throw codeErr('Cấu hình vừa được sửa ở nơi khác, hãy tải lại trang', 'CONFLICT');
      if (c) update('Settings', c.row, { value: JSON.stringify(v), updated: now, by: u.email }); else append('Settings', { key: 'cauHinh', value: JSON.stringify(v), updated: now, by: u.email });
      delete MEMO.conf; CacheService.getScriptCache().remove('cfg');
      ghi(u, co('trang') ? 'Sửa trang chủ' : 'Sửa mẫu và giá', '', ['price', 'pricePremium', 'trialDays', 'thuKhach', 'thuAnh', 'premium', 'an', 'noiBat', 'thongBao', 'trang', 'hoi'].filter(k => JSON.stringify(cu[k]) !== JSON.stringify(v[k])).join(', ')); return ACTIONS.cauHinh();
    });
  },
  adMusic(b) {
    const u = needAdmin(b), url = clip(b.url, 500); if (!/^https:\/\/[^\s"'<>]+$/.test(url)) throw new Error('Link nhạc phải bắt đầu bằng https://');
    return withLock(() => {
      const m = rows('Music').find(x => String(x.url) === url);
      if (b.xoa) { if (m) dropRows('Music', [m.row]); }
      else { const o = { title: clip(b.title, 80), artist: clip(b.artist, 80), url }; if (!o.title) throw new Error('Chưa có tên bài'); if (m) putRow('Music', m.row, o); else append('Music', o); }
      ghi(u, b.xoa ? 'Xoá bài nhạc' : 'Lưu bài nhạc', '', clip(b.title || url, 80)); return ACTIONS.music();
    });
  },
  /* lỗi gần đây, gộp theo trang và tên lỗi */
  adErrors(b) { needAdmin(b); return gomLoi(0).slice(0, 200); },
  adErrorXoa(b) {
    needAdmin(b); const k = b.k === undefined ? null : String(b.k), toi = Number(b.toi) || Date.now();
    withLock(() => dropRows('Errors', rows('Errors').filter(x => Number(x.at) <= toi && (k === null || khoaLoi(x) === k)).map(x => x.row)));
    return gomLoi(0).slice(0, 200);
  },
  /* đánh giá của khách: admin chép lại lời thật, chỉ lưu khi khách đã đồng ý cho đăng */
  adReviews(b) { needAdmin(b); return rows('Reviews').sort((x, y) => Number(y.created) - Number(x.created)).map(reviewPub); },
  adReview(b) {
    const u = needAdmin(b), id = String(b.id || '');
    return withLock(() => {
      const cu = id ? find('Reviews', 'id', id) : null; if (id && !cu) throw codeErr('Đánh giá này không còn, hãy tải lại trang', 'NOTFOUND');
      if (b.xoa) { if (cu) dropRows('Reviews', [cu.row]); }
      else {
        const o = { name: clip(b.name, 60), text: clip(b.text, 400), date: clip(b.date, 40), photo: clip(b.photo, 300), show: b.show ? 1 : '' };
        if (!o.name || !o.text) throw new Error('Cần có tên và lời đánh giá');
        if (o.photo && !/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]{20,}=w\d+$/.test(o.photo)) throw new Error('Ảnh phải được tải lên trong trang quản trị');
        if (!cu && !b.dongY) throw new Error('Chỉ đăng khi khách đã đồng ý');
        if (cu) update('Reviews', cu.row, o);
        else { if (sheet('Reviews').getLastRow() > MAX_REVIEWS) throw codeErr('Đã đủ ' + MAX_REVIEWS + ' đánh giá, hãy xoá bớt', 'FULL'); append('Reviews', Object.assign(o, { id: newCode(), created: Date.now(), by: u.email })); }
      }
      SpreadsheetApp.flush(); CacheService.getScriptCache().remove('dg');
      ghi(u, b.xoa ? 'Xoá đánh giá' : cu ? 'Sửa đánh giá' : 'Thêm đánh giá', '', clip(b.name || cu && cu.name, 60)); return ACTIONS.adReviews(b);
    });
  },
  /* kho ảnh trang trí riêng, chỉ dùng trong Studio. Xoá khỏi kho thì mẫu đang dùng ảnh vẫn giữ ảnh */
  adAssets(b) { needAdmin(b); return rows('Assets').sort((x, y) => Number(y.created) - Number(x.created)).map(a => ({ id: a.id, name: String(a.name), cat: a.cat, url: a.url, w: Number(a.w) || 1, h: Number(a.h) || 1, created: Number(a.created) })); },
  adAsset(b) {
    const u = needAdmin(b), id = String(b.id || '');
    return withLock(() => {
      const cu = id ? find('Assets', 'id', id) : null; if (id && !cu) throw codeErr('Ảnh này không còn trong kho, hãy tải lại trang', 'NOTFOUND');
      if (b.xoa) { if (cu) dropRows('Assets', [cu.row]); }
      else {
        const o = { name: clip(b.name, 60) || 'Ảnh', cat: ['hoa', 'khung', 'phukien', 'nen', 'khac'].indexOf(b.cat) >= 0 ? b.cat : 'khac' };
        if (cu) update('Assets', cu.row, o);
        else {
          const url = clip(b.url, 300), so = x => Math.max(1, Math.min(4000, Math.round(Number(x)) || 1)); if (!/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]{20,}=w\d+$/.test(url)) throw new Error('Ảnh phải được tải lên trong trang quản trị');
          if (sheet('Assets').getLastRow() > MAX_ASSETS) throw codeErr('Kho đã đủ ' + MAX_ASSETS + ' ảnh', 'FULL');
          append('Assets', Object.assign(o, { id: newCode(), url, w: so(b.w), h: so(b.h), created: Date.now(), by: u.email }));
        }
      }
      ghi(u, b.xoa ? 'Bỏ ảnh khỏi kho' : cu ? 'Sửa ảnh trong kho' : 'Thêm ảnh vào kho', '', clip(b.name || cu && cu.name, 60)); return ACTIONS.adAssets(b);
    });
  },
  adLog(b) { needAdmin(b); return rows('Log').slice(-300).reverse().map(x => ({ at: Number(x.at), by: x.by, what: x.what, target: String(x.target), detail: String(x.detail) })); },

  whoami(b) { const u = auth(b); return { email: u.email, name: u.name, admin: isAdmin(u) }; },

  tplList(b) {
    const u = optAuth(b), adm = u && isAdmin(u);
    return rows('Templates').filter(t => adm || (t.status === 'published' && Number(t.currentVersion) > 0))
      .sort((x, y) => Number(y.updated) - Number(x.updated))
      .map(t => tplPub(t, adm));
  },

  tplGet(b) {
    const u = optAuth(b), adm = u && isAdmin(u);
    const t = find('Templates', 'id', b.id);
    if (!t) throw codeErr('Không tìm thấy mẫu', 'NOTFOUND');
    const want = b.version == null || b.version === '' ? 'current' : b.version;
    if (want === 'draft') {
      if (!adm) throw codeErr('Chỉ admin xem được bản nháp của mẫu', 'FORBIDDEN');
      return Object.assign(tplPub(t, true), { version: 'draft', currentVersion: Number(t.currentVersion) || 0, rev: Number(t.draftRev) || 0, design: readJson(t.draftFileId) });
    }
    if (!adm && t.status !== 'published') throw codeErr('Mẫu chưa được xuất bản', 'NOTFOUND');
    const v = want === 'current' ? Number(t.currentVersion) : Number(want);
    if (!v) throw codeErr('Mẫu chưa có phiên bản xuất bản', 'NOTFOUND');
    if (!adm && v !== Number(t.currentVersion)) throw codeErr('Chỉ admin xem được phiên bản cũ', 'FORBIDDEN');
    const key = 'tpl:' + t.id + ':' + v;
    let json = cacheGet(key);
    if (!json) {
      const row = rows('TemplateVersions').find(r => r.templateId === t.id && Number(r.version) === v);
      if (!row) throw codeErr('Không tìm thấy phiên bản ' + v, 'NOTFOUND');
      json = DriveApp.getFileById(row.fileId).getBlob().getDataAsString();
      cachePut(key, json);
    }
    return Object.assign(tplPub(t, adm), { version: v, design: JSON.parse(json) });
  },

  tplCreate(b) {
    const u = needAdmin(b);
    const id = cleanId(b.id || slug(b.name) + '-' + Math.random().toString(36).slice(2, 6));
    const json = checkDesign(b.design);
    return withLock(() => {
      if (find('Templates', 'id', id)) throw codeErr('Đã có mẫu với mã ' + id, 'EXISTS');
      const f = designFolder().createFile(id + '.draft.json', json, 'application/json');
      const now = Date.now();
      append('Templates', { id, name: clip(b.name || id, 80), category: clip(b.category || 'thiep-cuoi', 40), status: 'draft', currentVersion: 0, draftFileId: f.getId(), draftRev: 1,
        thumb: clip(b.thumb, 300), desc: clip(b.desc, 300), tags: clip(b.tags, 120), created: now, updated: now, updatedBy: u.email });
      return Object.assign(tplPub(find('Templates', 'id', id), true), { rev: 1 });
    });
  },

  tplSaveDraft(b) {
    const u = needAdmin(b);
    const json = checkDesign(b.design);
    return withLock(() => {
      const t = find('Templates', 'id', b.id);
      if (!t) throw codeErr('Không tìm thấy mẫu', 'NOTFOUND');
      const rev = Number(t.draftRev) || 0;
      if (b.baseRev != null && Number(b.baseRev) !== rev) {
        const e = codeErr('Bản nháp đã được lưu ở nơi khác (' + (t.updatedBy || '') + ' lúc ' + new Date(Number(t.updated)).toLocaleString('vi-VN') + '). Hãy tải lại để tránh ghi đè.', 'CONFLICT');
        e.extra = { rev, updated: Number(t.updated), by: t.updatedBy };
        throw e;
      }
      DriveApp.getFileById(t.draftFileId).setContent(json);
      const patch = { draftRev: rev + 1, updated: Date.now(), updatedBy: u.email };
      if (b.name) patch.name = clip(b.name, 80);
      ['desc', 'tags', 'category', 'thumb'].forEach(k => { if (b[k] != null) patch[k] = clip(b[k], k === 'thumb' ? 300 : 300); });
      update('Templates', t.row, patch);
      return { rev: rev + 1, updated: patch.updated };
    });
  },

  tplPublish(b) {
    const u = needAdmin(b);
    return withLock(() => {
      const t = find('Templates', 'id', b.id);
      if (!t) throw codeErr('Không tìm thấy mẫu', 'NOTFOUND');
      if (b.baseRev != null && Number(b.baseRev) !== Number(t.draftRev)) throw codeErr('Bản nháp trên máy chủ mới hơn bản bạn đang xem. Hãy tải lại trước khi xuất bản.', 'CONFLICT');
      const json = DriveApp.getFileById(t.draftFileId).getBlob().getDataAsString();
      checkDesign(JSON.parse(json));
      const v = rows('TemplateVersions').filter(r => r.templateId === t.id).reduce((m, r) => Math.max(m, Number(r.version) || 0), 0) + 1;
      const f = designFolder().createFile(t.id + '.v' + v + '.json', json, 'application/json');
      f.setDescription('Phiên bản ' + v + ' — chỉ đọc');
      const now = Date.now();
      append('TemplateVersions', { templateId: t.id, version: v, fileId: f.getId(), note: clip(b.note, 200), created: now, by: u.email });
      update('Templates', t.row, { currentVersion: v, status: 'published', updated: now, updatedBy: u.email });
      return { version: v, created: now };
    });
  },

  tplVersions(b) {
    needAdmin(b);
    const t = find('Templates', 'id', b.id);
    if (!t) throw codeErr('Không tìm thấy mẫu', 'NOTFOUND');
    return rows('TemplateVersions').filter(r => r.templateId === t.id)
      .map(r => ({ version: Number(r.version), note: String(r.note || ''), created: Number(r.created), by: r.by, current: Number(r.version) === Number(t.currentVersion) }))
      .sort((x, y) => y.version - x.version);
  },

  /* khôi phục: chép nội dung một phiên bản cũ thành BẢN NHÁP (không xoá lịch sử; muốn dùng thì xuất bản lại) */
  tplRestore(b) {
    const u = needAdmin(b);
    return withLock(() => {
      const t = find('Templates', 'id', b.id);
      if (!t) throw codeErr('Không tìm thấy mẫu', 'NOTFOUND');
      const row = rows('TemplateVersions').find(r => r.templateId === t.id && Number(r.version) === Number(b.version));
      if (!row) throw codeErr('Không tìm thấy phiên bản', 'NOTFOUND');
      const json = DriveApp.getFileById(row.fileId).getBlob().getDataAsString();
      DriveApp.getFileById(t.draftFileId).setContent(json);
      const rev = (Number(t.draftRev) || 0) + 1, now = Date.now();
      update('Templates', t.row, { draftRev: rev, updated: now, updatedBy: u.email });
      return { rev, design: JSON.parse(json) };
    });
  },

  /* đổi trạng thái: draft | published | archived (archived: khách không thấy, thiệp đã tạo vẫn chạy) */
  tplStatus(b) {
    const u = needAdmin(b);
    if (['draft', 'published', 'archived'].indexOf(b.status) < 0) throw new Error('Trạng thái không hợp lệ');
    return withLock(() => {
      const t = find('Templates', 'id', b.id);
      if (!t) throw codeErr('Không tìm thấy mẫu', 'NOTFOUND');
      if (b.status === 'published' && !Number(t.currentVersion)) throw new Error('Mẫu chưa có phiên bản nào, hãy bấm Xuất bản');
      update('Templates', t.row, { status: b.status, updated: Date.now(), updatedBy: u.email });
      return true;
    });
  },

  tplDuplicate(b) {
    needAdmin(b);
    const t = find('Templates', 'id', b.id);
    if (!t) throw codeErr('Không tìm thấy mẫu', 'NOTFOUND');
    return ACTIONS.tplCreate(Object.assign({}, b, { id: b.newId, name: b.name || t.name + ' (bản sao)', category: t.category, desc: t.desc, tags: t.tags, design: readJson(t.draftFileId) }));
  }
};

/* ---------------- kích hoạt thiệp (menu trong Google Sheet) ---------------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Thiệp')
    .addItem('Kích hoạt thiệp ở dòng đang chọn', 'activateSelected')
    .addItem('Kích hoạt theo mã thiệp…', 'activatePrompt')
    .addItem('Nâng hạng Cao cấp theo mã thiệp…', 'upgradePrompt')
    .addItem('Tạo / kiểm tra các trang dữ liệu', 'setup')
    .addToUi();
}
function activateSelected() {
  const sh = SpreadsheetApp.getActiveSheet();
  if (sh.getName() !== 'Cards') return SpreadsheetApp.getUi().alert('Hãy chọn một dòng trong trang Cards');
  const r = sh.getActiveRange().getRow();
  if (r < 2) return;
  const c = rows('Cards').find(x => x.row === r);
  if (!c || !askPaid(c)) return;
  activateRow(r);
  SpreadsheetApp.getUi().alert('Đã kích hoạt thiệp ' + c.id);
}
function activatePrompt() {
  const ui = SpreadsheetApp.getUi(), res = ui.prompt('Nhập mã thiệp (ví dụ minhquan-thutrang-a1b2)');
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const c = find('Cards', 'id', res.getResponseText().trim());
  if (!c) return ui.alert('Không tìm thấy mã này');
  if (!askPaid(c)) return;
  activateRow(c.row);
  ui.alert('Đã kích hoạt thiệp ' + c.id);
}
/* mẫu thuộc hạng nào, giá bao nhiêu */
function tierOf(tid) { return conf().premium.indexOf(String(tid)) >= 0 ? 'premium' : 'standard'; }
function priceOf(tid) { return tierOf(tid) === 'premium' ? conf().pricePremium : conf().price; }
/* cấu hình đổi được trong trang quản trị, chưa đổi gì thì dùng các hằng số đầu tệp */
function conf() {
  if (MEMO.conf) return MEMO.conf;
  const k = CacheService.getScriptCache(), goc = { price: PRICE, pricePremium: PRICE_PREMIUM, premium: PREMIUM, trialDays: TRIAL_DAYS, thuKhach: THU_KHACH, thuAnh: THU_ANH, an: [], noiBat: null, thongBao: '', trang: {}, hoi: [], ban: 0 };
  let v = null; try { v = JSON.parse(k.get('cfg')); } catch (e) {}
  if (!v) { const c = find('Settings', 'key', 'cauHinh'); try { v = c ? JSON.parse(c.value) : {}; } catch (e) { v = {}; } k.put('cfg', JSON.stringify(v), 600); }
  return MEMO.conf = Object.assign(goc, v);
}
function reviewPub(x) { return { id: x.id, name: String(x.name), text: String(x.text), date: String(x.date || ''), photo: x.photo || '', show: Number(x.show) ? 1 : 0, created: Number(x.created) }; }
/* đánh giá đang bật hiện, mới nhất trước, kèm trong cauHinh() */
function danhGia() {
  const k = CacheService.getScriptCache(); try { const v = JSON.parse(k.get('dg')); if (v) return v; } catch (e) {}
  const v = rows('Reviews').map(reviewPub).filter(x => x.show).sort((x, y) => y.created - x.created).slice(0, REVIEWS_HOME).map(x => ({ name: x.name, text: x.text, date: x.date, photo: x.photo }));
  k.put('dg', JSON.stringify(v), 600); return v;
}
/* chữ và ảnh trang chủ: chỉ nhận chữ thường và ảnh đã tải lên Drive */
function trangSach(t) {
  const o = {}; Object.keys(t || {}).slice(0, 80).forEach(k => {
    if (!/^[a-z0-9]{1,12}\.[a-z]{1,6}$/.test(k)) throw new Error('Mục nội dung không hợp lệ');
    const v = clip(t[k], 400); if (!v) return;
    if (/\.anh$/.test(k) && !/^https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]{20,}=w\d+$/.test(v)) throw new Error('Ảnh phải được tải lên trong trang quản trị');
    o[k] = v;
  }); return o;
}
function hoiSach(a) { if (!Array.isArray(a) || a.length > 12) throw new Error('Tối đa 12 câu hỏi thêm'); return a.map(x => [clip(x && x[0], 120), clip(x && x[1], 600)]).filter(x => x[0] && x[1]); }
/* việc cần thu tiền tiếp theo của một thiệp: kích hoạt, nâng hạng hay gia hạn */
function loaiDon(c) { return c.status !== 'paid' ? 'moi' : c.paidTier === 'standard' && active(c) ? 'nang' : 'giahan'; }
function canThu(c, kind) { return kind === 'nang' ? Math.max(0, conf().pricePremium - conf().price) : c.paidTier === 'premium' ? conf().pricePremium : priceOf(c.template); }
function kichHoatThiep(c, kind) {
  const now = Date.now(), o = kind === 'nang' ? { paidTier: 'premium' } : { status: 'paid', paidUntil: Math.max(now, kind === 'giahan' ? Number(c.paidUntil) || 0 : 0) + PAID_DAYS * 864e5, paidTier: c.paidTier === 'premium' ? 'premium' : tierOf(c.template) };
  update('Cards', c.row, o); touch(c.id);
}
/* ghi đơn đã nhận tiền; có đơn chờ của thiệp này thì dùng luôn đơn đó */
function ghiDon(c, kind, tien, by, note) {
  const now = Date.now(), co = pick('Orders', 'cardId', c.id).find(o => o.status === 'cho');
  const o = { kind, tier: kind === 'nang' ? 'premium' : c.paidTier === 'premium' ? 'premium' : tierOf(c.template), amount: tien, status: 'xong', doneAt: now, by, note, before: JSON.stringify({ status: c.status, paidUntil: c.paidUntil, paidTier: c.paidTier }) };
  if (co) { update('Orders', co.row, o); return co.id; }
  const id = 'DH' + newCode().slice(0, 7).toUpperCase(); append('Orders', Object.assign({ id, cardId: c.id, email: c.owner, created: now }, o)); return id;
}
function orderPub(o) { return { id: o.id, cardId: o.cardId, email: o.email, kind: o.kind, tier: o.tier, amount: Number(o.amount) || 0, status: o.status, created: Number(o.created), doneAt: Number(o.doneAt) || 0, by: o.by, note: String(o.note || '') }; }
/* email báo đơn mới: chỉ gửi tới ADMINS, chữ thường, tiêu đề không chứa chữ khách nhập.
   Gửi không được (hết lượt trong ngày, chưa cấp quyền) thì đơn vẫn được ghi, khách không thấy lỗi */
function baoDon(o, c) {
  try {
    if (MailApp.getRemainingDailyQuota() < ADMINS.length) return false;
    let d = {}; try { d = JSON.parse(c.data || '{}'); } catch (e) {}
    const gon = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n), tien = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ', ten = [d.groom, d.bride].map(p => gon(p && p.short, 40)).filter(String).join(' & ');
    MailApp.sendEmail({ to: ADMINS.join(','), name: 'Thiệp Xinh', subject: 'Đơn mới ' + o.id + ', ' + tien(o.amount), body: [
      'Khách vừa bấm "Tôi đã chuyển khoản".', '',
      'Số tiền: ' + tien(o.amount), 'Loại: ' + ({ moi: 'Kích hoạt', nang: 'Nâng hạng', giahan: 'Gia hạn' }[o.kind] || o.kind) + ', hạng ' + (o.tier === 'premium' ? 'Cao cấp' : 'Tiêu chuẩn'),
      'Thiệp: ' + (ten || o.cardId), 'Nội dung chuyển khoản: ' + (o.kind === 'nang' ? 'NANG ' : 'TX ') + o.cardId, 'Tài khoản khách: ' + gon(o.email, 120)].concat(o.note ? ['Lưu ý: ' + o.note] : [], ['',
      'Mở app ngân hàng, thấy đúng tiền rồi mới xác nhận tại:', WEB + 'quan-tri.html#don']).join('\n') });
    return true;
  } catch (e) { console.error('baoDon', e); return false; }
}
function gonChu(x, n) { return String(x || '').replace(/\s+/g, ' ').trim().slice(0, n); }
function tenDoi(c) { let d = {}; try { d = JSON.parse(c.data || '{}'); } catch (e) {} return [d.groom, d.bride].map(p => gonChu(p && p.short, 40)).filter(String).join(' & ') || c.id; }
function ngayVN(t, gio) { return Utilities.formatDate(new Date(Number(t)), 'Asia/Ho_Chi_Minh', gio ? "HH:mm 'ngày' dd/MM/yyyy" : 'dd/MM/yyyy'); }
/* email cho chủ thiệp: chỉ gửi tới email tài khoản đã tạo thiệp, chữ thường, tiêu đề không chứa chữ khách nhập */
function guiChu(email, subject, dong) { MailApp.sendEmail({ to: email, name: 'Thiệp Xinh', subject, body: dong.concat(['', 'Cần giúp, bạn trả lời thư này hoặc nhắn Zalo 0979992697.', 'Thiệp Xinh']).join('\n') }); }
function baoKichHoat(c, kind) {
  try {
    if (!c || !/^[^\s@,;]+@[^\s@,;]+$/.test(c.owner) || MailApp.getRemainingDailyQuota() < 1) return false;
    guiChu(c.owner, { moi: 'Thiệp cưới của bạn đã được kích hoạt', nang: 'Thiệp cưới của bạn đã lên hạng Cao cấp', giahan: 'Thiệp cưới của bạn đã được gia hạn' }[kind], [
      'Chào bạn,', '', { moi: 'Chúng tôi đã nhận được chuyển khoản và kích hoạt thiệp ', nang: 'Chúng tôi đã nhận được chuyển khoản và nâng lên hạng Cao cấp cho thiệp ', giahan: 'Chúng tôi đã nhận được chuyển khoản và gia hạn thiệp ' }[kind] + tenDoi(c) + '.'].concat(
      Number(c.paidUntil) ? ['Khách xem được thiệp đến hết ngày ' + ngayVN(c.paidUntil) + '.'] : [], ['',
      'Link thiệp: ' + WEB + 't.html?id=' + encodeURIComponent(c.id), 'Gửi link riêng cho từng khách: ' + WEB + 'khach.html?id=' + encodeURIComponent(c.id)]));
    return true;
  } catch (e) { console.error('baoKichHoat', e); return false; }
}
/* mỗi đêm: nhắc chủ thiệp sắp hết dùng thử hoặc sắp hết 12 tháng. Mỗi mốc hết hạn nhắc một lần, mỗi người một thư gộp các thiệp.
   Bỏ qua: thiệp trong thùng rác, thiệp đang chờ duyệt chuyển khoản, thiệp của admin, người đã tắt email nhắc */
function nhacHan() {
  const now = Date.now(), tat = {}, cho = {}, by = {};
  rows('Users').forEach(u => { if (Number(u.khongNhac)) tat[u.email] = 1; }); rows('Orders').forEach(o => { if (o.status === 'cho') cho[o.cardId] = 1; });
  rows('Cards').forEach(c => {
    const tra = c.status === 'paid', han = Number(tra ? c.paidUntil : c.trialEnd) || 0;
    if (!han || han <= now || han > now + (tra ? NHAC_NAM * 24 : NHAC_THU) * 36e5 || Number(c.nhacHan) === han || Number(c.deletedAt) || cho[c.id] || tat[c.owner] || isAdmin({ email: c.owner }) || !/^[^\s@,;]+@[^\s@,;]+$/.test(c.owner)) return;
    (by[c.owner] = by[c.owner] || []).push({ id: c.id, ten: tenDoi(c), tra, han });
  });
  let so = 0;
  Object.keys(by).sort((a, b) => Math.min.apply(null, by[a].map(x => x.han)) - Math.min.apply(null, by[b].map(x => x.han))).forEach(em => {
    if (MailApp.getRemainingDailyQuota() <= CHUA_LUOT) return;
    const ds = by[em], thu = ds.some(x => !x.tra);
    /* ghi mốc trước rồi mới gửi: lỡ có trục trặc thì thiếu một thư chứ không gửi lặp */
    withLock(() => ds.forEach(x => { const c = find('Cards', 'id', x.id); if (c) update('Cards', c.row, { nhacHan: x.han }); }));
    try {
      guiChu(em, ds.length > 1 ? 'Bạn có ' + ds.length + ' thiệp cưới sắp hết hạn' : thu ? 'Thiệp cưới của bạn sắp hết hạn dùng thử' : 'Thiệp cưới của bạn sắp hết 12 tháng', ['Chào bạn,', ''].concat(
        ds.map(x => 'Thiệp ' + x.ten + (x.tra ? ' hết 12 tháng vào ' : ' hết hạn dùng thử lúc ') + ngayVN(x.han, !x.tra) + '.'), ['',
        'Sau thời điểm này khách mời không mở được link. Nội dung, sổ khách và lời chúc vẫn được giữ.', (thu ? 'Muốn khách tiếp tục xem, bạn kích hoạt tại: ' : 'Muốn khách tiếp tục xem, bạn gia hạn tại: ') + WEB + 'my.html', '',
        'Không muốn nhận thư nhắc hạn nữa: ' + WEB + 'my.html#email']));
      so++;
    } catch (e) { console.error('nhacHan', e); }
  });
  console.log('Đã gửi ' + so + ' email nhắc hạn');
  return so;
}
/* ---- lỗi trang web ---- */
/* bỏ mọi thứ có thể là thông tin riêng: đuôi link, email, số dài, đoạn trích dữ liệu */
function sachLoi(t, n) { return String(t == null ? '' : t).slice(0, 2000).replace(/https?:\/\/[^\s)"']+/g, x => x.split(/[?#]/)[0]).replace(/[?#&][\w-]+=[^\s)"'&]*/g, '').replace(/[^\s@"'<>]+@[^\s@"'<>]+/g, '…').replace(/"[^"]{25,}"?|“[^”]{25,}”?/g, '"…"').replace(/\d{6,}/g, '…').replace(/\s+/g, ' ').trim().slice(0, n); }
function ghiLoi(trang, ten, cho, may) {
  try {
    trang = String(trang || ''); if (!/^(may-chu|(mau\/)?[a-z0-9-]{1,48}\.html)$/.test(trang)) return false;
    ten = sachLoi(ten, 160); if (!ten) return false;
    const c = CacheService.getScriptCache(), o = Math.floor(Date.now() / 6e5), k1 = 'le:' + o, k2 = 'le:' + hash(trang + ten).slice(2, 18) + ':' + o, n1 = Number(c.get(k1) || 0), n2 = Number(c.get(k2) || 0);
    if (n1 >= MAX_LOI || n2 >= MAX_LOI_MOT) return false;
    c.put(k1, String(n1 + 1), 900); c.put(k2, String(n2 + 1), 900);
    append('Errors', { at: Date.now(), trang, ten, cho: sachLoi(cho, 90), may: /^[\wÀ-ỹ ,.]{1,40}$/.test(String(may || '')) ? may : '' });
    return true;
  } catch (e) { console.error('ghiLoi', e); return false; }
}
function khoaLoi(x) { return String(x.trang) + '|' + String(x.ten); }
function gomLoi(tu) {
  const by = {}; rows('Errors').forEach(x => {
    if (Number(x.at) < tu) return; const k = khoaLoi(x), g = by[k] = by[k] || { k, trang: String(x.trang), ten: String(x.ten), so: 0, dau: Number(x.at), cuoi: 0, cho: '', may: [] };
    g.so++; g.dau = Math.min(g.dau, Number(x.at)); if (Number(x.at) >= g.cuoi) { g.cuoi = Number(x.at); g.cho = String(x.cho || ''); } if (x.may && g.may.indexOf(x.may) < 0 && g.may.length < 6) g.may.push(String(x.may));
  }); return Object.keys(by).map(k => by[k]).sort((a, b) => b.cuoi - a.cuoi);
}
function donLoi() { withLock(() => { const v = rows('Errors'), han = Date.now() - LOI_NGAY * 864e5, bo = v.filter((x, i) => Number(x.at) < han || i < v.length - LOI_DONG).map(x => x.row); if (bo.length) dropRows('Errors', bo); }); }
/* chạy tay một lần trong trình soạn mã: Google hỏi quyền gửi email, rồi gửi thử một thư tới ADMINS */
function thuEmail() {
  MailApp.sendEmail({ to: ADMINS.join(','), name: 'Thiệp Xinh', subject: 'Thử email báo đơn', body: 'Email báo đơn của Thiệp Xinh đã hoạt động. Khi khách bấm "Tôi đã chuyển khoản", bạn sẽ nhận thư như thế này.' });
  console.log('Đã gửi thư thử. Còn ' + MailApp.getRemainingDailyQuota() + ' lượt gửi hôm nay');
}
function ghi(u, what, target, detail) { append('Log', { at: Date.now(), by: u.email, what, target, detail: detail || '' }); }
/* nhắc đúng số tiền phải nhận trước khi kích hoạt (khách có thể đổi mẫu sau khi quét mã) */
function askPaid(c) {
  const ui = SpreadsheetApp.getUi();
  return ui.alert('Kích hoạt thiệp ' + c.id, 'Mẫu ' + c.template + ' · hạng ' + (tierOf(c.template) === 'premium' ? 'Cao cấp' : 'Tiêu chuẩn') + '\nCần nhận: ' + priceOf(c.template) + ' đồng. Bạn đã nhận đủ chưa?', ui.ButtonSet.YES_NO) === ui.Button.YES;
}
function activateRow(r) {
  const c = rows('Cards').find(x => x.row === r) || {};
  if (!c.id) return;
  const kind = c.status === 'paid' ? 'giahan' : 'moi'; ghiDon(c, kind, canThu(c, kind), 'Google Sheet', ''); kichHoatThiep(c, kind);
}
/* khách trả thêm phần chênh lệch: chỉ đổi hạng, giữ nguyên ngày hết hạn */
function upgradePrompt() {
  const ui = SpreadsheetApp.getUi(), res = ui.prompt('Nhập mã thiệp cần nâng lên Cao cấp (khách trả thêm ' + (conf().pricePremium - conf().price) + ' đồng)');
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const c = find('Cards', 'id', res.getResponseText().trim());
  if (!c) return ui.alert('Không tìm thấy mã này');
  if (c.status !== 'paid') return ui.alert('Thiệp này chưa kích hoạt, hãy dùng mục Kích hoạt');
  upgradeRow(c.row);
  ui.alert('Đã nâng thiệp ' + c.id + ' lên Cao cấp');
}
function upgradeRow(r) { const c = rows('Cards').find(x => x.row === r); if (!c) return; ghiDon(c, 'nang', canThu(c, 'nang'), 'Google Sheet', ''); kichHoatThiep(c, 'nang'); }

function parseCoords(t) {
  t = decodeURIComponent(String(t));
  const m = t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || t.match(/[?&](?:q|query|ll|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  return m ? { lat: +m[1], lng: +m[2] } : null;
}

/* ---------------- VIỆC CỦA ADMIN: sửa mã rồi chọn hàm, bấm Chạy ----------------
   themThiep : thêm thiệp làm tay (thiệp riêng đặt trên GitHub), trạng thái đã kích hoạt
   kichHoat  : kích hoạt thiệp khi khách đã chuyển khoản (mã thiệp khách gửi qua Zalo)
   nangHang  : khách đã kích hoạt Tiêu chuẩn trả thêm phần chênh lệch để dùng mẫu Cao cấp
   Cả hai dùng mã ở MA_KICH_HOAT. Xem số tiền cần nhận trong Nhật ký thực thi. */
const MA_THIEP = 'thu-nghiem';
const MAU_THIEP = 'ngoc-trai';
const MA_KICH_HOAT = 'dien-ma-thiep-vao-day';
function themThiep() {
  if (find('Cards', 'id', MA_THIEP)) { Logger.log('Đã có thiệp ' + MA_THIEP); return; }
  const now = Date.now();
  append('Cards', { id: MA_THIEP, owner: ADMINS[0] || '', template: MAU_THIEP, data: '{}', status: 'paid', trialEnd: '', paidUntil: '', created: now, updated: now });
  Logger.log('Đã thêm thiệp ' + MA_THIEP);
}
function kichHoat() {
  const c = find('Cards', 'id', MA_KICH_HOAT);
  if (!c) { Logger.log('Không tìm thấy mã ' + MA_KICH_HOAT); return; }
  activateRow(c.row);
  Logger.log('Mẫu ' + c.template + ', hạng ' + (tierOf(c.template) === 'premium' ? 'Cao cấp' : 'Tiêu chuẩn') + ', số tiền phải nhận: ' + priceOf(c.template) + ' đồng');
  Logger.log('Đã kích hoạt ' + MA_KICH_HOAT + ' đến ' + new Date(Date.now() + PAID_DAYS * 864e5).toLocaleDateString('vi-VN'));
}
function nangHang() {
  const c = find('Cards', 'id', MA_KICH_HOAT);
  if (!c) { Logger.log('Không tìm thấy mã ' + MA_KICH_HOAT); return; }
  if (c.status !== 'paid') { Logger.log('Thiệp này chưa kích hoạt, hãy chạy kichHoat'); return; }
  upgradeRow(c.row);
  Logger.log('Đã nâng ' + MA_KICH_HOAT + ' lên Cao cấp, số tiền phải nhận thêm: ' + (conf().pricePremium - conf().price) + ' đồng');
}

/* ---------------- VIỆC HẰNG NGÀY ----------------
   Đặt lịch một lần: Trình kích hoạt (biểu tượng đồng hồ) > Thêm > chọn hàm viecHangNgay > Theo thời gian > Hằng ngày > 2–3 giờ sáng.
   Không tự tạo lịch bằng mã, vì như vậy phải xin thêm quyền Google. */
function viecHangNgay() {
  /* việc nào hỏng thì ghi lại rồi làm tiếp việc sau */
  [['saoLuu', saoLuu], ['gomLuot', gomLuot], ['donThungRac', donThungRac], ['donTep', donTep], ['nhacHan', nhacHan], ['donLoi', donLoi]].forEach(([n, f]) => { try { f(); } catch (e) { console.error(n, e); ghiLoi('may-chu', (e.name || 'Lỗi') + ': ' + (e.message || e), 'việc hằng ngày ' + n, ''); } });
}
function donThungRac() {
  const han = Date.now() - TRASH_DAYS * 864e5;
  withLock(() => { rows('Cards').filter(c => Number(c.deletedAt) && Number(c.deletedAt) < han).sort((a, b) => b.row - a.row).forEach(purge); });
}
/* dọn ảnh, nhạc của thiệp đã xoá hẳn: vào Thùng rác của Drive, còn lấy lại được 30 ngày.
   Chỉ bỏ tệp do chính chủ thiệp tải lên và không còn thiệp, bài nhạc hay mẫu nào dùng tới (thiệp nhân bản dùng chung ảnh) */
function donTep() {
  const cho = rows('Files').filter(x => Number(x.bo)).slice(0, 200); if (!cho.length) return;
  const con = {}; rows('Cards').forEach(c => tepTrong(c.data + ' ' + c.draft).forEach(i => con[i] = 1)); rows('Music').forEach(m => tepTrong(m.url).forEach(i => con[i] = 1)); rows('Templates').forEach(t => tepTrong(t.thumb).forEach(i => con[i] = 1)); rows('Reviews').forEach(x => tepTrong(x.photo).forEach(i => con[i] = 1)); rows('Assets').forEach(x => tepTrong(x.url).forEach(i => con[i] = 1));
  const xong = [];
  cho.forEach(x => {
    if (con[x.id]) { xong.push([x, 0]); return; }
    try { const f = DriveApp.getFileById(x.id); if (f.getDescription() === x.email) f.setTrashed(true); xong.push([x, 1]); } catch (e) { xong.push([x, 1]); }
  });
  withLock(() => { const by = {}; xong.forEach(([x, bo]) => by[x.id] = bo); const xoa = []; rows('Files').forEach(x => { if (!(x.id in by) || !Number(x.bo)) return; if (by[x.id]) xoa.push(x.row); else update('Files', x.row, { bo: '' }); }); dropRows('Files', xoa); });
}
/* mã tệp Drive có trong một đoạn dữ liệu */
function tepTrong(t) { const o = {}, re = /(?:googleusercontent\.com\/d\/|[?&]id=)([\w-]{20,})/g; let m; while ((m = re.exec(String(t || '')))) o[m[1]] = 1; return Object.keys(o); }
/* thiệp sắp bị xoá hẳn: đánh dấu các tệp của nó để đêm dọn */
function danhDauTep(c) {
  if (isAdmin({ email: c.owner })) return;   // ảnh admin tải lên có thể đang nằm trong mẫu thiết kế
  const ids = tepTrong(c.data + ' ' + c.draft), co = {}, moi = []; if (!ids.length) return;
  pick('Files', 'email', c.owner).forEach(x => co[x.id] = x);
  ids.forEach(i => { if (co[i]) update('Files', co[i].row, { bo: Date.now() }); else moi.push({ id: i, email: c.owner, bo: Date.now() }); });
  if (moi.length) appendMany('Files', moi);
}
/* chép cả Google Sheet vào thư mục sao lưu, giữ KEEP_BACKUPS bản gần nhất (bản cũ vào Thùng rác của Drive) */
function saoLuu() {
  const p = PropertiesService.getScriptProperties(), DAU = 'Thiep Xinh sao luu ';
  let d = null; const id = p.getProperty('BACKUP_FOLDER_ID');
  if (id) { try { d = DriveApp.getFolderById(id); } catch (e) {} }
  if (!d) { d = DriveApp.createFolder('Thiệp Xinh - Sao lưu dữ liệu'); p.setProperty('BACKUP_FOLDER_ID', d.getId()); }
  DriveApp.getFileById(ss().getId()).makeCopy(DAU + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH.mm'), d);
  const fs = [], it = d.getFiles();
  while (it.hasNext()) { const f = it.next(); if (f.getName().indexOf(DAU) === 0) fs.push(f); }
  fs.sort((a, b) => a.getName() < b.getName() ? 1 : -1).slice(KEEP_BACKUPS).forEach(f => f.setTrashed(true));
  Logger.log('Đã sao lưu, đang giữ ' + Math.min(fs.length, KEEP_BACKUPS) + ' bản');
}
/* gộp lượt xem của những ngày đã qua: mỗi thiệp, mỗi khách, mỗi ngày còn một dòng */
function gomLuot() {
  withLock(() => {
    const sh = sheet('Views'), n = sh.getLastRow() - 1; if (n < 2) return;
    const v = sh.getRange(2, 1, n, 4).getValues(), nay = ngay(Date.now()), by = {}, ra = [];
    v.forEach(x => { const d = ngay(x[2]), k = d === nay ? null : x[0] + '|' + x[1] + '|' + d; if (k && by[k]) { by[k][3] += Number(x[3]) || 1; by[k][2] = Math.max(by[k][2], x[2]); } else { const y = [x[0], x[1], x[2], Number(x[3]) || 1]; ra.push(y); if (k) by[k] = y; } });
    if (ra.length === n) return;
    sh.getRange(2, 1, ra.length, 4).setValues(ra); sh.deleteRows(2 + ra.length, n - ra.length);   // lượt mới ghi trong lúc này nằm cuối trang nên không mất
  });
}
function ngay(t) { return Math.floor((Number(t) + 7 * 36e5) / 864e5); }

function setup() { Object.keys(COLS).forEach(sheet); folder(); designFolder(); }

/* ---------------- tiện ích ---------------- */
function active(c) {
  if (c.status === 'paid') return !c.paidUntil || Date.now() < Number(c.paidUntil);
  return Date.now() < Number(c.trialEnd);
}
/* số tài khoản mẫu của trình sửa: không bao giờ gửi cho khách mời. Giống TX.laMau trong engine.js */
function laMau(x) { return ['0123456789', '19034567891'].indexOf(String(x && x.num || '').replace(/\D/g, '')) >= 0; }
/* khách mở thiệp: bỏ khỏi dữ liệu những mục chủ thiệp đang ẩn, để không ai xem được bằng cách soi mã trang */
function bocMucAn(d) {
  const s = d.show || {}, an = k => s[k] === false;
  if (!(d.camOn && d.camOn.bat)) delete d.camOn;   // lời cảm ơn đang soạn, chủ thiệp chưa bật
  if (an('gift')) d.banks = [];
  if (an('story')) d.story = [];
  if (an('timeline')) d.timeline = [];
  if (an('note')) d.coverNote = '';
  if (an('dress')) { d.dress = []; d.dressNote = ''; }
  if (an('rsvp') && d.rsvp) d.rsvp.questions = [];
  if (an('family')) [d.groom, d.bride].forEach(p => { if (p) p.father = p.mother = p.addr = ''; });
  return d;
}
/* khách mở được: còn hạn và chủ thiệp không tạm ẩn */
function mo(c) { return active(c) && !Number(c.an); }
function pub(c, extra) {
  let data = {};
  try { data = JSON.parse(c.data || '{}'); } catch (e) {}
  return Object.assign({ id: c.id, template: c.template, data, status: c.status, trialEnd: Number(c.trialEnd), paidUntil: Number(c.paidUntil) || 0, paidTier: c.paidTier || '', updated: Number(c.updated), active: active(c), an: Number(c.an) ? 1 : 0 }, extra || {});
}
function auth(b) {
  if (!b.token) throw authErr();
  const tk = String(b.token), h = hash(tk), c = CacheService.getScriptCache(), k = 'us:' + h;
  if (/^h:/.test(tk)) throw authErr();
  let u = null; try { u = JSON.parse(c.get(k)); } catch (e) {}
  if (!u) {
    u = find('Users', 'token', h);
    /* phiên đăng nhập có từ trước khi băm mã: nhận một lần rồi đổi sang dạng băm */
    if (!u && tk.length >= 40) { u = find('Users', 'token', tk); if (u) update('Users', u.row, { token: h }); }
    if (u) { u = { email: u.email, name: u.name, tokenExp: Number(u.tokenExp) }; c.put(k, JSON.stringify(u), 300); }
  }
  if (!u || Date.now() > Number(u.tokenExp)) throw authErr();
  return u;
}
function authErr() { const e = new Error('Phiên đăng nhập đã hết, hãy đăng nhập lại'); e.code = 'AUTH'; return e; }
function isAdmin(u) { const em = String(u && u.email || '').toLowerCase(); return !!em && ADMINS.some(a => String(a).toLowerCase() === em); }
function optAuth(b) { if (!b.token) return null; try { return auth(b); } catch (e) { return null; } }
function needAdmin(b) { const u = auth(b); if (!isAdmin(u)) throw codeErr('Chỉ admin được thực hiện thao tác này', 'FORBIDDEN'); return u; }
function codeErr(m, code) { const e = new Error(m); e.code = code; return e; }
function cleanId(s) { s = String(s || '').toLowerCase().trim(); if (!/^[a-z0-9][a-z0-9-]{2,47}$/.test(s)) throw new Error('Mã mẫu chỉ gồm chữ thường không dấu, số, gạch ngang (3–48 ký tự)'); return s; }
function tplPub(t, adm) {
  const o = { id: t.id, name: t.name, category: t.category, desc: t.desc, tags: t.tags, thumb: t.thumb, version: Number(t.currentVersion) || 0, updated: Number(t.updated) };
  if (adm) Object.assign(o, { status: t.status, rev: Number(t.draftRev) || 0, updatedBy: t.updatedBy, created: Number(t.created) });
  return o;
}
function readJson(fileId) { return JSON.parse(DriveApp.getFileById(fileId).getBlob().getDataAsString()); }
/* kiểm tra & làm sạch thiết kế phía server — không tin dữ liệu từ trình duyệt */
function checkDesign(d) {
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { throw new Error('Thiết kế không phải JSON hợp lệ'); } }
  if (!d || d.schema !== 1 || !Array.isArray(d.sections) || !Array.isArray(d.layers) || typeof d.page !== 'object') throw new Error('Thiết kế sai định dạng');
  if (d.layers.length > MAX_LAYERS) throw new Error('Thiết kế có quá nhiều layer (tối đa ' + MAX_LAYERS + ')');
  const TYPES = { text: 1, image: 1, deco: 1, shape: 1, widget: 1 };
  const srcOk = s => !s || /^(lib:[a-z0-9-]+\/[a-z0-9-]+|assets\/[\w\/.-]+|https:\/\/(lh3\.googleusercontent\.com|drive\.google\.com)\/[^\s"'<>]+)$/i.test(String(s));
  const cleanCss = c => String(c || '').replace(/</g, '').replace(/@import/gi, '').replace(/javascript:/gi, '').replace(/expression\s*\(/gi, '').replace(/url\(\s*(?!['"]?\s*(?:https:\/\/|assets\/|data:image\/svg))[^)]*\)/gi, 'none');
  const cleanHtml = h => String(h || '').replace(/<(?!\/?(p|br|b|strong|i|em|u|span)\b)[^>]*>/gi, '').replace(/<(\/?)(p|br|b|strong|i|em|u|span)\b[^>]*>/gi, '<$1$2>');
  const ids = {};
  d.sections.forEach(s => { if (!s || typeof s.id !== 'string') throw new Error('Section thiếu mã'); ids[s.id] = 1; if (s.cls) s.cls = String(s.cls).replace(/[^\w -]/g, ''); if (s.bg && !srcOk(s.bg.image)) throw new Error('Ảnh nền section phải được tải lên trước khi lưu'); });
  ids.cover = 1;
  d.layers.forEach(L => {
    if (!L || !TYPES[L.type]) throw new Error('Loại layer không hợp lệ');
    if (!ids[L.sec]) throw new Error('Layer "' + (L.name || L.id) + '" thuộc section không tồn tại');
    const p = L.props || (L.props = {});
    if (!srcOk(p.src)) throw new Error('Ảnh "' + (L.name || L.id) + '" phải được tải lên trước khi lưu');
    if (p.frame && !srcOk(p.frame.src)) throw new Error('Khung ảnh không hợp lệ');
    if (p.html) p.html = cleanHtml(p.html);
    if (L.cls) L.cls = String(L.cls).replace(/[^\w -]/g, '');
  });
  if (d.page.bg && !srcOk(d.page.bg.image)) throw new Error('Ảnh nền thiệp phải được tải lên trước khi lưu');
  if (d.cover && d.cover.bg && !srcOk(d.cover.bg.image)) throw new Error('Ảnh nền bìa phải được tải lên trước khi lưu');
  d.page.css = cleanCss(d.page.css);
  delete d.page.script;              // không cho chèn JavaScript qua thiết kế
  const json = JSON.stringify(d);
  if (json.length > MAX_DESIGN_KB * 1024) throw new Error('Thiết kế quá lớn (tối đa ' + MAX_DESIGN_KB + ' KB)');
  return json;
}
function designFolder() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('DESIGN_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('Thiệp Xinh - Thiết kế mẫu (JSON)');
  p.setProperty('DESIGN_FOLDER_ID', f.getId());
  return f;
}
/* cache thiết kế đã xuất bản (bất biến nên không cần xoá), chia khúc vì mỗi khoá tối đa 100 KB */
function cacheGet(key) {
  const c = CacheService.getScriptCache(), n = Number(c.get(key + ':n') || 0);
  if (!n) return null;
  const parts = c.getAll(Array.from({ length: n }, (_, i) => key + ':' + i));
  let s = ''; for (let i = 0; i < n; i++) { if (parts[key + ':' + i] == null) return null; s += parts[key + ':' + i]; }
  return s;
}
function cachePut(key, s, ttl) {
  try {
    const c = CacheService.getScriptCache(), size = 30000, o = {}; let n = 0;   // 30.000 chữ tiếng Việt vẫn dưới 100 KB
    for (let i = 0; i < s.length; i += size) o[key + ':' + (n++)] = s.slice(i, i + size);
    o[key + ':n'] = String(n); c.putAll(o, ttl || 21600);
  } catch (e) {}
}
function clip(s, n) { return String(s == null ? '' : s).trim().slice(0, n); }
function slug(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16); }
function withLock(fn) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { SpreadsheetApp.flush(); l.releaseLock(); } }   // ghi xong hẳn rồi mới nhường lượt

/* mã khách trên link: 10 ký tự, bỏ các ký tự dễ nhầm */
function newCode() { const A = 'abcdefghjkmnpqrstuvwxyz23456789', h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()); let s = ''; for (let i = 0; i < 10; i++) s += A[((h[i] + 256) % 256) % A.length]; return s; }
/* chỉ lưu bản băm của mã phiên: xem được Sheet cũng không đăng nhập thay được */
function hash(t) { return 'h:' + Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(t)).map(x => ((x + 256) % 256).toString(16).padStart(2, '0')).join(''); }
function mine(b) { const u = auth(b), c = cardRow(b.id); if (!c || (c.owner !== u.email && !isAdmin(u))) throw codeErr('Không có quyền', 'FORBIDDEN'); return c; }
/* ---- thiệp: bản nháp, thùng rác ---- */
function cardRow(id) { const c = find('Cards', 'id', id); return c && !Number(c.deletedAt) ? c : null; }
function trashed(u, id) { const c = find('Cards', 'id', id); if (!c || !Number(c.deletedAt) || (c.owner !== u.email && !isAdmin(u))) throw codeErr('Không tìm thấy thiệp trong thùng rác', 'NOTFOUND'); return c; }
function purge(c) { danhDauTep(c); ['RSVP', 'Wishes', 'Guests', 'Views', 'Tables'].forEach(n => dropRows(n, pick(n, 'cardId', c.id).map(x => x.row))); sheet('Cards').deleteRow(c.row); touch(c.id); }
/* mốc của lần sửa gần nhất, dù là nháp hay xuất bản: dùng để phát hiện hai nơi cùng sửa */
function mark(c) { return Number(c.draftAt) || Number(c.updated) || 0; }
function readDraft(c) { try { const d = JSON.parse(c.draft); return d && d.data ? d : null; } catch (e) { return null; } }
function ownerPart(c) { return { mine: 1, moc: mark(c), draft: readDraft(c), draftAt: Number(c.draftAt) || 0 }; }
function ownerPub(c) { return pub(c, ownerPart(c)); }
function checkCard(b) {
  if (!b.template || !b.data) throw new Error('Thiếu dữ liệu');
  const json = JSON.stringify(b.data);
  if (json.length > 45000) throw new Error('Thiệp quá dài, hãy bớt nội dung');
  if (/data:image|data:audio/.test(json)) throw new Error('Ảnh phải được tải lên trước khi lưu');
  return json;
}
function canEdit(u, b) {
  const c = cardRow(b.id);
  if (!c) throw new Error('Không tìm thấy thiệp');
  if (c.owner !== u.email && !isAdmin(u)) throw new Error('Bạn không có quyền sửa thiệp này');
  /* thiệp trả tiền hạng Tiêu chuẩn không được chuyển sang mẫu Cao cấp khi chưa nâng hạng */
  /* mẫu đang dùng mà sau này bị xếp lên Cao cấp thì khách cũ vẫn sửa bình thường */
  if (b.template && b.template !== c.template && c.status === 'paid' && c.paidTier === 'standard' && tierOf(b.template) === 'premium' && !isAdmin(u)) throw codeErr('Mẫu này thuộc hạng Cao cấp, thiệp cần nâng hạng trước khi đổi', 'UPGRADE');
  /* base: mốc của bản mà trình sửa đang dựa vào. Lệch nghĩa là có nơi khác vừa lưu → không ghi đè */
  if (b.base && Number(b.base) !== mark(c)) throw codeErr('Thiệp vừa được sửa ở nơi khác', 'CONFLICT');
  return c;
}
/* giới hạn của bản dùng thử. Thiệp đã trả tiền và admin không bị giới hạn */
function hanKhach(c, u) { return c.status === 'paid' || isAdmin(u) ? 0 : conf().thuKhach; }
/* số ảnh khách tải lên trong thiệp, không tính ảnh mã QR ngân hàng. Giống U.demAnh ở trình sửa */
function demAnh(d) { const o = {}, re = /googleusercontent\.com\/d\/([\w-]{20,})/g, t = JSON.stringify(Object.assign({}, d, { banks: [] })); let m; while ((m = re.exec(t))) o[m[1]] = 1; return Object.keys(o).length; }
/* thiệp dùng thử đã vượt sẵn (làm trước khi có giới hạn, hoặc nhân bản) thì vẫn lưu được, chỉ không thêm được nữa */
function xetAnh(u, c, data) {
  const han = conf().thuAnh; if (!han || isAdmin(u) || (c && c.status === 'paid')) return;
  const n = demAnh(data); if (n <= han) return;
  let cu = 0; if (c) { const d = readDraft(c); try { cu = demAnh(JSON.parse(c.data || '{}')); } catch (e) {} if (d) cu = Math.max(cu, demAnh(d.data)); }
  if (n > cu) throw codeErr('Bản dùng thử có tối đa ' + han + ' ảnh. Bỏ bớt ảnh hoặc kích hoạt thiệp để thêm.', 'LIMIT');
}
function newCard(u, template, json, data) {
  const now = Date.now(), thu = pick('Cards', 'owner', u.email).filter(c => c.status !== 'paid' && !Number(c.deletedAt) && now < Number(c.trialEnd));
  if (thu.length >= 3) throw codeErr('Bạn đang có 3 thiệp dùng thử. Hãy kích hoạt hoặc xoá bớt.', 'TRIAL');
  let id = (slug(data.groom && data.groom.short) + '-' + slug(data.bride && data.bride.short)).replace(/^-|-$/g, '') || 'thiep';
  id += '-' + newCode().slice(0, 8);
  append('Cards', { id, owner: u.email, template, data: json, status: 'trial', trialEnd: now + conf().trialDays * 864e5, paidUntil: '', created: now, updated: now });
  return ownerPub(find('Cards', 'id', id));
}
function idSet(a) { const o = {}; (Array.isArray(a) ? a : []).slice(0, 1000).forEach(x => o[String(x)] = 1); return o; }
function guestPub(g) { return { id: g.id, group: g.group, title: g.title, name: String(g.name), phone: String(g.phone), max: Number(g.max) || 0, note: g.note, sentAt: Number(g.sentAt) || 0, created: Number(g.created), table: String(g.table || ''), checkinAt: Number(g.checkinAt) || 0, arrived: Number(g.arrived) || 0, nhacAt: Number(g.nhacAt) || 0, camAt: Number(g.camAt) || 0 }; }
function banCua(id) { return pick('Tables', 'cardId', id).map(t => ({ id: t.id, name: String(t.name), seats: Number(t.seats) || 10 })); }
function quyenQuet(b) {
  if (!b.ma) return mine(b);
  const c = cardRow(b.id), m = String(b.ma); if (!c || !/^[a-z0-9]{20}$/.test(m) || String(c.maQuet || '') !== m) throw codeErr('Link quét này không còn dùng được. Hãy xin link mới từ cô dâu chú rể.', 'QUET');
  return c;
}
function quetDs(c) {
  let d = {}; try { d = JSON.parse(c.data || '{}'); } catch (e) {}
  const a = [(d.groom || {}).short, (d.bride || {}).short]; if (d.brideFirst) a.reverse();
  const rs = {}; pick('RSVP', 'cardId', c.id).forEach(r => { if (r.gid) rs[r.gid] = r.attend === 'Có' ? Math.max(1, parseInt(r.count, 10) || 1) : -1; });
  return { ten: a.filter(Boolean).join(' & '), tables: banCua(c.id), guests: pick('Guests', 'cardId', c.id).map(g => ({ id: g.id, ten: [g.title, g.name].filter(Boolean).join(' '), group: String(g.group || ''), table: String(g.table || ''), max: Number(g.max) || 0, tl: rs[g.id] || 0, at: Number(g.checkinAt) || 0, n: Number(g.arrived) || 0 })) };
}
function guestOf(cardId, code) {
  code = String(code || ''); if (!/^[a-z0-9]{10}$/.test(code)) return null;
  const c = CacheService.getScriptCache(), k = 'gu:' + code; let g = null;
  try { g = JSON.parse(c.get(k)); } catch (e) {}
  if (!g) { const x = find('Guests', 'id', code); if (!x) return null; g = { cardId: x.cardId, title: x.title, name: String(x.name), max: Number(x.max) || 0 }; c.put(k, JSON.stringify(g), CARD_CACHE); }
  return g.cardId === cardId ? g : null;
}
/* ---- bộ nhớ tạm cho thiệp ----
   Mỗi lần thiệp hoặc lời chúc đổi, touch() đổi dấu phiên bản; bản tạm mang dấu cũ coi như bỏ. Dấu được đọc TRƯỚC khi đọc Sheet
   nên bản đọc dở lúc chủ thiệp đang lưu không bao giờ được dùng lại. */
function touch(id) { if (!id) return; SpreadsheetApp.flush(); CacheService.getScriptCache().put('cv:' + id, Date.now() + ':' + Math.random(), 21600); }
function hotCard(id, fresh) {
  id = String(id || ''); if (!id || id.length > 80) return null;
  const c = CacheService.getScriptCache(), dau = c.get('cv:' + id) || '0', k = 'cd:' + id;
  if (!fresh) { const s = cacheGet(k); if (s) try { const o = JSON.parse(s); if (o.dau === dau) return o; } catch (e) {} }
  const x = cardRow(id); if (!x) return null;
  const wishes = pick('Wishes', 'cardId', x.id).filter(w => !w.hidden).map(w => ({ name: w.name, msg: w.msg, at: w.at })).reverse().slice(0, 300);
  const o = { dau, c: { id: x.id, template: x.template, data: x.data, status: x.status, trialEnd: x.trialEnd, paidUntil: x.paidUntil, paidTier: x.paidTier, updated: x.updated, an: x.an }, wishes };
  if (x.id === id) cachePut(k, JSON.stringify(o), CARD_CACHE);
  o.x = x;   // cả dòng, chỉ dùng trong lượt này, không vào bộ nhớ tạm
  return o;
}

const MEMO = {};   // mỗi lượt chạy chỉ mở Sheet một lần
function ss() { return MEMO.ss = MEMO.ss || openSs(); }
function openSs() {
  const p = PropertiesService.getScriptProperties();
  let id = p.getProperty('SHEET_ID') || DEFAULT_SHEET_ID;
  if (!id) {
    const a = SpreadsheetApp.getActiveSpreadsheet();
    if (a) id = a.getId(); else id = SpreadsheetApp.create('Thiệp Online - Dữ liệu').getId();
    p.setProperty('SHEET_ID', id);
  }
  return SpreadsheetApp.openById(id);
}
function sheet(name) { return MEMO[name] = MEMO[name] || openSheet(name); }
function openSheet(name) {
  const s = ss();
  let sh = s.getSheetByName(name);
  if (!sh) { try { sh = s.insertSheet(name); } catch (e) { SpreadsheetApp.flush(); return s.getSheetByName(name); }   // lượt chạy khác vừa tạo xong
    sh.appendRow(COLS[name]); sh.setFrozenRows(1); }
  else if (sh.getLastColumn() < COLS[name].length) sh.getRange(1, 1, 1, COLS[name].length).setValues([COLS[name]]);  // thêm cột mới vào trang cũ
  return sh;
}
function folder() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('Thiệp Online - Ảnh khách tải lên');
  p.setProperty('FOLDER_ID', f.getId());
  return f;
}
function rows(name) {
  const v = sheet(name).getDataRange().getValues(), h = v[0];
  return v.slice(1).map((r, i) => { const o = { row: i + 2 }; h.forEach((k, j) => o[k] = r[j]); return o; });
}
/* các dòng có cột key = val: dò một cột rồi chỉ đọc những dòng cần, không kéo cả trang */
function pick(name, key, val) {
  const sh = sheet(name), h = COLS[name], last = sh.getLastRow(); if (last < 2) return [];
  const col = sh.getRange(2, h.indexOf(key) + 1, last - 1, 1).getValues(), khoi = [];
  col.forEach((v, i) => { if (String(v[0]) !== String(val)) return; const k = khoi[khoi.length - 1]; if (k && i - k[1] <= 20) k[1] = i; else khoi.push([i, i]); });   // gộp các dòng gần nhau thành một lần đọc
  if (khoi.length > 8) { khoi.length = 1; khoi[0] = [0, last - 2]; }
  const out = [];
  khoi.forEach(([a, z]) => sh.getRange(a + 2, 1, z - a + 1, h.length).getValues().forEach((r, i) => { const o = { row: a + 2 + i }; h.forEach((k, j) => o[k] = r[j]); if (String(o[key]) === String(val)) out.push(o); }));
  return out;
}
/* đếm số dòng (hoặc cộng cột cong) theo mã thiệp */
function sumBy(name, cong, trong) {   // trong: ô trống tính là mấy
  const sh = sheet(name), h = COLS[name], n = sh.getLastRow() - 1, o = {}; if (n < 1) return o;
  const a = sh.getRange(2, h.indexOf('cardId') + 1, n, 1).getValues(), b = cong ? sh.getRange(2, h.indexOf(cong) + 1, n, 1).getValues() : null;
  a.forEach((v, i) => o[v[0]] = (o[v[0]] || 0) + (b ? Number(b[i][0]) || (trong === undefined ? 1 : trong) : 1)); return o;
}
/* số câu trả lời theo từng thiệp: đến, không đến, và bao nhiêu khách trong sổ đã trả lời */
function replyBy() { const sh = sheet('RSVP'), n = sh.getLastRow() - 1, o = {}, ig = COLS.RSVP.indexOf('gid'); if (n < 1) return o; sh.getRange(2, 1, n, ig + 1).getValues().forEach(r => { const t = o[r[0]] = o[r[0]] || { co: 0, ko: 0, so: 0 }; t[r[2] === 'Có' ? 'co' : 'ko']++; if (/^[a-z0-9]{10}$/.test(r[ig])) t.so++; }); return o; }
/* số người sẽ đến theo từng thiệp */
function comingBy() { const sh = sheet('RSVP'), n = sh.getLastRow() - 1, o = {}; if (n < 1) return o; sh.getRange(2, 1, n, 4).getValues().forEach(r => { if (r[2] === 'Có') o[r[0]] = (o[r[0]] || 0) + Math.max(1, parseInt(r[3], 10) || 1); }); return o; }
/* xoá nhiều dòng, dòng liền nhau xoá một lần, từ dưới lên */
function dropRows(name, rs) {
  const sh = sheet(name); rs = rs.slice().sort((a, b) => b - a);
  for (let i = 0; i < rs.length;) { let n = 1; while (rs[i + n] === rs[i] - n) n++; sh.deleteRows(rs[i] - n + 1, n); i += n; }
}
function putRow(name, row, o) { sheet(name).getRange(row, 1, 1, COLS[name].length).setValues([COLS[name].map(k => o[k] === undefined ? '' : cell(o[k]))]); }
function appendMany(name, list) { const sh = sheet(name), thieu = sh.getLastRow() + list.length - sh.getMaxRows(); if (thieu > 0) sh.insertRowsAfter(sh.getMaxRows(), thieu); sh.getRange(sh.getLastRow() + 1, 1, list.length, COLS[name].length).setValues(list.map(o => COLS[name].map(k => o[k] === undefined ? '' : cell(o[k])))); }
function find(name, key, val) {
  if (val === undefined || val === null || val === '') return null;
  const sh = sheet(name), h = COLS[name], col = h.indexOf(key) + 1;
  const last = sh.getLastRow(); if (last < 2) return null;
  const hit = sh.getRange(2, col, last - 1, 1).createTextFinder(String(val)).matchEntireCell(true).findNext();
  if (!hit) return null;
  const r = hit.getRow(), v = sh.getRange(r, 1, 1, h.length).getValues()[0];
  const o = { row: r }; h.forEach((k, j) => o[k] = v[j]); return o;
}
/* chữ người dùng gõ luôn được ghi là chữ thường, kể cả khi bắt đầu bằng ký hiệu */
function cell(v) { return typeof v === 'string' && /^[=+\-@']|^[\d\s.,:\/%-]+$|^(true|false)$/i.test(v) ? "'" + v : v; }   // số điện thoại, ngày giờ cũng giữ nguyên chữ
function guestId(s) { return /^[a-z0-9]{8,40}$/.test(String(s || '')) ? String(s) : ''; }
function sameName(a, b) { const f = s => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase(); return f(a) === f(b); }
/* chặn gửi dồn dập, gọi bên trong withLock */
function rateLimit(cardId, gid) {
  const c = CacheService.getScriptCache();
  [['rl:' + cardId, RATE_CARD]].concat(gid ? [['rl:' + cardId + ':' + gid, RATE_GUEST]] : []).forEach(([k, max]) => {
    const slot = k + ':' + Math.floor(Date.now() / 6e5), n = Number(c.get(slot) || 0);
    if (n >= max) throw codeErr('Đang có quá nhiều lượt gửi, bạn thử lại sau ít phút nhé', 'RATE');
    c.put(slot, String(n + 1), 900);
  });
}
function append(name, o) { sheet(name).appendRow(COLS[name].map(k => o[k] === undefined ? '' : cell(o[k]))); }
function update(name, row, o) {
  const sh = sheet(name), h = COLS[name];
  Object.keys(o).forEach(k => { const c = h.indexOf(k); if (c >= 0) sh.getRange(row, c + 1).setValue(cell(o[k])); });
}
