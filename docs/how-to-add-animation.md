# Cách dùng và thêm hiệu ứng

Mọi hiệu ứng nằm trong `assets/anim.js`. File này chỉ được nhúng vào thiệp khi mẫu có khai báo `anim`.

## 1. Dùng hiệu ứng có sẵn trong mẫu

**Hiện dần khi cuộn:** gắn `data-a` lên phần tử.

```html
<h2 data-a="blur">Lời mời</h2>
<p data-a="words" data-d="200">Câu này hiện từng chữ, trễ 200ms</p>
<div data-a="mask-up" data-t="1400">…ảnh lộ dần từ dưới lên…</div>
```

Các giá trị: `fade fade-up fade-down slide-l slide-r zoom-in zoom-out blur mask-up draw chars words type fall`. `data-d` là độ trễ (ms), `data-t` là thời lượng (ms). `draw` dùng cho SVG có `stroke`. `chars`, `words` và `type` dùng cho phần tử chỉ chứa chữ.

**Parallax:** `data-px="0.2"`. Phần tử dịch theo cuộn, tính theo vị trí của phần tử cha. Không đặt `data-px` và `data-a` trên cùng một phần tử, vì cả hai đều dùng `transform`: hãy bọc thêm một lớp.

**Section dính khi cuộn:** đặt `data-scene` lên section cao hơn màn hình (ví dụ `height:190vh`), bên trong có phần tử `position:sticky`. Engine cập nhật biến `--p` từ 0 đến 1, CSS của mẫu tự dùng, ví dụ `transform: scale(calc(.7 + var(--p) * .4))`. Ở chế độ nhẹ, `--p` luôn bằng 1.

**Thanh tiến độ:** `<i data-progress></i>`, tô màu bằng CSS.

**Cấu hình trong `TX.add`:**

```js
anim: {
  open: "envelope",   // envelope | gate | film; bỏ trống thì dùng màn bìa kiểu cũ
  ambient: "petals",  // petals | snow | sparkle | dust | ""
  gallery: "strip",   // album mặc định của mẫu khi người dùng chọn "Theo mẫu"
  burst: true         // pháo cánh hoa khi mở thiệp
}
```

Màn bìa phải có cấu trúc đúng với kiểu mở (xem `cover` trong các mẫu):
- `envelope`: `.env-wrap > .env-back, .env-letter, .env-front, .env-flap, button.seal#open`
- `gate`: `.gate > .gate-l, .gate-r`, cùng một `button#open` ở ngoài
- `film`: `.shut.t, .shut.b, .film-count > svg (circle.sweep) + b, .film-flash`, cùng `button#open`

## 2. Thêm hiệu ứng mới

### Kiểu hiện dần mới
Trong chuỗi `css` của `anim.js`, thêm trạng thái ban đầu:

```css
.a-pre[data-a=spin]{opacity:0;transform:rotate(-8deg) scale(.9)}
```

Trạng thái cuối là trạng thái bình thường của phần tử. Transition dùng chung đã có sẵn.

### Kiểu mở thiệp mới
Trong hàm `js` của `anim.js`:

```js
TXA.openers.curtain = async (cover, done) => {
  if (RM) { await fadeOut(cover); return done(); }   // luôn có nhánh cho giảm chuyển động
  cover.classList.add("curtain-go");                  // CSS lo chuyển động
  await wait(1200);
  await fadeOut(cover);
  done();                                             // BẮT BUỘC gọi: mở khoá cuộn, phát pháo, khởi động hiệu ứng
};
```

CSS dùng chung cho kiểu mở đặt trong chuỗi `css` của `anim.js`. Màu lấy từ biến của mẫu.

### Hiệu ứng nền mới
Thêm một nhánh trong `ambientRun`: số hạt cho chế độ thường và chế độ nhẹ vào bảng `N`, cách tạo hạt vào `mk`, cách vẽ vào vòng `f`.

## 3. Quy tắc hiệu năng
- Chỉ animate `transform`, `opacity`, `filter` và `clip-path`. Không animate `width`, `top` hay `margin`.
- Không chạy hiệu ứng thường trực khi tab ẩn (ambient đã tự dừng).
- Chế độ nhẹ (`TXA.lite`) bật khi: người dùng bật giảm chuyển động, máy bật tiết kiệm dữ liệu, máy có ≤ 2GB RAM hoặc ≤ 4 nhân. Hiệu ứng mới phải tự giảm trong chế độ này.
- Giảm chuyển động (`TXA.rm`): mọi nội dung hiện ngay, kiểu mở chỉ còn mờ dần.

## 4. Kiểm thử
Chạy máy chủ tĩnh trong thư mục dự án (`python3 -m http.server 8801`) rồi chạy kịch bản Playwright kiểm tra cả thư viện. Kịch bản dựng từng mẫu với dữ liệu mẫu, dữ liệu kiểu cũ và dữ liệu thiếu; bấm mở; cuộn hết thiệp; rồi kiểm tra: không lỗi JavaScript, không còn phần tử bị ẩn (`.a-pre`), không tràn ngang, đã mở khoá cuộn. Lặp lại với `reduced_motion="reduce"`.

Lần kiểm thử ngày 15/12/2026: 7 mẫu × 3 bộ dữ liệu × 2 chế độ chuyển động, tất cả đạt.

## Bổ sung 12/2026

- Kiểu hiện mới: `data-a="drop"` (rơi đặt xuống, giữ góc `--r`), `"pin"` (dán vào), `"flip"`, `"roll"`, `"fly"` (bay từ `--fx/--fy`).
- `data-stagger="120"` trên khối cha: các con có `data-a` tự lệch thời gian.
- `data-sway` (lắc, gốc xoay `--so`, biên độ `--sa`) và `data-bob` (nhún) chạy liên tục, tự lệch nhịp ngẫu nhiên.
- Màn mở mới: `book` (sổ kraft: `.bk/.bk-cover/.bk-page` + `TXL.twine()`), `flipcard` (`.fc/.fc-in/.fc-f/.fc-b`), `scroll` (`.sc/.sc-silk/.sc-rod.t/.sc-rod.b/.sc-tie`, nét trong `.sc-draw` tự vẽ).
- Hiệu ứng nền mới: `rise` (bay lên), `fall` (rơi chậm thưa).
