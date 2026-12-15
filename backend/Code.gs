/**
 * BACKEND THIỆP ONLINE — Google Apps Script + Google Sheet
 * Cách cài: xem README.md (mục "Cài backend").
 * Sheet tự tạo các trang: Users, Cards, RSVP, Wishes.
 */
const CLIENT_ID = '1085532673245-89i2eco44eqvo94c4rna8221o6bj3im1.apps.googleusercontent.com';          // giống APP.CLIENT_ID trong assets/config.js
const TRIAL_DAYS = 3;          // giống APP.TRIAL_DAYS
const PAID_DAYS = 365;         // thiệp đã kích hoạt hoạt động bao nhiêu ngày
const ADMINS = [];             // email admin xem/sửa mọi thiệp, ví dụ ['ban@gmail.com']
const MAX_UPLOAD_MB = 10;
const DEFAULT_SHEET_ID = '';   // mã Google Sheet nếu script tạo riêng (không gắn với Sheet)

const COLS = {
  Users: ['email', 'name', 'picture', 'token', 'tokenExp', 'created'],
  Cards: ['id', 'owner', 'template', 'data', 'status', 'trialEnd', 'paidUntil', 'created', 'updated'],
  RSVP: ['cardId', 'name', 'attend', 'count', 'side', 'at', 'answers'],
  Wishes: ['cardId', 'name', 'msg', 'at', 'hidden'],
  Music: ['title', 'artist', 'url']
};

/* ---------------- cổng vào ---------------- */
function doGet() { return out({ ok: true, data: 'Thiệp Online API đang chạy' }); }

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents || '{}');
    const fn = ACTIONS[b.a];
    if (!fn) throw new Error('Yêu cầu không hợp lệ');
    return out({ ok: true, data: fn(b) });
  } catch (err) {
    return out({ ok: false, error: String(err.message || err), code: err.code || '' });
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
        update('Cards', c.row, { template: b.template, data: json, updated: now });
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
    withLock(() => append('RSVP', { cardId: b.id, name: clip(b.name, 60), attend: b.attend === 'Không' ? 'Không' : 'Có', count: clip(b.count, 4), side: clip(b.side, 20), at: Date.now(), answers: clip(b.answers, 1000) }));
    return true;
  },

  wish(b) {
    const c = find('Cards', 'id', b.id);
    if (!c || !active(c)) throw new Error('Thiệp không còn hoạt động');
    if (!String(b.name || '').trim() || !String(b.msg || '').trim()) throw new Error('Thiếu tên hoặc lời chúc');
    withLock(() => append('Wishes', { cardId: b.id, name: clip(b.name, 40), msg: clip(b.msg, 300), at: Date.now(), hidden: '' }));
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
  }
};

/* ---------------- kích hoạt thiệp (menu trong Google Sheet) ---------------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Thiệp')
    .addItem('Kích hoạt thiệp ở dòng đang chọn', 'activateSelected')
    .addItem('Kích hoạt theo mã thiệp…', 'activatePrompt')
    .addItem('Tạo / kiểm tra các trang dữ liệu', 'setup')
    .addToUi();
}
function activateSelected() {
  const sh = SpreadsheetApp.getActiveSheet();
  if (sh.getName() !== 'Cards') return SpreadsheetApp.getUi().alert('Hãy chọn một dòng trong trang Cards');
  const r = sh.getActiveRange().getRow();
  if (r < 2) return;
  activateRow(r);
  SpreadsheetApp.getUi().alert('Đã kích hoạt thiệp ' + sh.getRange(r, 1).getValue());
}
function activatePrompt() {
  const ui = SpreadsheetApp.getUi(), res = ui.prompt('Nhập mã thiệp (ví dụ minhquan-thutrang-a1b2)');
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const c = find('Cards', 'id', res.getResponseText().trim());
  if (!c) return ui.alert('Không tìm thấy mã này');
  activateRow(c.row);
  ui.alert('Đã kích hoạt thiệp ' + c.id);
}
function activateRow(r) { update('Cards', r, { status: 'paid', paidUntil: Date.now() + PAID_DAYS * 864e5 }); }

function parseCoords(t) {
  t = decodeURIComponent(String(t));
  const m = t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || t.match(/[?&](?:q|query|ll|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  return m ? { lat: +m[1], lng: +m[2] } : null;
}

/* ---------------- VIỆC CỦA ADMIN: sửa mã rồi chọn hàm, bấm Chạy ----------------
   themThiep : thêm thiệp làm tay (thiệp riêng đặt trên GitHub), trạng thái đã kích hoạt
   kichHoat  : kích hoạt thiệp khi khách đã chuyển khoản (mã thiệp khách gửi qua Zalo) */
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
  Logger.log('Đã kích hoạt ' + MA_KICH_HOAT + ' đến ' + new Date(Date.now() + PAID_DAYS * 864e5).toLocaleDateString('vi-VN'));
}

function setup() { Object.keys(COLS).forEach(sheet); folder(); }

/* ---------------- tiện ích ---------------- */
function active(c) {
  if (c.status === 'paid') return !c.paidUntil || Date.now() < Number(c.paidUntil);
  return Date.now() < Number(c.trialEnd);
}
function pub(c, extra) {
  let data = {};
  try { data = JSON.parse(c.data || '{}'); } catch (e) {}
  return Object.assign({ id: c.id, template: c.template, data, status: c.status, trialEnd: Number(c.trialEnd), paidUntil: Number(c.paidUntil) || 0, updated: Number(c.updated), active: active(c) }, extra || {});
}
function auth(b) {
  if (!b.token) throw authErr();
  const u = find('Users', 'token', b.token);
  if (!u || Date.now() > Number(u.tokenExp)) throw authErr();
  return u;
}
function authErr() { const e = new Error('Phiên đăng nhập đã hết, hãy đăng nhập lại'); e.code = 'AUTH'; return e; }
function isAdmin(u) { return ADMINS.indexOf(u.email) >= 0; }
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
function append(name, o) { sheet(name).appendRow(COLS[name].map(k => o[k] === undefined ? '' : o[k])); }
function update(name, row, o) {
  const sh = sheet(name), h = COLS[name];
  Object.keys(o).forEach(k => { const c = h.indexOf(k); if (c >= 0) sh.getRange(row, c + 1).setValue(o[k]); });
}
