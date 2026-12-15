# Kiến trúc hệ thống thiệp – Thiệp Xinh

## 1. Hiện trạng (đã kiểm tra trước khi thay đổi)

Dự án chạy ở `https://thiephong.github.io/thiepxinh/` (repo `thiephong/thiepxinh`). Repo gốc `thiephong.github.io` chứa thiệp riêng `huuchien-thanhnga/`; Claude chưa có quyền ghi vào repo đó và **không đụng tới**.

```
thiepxinh/
├── index.html, editor.html, my.html, t.html, privacy.html, terms.html
├── assets/
│   ├── config.js     cấu hình (API_URL, CLIENT_ID, ngân hàng, thư viện nhạc…)
│   ├── util.js       tiện ích: âm lịch, nén ảnh, slug, toast
│   ├── api.js        gọi Apps Script hoặc chế độ demo (localStorage)
│   ├── engine.js     BỘ MÁY THIỆP: chuẩn hoá dữ liệu, các section dùng chung, CSS gốc, mã chạy trong thiệp
│   ├── app.js / app.css  khung giao diện web (hộp thoại, đăng nhập, thanh toán)
│   └── demo/         12 ảnh mẫu
├── templates/        ngoc-trai.js, nhung-do.js, tulip-trang.js, hien-dai.js
└── backend/Code.gs   Google Apps Script + Google Sheet
```

Những gì đã có sẵn và **giữ nguyên**:
- Dữ liệu tách khỏi giao diện: `TX.norm(data)` chuẩn hoá mọi thiệp (kể cả thiệp kiểu cũ) về một cấu trúc; mọi mẫu đọc cùng cấu trúc đó.
- Thiệp được dựng thành một trang HTML hoàn chỉnh và đặt vào `iframe srcdoc`. Thiệp gửi xác nhận tham dự và lời chúc ra trang ngoài bằng `postMessage`. Nhờ vậy CSS của mẫu này không ảnh hưởng mẫu khác hay giao diện web.
- 4 mẫu cũ chỉ tự vẽ màn hero và màn bìa, còn thân thiệp dùng section chung.

Điểm yếu cần sửa để làm được 3 mẫu mới:
1. Mẫu **không thay được bố cục thân thiệp**: thứ tự section cố định, section viết cứng trong engine. Ba mẫu mới cần bố cục riêng chứ không chỉ khác màu.
2. **Hiệu ứng nằm lẫn** trong `RUNTIME` của engine (hiện dần, hoa rơi, pháo cánh hoa). Không có cách khai báo "mẫu này mở bằng phong bì, nền có tuyết".
3. Mẫu thiếu siêu dữ liệu: phong cách, bảng màu, font, cấu hình hiệu ứng.

## 2. Kiến trúc mới

```
            ┌──────────────── Wedding Data (TX.norm) ────────────────┐
            │ tên, ngày, các buổi tiệc, ảnh, album, lời mời, gia đình,│
            │ RSVP, ngân hàng, nhạc, câu chuyện, lịch trình…          │
            └───────────────────────────┬─────────────────────────────┘
                                        │ cùng một bộ dữ liệu
       ┌────────────────────────────────▼───────────────────────────────┐
       │                  Template Engine (TX, engine.js)                │
       │  TX.add(def) · TX.doc(id, data, opts)                           │
       │  - đọc def.order → thứ tự section                               │
       │  - def.sections[k] ghi đè section chung sec[k]                  │
       │  - def.palette / def.fonts → biến CSS và font                    │
       │  - def.anim → cấu hình truyền cho Animation Engine              │
       └───────────────┬───────────────────────────────┬────────────────┘
                       │ HTML + CSS                     │ window.CARD.anim
       ┌───────────────▼──────────────┐   ┌─────────────▼───────────────┐
       │  Section chung (sec.*)       │   │ Animation Engine (anim.js)   │
       │  + section riêng của mẫu     │   │ TXA.reveal / parallax /      │
       │                              │   │ openers / ambient / gallery  │
       └──────────────────────────────┘   └──────────────────────────────┘
```

### A. Template Engine

Một mẫu là một file `templates/<id>.js` gọi `TX.add({...})`:

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `id` | có | mã duy nhất, dùng trong URL và dữ liệu thiệp |
| `name` | có | tên hiển thị |
| `style` | không | nhóm phong cách: `toi-gian`, `lang-man`, `hien-dai`… |
| `tags` | không | thẻ để lọc trong thư viện |
| `preview` | không | ảnh xem trước; bỏ trống thì thư viện tự dựng thiệp thu nhỏ |
| `palette` | không | bảng màu → biến CSS `--bg --ink --accent …` |
| `fonts` | có | tham số Google Fonts (`family=…`) |
| `order` | không | thứ tự section; bỏ trống dùng thứ tự mặc định |
| `sections` | không | `{ tên: (ctx) => html }` ghi đè section chung |
| `hero`, `cover` | có / không | màn đầu và màn bìa (mở thiệp) |
| `anim` | không | cấu hình hiệu ứng (xem mục B) |
| `css`, `script` | không | CSS riêng; JS riêng chạy trong thiệp |

Quy tắc an toàn:
- Mẫu không có `order`, `sections`, `anim` thì chạy y như trước. Nhờ đó 4 mẫu cũ không cần sửa.
- Section là hàm thuần nhận `ctx = { e, H, d, o, sec, guestLine }` và trả về HTML; không truy cập DOM ngoài. Mọi chuỗi từ dữ liệu đều qua `e()` (escape).
- Section phải tự ẩn khi thiếu dữ liệu và tôn trọng công tắc `d.show.*`. Engine đã kiểm tra trước khi gọi.

### B. Animation Engine (`assets/anim.js`)

Một module độc lập, được nhúng vào trang thiệp giống `RUNTIME`. Mẫu chỉ khai báo, không phải viết lại hiệu ứng.

1. **Hiện dần khi cuộn:** gắn `data-a="fade-up"` lên phần tử. Có các kiểu: `fade`, `fade-up`, `fade-down`, `slide-l`, `slide-r`, `zoom-in`, `zoom-out`, `blur`, `mask-up` (lộ dần bằng clip-path), `draw` (vẽ nét SVG), `chars` (chữ hiện từng ký tự), `words`, `type` (gõ máy). Tuỳ chỉnh bằng `data-d` (độ trễ, ms) và `data-t` (thời lượng). Dùng chung một `IntersectionObserver`.
2. **Parallax:** `data-px="0.25"`, dịch theo tốc độ cuộn bằng `transform: translate3d`, chỉ tính cho phần tử đang nằm trong màn hình, chạy qua một vòng `requestAnimationFrame`.
3. **Màn mở thiệp (opener):** sổ đăng ký `TXA.openers[name](cover, done)`. Có sẵn: `envelope` (phong bì + dấu sáp vỡ + lá thư trồi lên), `gate` (hai cánh cổng hoa mở ra), `film` (đếm ngược phim 3-2-1 rồi cửa chớp mở), `veil` (cách cũ của mẫu Ngọc Trai, giữ để tương thích).
4. **Hiệu ứng nền (ambient):** `TXA.ambient[name]` vẽ trên một canvas chung: `petals`, `snow`, `sparkle`, `dust`. Số hạt tự giảm theo máy.
5. **Gallery:** `strip` (dải cuộn ngang, ảnh giữa phóng to), `polaroid` (ảnh xếp lệch, nghiêng), cùng `3d`, `grid`, `mosaic` đã có. Tất cả dùng chung hộp xem ảnh toàn màn hình.
6. **Chuyển section:** `data-scene` dùng `position: sticky` kèm biến `--p` (tiến độ cuộn từ 0 đến 1) để CSS của mẫu tự làm hiệu ứng phóng to, mờ dần, đổi màu.
7. **Chế độ nhẹ:** `TXA.lite = true` khi người dùng bật giảm chuyển động, khi máy bật tiết kiệm dữ liệu (`saveData`), khi `deviceMemory ≤ 2` hoặc `hardwareConcurrency ≤ 4`. Ở chế độ này: tắt parallax, giảm số hạt còn khoảng một phần ba, giữ các hiệu ứng mờ dần ngắn. Nếu bật giảm chuyển động thì mọi thứ hiện ngay.

**Không dùng GSAP.** Toàn bộ là CSS animation, transition, Web Animations API và canvas 2D. Lý do: thiệp phải tải nhanh trên 4G; mọi hiệu ứng trong danh mục đều làm được không cần thư viện; mongmer cũng không dùng GSAP.

### C. Wedding Data

Giữ nguyên cấu trúc `TX.norm` hiện có, chi tiết ở `docs/how-to-edit-wedding-data.md`. Một thiệp đổi mẫu bất kỳ lúc nào mà không mất dữ liệu, vì không mẫu nào lưu dữ liệu riêng.

### D. Responsive

- Thiết kế ưu tiên điện thoại, khung nội dung tối đa 460px. Trên máy tính, thiệp nằm giữa, hai bên là nền của mẫu (không vẽ khung điện thoại giả).
- Cỡ chữ lớn dùng `clamp()`. Tên dài tự xuống dòng (`overflow-wrap: anywhere` cho tên, `text-wrap: balance` cho tiêu đề).
- Nút bấm cao tối thiểu 44px.
- Ảnh luôn có `object-fit: cover`. Thiếu ảnh thì hiện khung giữ chỗ có hình minh hoạ, không vỡ bố cục.

## 3. Quyết định quan trọng

| Quyết định | Lý do |
|---|---|
| Mở rộng engine hiện có, không viết lại | Thiệp và trình chỉnh sửa đang chạy thật; viết lại sẽ làm mất dữ liệu và chức năng |
| Animation Engine là file riêng nhưng nhúng vào `srcdoc` | Thiệp phải chạy độc lập trong iframe và khi mở link riêng |
| Mẫu mới tự khai báo `order` và `sections` | Đáp ứng yêu cầu "mỗi mẫu có bố cục riêng" mà không ảnh hưởng mẫu cũ |
| Trang trí vẽ bằng SVG trong code | Không dùng ảnh hay tài nguyên của website tham khảo; nhẹ, đổi màu theo bảng màu |
| Không dùng thư viện ngoài | Tải nhanh, không phụ thuộc CDN |
