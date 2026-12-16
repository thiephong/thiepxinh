/* Kiểm thử backend/Code.gs trong môi trường GIẢ LẬP Apps Script (Sheet, Drive, Lock, Cache…) — không cần mạng.
   Chạy: node tests/backend_test.js */
const fs = require("fs"), vm = require("vm"), path = require("path");

/* ---------- giả lập dịch vụ Google ---------- */
function makeEnv() {
  const sheets = {}, props = {}, files = {}, cache = {};
  let fid = 0;
  const mkSheet = name => {
    const data = [];
    const sh = {
      name, data,
      appendRow: r => { data.push(r.slice()); },
      setFrozenRows() {},
      getLastColumn: () => data[0] ? data[0].length : 0,
      getLastRow: () => data.length,
      deleteRow: r => data.splice(r - 1, 1),
      getDataRange: () => ({ getValues: () => data.map(r => r.slice()) }),
      getRange(r, c, nr = 1, nc = 1) {
        return {
          setValues(v) { v.forEach((row, i) => row.forEach((x, j) => { while (data.length < r + i) data.push([]); data[r - 1 + i][c - 1 + j] = x; })); },
          setValue(x) { data[r - 1][c - 1] = x; },
          getValues() { const out = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) row.push((data[r - 1 + i] || [])[c - 1 + j] ?? ""); out.push(row); } return out; },
          createTextFinder(t) { return { matchEntireCell() { return this; }, findNext() { for (let i = 0; i < nr; i++) if (String((data[r - 1 + i] || [])[c - 1]) === String(t)) return { getRow: () => r + i }; return null; } }; }
        };
      }
    };
    return sh;
  };
  const SS = { getId: () => "ss1", getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = mkSheet(n)) };
  const mkFile = (name, content) => { const id = "f" + (++fid); const f = { id, name, content: String(content), desc: "", getId: () => id, setContent(c) { f.content = String(c); }, getBlob: () => ({ getDataAsString: () => f.content }), setDescription(d) { f.desc = d; }, setSharing() {} }; files[id] = f; return f; };
  const folder = { getId: () => "fold", createFile(a, b) { return typeof a === "string" ? mkFile(a, b) : mkFile(a.name, a.bytes); } };
  const g = {
    console,
    SpreadsheetApp: { openById: () => SS, getActiveSpreadsheet: () => SS, create: () => SS, getUi: () => ({}) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    DriveApp: { createFolder: () => folder, getFolderById: () => folder, getFileById: id => { if (!files[id]) throw new Error("no file " + id); return files[id]; }, Access: {}, Permission: {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, getAll: ks => Object.fromEntries(ks.map(k => [k, cache[k]])), putAll: o => Object.assign(cache, o) }) },
    Utilities: { getUuid: () => Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2), base64Decode: s => Buffer.from(s, "base64"), newBlob: (bytes, type, name) => ({ bytes, type, name }) },
    ContentService: { createTextOutput: s => ({ s, setMimeType() { return this; } }), MimeType: { JSON: "json" } },
    UrlFetchApp: { fetch: () => { throw new Error("no network in test"); } },
    Logger: { log() {} }
  };
  vm.createContext(g);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../backend/Code.gs"), "utf8") + "\n;this.ACTIONS=ACTIONS;this.doPost=doPost;this.append=append;this.setup=setup;", g);
  g.setup();
  const call = (a, body) => JSON.parse(g.doPost({ postData: { contents: JSON.stringify(Object.assign({ a }, body)) } }).s);
  return { g, call, files, cache, sheets };
}

/* ---------- kịch bản ---------- */
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log("✔ " + name); } else { bad++; console.log("✘ " + name + (info !== undefined ? "  [" + JSON.stringify(info).slice(0, 300) + "]" : "")); } };

const E = makeEnv(), call = E.call;
const far = Date.now() + 864e5;
E.g.append("Users", { email: "Vhdvip@gmail.com", name: "Admin", token: "TA", tokenExp: far });     // viết hoa: kiểm tra không phân biệt hoa thường
E.g.append("Users", { email: "khach@gmail.com", name: "Khách", token: "TK", tokenExp: far });
E.g.append("Users", { email: "het@gmail.com", name: "Hết hạn", token: "TX", tokenExp: Date.now() - 1000 });

const design = { schema: 1, width: 430, page: { bg: { color: "#fff" }, css: ".a{color:red}</style><script>alert(1)</script>@import url(x.css); .b{background:url(javascript:alert(1))}", script: "alert(1)" },
  cover: { h: 760 }, sections: [{ id: "s1", name: "S1", type: "free", h: 600 }],
  layers: [{ id: "t1", sec: "s1", type: "text", x: 0, y: 0, w: 100, h: 30, props: { html: '<p onclick="x()">Chào <b>bạn</b><script>alert(1)</script><img src=x onerror=alert(1)></p>' } },
           { id: "d1", sec: "s1", type: "deco", x: 0, y: 0, w: 50, h: 50, props: { src: "lib:flowers/tulip-olive-spray" } }] };

// quyền: chưa đăng nhập / khách / token hết hạn
check("Chưa đăng nhập không tạo được mẫu", call("tplCreate", { id: "tulip-1", name: "Tulip", design }).code === "AUTH");
check("Token hết hạn bị từ chối", call("tplCreate", { token: "TX", id: "tulip-1", name: "Tulip", design }).code === "AUTH");
check("Khách không tạo được mẫu", call("tplCreate", { token: "TK", id: "tulip-1", name: "Tulip", design }).code === "FORBIDDEN");
check("whoami: admin (email viết hoa vẫn nhận)", call("whoami", { token: "TA" }).data.admin === true);
check("whoami: khách không phải admin", call("whoami", { token: "TK" }).data.admin === false);

// tạo + làm sạch
let r = call("tplCreate", { token: "TA", id: "tulip-1", name: "Tulip", design });
check("Admin tạo mẫu (bản nháp rev 1)", r.ok && r.data.rev === 1 && r.data.status === "draft", r);
r = call("tplGet", { token: "TA", id: "tulip-1", version: "draft" });
const dd = r.data && r.data.design;
check("Server làm sạch HTML chữ (bỏ script, onclick, img)", dd && dd.layers[0].props.html === "<p>Chào <b>bạn</b>alert(1)</p>", dd && dd.layers[0].props.html);
check("Server bỏ JavaScript trong CSS / script của thiết kế", dd && !/<|@import|javascript:/i.test(dd.page.css) && dd.page.script === undefined, dd && dd.page.css);
check("Không tạo trùng mã", call("tplCreate", { token: "TA", id: "tulip-1", name: "x", design }).code === "EXISTS");
check("Từ chối ảnh dataURL chưa tải lên", /tải lên/.test(call("tplCreate", { token: "TA", id: "bad-1", name: "x", design: Object.assign({}, design, { layers: [{ id: "i", sec: "s1", type: "image", x: 0, y: 0, w: 1, h: 1, props: { src: "data:image/png;base64,AAAA" } }] }) }).error));
check("Từ chối layer thuộc section không tồn tại", !call("tplCreate", { token: "TA", id: "bad-2", name: "x", design: Object.assign({}, design, { layers: [{ id: "i", sec: "zz", type: "text", x: 0, y: 0, w: 1, h: 1, props: {} }] }) }).ok);
check("Từ chối thiết kế sai định dạng", !call("tplCreate", { token: "TA", id: "bad-3", name: "x", design: { foo: 1 } }).ok);

// bản nháp: khách không xem được, chưa publish thì khách không thấy
check("Khách không xem được bản nháp", call("tplGet", { token: "TK", id: "tulip-1", version: "draft" }).code === "FORBIDDEN");
check("Mẫu chưa xuất bản: khách không thấy trong danh sách", call("tplList", { token: "TK" }).data.length === 0);
check("Mẫu chưa xuất bản: khách không mở được", !call("tplGet", { id: "tulip-1" }).ok);
check("Admin thấy mẫu nháp trong danh sách", call("tplList", { token: "TA" }).data.length === 1);

// lưu nháp + chống ghi đè
r = call("tplSaveDraft", { token: "TA", id: "tulip-1", design, baseRev: 1, name: "Tulip Trắng" });
check("Lưu nháp tăng rev", r.ok && r.data.rev === 2, r);
r = call("tplSaveDraft", { token: "TA", id: "tulip-1", design, baseRev: 1 });
check("Lưu với rev cũ bị chặn (CONFLICT, không ghi đè)", r.code === "CONFLICT" && r.extra && r.extra.rev === 2, r);
check("Khách không lưu nháp được", call("tplSaveDraft", { token: "TK", id: "tulip-1", design, baseRev: 2 }).code === "FORBIDDEN");

// xuất bản v1
check("Khách không xuất bản được", call("tplPublish", { token: "TK", id: "tulip-1" }).code === "FORBIDDEN");
check("Xuất bản với rev cũ bị chặn", call("tplPublish", { token: "TA", id: "tulip-1", baseRev: 1 }).code === "CONFLICT");
r = call("tplPublish", { token: "TA", id: "tulip-1", baseRev: 2, note: "Bản đầu" });
check("Admin xuất bản phiên bản 1", r.ok && r.data.version === 1, r);
r = call("tplList", {});
check("Sau xuất bản: khách (chưa đăng nhập) thấy mẫu", r.ok && r.data.length === 1 && r.data[0].version === 1 && r.data[0].rev === undefined, r);
r = call("tplGet", { id: "tulip-1" });
check("Khách đọc được phiên bản hiện hành", r.ok && r.data.version === 1 && r.data.design.layers.length === 2, r);
const v1Text = r.data.design.layers[0].props.html;

// sửa nháp sau khi xuất bản: khách vẫn thấy v1
const d2 = JSON.parse(JSON.stringify(design)); d2.layers[0].props.html = "<p>Bản hai</p>";
call("tplSaveDraft", { token: "TA", id: "tulip-1", design: d2, baseRev: 2 });
r = call("tplGet", { id: "tulip-1" });
check("Sửa nháp không ảnh hưởng bản khách đang dùng", r.data.design.layers[0].props.html === v1Text);
r = call("tplPublish", { token: "TA", id: "tulip-1", note: "Đổi chữ" });
check("Xuất bản phiên bản 2", r.ok && r.data.version === 2);
r = call("tplGet", { id: "tulip-1" });
check("Khách mới dùng phiên bản mới (v2)", r.data.version === 2 && r.data.design.layers[0].props.html === "<p>Bản hai</p>");
check("Khách không mở được phiên bản cũ", call("tplGet", { id: "tulip-1", version: 1 }).code === "FORBIDDEN");
r = call("tplGet", { token: "TA", id: "tulip-1", version: 1 });
check("Admin mở được phiên bản cũ, nội dung giữ nguyên", r.ok && r.data.design.layers[0].props.html === v1Text);
const v1file = Object.values(E.files).find(f => /\.v1\.json$/.test(f.name));
check("File phiên bản 1 trên Drive không bị sửa", v1file && JSON.parse(v1file.content).layers[0].props.html === v1Text);

// lịch sử + khôi phục
r = call("tplVersions", { token: "TA", id: "tulip-1" });
check("Lịch sử phiên bản (mới nhất trước, đánh dấu hiện hành)", r.ok && r.data.length === 2 && r.data[0].version === 2 && r.data[0].current && r.data[1].note === "Bản đầu", r);
check("Khách không xem lịch sử", call("tplVersions", { token: "TK", id: "tulip-1" }).code === "FORBIDDEN");
r = call("tplRestore", { token: "TA", id: "tulip-1", version: 1 });
check("Khôi phục v1 thành bản nháp", r.ok && r.data.design.layers[0].props.html === v1Text);
check("Khôi phục không đổi bản khách đang dùng (vẫn v2)", call("tplGet", { id: "tulip-1" }).data.version === 2);
r = call("tplPublish", { token: "TA", id: "tulip-1", note: "Quay về bản đầu" });
check("Xuất bản lại sau khôi phục → v3 (không xoá lịch sử)", r.data.version === 3 && call("tplVersions", { token: "TA", id: "tulip-1" }).data.length === 3);

// trạng thái
check("Khách không đổi trạng thái", call("tplStatus", { token: "TK", id: "tulip-1", status: "archived" }).code === "FORBIDDEN");
call("tplStatus", { token: "TA", id: "tulip-1", status: "archived" });
check("Lưu trữ (archived): khách không thấy mẫu", call("tplList", {}).data.length === 0 && !call("tplGet", { id: "tulip-1" }).ok);
check("Lưu trữ: admin vẫn mở được", call("tplGet", { token: "TA", id: "tulip-1", version: "draft" }).ok);
call("tplStatus", { token: "TA", id: "tulip-1", status: "published" });
check("Mở lại xuất bản", call("tplList", {}).data.length === 1);

// nhân bản
r = call("tplDuplicate", { token: "TA", id: "tulip-1", newId: "tulip-2" });
check("Nhân bản mẫu (nháp riêng, chưa xuất bản)", r.ok && r.data.id === "tulip-2" && r.data.status === "draft" && r.data.version === 0, r);
check("Khách không nhân bản được", call("tplDuplicate", { token: "TK", id: "tulip-1", newId: "tulip-3" }).code === "FORBIDDEN");

// cache: lần đọc thứ hai lấy từ cache
call("tplGet", { id: "tulip-1" });
const k = Object.keys(E.cache).find(x => /^tpl:tulip-1:3:n$/.test(x));
check("Bản xuất bản được lưu cache", !!k);

// chức năng cũ vẫn chạy
check("Chức năng cũ (music) vẫn chạy", call("music", {}).ok);
check("Chức năng cũ (myCards) vẫn chạy", call("myCards", { token: "TK" }).ok);

console.log(`\nKẾT QUẢ BACKEND: ${ok} đạt, ${bad} lỗi`);
process.exit(bad ? 1 : 0);
