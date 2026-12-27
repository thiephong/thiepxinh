/**
 * BACKEND THIỆP ONLINE — Google Apps Script + Google Sheet
 * Cách cài: xem README.md (mục "Cài backend").
 * Sheet tự tạo các trang: Users, Cards, RSVP, Wishes, Music, Templates, TemplateVersions.
 * Thiết kế mẫu canvas lưu thành file JSON trên Drive (mỗi phiên bản 1 file) — xem research/canvas-editor-architecture.md mục 4.
 */
const CLIENT_ID = '1085532673245-89i2eco44eqvo94c4rna8221o6bj3im1.apps.googleusercontent.com';          // giống APP.CLIENT_ID trong assets/config.js
const TRIAL_DAYS = 3;          // giống APP.TRIAL_DAYS
const PAID_DAYS = 365;         // thiệp đã kích hoạt hoạt động bao nhiêu ngày
const ADMINS = ['vhdvip@gmail.com', 'duongcool.official@gmail.com'];   // email admin: sửa mọi thiệp, thiết kế & xuất bản mẫu (so sánh không phân biệt hoa thường)
const PRICE = 99000, PRICE_PREMIUM = 149000;      // giống APP.PRICE, APP.PRICE_PREMIUM
/* mã các mẫu hạng Cao cấp — giống APP.PREMIUM trong assets/config.js */
const PREMIUM = ['lan-ngoc', 'lavender', 'da-kim', 'so-dac-biet', 'thu-phong', 'song-hy', 'hop-thu-hong', 'sen-som', 'suong-cam-tu', 'lua-ngoc', 'phong-tranh', 'phung-kim', 'ren-hong'];
const MAX_UPLOAD_MB = 10;
const DEFAULT_SHEET_ID = '';   // mã Google Sheet nếu script tạo riêng (không gắn với Sheet)

const COLS = {
  Users: ['email', 'name', 'picture', 'token', 'tokenExp', 'created'],
  Cards: ['id', 'owner', 'template', 'data', 'status', 'trialEnd', 'paidUntil', 'created', 'updated', 'paidTier'],
  RSVP: ['cardId', 'name', 'attend', 'count', 'side', 'at', 'answers', 'gid'],
  Wishes: ['cardId', 'name', 'msg', 'at', 'hidden'],
  Music: ['title', 'artist', 'url'],
  Templates: ['id', 'name', 'category', 'status', 'currentVersion', 'draftFileId', 'draftRev', 'thumb', 'desc', 'tags', 'created', 'updated', 'updatedBy'],
  TemplateVersions: ['templateId', 'version', 'fileId', 'note', 'created', 'by']
};
const MAX_DESIGN_KB = 600;      // giới hạn 1 thiết kế
const MAX_LAYERS = 600;
const MAX_GUEST_ROWS = 3000;    // số dòng xác nhận (và số lời chúc) tối đa mỗi thiệp
const RATE_CARD = 200, RATE_GUEST = 10;   // số lần gửi tối đa trong 10 phút: mỗi thiệp / mỗi khách

/* ---------------- cổng vào ---------------- */
function doGet() { return out({ ok: true, data: 'Thiệp Online API đang chạy' }); }

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents || '{}');
    const fn = ACTIONS[b.a];
    if (!fn) throw new Error('Yêu cầu không hợp lệ');
    return out({ ok: true, data: fn(b) });
  } catch (err) {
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
      if (u) update('Users', u.row, { name: t.name || '', picture: t.picture || '', token, tokenExp: exp });
      else append('Users', { email: t.email, name: t.name || '', picture: t.picture || '', token, tokenExp: exp, created: Date.now() });
    });
    return { token, email: t.email, name: t.name || '', picture: t.picture || '' };
  },

  card(b) {
    const c = find('Cards', 'id', b.id);
    if (!c) throw new Error('Không tìm thấy thiệp');
    const wishes = rows('Wishes').filter(w => w.cardId === b.id && !w.hidden).map(w => ({ name: w.name, msg: w.msg, at: w.at })).reverse().slice(0, 300);
    return pub(c, { wishes });
  },

  myCards(b) {
    const u = auth(b);
    const rs = rows('RSVP');
    return rows('Cards').filter(c => c.owner === u.email || isAdmin(u))
      .sort((x, y) => y.updated - x.updated)
      .map(c => pub(c, { rsvpCount: rs.filter(r => r.cardId === c.id).length }));
  },

  save(b) {
    const u = auth(b);
    if (!b.template || !b.data) throw new Error('Thiếu dữ liệu');
    const json = JSON.stringify(b.data);
    if (json.length > 45000) throw new Error('Thiệp quá dài, hãy bớt nội dung');
    if (/data:image|data:audio/.test(json)) throw new Error('Ảnh phải được tải lên trước khi lưu');
    return withLock(() => {
      const now = Date.now();
      if (b.id) {
        const c = find('Cards', 'id', b.id);
        if (!c) throw new Error('Không tìm thấy thiệp');
        if (c.owner !== u.email && !isAdmin(u)) throw new Error('Bạn không có quyền sửa thiệp này');
        /* thiệp trả tiền hạng Tiêu chuẩn không được chuyển sang mẫu Cao cấp khi chưa nâng hạng */
        if (c.status === 'paid' && c.paidTier === 'standard' && tierOf(b.template) === 'premium' && !isAdmin(u)) throw codeErr('Mẫu này thuộc hạng Cao cấp, thiệp cần nâng hạng trước khi đổi', 'UPGRADE');
        /* base: mốc "updated" của bản mà trình sửa đang dựa vào. Lệch nghĩa là có nơi khác vừa lưu → không ghi đè */
        if (b.base && Number(b.base) !== Number(c.updated)) throw codeErr('Thiệp vừa được sửa ở nơi khác', 'CONFLICT');
        update('Cards', c.row, { template: b.template, data: json, updated: Math.max(now, Number(c.updated) + 1) });
        return pub(find('Cards', 'id', b.id));
      }
      const mine = rows('Cards').filter(c => c.owner === u.email && c.status !== 'paid' && now < Number(c.trialEnd));
      if (mine.length >= 3) throw new Error('Bạn đang có 3 thiệp dùng thử. Hãy kích hoạt hoặc xoá bớt.');
      let id = (slug(b.data.groom && b.data.groom.short) + '-' + slug(b.data.bride && b.data.bride.short)).replace(/^-|-$/g, '') || 'thiep';
      id += '-' + Math.random().toString(36).slice(2, 6);
      append('Cards', { id, owner: u.email, template: b.template, data: json, status: 'trial', trialEnd: now + TRIAL_DAYS * 864e5, paidUntil: '', created: now, updated: now });
      return pub(find('Cards', 'id', id));
    });
  },

  upload(b) {
    const u = auth(b);
    const m = String(b.b64 || '').match(/^data:([\w\/+.-]+);base64,(.+)$/);
    if (!m) throw new Error('File không hợp lệ');
    if (!/^(image\/(jpeg|png|webp)|audio\/(mpeg|mp3|mp4|x-m4a|aac|wav))$/.test(m[1])) throw new Error('Chỉ nhận ảnh JPG/PNG/WebP hoặc nhạc MP3');
    const bytes = Utilities.base64Decode(m[2]);
    if (bytes.length > MAX_UPLOAD_MB * 1024 * 1024) throw new Error('File quá lớn (tối đa ' + MAX_UPLOAD_MB + ' MB)');
    const blob = Utilities.newBlob(bytes, m[1], String(b.name || 'file').slice(0, 80));
    const f = folder().createFile(blob);
    f.setDescription(u.email);
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return /^image/.test(m[1]) ? 'https://lh3.googleusercontent.com/d/' + f.getId() + '=w1600' : 'https://drive.google.com/uc?export=download&id=' + f.getId();
  },

  mapCoords(b) {
    let url = String(b.url || '').trim();
    if (!/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)/.test(url)) throw new Error('Không phải link Google Maps');
    for (let i = 0; i < 6; i++) {
      const hit = parseCoords(url);
      if (hit) return hit;
      const r = UrlFetchApp.fetch(url, { followRedirects: false, muteHttpExceptions: true });
      const loc = r.getHeaders()['Location'] || r.getHeaders()['location'];
      if (!loc) { const html = r.getContentText().slice(0, 200000); return parseCoords(html); }
      url = loc;
    }
    return null;
  },

  rsvp(b) {
    const c = find('Cards', 'id', b.id);
    if (!c || !active(c)) throw new Error('Thiệp không còn hoạt động');
    const name = clip(b.name, 60), gid = guestId(b.gid);
    if (!name) throw new Error('Thiếu tên khách');
    const o = { cardId: c.id, name, attend: b.attend === 'Không' ? 'Không' : 'Có', count: clip(b.count, 4), side: clip(b.side, 20), at: Date.now(), answers: clip(b.answers, 1000), gid };
    return withLock(() => {
      rateLimit(c.id, gid);
      const mine = rows('RSVP').filter(r => r.cardId === c.id);
      /* cùng một khách trên cùng một máy gửi lại: sửa dòng cũ, không cộng đôi số người */
      const old = gid && mine.find(r => r.gid === gid && sameName(r.name, name));
      if (old) { update('RSVP', old.row, o); return true; }
      if (mine.length >= MAX_GUEST_ROWS) throw codeErr('Sổ xác nhận của thiệp đã đầy, bạn báo giúp cô dâu chú rể nhé', 'FULL');
      append('RSVP', o);
      return true;
    });
  },

  wish(b) {
    const c = find('Cards', 'id', b.id);
    if (!c || !active(c)) throw new Error('Thiệp không còn hoạt động');
    if (!String(b.name || '').trim() || !String(b.msg || '').trim()) throw new Error('Thiếu tên hoặc lời chúc');
    const name = clip(b.name, 40), msg = clip(b.msg, 300);
    withLock(() => {
      rateLimit(c.id, guestId(b.gid));
      const mine = rows('Wishes').filter(w => w.cardId === c.id);
      if (mine.some(w => String(w.name) === name && String(w.msg) === msg)) return;   // gửi lại do mạng chậm: không ghi trùng
      if (mine.length >= MAX_GUEST_ROWS) throw codeErr('Sổ lưu bút của thiệp đã đầy', 'FULL');
      append('Wishes', { cardId: c.id, name, msg, at: Date.now(), hidden: '' });
    });
    return ACTIONS.card({ id: b.id }).wishes;
  },

  guests(b) {
    const u = auth(b), c = find('Cards', 'id', b.id);
    if (!c || (c.owner !== u.email && !isAdmin(u))) throw new Error('Không có quyền xem');
    return {
      rsvp: rows('RSVP').filter(r => r.cardId === b.id).map(r => ({ name: r.name, attend: r.attend, count: r.count, side: r.side, at: r.at, answers: r.answers || '' })),
      wishes: rows('Wishes').filter(w => w.cardId === b.id && !w.hidden).map(w => ({ name: w.name, msg: w.msg, at: w.at }))
    };
  },

  /* ẩn một lời chúc khỏi thiệp (chủ thiệp) */
  hideWish(b) {
    const u = auth(b), c = find('Cards', 'id', b.id);
    if (!c || (c.owner !== u.email && !isAdmin(u))) throw new Error('Không có quyền');
    const w = rows('Wishes').find(x => x.cardId === b.id && String(x.at) === String(b.at));
    if (!w) throw new Error('Không tìm thấy lời chúc');
    update('Wishes', w.row, { hidden: 1 });
    return true;
  },
  /* thư viện nhạc: admin tự thêm bài (có quyền sử dụng) vào trang Music: title, artist, url */
  music() {
    return rows('Music').filter(m => m.url).map(m => ({ title: String(m.title), artist: String(m.artist || ''), url: String(m.url) }));
  },
  delete(b) {
    const u = auth(b);
    return withLock(() => {
      const c = find('Cards', 'id', b.id);
      if (!c || (c.owner !== u.email && !isAdmin(u))) throw new Error('Không có quyền xoá');
      sheet('Cards').deleteRow(c.row);
      ['RSVP', 'Wishes'].forEach(n => {
        const sh = sheet(n), v = sh.getDataRange().getValues();
        for (let i = v.length - 1; i >= 1; i--) if (v[i][0] === b.id) sh.deleteRow(i + 1);
      });
      return true;
    });
  },

  /* ================= MẪU THIỆP CANVAS (giai đoạn 3) =================
     Phân quyền kiểm tra tại đây (server), không dựa vào giao diện:
     - Khách / chưa đăng nhập: chỉ xem danh sách & nội dung PHIÊN BẢN ĐÃ XUẤT BẢN của mẫu đang published.
     - Admin (ADMINS): xem bản nháp, lưu nháp, xuất bản, xem lịch sử, khôi phục, đổi trạng thái, nhân bản, tạo mẫu. */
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
function tierOf(tid) { return PREMIUM.indexOf(String(tid)) >= 0 ? 'premium' : 'standard'; }
function priceOf(tid) { return tierOf(tid) === 'premium' ? PRICE_PREMIUM : PRICE; }
/* nhắc đúng số tiền phải nhận trước khi kích hoạt (khách có thể đổi mẫu sau khi quét mã) */
function askPaid(c) {
  const ui = SpreadsheetApp.getUi();
  return ui.alert('Kích hoạt thiệp ' + c.id, 'Mẫu ' + c.template + ' · hạng ' + (tierOf(c.template) === 'premium' ? 'Cao cấp' : 'Tiêu chuẩn') + '\nCần nhận: ' + priceOf(c.template) + ' đồng. Bạn đã nhận đủ chưa?', ui.ButtonSet.YES_NO) === ui.Button.YES;
}
function activateRow(r) {
  const c = rows('Cards').find(x => x.row === r) || {};
  update('Cards', r, { status: 'paid', paidUntil: Date.now() + PAID_DAYS * 864e5, paidTier: c.paidTier === 'premium' ? 'premium' : tierOf(c.template) });
}
/* khách trả thêm phần chênh lệch: chỉ đổi hạng, giữ nguyên ngày hết hạn */
function upgradePrompt() {
  const ui = SpreadsheetApp.getUi(), res = ui.prompt('Nhập mã thiệp cần nâng lên Cao cấp (khách trả thêm ' + (PRICE_PREMIUM - PRICE) + ' đồng)');
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const c = find('Cards', 'id', res.getResponseText().trim());
  if (!c) return ui.alert('Không tìm thấy mã này');
  if (c.status !== 'paid') return ui.alert('Thiệp này chưa kích hoạt, hãy dùng mục Kích hoạt');
  upgradeRow(c.row);
  ui.alert('Đã nâng thiệp ' + c.id + ' lên Cao cấp');
}
function upgradeRow(r) { update('Cards', r, { paidTier: 'premium' }); }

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
  Logger.log('Đã nâng ' + MA_KICH_HOAT + ' lên Cao cấp, số tiền phải nhận thêm: ' + (PRICE_PREMIUM - PRICE) + ' đồng');
}

function setup() { Object.keys(COLS).forEach(sheet); folder(); designFolder(); }

/* ---------------- tiện ích ---------------- */
function active(c) {
  if (c.status === 'paid') return !c.paidUntil || Date.now() < Number(c.paidUntil);
  return Date.now() < Number(c.trialEnd);
}
function pub(c, extra) {
  let data = {};
  try { data = JSON.parse(c.data || '{}'); } catch (e) {}
  return Object.assign({ id: c.id, template: c.template, data, status: c.status, trialEnd: Number(c.trialEnd), paidUntil: Number(c.paidUntil) || 0, paidTier: c.paidTier || '', updated: Number(c.updated), active: active(c) }, extra || {});
}
function auth(b) {
  if (!b.token) throw authErr();
  const u = find('Users', 'token', b.token);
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
function cachePut(key, s) {
  try {
    const c = CacheService.getScriptCache(), size = 90000, o = {}; let n = 0;
    for (let i = 0; i < s.length; i += size) o[key + ':' + (n++)] = s.slice(i, i + size);
    o[key + ':n'] = String(n); c.putAll(o, 21600);
  } catch (e) {}
}
function clip(s, n) { return String(s == null ? '' : s).trim().slice(0, n); }
function slug(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16); }
function withLock(fn) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } }

function ss() {
  const p = PropertiesService.getScriptProperties();
  let id = p.getProperty('SHEET_ID') || DEFAULT_SHEET_ID;
  if (!id) {
    const a = SpreadsheetApp.getActiveSpreadsheet();
    if (a) id = a.getId(); else id = SpreadsheetApp.create('Thiệp Online - Dữ liệu').getId();
    p.setProperty('SHEET_ID', id);
  }
  return SpreadsheetApp.openById(id);
}
function sheet(name) {
  const s = ss();
  let sh = s.getSheetByName(name);
  if (!sh) { sh = s.insertSheet(name); sh.appendRow(COLS[name]); sh.setFrozenRows(1); }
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
function cell(v) { return typeof v === 'string' && /^[=+\-@']/.test(v) ? "'" + v : v; }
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
