/* Giả lập Apps Script (Sheet, Drive, Lock, Cache…) chạy backend/Code.gs trong Node — dùng cho kiểm thử */
const fs = require("fs"), vm = require("vm"), path = require("path");
/* ---------- giả lập dịch vụ Google ---------- */
function makeEnv() {
  const sheets = {}, props = {}, files = {}, cache = {};
  let fid = 0; const doc = { o: 0, lan: 0, mo: 0 };   // đếm số ô, số lần đọc Sheet
  const nhap = x => typeof x !== 'string' ? x : x[0] === "'" ? x.slice(1) : /^[=+]/.test(x) ? '#CONG_THUC' : /^\d+$/.test(x) ? Number(x) : x;
  const mkSheet = name => {
    const data = [];
    const sh = {
      name, data, max: 1000, getMaxRows: () => Math.max(sh.max, data.length), insertRowsAfter: (r, n) => { sh.max += n; },
      appendRow: r => { data.push(r.map(nhap)); },
      setFrozenRows() {},
      getLastColumn: () => data[0] ? data[0].length : 0,
      getLastRow: () => data.length,
      deleteRow: r => data.splice(r - 1, 1), deleteRows: (r, n) => data.splice(r - 1, n),
      getDataRange: () => ({ getValues: () => { doc.o += data.length * (data[0] || []).length; doc.lan++; return data.map(r => r.slice()); } }),
      getRange(r, c, nr = 1, nc = 1) {
        return {
          setValues(v) { if (r + v.length - 1 > sh.getMaxRows()) throw new Error('Ngoài phạm vi trang'); v.forEach((row, i) => row.forEach((x, j) => { while (data.length < r + i) data.push([]); data[r - 1 + i][c - 1 + j] = nhap(x); })); },
          setValue(x) { data[r - 1][c - 1] = nhap(x); },
          getValues() { doc.o += nr * nc; doc.lan++; const out = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) row.push((data[r - 1 + i] || [])[c - 1 + j] ?? ""); out.push(row); } return out; },
          createTextFinder(t) { return { matchEntireCell() { return this; }, findNext() { for (let i = 0; i < nr; i++) if (String((data[r - 1 + i] || [])[c - 1]) === String(t)) return { getRow: () => r + i }; return null; } }; }
        };
      }
    };
    return sh;
  };
  const SS = { getId: () => "ss1", getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = mkSheet(n)) };
  const mkFile = (name, content) => { const id = ("tep-gia-lap-" + (++fid) + "-").padEnd(33, "x"); const f = { id, name, content: String(content), desc: "", getId: () => id, setContent(c) { f.content = String(c); }, getBlob: () => ({ getDataAsString: () => f.content }), setDescription(d) { f.desc = d; }, setSharing() {}, getName: () => name, setTrashed(x) { f.trash = x; }, makeCopy(n, d) { const x = mkFile(n, 'copy'); (d.ds = d.ds || []).push(x); return x; } }; files[id] = f; return f; };
  const folder = { getId: () => "fold", createFile(a, b) { return typeof a === "string" ? mkFile(a, b) : mkFile(a.name, a.bytes); }, getFiles() { const l = (folder.ds || []).filter(x => !x.trash); let i = 0; return { hasNext: () => i < l.length, next: () => l[i++] }; } };
  files.ss1 = mkFile('sheet', '');
  const g = {
    console,
    SpreadsheetApp: { openById: () => { doc.mo++; return SS; }, flush() {}, getActiveSpreadsheet: () => SS, create: () => SS, getUi: () => ({}) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    DriveApp: { createFolder: () => folder, getFolderById: () => folder, getFileById: id => { if (!files[id]) throw new Error("no file " + id); return files[id]; }, Access: {}, Permission: {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; }, getAll: ks => Object.fromEntries(ks.map(k => [k, cache[k]])), putAll: o => Object.assign(cache, o) }) },
    Utilities: { DigestAlgorithm: { SHA_256: 1 }, computeDigest: (a, t) => [...require('crypto').createHash('sha256').update(t).digest()].map(x => x > 127 ? x - 256 : x), formatDate: d => d.toISOString(), getUuid: () => Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2), base64Decode: s => Buffer.from(s, "base64"), newBlob: (bytes, type, name) => ({ bytes, type, name }) },
    ContentService: { createTextOutput: s => ({ s, setMimeType() { return this; } }), MimeType: { JSON: "json" } },
    UrlFetchApp: { fetch: () => { throw new Error("no network in test"); } },
    MailApp: { thu: [], han: 100, loi: false, getRemainingDailyQuota() { return this.han; }, sendEmail(o) { if (this.loi) throw new Error("Bạn không có quyền gọi MailApp.sendEmail"); this.thu.push(o); this.han -= String(o.to).split(",").length; } },
    Logger: { log() {} }
  };
  vm.createContext(g);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../backend/Code.gs"), "utf8") + "\n;this.ACTIONS=ACTIONS;this.doPost=doPost;this.append=append;this.setup=setup;this.MEMO=MEMO;this.hash=hash;", g);
  g.setup();
  /* mỗi lượt gọi là một lần chạy mới: biến toàn cục không còn từ lượt trước */
  const moi = () => Object.keys(g.MEMO).forEach(k => delete g.MEMO[k]);
  const call = (a, body) => (moi(), 0) || JSON.parse(g.doPost({ postData: { contents: JSON.stringify(Object.assign({ a }, body)) } }).s);
  return { g, call, files, cache, sheets, doc, moi, folder };
}

module.exports = { makeEnv };
