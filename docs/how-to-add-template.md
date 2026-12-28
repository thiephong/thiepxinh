# Cách thêm một mẫu thiệp mới

Mỗi mẫu là một file JavaScript độc lập trong `templates/`. Thêm mẫu mới không phải sửa mẫu cũ hay bộ máy thiệp.

## 1. Tạo file

`templates/ten-mau.js`. Nên chép một mẫu mới làm khung (`thu-tay.js` gọn nhất), rồi đổi theo bảng dưới.

```js
(function () {
  TX.add({
    id: "ten-mau",                  // duy nhất, chữ thường, gạch nối; KHÔNG đổi sau khi đã có thiệp dùng
    name: "Tên hiển thị",
    desc: "Một câu mô tả cho thư viện mẫu.",
    tags: ["Tối giản", "Có ảnh"],    // dùng cho bộ lọc ở trang chủ
    style: "toi-gian", color: "Kem", badge: "Mới",
    fonts: "family=Lora:ital@0;1&family=Be+Vietnam+Pro:wght@300;500",  // chỉ dùng font có bộ chữ tiếng Việt
    palette: { bg: "#fff", ink: "#222", accent: "#a33", /* … xem danh sách biến bên dưới */ },
    anim: { open: "envelope", ambient: "petals", gallery: "grid", burst: true },  // bỏ trống nếu không cần
    order: ["hero", "note", "info", "couple", "story", "party", "venue", "album", "timeline", "dress", "rsvp", "wishes", "gift", "thanks"],
    css: `/* CSS riêng của mẫu */`,
    cover: ctx => `<div class="cover" id="cover">… <button id="open">Mở thiệp</button></div>`,
    hero: ctx => `<section class="hero">…</section>`,
    sections: { /* section riêng, xem mục 3 */ }
  });
})();
```

## 2. Gắn vào các trang

Không phải thêm thẻ script vào trang nào. Mã của mẫu chỉ được tải khi có người xem mẫu đó. Sau khi viết xong, chạy:

```
python3 tools/chup-anh-bia.py ten-mau
python3 tools/tao-danh-muc.py --anh
```

Lệnh thứ hai cập nhật `assets/danh-muc.js`, `mau/ten-mau.html`, ảnh chia sẻ và `sitemap.xml`. Màu mới chưa có nhóm thì khai báo thêm ở `NHOM` trong tệp công cụ. Chạy lại mỗi khi sửa một tệp trong `templates/`.

## 3. Section

`order` liệt kê section theo thứ tự hiển thị. Mỗi tên dùng section riêng trong `sections` nếu có, không thì dùng section chung của engine.

| Tên | Nội dung | Tự ẩn khi |
|---|---|---|
| `hero` | màn đầu (luôn lấy từ `hero`) | — |
| `note` | lời dẫn dưới ảnh đầu thiệp | tắt hoặc trống |
| `info` | gia đình hai bên, lời báo tin, tên | — |
| `couple` | ảnh đôi | tắt |
| `story` | chuyện tình yêu | tắt hoặc không có mốc |
| `party` | Save the date: ngày, lịch, nút thêm vào lịch, nút xác nhận | tắt |
| `venue` | các buổi tiệc và bản đồ | tắt |
| `album` | thư viện ảnh | tắt |
| `timeline` | lịch trình | tắt hoặc trống |
| `dress` | dress code | tắt hoặc không có màu |
| `rsvp` | form xác nhận hiện sẵn (chỉ khi chọn kiểu "Hiện trực tiếp") | khác kiểu |
| `wishes` | sổ lưu bút | tắt |
| `gift` | hộp mừng cưới | tắt hoặc chưa có tài khoản |
| `thanks` | lời cảm ơn, ảnh chân thiệp | tắt |

Engine đã kiểm tra công tắc Hiện/Ẩn trước khi gọi, nên section riêng không cần tự kiểm tra lại.

Section riêng là hàm nhận `ctx` và trả về chuỗi HTML:

```js
sections: {
  story: ({ e, H, d, o, sec }) => `<section class="sec"><h2>Chuyện tình</h2>${d.story.map(s => `<p>${e(s.title)}</p>`).join("")}</section>`
}
```

- `e(text)`: escape. **Bắt buộc** với mọi chuỗi lấy từ dữ liệu.
- `H`: tiện ích: `H.ph(src, nhãn)` (ảnh có khung giữ chỗ khi thiếu ảnh), `H.names(d)` (thứ tự tên theo lựa chọn), `H.t(d, "18:00")` (giờ theo định dạng đã chọn), `H.dm(date)`, `H.dateBox(date)`, `H.count()` (đồng hồ đếm ngược), `H.embed(event, o)` và `H.mapHref(event)` (bản đồ), `H.MAP` (bản đồ minh hoạ), `H.icons` (biểu tượng lịch trình), `H.vietqr(bank)`, `H.heart()`.
- `d`: dữ liệu thiệp đã chuẩn hoá (xem `how-to-edit-wedding-data.md`).
- `o`: tuỳ chọn hiển thị (`o.mode` là `live`, `preview` hoặc `thumb`; `o.demoPhotos` là ảnh mẫu khi xem thử).
- `sec`: section chung. Muốn giữ chức năng nhưng đổi tiêu đề thì gọi `sec.album(d, o)` rồi thay thẻ `<h2>`, như hàm `W()` trong các mẫu có sẵn.

## 4. ID bắt buộc giữ nguyên

Mã chạy trong thiệp tìm các phần tử theo ID. Section riêng muốn có chức năng thì phải dùng đúng ID:

| Chức năng | Phần tử |
|---|---|
| Lịch tháng | `<div class="grid" id="grid">` |
| Nút thêm vào lịch Google | `<a id="gcal">` |
| Đếm ngược | `#cdD #cdH #cdM #cdS`, dùng sẵn `H.count()` |
| Mở form xác nhận / lời chúc | `<button data-open="rsvp">` / `data-open="wishM"` |
| Màn bìa | `<div class="cover" id="cover">` chứa `<button id="open">` |
| Lịch trình có vạch chạy | `#tl` và `#tlFill` (section chung) |
| Lưu bút chạy chữ | `#roll` (section chung) |
| Hộp quà | `#giftBtn` (section chung) |

## 5. Biến màu (palette)

`outer bg bg2 ink soft accent accent-ink gold gold2 hl block block-ink line line2 ph1 ph2 radius map0 serif sans script display petals confetti`. Màn mở phong bì dùng thêm `env env2 env3 paper seal seal2`.

`block` và `block-ink` là màu khối nổi bật mà section chung dùng (sổ lưu bút, thông tin lễ cưới). `petals` và `confetti` là danh sách màu, phân cách bằng dấu phẩy.

## 6. Kiểm tra trước khi đưa lên
1. Mở `t.html?demo=ten-mau` ở bề ngang 390px và 1280px.
2. Mở bằng link có tên khách, bấm mở thiệp, cuộn hết thiệp, bấm các nút.
3. Thử dữ liệu thiếu: không ảnh, một buổi tiệc, không chuyện tình, không tài khoản, tên rất dài. Bố cục không được vỡ.
4. Bật giảm chuyển động trong hệ điều hành: thiệp phải hiện đầy đủ, mở được ngay.
5. Không có lỗi trong Console.

Có thể chạy kịch bản kiểm thử hồi quy trong `docs/how-to-add-animation.md` (mục Kiểm thử) cho cả thư viện.

## Dùng Asset Library (từ 12/2026)

`assets/lib.js` cung cấp `window.TXL` (trong hàm của mẫu nhận qua `ctx.A`). Chèn `${TXL.css}` vào đầu `css` của mẫu để có sẵn kiểu cho băng keo, tem, polaroid, chữ ánh kim.

| Hàm | Dùng cho |
|---|---|
| `A.paper({tone, grain, tint, fibers, vignette})` | nền giấy có vân (giá trị `background`) |
| `A.seal({text, c1, c2, size, seed})` | dấu sáp chữ lồng |
| `A.tape({c, pat, w, h, rot})`, `A.tapePat.stripe/dot/grid` | băng keo washi |
| lớp `.tx-stamp`, `.tx-pola`, `.tx-foil` | tem răng cưa, khung polaroid, chữ ánh kim |
| `A.pearls({W,Hh,x0,y0,x1,y1,sag,r})`, `A.pearl(r)` | chuỗi ngọc rủ, viên ngọc |
| `A.spray({kinds, colors, seed})` | bó hoa khô line-art (pampas, baby, leaf, sprig, rose) |
| `A.xi()`, `A.cloud()`, `A.lantern()`, `A.cornerFret()` | chữ Hỷ, mây tường vân, đèn lồng, hoa văn góc |
| `A.decoFrame()`, `A.diamondRule()` | khung vòm art-deco, đường kẻ thoi |
| `A.twine()`, `A.bow()` | dây gai, nơ |
| `A.img(key, fallback)` | dùng ảnh thật nếu đã khai báo trong `window.TXL_MANIFEST` |

Ví dụ đầy đủ: `templates/ky-niem.js`, `templates/nga-kim.js`, `templates/cuon-hy.js`.

## Biến thể màu (VARIANTS)

Một thiết kế có thể sinh nhiều mẫu chỉ khác bảng màu. Trong file mẫu: khai báo `BASE` (bảng màu gốc), `VARIANTS = [{ id, name, color, pal: {...ghi đè màu}, x: {...màu phụ không phải biến CSS} }]`, bọc `TX.add` trong `build(v)` rồi `VARIANTS.forEach(build)`. Xem `templates/ky-niem.js`.

## Hạng mẫu
Mẫu mới mặc định là Tiêu chuẩn. Muốn xếp Cao cấp, thêm mã mẫu vào `PREMIUM` ở cả `assets/config.js` và `backend/Code.gs`, rồi triển khai lại Apps Script.

## Ảnh bìa cho trang chủ (bắt buộc)

Trang chủ hiện ảnh chụp sẵn trong `assets/thumb/`, không chạy thiệp thật, vì nhiều thiệp chạy cùng lúc làm Safari trên iPhone sập trang.
Thêm mẫu mới hoặc sửa phần bìa thì chạy `python3 tools/chup-anh-bia.py <id>` rồi tăng `THUMB_V` trong `assets/app.js` và `?v=` của `app.js`.

## Xếp loại để lọc
Thêm một dòng cho mẫu vào `tools/xep-loai-mau.txt` (phong cách, bố cục, mùa) rồi chạy lại `tools/tao-danh-muc.py`. Quên thì công cụ sẽ nhắc.

## Màu và phông khách tự đổi
Màu nhấn lấy từ `accent` trong bảng màu của mẫu. Chạy `tools/do-phong.py` để ghi bề rộng phông của tên, rồi `python3 tests/kieu_test.py --phong chi=<id>` để chắc tên không tràn khung.
