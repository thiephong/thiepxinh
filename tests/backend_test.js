/* Kiểm thử backend/Code.gs trong môi trường GIẢ LẬP Apps Script (Sheet, Drive, Lock, Cache…) — không cần mạng.
   Chạy: node tests/backend_test.js */

const { makeEnv } = require("./gas_mock");
/* ---------- kịch bản ---------- */
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log("✔ " + name); } else { bad++; console.log("✘ " + name + (info !== undefined ? "  [" + JSON.stringify(info).slice(0, 300) + "]" : "")); } };

const E = makeEnv(), call = E.call;
const far = Date.now() + 864e5;
E.g.append("Users", { email: "Vhdvip@gmail.com", name: "Admin", token: "TA", tokenExp: far });     // viết hoa: kiểm tra không phân biệt hoa thường
E.g.append("Users", { email: "khach@gmail.com", name: "Khách", token: "TK", tokenExp: far });
E.g.append("Users", { email: "het@gmail.com", name: "Hết hạn", token: "TX", tokenExp: Date.now() - 1000 });

const design = { schema: 1, width: 430, page: { bg: { color: "#fff" }, css: ".a{color:red}</style><script>alert(1)</script>@import url(x.css); .b{background:url(javascript:alert(1))} .c{background:url('assets/lib/img/x.webp')} .d{background:url(\"https://lh3.googleusercontent.com/d/1\")} .e{background:url('//evil.com/x')} .f{background:url( 'http://evil.com/x')}", script: "alert(1)" },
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
check("CSS giữ ảnh thư viện (url có nháy) và ảnh https, chặn url khác", dd && /url\('assets\/lib\/img\/x\.webp'\)/.test(dd.page.css) && /url\("https:\/\/lh3/.test(dd.page.css) && !/evil/.test(dd.page.css), dd && dd.page.css);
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

/* ---------- hạng mẫu ---------- */
{
  const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
  const list = (f, re) => (fs.readFileSync(path.join(root, f), "utf8").match(re)[1].match(/['"]([a-z0-9-]+)['"]/g) || []).map(x => x.slice(1, -1)).join();
  check("Danh sách mẫu Cao cấp ở trang và máy chủ khớp nhau", list("assets/config.js", /PREMIUM: \[([^\]]+)\]/) === list("backend/Code.gs", /const PREMIUM = \[([^\]]+)\]/));
  const dt = { groom: { short: "An" }, bride: { short: "Bình" } }, sv = (id, template, token) => call("save", { token: token || "TK", id, template, data: dt });
  let c = sv("", "ngoc-trai").data; const row = id => E.g.find("Cards", "id", id).row;
  check("Dùng thử: đổi sang mẫu Cao cấp thoải mái", sv(c.id, "sen-som").ok && sv(c.id, "ngoc-trai").ok);
  E.g.activateRow(row(c.id)); r = call("card", { id: c.id });
  check("Kích hoạt mẫu Tiêu chuẩn ghi đúng hạng", r.data.status === "paid" && r.data.paidTier === "standard", r);
  check("Đã trả Tiêu chuẩn: đổi trong hạng được", sv(c.id, "nhung-do").ok);
  r = sv(c.id, "sen-som"); check("Đã trả Tiêu chuẩn: chặn đổi sang Cao cấp", !r.ok && r.code === "UPGRADE" && call("card", { id: c.id }).data.template === "nhung-do", r);
  check("Admin đổi hộ khách được", sv(c.id, "sen-som", "TA").ok && sv(c.id, "nhung-do", "TA").ok);
  const until = call("card", { id: c.id }).data.paidUntil; E.g.upgradeRow(row(c.id));
  check("Nâng hạng xong đổi sang Cao cấp được, giữ ngày hết hạn", sv(c.id, "sen-som").ok && call("card", { id: c.id }).data.paidUntil === until);
  check("Hạng Cao cấp dùng lại mẫu Tiêu chuẩn được", sv(c.id, "ngoc-trai").ok); E.g.activateRow(row(c.id));
  check("Gia hạn không làm mất hạng Cao cấp", call("card", { id: c.id }).data.paidTier === "premium");
  c = sv("", "lavender").data; E.g.activateRow(row(c.id)); check("Kích hoạt mẫu Cao cấp ghi đúng hạng", call("card", { id: c.id }).data.paidTier === "premium");
  c = sv("", "ngoc-trai").data; E.g.update("Cards", row(c.id), { status: "paid" });
  check("Thiệp trả tiền trước khi có hạng: vẫn đổi mẫu tự do", sv(c.id, "sen-som").ok);
  check("Giá theo hạng", E.g.priceOf("sen-som") === 149000 && E.g.priceOf("ngoc-trai") === 99000 && E.g.priceOf("mau-la") === 99000);
}

/* ---------- khách mời và chống ghi đè ---------- */
{
  const c = call("save", { token: "TA", template: "ngoc-trai", data: { groom: { short: "An" }, bride: { short: "Bình" } } }).data, G = "khach0000001";
  const list = () => call("guests", { token: "TA", id: c.id }).data;
  const rs = o => call("rsvp", Object.assign({ id: c.id, name: "Anh Nam", attend: "Có", count: "2", side: "Nhà trai", gid: G }, o));
  rs(); rs({ count: "4", name: " anh  nam " });
  check("Khách gửi lại: sửa dòng cũ, không cộng đôi", list().rsvp.length === 1 && String(list().rsvp[0].count) === "4", list().rsvp);
  rs({ name: "Chị Hoa" }); check("Cùng máy, khác tên: thêm khách mới", list().rsvp.length === 2);
  rs({ gid: undefined }); check("Trang cũ không gửi mã khách vẫn xác nhận được", list().rsvp.length === 3);
  check("Không có tên thì không ghi", !rs({ name: "  " }).ok && list().rsvp.length === 3);
  for (const x of ["=1+1", "+84 Nam", "-Nam", "@nam", "'Nam"]) { call("wish", { id: c.id, name: x, msg: x }); check("Chữ bắt đầu bằng ký hiệu giữ nguyên: " + x, list().wishes.some(w => w.name === x && w.msg === x), list().wishes); }
  const n = list().wishes.length; call("wish", { id: c.id, name: "@nam", msg: "@nam" }); check("Lời chúc gửi lại không bị trùng", list().wishes.length === n);
  let last; for (let i = 0; i < 12; i++) last = rs({ gid: "khach0000002", name: "K" + i }); check("Một khách gửi dồn dập bị chặn", last.code === "RATE", last);
  for (let i = 0; i < 220; i++) last = rs({ gid: undefined, name: "T" + i }); check("Gửi dồn dập vào một thiệp bị chặn", last.code === "RATE" && list().rsvp.length <= 200, list().rsvp.length);
  const sv = (base, v) => call("save", { token: "TA", id: c.id, template: "ngoc-trai", data: { groom: { short: v }, bride: {} }, base });
  const c1 = sv(c.updated, "A"); check("Lưu với mốc đúng", c1.ok && c1.data.updated > c.updated, c1);
  check("Lưu với mốc cũ bị từ chối, không ghi đè", sv(c.updated, "B").code === "CONFLICT" && call("card", { id: c.id }).data.data.groom.short === "A");
  check("Trang cũ không gửi mốc vẫn lưu được", sv(undefined, "C").ok);
}

console.log(`\nKẾT QUẢ BACKEND: ${ok} đạt, ${bad} lỗi`);
process.exit(bad ? 1 : 0);
