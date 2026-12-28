/* Kiểm thử backend/Code.gs trong môi trường GIẢ LẬP Apps Script (Sheet, Drive, Lock, Cache…) — không cần mạng.
   Chạy: node tests/backend_test.js */

const { makeEnv } = require("./gas_mock");
/* ---------- kịch bản ---------- */
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log("✔ " + name); } else { bad++; console.log("✘ " + name + (info !== undefined ? "  [" + JSON.stringify(info).slice(0, 300) + "]" : "")); } };

const E = makeEnv(), call = E.call;
const far = Date.now() + 864e5;
E.g.append("Users", { email: "Vhdvip@gmail.com", name: "Admin", token: E.g.hash("TA"), tokenExp: far });     // viết hoa: kiểm tra không phân biệt hoa thường
E.g.append("Users", { email: "khach@gmail.com", name: "Khách", token: E.g.hash("TK"), tokenExp: far });
E.g.append("Users", { email: "het@gmail.com", name: "Hết hạn", token: E.g.hash("TX"), tokenExp: Date.now() - 1000 });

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

/* ---------- tốc độ, bộ nhớ tạm, sổ khách mời, lượt xem, sao lưu ---------- */
{
  const E = makeEnv(), call = E.call, far = Date.now() + 864e5, L = "x".repeat(24) + "y".repeat(24);
  [["a@x.vn", "TA1"], ["b@x.vn", "TB1"]].forEach(([email, t]) => E.g.append("Users", { email, name: email, token: E.g.hash(t), tokenExp: far }));
  E.g.append("Users", { email: "cu@x.vn", name: "Cũ", token: L, tokenExp: far });
  check("Phiên đăng nhập cũ vẫn dùng được, rồi được đổi sang dạng băm", call("whoami", { token: L }).ok && !E.sheets.Users.data.some(r => r.includes(L)) && call("whoami", { token: L }).ok);
  check("Lấy bản băm trong Sheet làm mã phiên: bị từ chối", call("whoami", { token: E.g.hash("TA1") }).code === "AUTH");
  const mk = (t, a) => call("save", { token: t, template: "ngoc-trai", data: { groom: { short: a }, bride: { short: "Bình" } } }).data;
  const c = mk("TA1", "An"), c2 = mk("TB1", "Bảo"), get = o => call("card", Object.assign({ id: c.id }, o)).data;
  check("Mã thiệp mới có đuôi 8 ký tự", /-[a-z0-9]{8}$/.test(c.id), c.id);
  /* nhiều dữ liệu của thiệp khác */
  for (let i = 0; i < 400; i++) { E.g.append("Wishes", { cardId: "khac-" + (i % 40), name: "N" + i, msg: "M", at: i, hidden: "" }); E.g.append("RSVP", { cardId: "khac-" + (i % 40), name: "N" + i, attend: "Có", count: "2", at: i }); }
  call("wish", { id: c.id, name: "Hoa", msg: "Chúc mừng" });
  const dem = f => { E.doc.o = E.doc.lan = E.doc.mo = 0; const x = f(); return [E.doc.lan, E.doc.o, E.doc.mo, x]; };
  const quen = () => Object.keys(E.cache).forEach(k => delete E.cache[k]); quen();
  const l1 = dem(() => get()), l2 = dem(() => get());
  check("Mở thiệp lần đầu không kéo cả trang lời chúc", l1[1] < 900 && l1[2] === 1, l1.slice(0, 3));
  check("Mở thiệp lần sau không đọc Sheet", l2[0] === 0 && l2[2] === 0 && l2[3].wishes.length === 1 && l2[3].active === true, l2.slice(0, 3));
  call("wish", { id: c.id, name: "Lan", msg: "Hạnh phúc" }); check("Có lời chúc mới: thấy ngay", get().wishes.length === 2);
  const at = get().wishes[0].at; call("hideWish", { token: "TA1", id: c.id, at }); check("Ẩn lời chúc: mất ngay", get().wishes.length === 1);
  const c3 = call("save", { token: "TA1", id: c.id, template: "ngoc-trai", data: { groom: { short: "Đổi" }, bride: {} }, base: c.updated }); check("Lưu thiệp: khách thấy bản mới ngay", c3.ok && get().data.groom.short === "Đổi", c3);
  E.moi(); const row = () => E.sheets.Cards.data.findIndex(r => r[0] === c.id) + 1; E.g.activateRow(row()); check("Kích hoạt: có hiệu lực ngay", get().status === "paid");
  E.sheets.Cards.data[row() - 1][6] = Date.now() - 1000; check("Sửa tay trong Sheet: trình sửa (fresh) thấy ngay", get({ fresh: 1 }).active === false); E.sheets.Cards.data[row() - 1][6] = Date.now() + 1e9; quen();
  /* hết hạn tính theo giờ hiện tại dù lấy từ bộ nhớ tạm */
  const tr = c2; call("card", { id: tr.id }); const D = Date.now; E.g.Date = class extends Date { static now() { return D() + 10 * 864e5; } }; check("Hết hạn dùng thử vẫn khoá dù nội dung lấy từ bộ nhớ tạm", call("card", { id: tr.id }).data.active === false); E.g.Date = Date;
  const dai = "ế".repeat(43000); call("save", { token: "TB1", id: c2.id, template: "ngoc-trai", data: { intro: dai } }); call("card", { id: c2.id }); check("Thiệp dài tiếng Việt: khúc nhớ tạm dưới 100 KB", Object.keys(E.cache).filter(k => k.startsWith("cd:")).every(k => Buffer.byteLength(String(E.cache[k])) < 1e5) && call("card", { id: c2.id }).data.data.intro === dai);
  /* sổ khách */
  const gs = o => call("guestSave", Object.assign({ token: "TA1", id: c.id }, o)), gl = () => call("guestList", { token: "TA1", id: c.id }).data;
  let r = gs({ guests: [{ group: "Nhà trai", title: "Cô", name: "Lan", phone: "0912345678", max: 2 }, { group: "Bạn bè", name: "=Nam", phone: "+84 90" }] });
  check("Thêm nhiều khách một lần, mỗi khách một mã riêng", r.ok && r.data.length === 2 && r.data.every(x => /^[a-z0-9]{10}$/.test(x)) && r.data[0] !== r.data[1], r);
  const [A, B] = r.data; check("Số điện thoại giữ số 0, tên lạ giữ nguyên chữ", gl().guests[0].phone === "0912345678" && gl().guests[1].name === "=Nam" && gl().guests[1].phone === "+84 90", gl().guests);
  check("Người khác không xem, thêm, sửa, xoá được sổ khách", ["guestList", "guestSave", "guestSent", "guestDelete"].every(a => call(a, { token: "TB1", id: c.id, guests: [{ name: "x" }], ids: [A] }).code === "FORBIDDEN") && ["guestList", "guestSave"].every(a => call(a, { id: c.id, guests: [{ name: "x" }] }).code === "AUTH"));
  check("Có dòng thiếu tên: báo đúng dòng, không ghi gì", /Dòng 2/.test(gs({ guests: [{ name: "A" }, { name: " " }] }).error) && gl().guests.length === 2);
  gs({ guests: [{ id: A, title: "Cô", name: "Lan Hương", group: "Nhà gái" }] }); check("Sửa khách giữ nguyên mã link, tên trên thiệp đổi ngay", gl().guests[0].id === A && get({ g: A }).guest.name === "Lan Hương" && get({ g: A }).guest.title === "Cô");
  check("Mã khách của thiệp khác hoặc mã bịa: mở thiệp bình thường, không lộ tên", !call("card", { id: c2.id, g: A }).data.guest && !get({ g: "zzzzzzzzzz" }).guest);
  check("Thiệp công khai không kèm sổ khách, số điện thoại, email chủ", !/0912345678|a@x\.vn|Nhà gái/.test(JSON.stringify(get({ g: A }))));
  call("rsvp", { id: c.id, g: A, name: "Lan Hương", attend: "Có", count: "2" }); call("rsvp", { id: c.id, g: A, name: "Tên khác", attend: "Không", count: "1", gid: "maykhac00001" });
  const x = gl().guests[0]; check("Xác nhận qua link riêng: gắn đúng khách, đổi ý thì sửa dòng cũ", x.rsvp && x.rsvp.attend === "Không" && call("guests", { token: "TA1", id: c.id }).data.rsvp.length === 1, x);
  const s1 = dem(() => call("seen", { id: c.id, g: A })); call("seen", { id: c.id, g: A }); call("seen", { id: c.id }); check("Đếm lượt xem theo khách và tổng", gl().views === 3 && gl().guests[0].views === 2 && gl().guests[0].firstView > 0 && gl().guests[1].views === 0, gl()); check("Đếm lượt xem không đọc cả trang", s1[1] < 60, s1.slice(0, 3));
  check("Thiệp của tôi có số lượt xem và số xác nhận", (m => m.length === 1 && m[0].views === 3 && m[0].rsvpCount === 1)(call("myCards", { token: "TA1" }).data), call("myCards", { token: "TA1" }));
  call("guestSent", { token: "TA1", id: c.id, ids: [A, B] }); call("guestSent", { token: "TA1", id: c.id, ids: [B], sent: false }); check("Đánh dấu đã gửi, bỏ dấu", gl().guests[0].sentAt > 0 && gl().guests[1].sentAt === 0);
  call("rsvp", { id: c.id, name: "Chú Tám", attend: "Có", count: "3", gid: "maychutam0001" }); const kh = gl().khac;
  check("Trả lời qua link chung nằm ở mục riêng", kh.length === 1 && kh[0].name === "Chú Tám" && !gl().guests[1].rsvp, kh);
  const lk = (o, t) => call("rsvpLink", Object.assign({ token: t || "TA1", id: c.id, at: kh[0].at, name: "Chú Tám", guest: B }, o));
  check("Gắn trả lời: người khác không làm được, khách đã trả lời rồi thì báo", lk({}, "TB1").code === "FORBIDDEN" && lk({ guest: A }).code === "EXISTS" && lk({ guest: "zzzzzzzzzz" }).code === "NOTFOUND");
  check("Gắn trả lời vào đúng khách, không cộng đôi", lk({}).ok && gl().khac.length === 0 && gl().guests[1].rsvp.count === "3" && call("guests", { token: "TA1", id: c.id }).data.rsvp.length === 2);
  check("Xoá một câu trả lời", call("rsvpDelete", { token: "TB1", id: c.id, at: kh[0].at, name: "Chú Tám" }).code === "FORBIDDEN" && call("rsvpDelete", { token: "TA1", id: c.id, at: kh[0].at, name: "Chú Tám" }).ok && !gl().guests[1].rsvp);
  /* gộp lượt cũ */
  const homQua = Date.now() - 2 * 864e5; for (let i = 0; i < 30; i++) E.g.append("Views", { cardId: c.id, gid: i % 2 ? A : "", at: homQua + i, n: 1 }); const t0 = gl();
  E.moi(); E.g.gomLuot(); const t1 = gl(); check("Gộp lượt xem ngày cũ: ít dòng hơn, số không đổi", t1.views === t0.views && t1.guests[0].views === t0.guests[0].views && t1.guests[0].lastView === t0.guests[0].lastView && E.sheets.Views.data.length === 6, [t0.views, t1.views, E.sheets.Views.data.length]);
  E.moi(); E.g.gomLuot(); check("Gộp lần nữa không sai số", gl().views === t0.views);
  for (let i = 0; i < 17; i++) { E.moi(); E.g.saoLuu(); } check("Sao lưu chỉ giữ 14 bản gần nhất", E.folder.ds.filter(f => !f.trash).length === 14);
  check("Xoá khách khỏi sổ", call("guestDelete", { token: "TA1", id: c.id, ids: [B] }).data === 1 && gl().guests.length === 1 && gl().guests[0].id === A);
  gs({ guests: Array.from({ length: 999 }, (_, i) => ({ name: "K" + i })) }); check("Đủ 1.000 khách, thêm nữa bị chặn", gl().guests.length === 1000 && gs({ guests: [{ name: "dư" }] }).code === "FULL");
  /* bản nháp */
  const P = o => call("saveDraft", Object.assign({ token: "TA1", id: c.id, template: "ngoc-trai", data: { groom: { short: "Nháp" }, bride: {} } }, o)), m0 = get({ fresh: 1, token: "TA1" });
  const p1 = P({ base: m0.moc }); check("Lưu nháp: khách vẫn thấy bản cũ, chủ thiệp thấy nháp", p1.ok && get().data.groom.short === "Đổi" && get({ fresh: 1, token: "TA1" }).draft.data.groom.short === "Nháp" && p1.data.moc > m0.moc, p1);
  check("Bản nháp không lộ cho khách hay tài khoản khác", !JSON.stringify([get(), get({ fresh: 1 }), get({ fresh: 1, token: "TB1" })]).includes("Nháp"));
  check("Lưu nháp: người khác không làm được; mốc cũ bị từ chối", !P({ token: "TB1" }).ok && P({ base: m0.moc }).code === "CONFLICT" && P({ base: p1.data.moc }).ok);
  check("Tab trình sửa cũ không ghi đè được bản nháp", call("save", { token: "TA1", id: c.id, template: "ngoc-trai", data: { groom: {}, bride: {} }, base: m0.updated }).code === "RELOAD");
  check("Có nháp mới hơn thì xuất bản theo mốc cũ bị từ chối", call("save", { v: 2, token: "TA1", id: c.id, template: "ngoc-trai", data: { groom: {}, bride: {} }, base: m0.moc }).code === "CONFLICT");
  check("Danh sách thiệp báo có nháp", call("myCards", { token: "TA1" }).data[0].draftAt > 0);
  const p2 = call("save", { v: 2, token: "TA1", id: c.id, template: "ngoc-trai", data: { groom: { short: "Nháp" }, bride: {} }, base: get({ fresh: 1, token: "TA1" }).moc }); check("Xuất bản: khách thấy ngay, nháp được dọn", p2.ok && get().data.groom.short === "Nháp" && !p2.data.draft && !p2.data.draftAt, p2);
  P({ data: { groom: { short: "Bỏ" }, bride: {} } }); check("Bỏ nháp: về bản đang xuất bản", call("dropDraft", { token: "TB1", id: c.id }).ok === false && call("dropDraft", { token: "TA1", id: c.id }).data.draft === null && get().data.groom.short === "Nháp");
  P({ data: p2.data.data }); check("Sửa rồi trả lại như cũ: không tính là nháp", !get({ fresh: 1, token: "TA1" }).draftAt);
  /* nhân bản */
  P({ data: { groom: { short: "Mới nhất" }, bride: { short: "B" } } }); const cp = call("copyCard", { token: "TA1", id: c.id }); check("Nhân bản: thiệp dùng thử mới, lấy nội dung mới nhất, không kèm khách", cp.ok && cp.data.id !== c.id && cp.data.status === "trial" && cp.data.data.groom.short === "Mới nhất" && call("guestList", { token: "TA1", id: cp.data.id }).data.guests.length === 0 && call("copyCard", { token: "TB1", id: c.id }).code === "FORBIDDEN", cp);
  const mc = call("myCards", { token: "TA1" }).data.find(x => x.id === c.id); check("Số khách mời và số người sẽ đến theo thiệp", mc.guestCount === 1000 && mc.den === 0 && mc.rsvpCount === 1, [mc.guestCount, mc.den, mc.rsvpCount]);
  /* thùng rác */
  const del = (a, t, i) => call(a, { token: t || "TA1", id: i || c.id }), dem2 = () => ["RSVP", "Guests", "Views", "Cards"].map(n => E.sheets[n].data.filter(r => r.includes(c.id)).length), d0 = dem2();
  check("Xoá hẳn thiệp không ở thùng rác: bị từ chối", del("purgeCard").code === "NOTFOUND"); check("Người khác không xoá được", !del("delete", "TB1").ok);
  del("delete"); check("Bỏ vào thùng rác: link đóng ngay, không xác nhận, sửa, nhân bản được; dữ liệu còn nguyên", !call("card", { id: c.id }).ok && !call("rsvp", { id: c.id, name: "X", attend: "Có", count: "1" }).ok && !P({}).ok && del("copyCard").code === "FORBIDDEN" && String(dem2()) === String(d0));
  check("Danh sách tách thùng rác", !call("myCards", { token: "TA1" }).data.some(x => x.id === c.id) && call("myCards", { token: "TA1", trash: 1 }).data[0].id === c.id && call("myCards", { token: "TB1", trash: 1 }).data.length === 0);
  check("Khôi phục: mở lại đủ khách", !del("restoreCard", "TB1").ok && del("restoreCard").ok && call("card", { id: c.id }).ok && call("guestList", { token: "TA1", id: c.id }).data.guests.length === 1000);
  del("delete"); del("delete", "TA1", cp.data.id); const hr = E.sheets.Cards.data.findIndex(r => r[0] === c.id); E.sheets.Cards.data[hr][12] = Date.now() - 31 * 864e5; E.moi(); E.g.donThungRac(); check("Quá 30 ngày thì xoá hẳn, thiệp mới bỏ vào thì giữ", String(dem2()) === "0,0,0,0" && call("myCards", { token: "TA1", trash: 1 }).data.length === 1);
  check("Xoá hẳn bằng tay", del("purgeCard", "TB1", cp.data.id).code === "NOTFOUND" && del("purgeCard", "TA1", cp.data.id).ok && call("myCards", { token: "TA1", trash: 1 }).data.length === 0); check("Không đụng thiệp khác", E.sheets.Wishes.data.length === 401 && call("card", { id: c2.id }).ok);
}

/* ---------- quản trị: đơn hàng, cấu hình, phân quyền ---------- */
{
  const E = makeEnv(), g = E.g, call = E.call, far = Date.now() + 864e5;
  g.append("Users", { email: "vhdvip@gmail.com", name: "Admin", token: g.hash("AD"), tokenExp: far });
  g.append("Users", { email: "k1@gmail.com", name: "K1", token: g.hash("K1"), tokenExp: far }); g.append("Users", { email: "k2@gmail.com", name: "K2", token: g.hash("K2"), tokenExp: far });
  const A = (a, o) => call(a, Object.assign({ token: "AD" }, o)), K = (a, o) => call(a, Object.assign({ token: "K1" }, o)), dt = { groom: { short: "An" }, bride: { short: "Bình" }, events: [{ date: "2027-02-01" }] };
  const adm = ["adHome", "adCards", "adOrders", "adActivate", "adUndo", "adReject", "adTrial", "adUsers", "adConf", "adMusic", "adLog", "adReviews", "adReview", "adAssets", "adAsset", "adErrors", "adErrorXoa"];
  check("Mọi lệnh quản trị từ chối khách và người chưa đăng nhập", adm.every(a => K(a, { id: "x", conf: {}, url: "https://a.b/c" }).code === "FORBIDDEN" && call(a, {}).code === "AUTH") && adm.every(a => g.ACTIONS[a]) && Object.keys(g.ACTIONS).filter(a => /^ad/.test(a)).length === adm.length);
  const c = K("save", { template: "ngoc-trai", data: dt }).data, the = () => A("adCards").data.find(x => x.id === c.id), don = () => A("adOrders").data;
  check("Khách báo chuyển khoản: có đơn chờ, thiệp chưa mở", K("payReport", { id: c.id, amount: 99000 }).ok && don().length === 1 && don()[0].status === "cho" && the().status === "trial");
  K("payReport", { id: c.id, amount: 1000 }); check("Báo lại không đẻ thêm đơn, giá lệch được ghi chú", don().length === 1 && /giá hiện tại 99000/.test(don()[0].note), don());
  check("Người khác không báo hộ được", call("payReport", { token: "K2", id: c.id }).code === "FORBIDDEN");
  check("Thiệp của tôi báo đang chờ duyệt", K("myCards").data[0].choDuyet > 0); check("Admin chỉ thấy thiệp của mình trong Thiệp của tôi", A("myCards").data.length === 0);
  check("Danh sách quản trị có tên, ngày cưới, số phải thu, không kèm nội dung thiệp", the().ten === "An & Bình" && the().cuoi === "2027-02-01" && the().can === 99000 && !("data" in the()), the());
  const o1 = A("adActivate", { id: c.id, kind: "moi", amount: 99000 }).data.id;
  check("Xác nhận: thiệp mở, đơn chờ thành đã thu", the().status === "paid" && the().tier === "standard" && don().length === 1 && don()[0].status === "xong" && don()[0].id === o1 && don()[0].amount === 99000);
  check("Bấm hai lần không cộng hai lần", A("adActivate", { id: c.id, kind: "moi", amount: 99000 }).code === "CONFLICT" && don().length === 1);
  const u0 = the().paidUntil, o2 = A("adActivate", { id: c.id, kind: "nang", amount: 50000 }).data.id; check("Nâng hạng giữ ngày hết hạn", the().tier === "premium" && the().paidUntil === u0 && the().loai === "giahan" && the().can === 149000);
  check("Hoàn tác phải theo thứ tự mới nhất trước", A("adUndo", { order: o1 }).code === "OLD" && A("adUndo", { order: o2 }).ok && the().tier === "standard" && A("adUndo", { order: o1 }).ok && the().status === "trial" && call("card", { id: c.id }).data.status === "trial");
  check("Đơn hoàn tác không tính vào tiền đã thu", Object.keys(A("adHome").data.thang).length === 0);
  A("adActivate", { id: c.id, kind: "moi", amount: 99000 }); const m = Object.values(A("adHome").data.thang); check("Tổng quan cộng đúng", m.length === 1 && m[0].tien === 99000 && m[0].so === 1 && A("adHome").data.kichHoat === 1 && A("adHome").data.khach === 3, A("adHome").data);
  E.moi(); const row = () => g.find("Cards", "id", c.id).row; g.update("Cards", row(), { paidUntil: Date.now() - 1 }); check("Hết 12 tháng: loại đơn là gia hạn, gia hạn xong mở lại", the().loai === "giahan" && A("adActivate", { id: c.id, kind: "giahan", amount: 99000 }).ok && the().active && the().paidUntil > Date.now() + 360 * 864e5);
  E.moi(); g.activateRow(row()); check("Gia hạn sớm từ Google Sheet: cộng nối tiếp, có ghi đơn", the().paidUntil > Date.now() + 720 * 864e5 && don().length === 5, [don().length]);
  const c2 = K("save", { template: "nhung-do", data: dt }).data; const t0 = A("adCards").data.find(x => x.id === c2.id).trialEnd; check("Thêm ngày dùng thử", A("adTrial", { id: c2.id, days: 5 }).ok && A("adCards").data.find(x => x.id === c2.id).trialEnd === t0 + 5 * 864e5 && !A("adTrial", { id: c2.id, days: 500 }).ok && !A("adTrial", { id: c.id, days: 5 }).ok);
  /* cấu hình */
  const cf0 = call("cauHinh", {}).data, gui = (o, ban) => A("adConf", { ban, conf: Object.assign({ price: 99000, pricePremium: 149000, premium: cf0.premium, an: [], noiBat: ["sen-som"], thongBao: "" }, o) });
  check("Chưa sửa gì: dùng giá và hạng gốc", cf0.price === 99000 && cf0.pricePremium === 149000 && cf0.premium.includes("sen-som") && cf0.noiBat === null);
  const s1 = gui({ price: 120000, pricePremium: 200000, premium: ["ngoc-trai"], an: ["bang-tinh"], thongBao: "Nghỉ Tết" }, 0);
  check("Đổi giá, hạng, ẩn mẫu: có hiệu lực ngay", s1.ok && call("cauHinh", {}).data.price === 120000 && call("cauHinh", {}).data.an[0] === "bang-tinh" && A("adCards").data.find(x => x.id === c2.id).can === 120000, s1);
  check("Hai người cùng sửa cấu hình: báo, không ghi đè", gui({}, 0).code === "CONFLICT");
  check("Cấu hình sai bị từ chối", !gui({ price: 5 }, s1.data.ban).ok && !gui({ price: 200000 }, s1.data.ban).ok && !gui({ premium: ["<script>"] }, s1.data.ban).ok);
  { const b0 = s1.data.ban, t = conf => A("adConf", { conf }), r1 = A("adConf", { ban: b0, conf: { trang: { "dau.h": "Chào" }, hoi: [["Hỏi", "Đáp"], ["", "x"]] } });
    check("Sửa trang chủ: giữ nguyên giá và mẫu, bỏ câu thiếu", r1.ok && r1.data.price === 120000 && r1.data.an[0] === "bang-tinh" && r1.data.trang["dau.h"] === "Chào" && r1.data.hoi.length === 1, r1);
    check("Trang chủ: chặn ảnh ngoài và mục lạ", !t({ trang: { "dau.anh": "https://xau.com/a.jpg" } }).ok && !t({ trang: { "__proto__x": "a" } }).ok); check("Sửa giá không làm mất chữ trang chủ", t({ price: 120000 }).data.trang["dau.h"] === "Chào"); }
  g.update("Cards", row(), { paidTier: "standard" }); const sv = t => K("save", { v: 2, id: c.id, template: t, data: dt }); check("Mẫu bị xếp lên Cao cấp: khách cũ đang dùng vẫn sửa được, không đổi sang mẫu Cao cấp khác", sv("ngoc-trai").ok);
  /* nhạc */
  check("Nhạc: thêm, sửa, xoá, chặn link lạ", A("adMusic", { url: "https://a.vn/1.mp3", title: "Bài 1" }).data.length === 1 && A("adMusic", { url: "https://a.vn/1.mp3", title: "Bài 1b" }).data[0].title === "Bài 1b" && !A("adMusic", { url: "javascript:alert(1)", title: "x" }).ok && A("adMusic", { url: "https://a.vn/1.mp3", xoa: 1 }).data.length === 0);
  const l = A("adLog").data; check("Nhật ký ghi đủ ai làm gì", l.length > 8 && l.every(x => x.by === "vhdvip@gmail.com") && l.some(x => x.what === "Sửa mẫu và giá" && /price/.test(x.detail)), l.length);
  check("Danh sách khách hàng không lộ mã phiên", !JSON.stringify(A("adUsers").data).includes("h:") && A("adUsers").data.find(x => x.email === "k1@gmail.com").thiep === 2);
}

/* ---------- mục ẩn, tệp tải lên, link bản đồ ---------- */
{
  const E = makeEnv(), g = E.g, call = E.call, far = Date.now() + 864e5, M = "vhdvip@gmail.com";
  [["vhdvip@gmail.com", "AD"], ["k1@gmail.com", "K1"], ["k2@gmail.com", "K2"]].forEach(([e, t]) => g.append("Users", { email: e, name: e, token: g.hash(t), tokenExp: far }));
  const show = { gift: false, family: false, wishes: false }, dt = { groom: { short: "An", father: "Ông Kín" }, bride: { short: "Bình" }, banks: [{ num: "KIN123" }], show };
  const c = call("save", { token: "K1", template: "ngoc-trai", data: dt }).data; call("wish", { id: c.id, name: "X", msg: "Lời kín" });
  const lo = o => /KIN123|Ông Kín|Lời kín/.test(JSON.stringify(call("card", Object.assign({ id: c.id }, o)).data));
  check("Mục đang ẩn không gửi cho khách, kể cả gọi thẳng máy chủ hay đăng nhập tài khoản khác", !lo({}) && !lo({ fresh: 1 }) && !lo({ fresh: 1, token: "K2" }));
  check("Chủ thiệp mở trình sửa vẫn thấy đủ", lo({ fresh: 1, token: "K1" }) && /KIN123/.test(JSON.stringify(call("myCards", { token: "K1" }).data))); check("Bật lại thì khách thấy", (call("save", { v: 2, token: "K1", id: c.id, template: "ngoc-trai", data: Object.assign({}, dt, { show: {} }) }).ok && lo({})));
  /* tệp */
  E.moi(); const now = Date.now(), up = t => call("upload", { token: t || "K1", name: "a.jpg", b64: "data:image/jpeg;base64,AAAA" });
  const u1 = up(); check("Tải tệp: có ghi sổ", u1.ok && E.sheets.Files.data.length === 2 && E.sheets.Files.data[1][1] === "k1@gmail.com", u1);
  E.moi(); g.appendMany("Files", Array.from({ length: 199 }, (_, i) => ({ id: "x" + i, email: "k1@gmail.com", size: 1, at: now }))); check("Quá số tệp một ngày thì chặn, người khác và admin không bị ảnh hưởng", up().code === "RATE" && up("K2").ok && up("AD").ok);
  /* dọn tệp của thiệp đã xoá hẳn */
  E.moi(); const id = k => ("TEP" + k).padEnd(28, "a"), link = k => "https://lh3.googleusercontent.com/d/" + id(k) + "=w1600"; ["1", "2", "3", "4"].forEach(k => { E.files[id(k)] = { trash: false, desc: k === "4" ? "k2@gmail.com" : "k1@gmail.com", getDescription() { return this.desc; }, setTrashed(v) { this.trash = v; } }; if (k !== "3") g.append("Files", { id: id(k), email: "k1@gmail.com", size: 1, at: now }); });
  const S = (t, ks) => call("save", { v: 2, token: t, template: "ngoc-trai", data: { groom: { short: "A" }, bride: { short: "B" }, photos: { album: ks.map(link) } } }).data;
  const a = S("K1", ["1", "2", "3", "4"]), b2 = S("K1", ["2"]); call("delete", { token: "K1", id: a.id }); E.moi(); g.donTep(); check("Thiệp mới vào thùng rác: ảnh còn nguyên", !E.files[id("1")].trash);
  call("purgeCard", { token: "K1", id: a.id }); E.moi(); g.donTep(); check("Xoá hẳn: dọn ảnh riêng, giữ ảnh thiệp khác còn dùng, không đụng ảnh người khác", E.files[id("1")].trash && E.files[id("3")].trash && !E.files[id("2")].trash && !E.files[id("4")].trash, [1, 2, 3, 4].map(k => E.files[id(k)].trash));
  call("delete", { token: "K1", id: b2.id }); call("purgeCard", { token: "K1", id: b2.id }); E.moi(); g.donTep(); check("Thiệp cuối cùng dùng ảnh bị xoá thì ảnh cũng dọn", E.files[id("2")].trash);
  check("Link bản đồ: phải đăng nhập", call("mapCoords", { url: "https://www.google.com/maps/@21.1,105.8,15z" }).code === "AUTH" && call("mapCoords", { token: "K1", url: "https://www.google.com/maps/@21.1,105.8,15z" }).data.lat === 21.1);
}


/* ================= bàn tiệc, check-in, tạm ẩn ================= */
{
  const d = { groom: { short: "Quân" }, bride: { short: "Trang" }, show: {} };
  E.g.append("Users", { email: "ban@gmail.com", name: "Bàn", token: E.g.hash("TB"), tokenExp: far }); E.g.append("Users", { email: "la@gmail.com", name: "Lạ", token: E.g.hash("TL"), tokenExp: far });
  const id = call("save", { token: "TB", template: "sen-som", data: d }).data.id, C = (a, o, tk) => call(a, Object.assign({ id, token: tk === undefined ? "TB" : tk }, o));
  const ids = C("guestSave", { guests: [{ title: "Cô", name: "Lan", phone: "0912345678", note: "bí mật", max: 3 }, { name: "Nam" }, { name: "Hoà" }] }).data;
  let r = C("tableSave", { tables: [{ name: "Bàn 1", seats: 10 }, { name: "Bàn 2", seats: 999 }] }); const T = r.data;
  check("Tạo bàn, số ghế bị giới hạn", r.ok && T.length === 2 && T[1].seats === 60, r);
  check("Người lạ không tạo được bàn", C("tableSave", { tables: [{ name: "x" }] }, "TL").code === "FORBIDDEN" && C("tableSave", { tables: [{ name: "x" }] }, "").code === "AUTH");
  check("Bàn không tên bị từ chối", !C("tableSave", { tables: [{ name: " " }] }).ok);
  check("Xếp bàn", C("seat", { items: [{ id: ids[0], table: T[0].id }, { id: ids[1], table: T[0].id }] }).data === 2 && C("guestList").data.guests[0].table === T[0].id);
  check("Xếp vào bàn không có bị từ chối, không ghi gì", C("seat", { items: [{ id: ids[2], table: "khong-co" }] }).code === "NOTFOUND" && !C("guestList").data.guests[2].table);
  check("Sửa khách không làm mất bàn", C("guestSave", { guests: [{ id: ids[0], title: "Cô", name: "Lan Hương", phone: "0912345678" }] }).ok && C("guestList").data.guests[0].table === T[0].id);
  C("tableSave", { tables: [{ id: T[0].id, name: "Bàn Hoa Sen", seats: 8 }] }); check("Đổi tên bàn", C("guestList").data.tables[0].name === "Bàn Hoa Sen" && C("guestList").data.tables.length === 2);
  const ma = C("quetLink", {}).data; check("Tạo link quét 20 ký tự, gọi lại vẫn mã cũ", /^[a-z0-9]{20}$/.test(ma) && C("quetLink", {}).data === ma, ma);
  check("Người lạ không lấy được mã quét", C("quetLink", {}, "TL").code === "FORBIDDEN");
  const Q = (a, o) => call(a, Object.assign({ id, ma }, o)); r = Q("quetMo", {});
  check("Người cầm link thấy danh sách, không thấy số điện thoại, ghi chú", r.ok && r.data.guests.length === 3 && r.data.ten === "Quân & Trang" && !/0912345678|bí mật|gmail/.test(JSON.stringify(r)), r);
  check("Mã quét sai hoặc thiếu bị từ chối", call("quetMo", { id, ma: "a".repeat(20) }).code === "QUET" && call("quetMo", { id, ma: "x" }).code === "QUET" && call("quetMo", { id }).code === "AUTH");
  check("Mã quét không dùng được cho việc khác", ["guestList", "guestSave", "seat", "save", "hideCard", "guestDelete"].every(a => ["AUTH", "FORBIDDEN"].includes(Q(a, { guests: [{ name: "x" }], items: [], template: "sen-som", data: d }).code)));
  const t0 = Date.now() - 6e4; r = Q("quetGhi", { items: [{ g: ids[0], arrived: 2, at: t0 }] }); check("Check-in ghi giờ và số người", r.data[ids[0]][0] === t0 && r.data[ids[0]][1] === 2, r);
  Q("quetGhi", { items: [{ g: ids[0], arrived: 3, at: Date.now() }] }); let g = C("guestList").data.guests; check("Gửi lại: giữ giờ sớm nhất, sửa số người, không thêm dòng", g.length === 3 && g[0].checkinAt === t0 && g[0].arrived === 3, g[0]);
  Q("quetGhi", { items: [{ g: ids[0], arrived: 0 }] }); check("Bỏ check-in", C("guestList").data.guests[0].checkinAt === 0);
  const m1 = "abcde23456"; Q("quetGhi", { items: [{ g: m1, moi: 1, name: "Khách lạ", arrived: 2 }] }); Q("quetGhi", { items: [{ g: m1, moi: 1, name: "Khách lạ", arrived: 2 }] }); g = C("guestList").data.guests; check("Khách ngoài sổ: thêm một dòng dù gửi hai lần", g.length === 4 && g[3].name === "Khách lạ" && g[3].arrived === 2, g[3]);
  check("Mã khách không có trong sổ thì bỏ qua", JSON.stringify(Q("quetGhi", { items: [{ g: "zzzzz99999", arrived: 1 }] }).data) === "{}");
  r = call("myCards", { token: "TB" }).data.find(c => c.id === id); check("Thiệp của tôi: đếm người đã tới", r.toi === 2, r.toi);
  call("rsvp", { id, g: ids[1], name: "x", attend: "Có", count: "2" }); call("rsvp", { id, g: ids[2], name: "x", attend: "Không" }); call("rsvp", { id, name: "Chung", attend: "Có", count: "1", gid: "f".repeat(24) });
  r = call("myCards", { token: "TB" }).data.find(c => c.id === id); check("Thiệp của tôi: số câu trả lời", r.tl.co === 2 && r.tl.ko === 1 && r.tl.so === 2, r.tl);
  const m2 = C("quetLink", { doi: 1 }).data; check("Đổi mã: link cũ hết dùng được", m2 !== ma && Q("quetMo", {}).code === "QUET" && call("quetMo", { id, ma: m2 }).ok); C("quetLink", { tat: 1 }); check("Tắt link quét", call("quetMo", { id, ma: m2 }).code === "QUET" && call("quetMo", { id, ma: "" }).code === "AUTH");
  check("Xoá bàn thì khách trở về chưa xếp", C("tableDelete", { table: T[0].id }).data.length === 1 && C("guestList").data.guests.every(x => !x.table));
  check("Người lạ không ẩn được thiệp", C("hideCard", { an: 1 }, "TL").code === "FORBIDDEN"); C("hideCard", { an: 1 }); r = call("card", { id });
  check("Tạm ẩn: khách không nhận được nội dung", r.ok && r.data.an === 1 && r.data.active === false && !/Quân|Trang/.test(JSON.stringify(r)), r);
  check("Tạm ẩn: không gửi được xác nhận, lời chúc, không đếm lượt", !call("rsvp", { id, name: "a", attend: "Có" }).ok && !call("wish", { id, name: "a", msg: "b" }).ok && call("seen", { id }).data === false);
  check("Tạm ẩn: chủ thiệp vẫn sửa được", C("card", { fresh: 1 }).data.data.groom.short === "Quân" && C("card", { fresh: 1 }).data.mine === 1); C("hideCard", { an: 0 }); check("Mở lại: khách xem được", call("card", { id }).data.data.groom.short === "Quân" && !call("card", { id }).data.an);
  C("tableSave", { tables: [{ name: "B" }] }); call("delete", { token: "TB", id }); call("purgeCard", { token: "TB", id }); check("Xoá hẳn thiệp thì xoá cả bàn", !E.g.rows("Tables").some(t => t.cardId === id));
}

/* ================= giới hạn dùng thử, đánh giá, kho ảnh ================= */
{
  E.g.append("Users", { email: "thu@gmail.com", name: "Thử", token: E.g.hash("TT"), tokenExp: far });
  const link = k => "https://lh3.googleusercontent.com/d/" + ("ANH" + k).padEnd(28, "b") + "=w1600", D = (n, x) => Object.assign({ groom: { short: "Vũ" }, bride: { short: "Hà" }, show: {}, photos: { cover: link(0), album: Array.from({ length: n - 1 }, (_, i) => link(i + 1)) } }, x);
  const S = (id, d, a) => call(a || "save", { v: 2, token: "TT", id, template: "ngoc-trai", data: d });
  check("Dùng thử: tạo thiệp 6 ảnh bị chặn", S(undefined, D(6)).code === "LIMIT"); let r = S(undefined, D(5)); const id = r.data.id; check("Dùng thử: 5 ảnh thì được", r.ok, r);
  check("Ảnh mã QR ngân hàng không tính", S(id, D(5, { banks: [{ qr: link(99) }] })).ok); check("Thêm ảnh thứ 6: chặn cả xuất bản lẫn nháp, thiệp giữ nguyên", S(id, D(6)).code === "LIMIT" && S(id, D(6), "saveDraft").code === "LIMIT" && call("card", { id }).data.data.photos.album.length === 4);
  /* thiệp làm trước khi có giới hạn */
  const c0 = E.g.find("Cards", "id", id); E.g.update("Cards", c0.row, { data: JSON.stringify(D(9)) });
  check("Đã vượt sẵn: sửa chữ, đổi ảnh vẫn lưu được", S(id, D(9, { thanks: "Cảm ơn" })).ok && S(id, D(8), "saveDraft").ok); check("Đã vượt sẵn: không thêm được nữa", S(id, D(10)).code === "LIMIT");
  r = call("copyCard", { token: "TT", id }); check("Nhân bản thiệp nhiều ảnh vẫn được", r.ok, r);
  const G = n => call("guestSave", { token: "TT", id, guests: Array.from({ length: n }, (_, i) => ({ name: "K" + i })) }); check("Dùng thử: 21 khách bị chặn, không ghi dòng nào", G(21).code === "LIMIT" && call("guestList", { token: "TT", id }).data.guests.length === 0);
  const gs = G(20).data; check("20 khách thì được, khách thứ 21 bị chặn", gs.length === 20 && G(1).code === "LIMIT" && call("guestList", { token: "TT", id }).data.toiDa === 20);
  check("Đủ 20 khách vẫn sửa, đánh dấu đã gửi được", call("guestSave", { token: "TT", id, guests: [{ id: gs[0], name: "Đổi tên" }] }).ok && call("guestSent", { token: "TT", id, ids: gs }).ok);
  call("adActivate", { token: "TA", id, kind: "moi", amount: 99000 }); check("Kích hoạt rồi: hết giới hạn khách và ảnh", G(30).ok && S(id, D(15)).ok && call("guestList", { token: "TT", id }).data.toiDa === 0);
  const cf = o => call("adConf", { token: "TA", conf: o }); check("Giới hạn ngoài khoảng cho phép bị từ chối", !cf({ trialDays: 0 }).ok && !cf({ thuAnh: 21 }).ok && !cf({ thuKhach: -1 }).ok && !cf({ thuKhach: "abc" }).ok && !cf({ thuKhach: 1.5 }).ok);
  r = cf({ trialDays: 7, thuKhach: 0, thuAnh: 8 }); check("Admin đổi giới hạn, không đụng giá", r.ok && r.data.thuAnh === 8 && r.data.price === 99000 && Array.isArray(r.data.danhGia), r);
  r = S(undefined, D(8)); check("Giới hạn mới có hiệu lực: 7 ngày, 8 ảnh, không giới hạn khách", r.ok && r.data.trialEnd - Date.now() > 6.9 * 864e5 && call("guestList", { token: "TT", id: r.data.id }).data.toiDa === 0, r); cf({ trialDays: 3, thuKhach: 20, thuAnh: 5 });
  /* đánh giá */
  const R = o => call("adReview", Object.assign({ token: "TA" }, o)); check("Đánh giá: phải xác nhận khách đồng ý, phải có tên và lời", !R({ name: "An", text: "Đẹp" }).ok && !R({ name: "An", dongY: 1 }).ok && !R({ name: "An", text: "x", dongY: 1, photo: "https://evil.vn/a.jpg" }).ok);
  r = R({ name: "An & Bình", text: "Thiệp <b>đẹp</b>", date: "12/2026", dongY: 1 }); const rv = r.data && r.data[0]; check("Thêm đánh giá, chưa bật thì trang chủ không có", r.ok && rv.date === "12/2026" && call("cauHinh").data.danhGia.length === 0, r);
  R(Object.assign({}, rv, { show: 1 })); r = call("cauHinh").data.danhGia; check("Bật hiện: trang chủ nhận ngay, không lộ mã và email", r.length === 1 && r[0].name === "An & Bình" && !/@|"id"/.test(JSON.stringify(r)), r);
  check("Khách không xem, không thêm được", call("adReviews", { token: "TT" }).code === "FORBIDDEN" && call("adReview", { token: "TT", name: "a", text: "b", dongY: 1 }).code === "FORBIDDEN"); R({ id: rv.id, xoa: 1 }); check("Xoá đánh giá", call("cauHinh").data.danhGia.length === 0 && R({ id: rv.id, name: "a", text: "b" }).code === "NOTFOUND");
  /* kho ảnh */
  const A = o => call("adAsset", Object.assign({ token: "TA" }, o)); r = A({ name: "Hoa hồng", cat: "hoa", url: link(70), w: 800.4, h: 600 }); const as = r.data && r.data[0]; check("Thêm ảnh vào kho", r.ok && as.w === 800 && as.cat === "hoa", r);
  check("Ảnh ngoài Drive, nhóm lạ", !A({ name: "x", url: "https://evil.vn/a.png" }).ok && A({ id: as.id, name: "Hồng", cat: "la" }).data[0].cat === "khac"); check("Khách không xem được kho", call("adAssets", { token: "TT" }).code === "FORBIDDEN" && call("adAsset", { token: "TT", url: link(71) }).code === "FORBIDDEN");
  check("Bỏ ảnh khỏi kho", A({ id: as.id, xoa: 1 }).data.length === 0);
}

/* ================= nhắc trả lời, cảm ơn sau cưới ================= */
{
  E.g.append("Users", { email: "co@gmail.com", name: "Cơ", token: E.g.hash("TO"), tokenExp: far }); const C = (a, o) => call(a, Object.assign({ token: "TO" }, o));
  const d = { groom: { short: "Vũ" }, bride: { short: "Hà" }, show: {}, camOn: { bat: false, loi: "Đang soạn kín", anh: [] } }, id = C("save", { template: "ngoc-trai", data: d }).data.id;
  check("Lời cảm ơn chưa bật: khách không nhận được", !/Đang soạn kín/.test(JSON.stringify(call("card", { id }))) && C("card", { id, fresh: 1 }).data.data.camOn.loi === "Đang soạn kín");
  d.camOn.bat = true; C("save", { v: 2, id, template: "ngoc-trai", data: d }); check("Bật lên thì khách nhận được", call("card", { id }).data.data.camOn.loi === "Đang soạn kín");
  const ids = C("guestSave", { id, guests: [{ name: "A" }, { name: "B" }] }).data; C("guestSent", { id, ids: [ids[0]], loai: "nhac" }); C("guestSent", { id, ids: [ids[1]], loai: "cam" }); let g = C("guestList", { id }).data.guests;
  check("Giờ nhắc, giờ cảm ơn ghi riêng, không đụng giờ gửi thiệp", g[0].nhacAt > 0 && !g[0].camAt && !g[0].sentAt && g[1].camAt > 0 && !g[1].nhacAt && !g[1].sentAt, g); C("guestSent", { id, ids, loai: "linh tinh" }); g = C("guestList", { id }).data.guests; check("Loại lạ thì tính là gửi thiệp", g[0].sentAt > 0 && g[1].sentAt > 0);
}

/* ================= email báo đơn ================= */
{
  E.g.append("Users", { email: "mail@gmail.com", name: "M", token: E.g.hash("TM"), tokenExp: far }); const C = (a, o) => call(a, Object.assign({ token: "TM" }, o)), M = E.g.MailApp; M.thu.length = 0; M.han = 100;
  const tao = g => C("save", { template: "ngoc-trai", data: { groom: { short: g }, bride: { short: "Hà" }, show: {} } }).data.id, id = tao("Vũ\r\nBcc: ke@xau.vn"); C("payReport", { id, amount: 99000 }); const t = M.thu[0] || {};
  check("Đơn mới: một email, chỉ tới hai tài khoản quản trị", M.thu.length === 1 && t.to === "vhdvip@gmail.com,duongcool.official@gmail.com" && !t.cc && !t.bcc && !t.htmlBody, M.thu);
  check("Email có số tiền, mã thiệp, người báo, link quản trị", /^Đơn mới DH\w{7}, 99\.000đ$/.test(t.subject) && t.body.includes(id) && t.body.includes("mail@gmail.com") && t.body.includes("quan-tri.html#don"), t);
  check("Chữ khách nhập không xuống dòng, không lọt vào tiêu đề", t.body.includes("Vũ Bcc: ke@xau.vn & Hà") && !/Vũ/.test(t.subject), t.body);
  C("payReport", { id, amount: 99000 }); check("Bấm lại không gửi thêm email", M.thu.length === 1);
  M.loi = true; const i2 = tao("Nam"), log = E.g.console.error; E.g.console.error = () => {}; let r = C("payReport", { id: i2, amount: 99000 }); M.loi = false; check("Email hỏng: đơn vẫn ghi, khách không thấy lỗi", r.ok && call("adOrders", { token: "TA" }).data.some(o => o.cardId === i2 && o.status === "cho"), r);
  M.han = 1; const i3 = tao("Hết"); r = C("payReport", { id: i3, amount: 99000 }); E.g.console.error = log; check("Hết lượt gửi trong ngày: bỏ qua email, đơn vẫn ghi", r.ok && M.thu.length === 1); M.han = 100;
}

/* ================= email báo kích hoạt, nhắc hạn ================= */
{
  const M = E.g.MailApp, g = E.g, A = (a, o) => call(a, Object.assign({ token: "TA" }, o)), H = 36e5; M.thu.length = 0; M.han = 100;
  const nguoi = (em, tk) => { g.append("Users", { email: em, name: em, token: g.hash(tk), tokenExp: far }); return (a, o) => call(a, Object.assign({ token: tk }, o)); };
  const P = nguoi("p@gmail.com", "TP"), Q = nguoi("q@gmail.com", "TQ"), tao = (C, ten) => C("save", { template: "ngoc-trai", data: { groom: { short: ten }, bride: { short: "Hà" }, show: {} } }).data.id, dat = (id, o) => { E.moi(); g.update("Cards", g.find("Cards", "id", id).row, o); };
  g.rows("Cards").forEach(c => g.update("Cards", c.row, { trialEnd: Date.now() + 60 * 24 * H, paidUntil: c.status === "paid" ? Date.now() + 300 * 24 * H : "" }));
  const i1 = tao(P, "Vũ\nBcc: x@y.vn"), chay = () => { E.moi(); M.thu.length = 0; return g.nhacHan(); };
  let r = A("adActivate", { id: i1, kind: "moi", amount: 99000 }), t = M.thu[0] || {}; check("Kích hoạt: một email, chỉ tới chủ thiệp, có link và ngày hết hạn", r.data.thu === true && M.thu.length === 1 && t.to === "p@gmail.com" && !t.cc && !t.bcc && !t.htmlBody && t.body.includes("t.html?id=" + i1) && /đến hết ngày/.test(t.body) && t.body.includes("Vũ Bcc: x@y.vn & Hà") && !/Vũ/.test(t.subject), t);
  A("adActivate", { id: i1, kind: "nang", amount: 50000, thu: 0 }); check("Admin bỏ chọn thì không gửi", M.thu.length === 1);
  M.loi = true; const log = g.console.error, i2 = tao(P, "Nam"); g.console.error = () => {}; r = A("adActivate", { id: i2, kind: "moi", amount: 99000 }); M.loi = false; g.console.error = log; check("Email hỏng: thiệp vẫn kích hoạt, báo admin biết chưa gửi", r.ok && r.data.thu === false && A("adCards").data.find(c => c.id === i2).status === "paid", r);
  check("Chưa thiệp nào sắp hết hạn thì không gửi", chay() === 0 && M.thu.length === 0, M.thu);
  const a = tao(Q, "An"), b = tao(Q, "Bin"), h1 = Date.now() + 20 * H; dat(a, { trialEnd: h1 }); dat(b, { trialEnd: h1 + H }); dat(i1, { paidUntil: Date.now() + 10 * 24 * H });
  check("Nhắc đúng người, gộp nhiều thiệp vào một thư", chay() === 2 && M.thu.length === 2 && M.thu[0].to === "q@gmail.com" && /2 thiệp/.test(M.thu[0].subject) && /An & Hà/.test(M.thu[0].body) && /Bin & Hà/.test(M.thu[0].body) && M.thu[1].to === "p@gmail.com" && /12 tháng/.test(M.thu[1].subject) && M.thu.every(x => /my\.html#email/.test(x.body)), M.thu);
  check("Chạy lại không gửi lặp", chay() === 0); dat(a, { trialEnd: Date.now() + 30 * H }); check("Được thêm ngày thì nhắc lại cho mốc mới", chay() === 1 && /dùng thử/.test(M.thu[0].subject));
  dat(a, { trialEnd: Date.now() + 10 * H }); check("Tắt nhắc: đọc và đổi được", Q("thuNhac").data.bat === true && Q("thuNhac", { bat: false }).data.bat === false && Q("thuNhac").data.bat === false && P("thuNhac").data.bat === true); check("Tắt nhắc rồi thì không gửi", chay() === 0); Q("thuNhac", { bat: true });
  Q("payReport", { id: a, amount: 99000 }); check("Đang chờ duyệt chuyển khoản thì không nhắc", chay() === 0); dat(b, { trialEnd: Date.now() + 9 * H }); Q("delete", { id: b }); check("Trong thùng rác thì không nhắc", chay() === 0); Q("restoreCard", { id: b });
  dat(b, { trialEnd: Date.now() - H }); check("Đã hết hạn thì không nhắc", chay() === 0); dat(b, { trialEnd: Date.now() + 5 * H }); M.han = 20; check("Chừa lượt gửi cho email báo đơn, hôm sau vẫn nhắc", chay() === 0 && (M.han = 100, chay() === 1));
  const q = tao((x, o) => A(x, o), "Admin"); dat(q, { trialEnd: Date.now() + 5 * H }); check("Không nhắc thiệp của admin", chay() === 0);
}
/* ================= tự báo lỗi ================= */
{
  const g = E.g, A = (a, o) => call(a, Object.assign({ token: "TA" }, o)), L = o => call("loi", Object.assign({ trang: "t.html", ten: "TypeError: x", cho: "assets/engine.js:12", may: "iPhone, Safari 18" }, o)).data, ds = () => A("adErrors").data; A("adErrorXoa");
  check("Nhận lỗi, gộp theo trang và tên", L() && L({ may: "Android, Chrome 140" }) && ds().length === 1 && ds()[0].so === 2 && ds()[0].may.length === 2 && A("adHome").data.loi === 1, ds());
  L({ ten: 'SyntaxError: "Nguyễn Văn An và gia đình thân mến" lỗi tại https://a.vn/t.html?id=bao-my-1a&g=abc an@gmail.com 0979992697' }); const x = ds().find(y => /Syntax/.test(y.ten)); check("Bỏ tên, email, số điện thoại, mã thiệp", x && !/Nguyễn|gmail|0979|bao-my|g=abc/.test(x.ten), x);
  check("Từ chối trang lạ, tên rỗng", !L({ trang: "https://evil.vn/a" }) && !L({ trang: "<b>" }) && !L({ ten: "  " }) && L({ ten: "ô máy lạ", may: "<script>" }) && !JSON.stringify(ds()).includes("<script>"));
  for (let i = 0; i < 20; i++) L({ ten: "lặp" }); check("Một lỗi lặp nhiều chỉ ghi vài dòng", ds().find(y => y.ten === "lặp").so === 5); for (let i = 0; i < 90; i++) L({ ten: "khác " + "abcdefghij"[i % 10] + "klmnopqrs"[i % 9] }); check("Có trần tổng trong 10 phút", g.rows("Errors").length <= 40, g.rows("Errors").length);
  const k = ds().find(y => y.ten === "lặp").k; check("Đánh dấu xử lý xong một lỗi, xoá hết", !A("adErrorXoa", { k }).data.some(y => y.k === k) && ds().length > 1 && A("adErrorXoa").data.length === 0);
  E.moi(); g.append("Errors", { at: Date.now() - 40 * 864e5, trang: "t.html", ten: "cũ" }); g.append("Errors", { at: Date.now(), trang: "t.html", ten: "mới" }); g.donLoi(); check("Tự xoá lỗi quá 30 ngày", ds().length === 1 && ds()[0].ten === "mới"); A("adErrorXoa");
}

/* ================= rà soát: lệnh nào mở cho người chưa đăng nhập ================= */
{
  const CONG = ["login", "card", "seen", "rsvp", "wish", "music", "cauHinh", "tplList", "tplGet", "loi"];
  const ho = Object.keys(E.g.ACTIONS).filter(a => !CONG.includes(a) && call(a, { id: "x", b64: "data:image/png;base64,AA", data: {}, template: "a" }).code !== "AUTH"); check("Ngoài các lệnh dành cho khách mời, mọi lệnh đều đòi đăng nhập", ho.length === 0, ho);
  check("Cấu hình công khai không lộ email hay mã nội bộ", !/@|Sheet|token/i.test(JSON.stringify(call("cauHinh").data)));
}
console.log(`\nKẾT QUẢ BACKEND: ${ok} đạt, ${bad} lỗi`);
process.exit(bad ? 1 : 0);
