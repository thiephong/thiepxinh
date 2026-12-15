# Danh mục hiệu ứng

Cột "Nguồn ý tưởng" chỉ ghi kỹ thuật quan sát được ở mongmer (tên keyframes trong CSS của họ). Mã của Thiệp Xinh được viết mới, không sao chép.

## 1. Ghi nhận từ mongmer.com

| Nhóm | Tên trong mã của họ | Kỹ thuật |
|---|---|---|
| Mở phong bì | `opening-envelope-fade-in / rise-up / rise-away`, `envelope-away` | Phong bì trồi lên 34px rồi bay lên −120vh, xoay nhẹ −2° |
| Dấu sáp | `slr-ui-seal-pulse / break / ring` | Dấu sáp phồng 1,18 lần, xoay 15°, sáng lên rồi biến mất trong 0,5 giây; có vòng sóng lan ra |
| Ảnh bìa | `photo-cover-ken-burns`, `door-left/right`, `char-in`, `cta-in`, `mono-in/out` | Ken Burns phóng 1,12 → 1; hai nửa ảnh trượt ra hai bên (−101%); chữ gõ từng ký tự, 0,12 giây mỗi ký tự |
| Photobooth | `photobooth-fade-up`, `strip-jitter` | Dải ảnh rung nhẹ như máy in ảnh |
| Cắt hoá đơn | `mm-receipt-snip / tear / flutter` | Kéo cắt rồi tờ giấy rơi xuống |
| Rồng bay | `dragon-fly-forward` | Hình rồng bay tới trước |
| Nền | `card-snow-effect` | Tuyết: hai lớp background-position chạy vô hạn trong 16 giây |
| Nền | `ambient-rise` | Hạt bay lên −110vh, lắc theo biến `--sway` |
| Nền | `move-forever-*` | Sóng SVG trôi ngang |
| Hạt | `particle-burst` | Hạt nổ toả ra theo `--dx --dy` |
| Album | Swiper | Trượt ảnh |
| Khác | Lottie, `IntersectionObserver`, `requestAnimationFrame` | Hoạt hình vector, hiện dần khi cuộn |

## 2. Hiệu ứng của Thiệp Xinh (Animation Engine)

### 2.1 Hiện dần khi cuộn: `data-a`

| Giá trị | Chuyển động | Dùng cho |
|---|---|---|
| `fade` | mờ → rõ | đoạn văn |
| `fade-up` / `fade-down` | trồi lên / hạ xuống 28px | khối, thẻ |
| `slide-l` / `slide-r` | trượt từ trái / phải 40px | ảnh lệch, profile |
| `zoom-in` / `zoom-out` | 0,9 → 1 / 1,08 → 1 | ảnh |
| `blur` | nhoè 12px → rõ | tiêu đề lớn |
| `mask-up` | lộ dần từ dưới lên bằng clip-path | ảnh, chữ khổng lồ |
| `draw` | vẽ dần nét SVG (stroke-dashoffset) | đường kẻ, hoạ tiết |
| `chars` | từng ký tự trồi lên, cách nhau 35ms | tên, tiêu đề |
| `words` | từng chữ hiện, cách nhau 80ms | câu dài |
| `type` | gõ máy, có con trỏ nhấp nháy | lời dẫn |

Tham số: `data-d` (độ trễ, ms), `data-t` (thời lượng, ms). Phần tử nằm sẵn trong màn hình khi mở thiệp sẽ hiện ngay, không chờ cuộn.

### 2.2 Parallax: `data-px="0.2"`
Dịch `translateY = (tâm phần tử − tâm màn hình) × hệ số`. Hệ số âm thì chạy ngược chiều. Tắt ở chế độ nhẹ.

### 2.3 Màn mở thiệp: `anim.open`

| Tên | Mô tả | Mẫu dùng |
|---|---|---|
| `envelope` | Phong bì giấy, nắp tam giác, dấu sáp có chữ cái đầu. Chạm dấu sáp → dấu phồng lên rồi vỡ → nắp lật lên (rotateX) → lá thư trồi lên → cả phong bì trượt xuống, thư mở rộng thành thiệp | Thư Tay |
| `gate` | Hai cánh cổng phủ hoa SVG. Chạm → hai cánh xoay quanh bản lề (rotateY ±105°) → hoa rơi | Vườn Xuân |
| `film` | Màn đen có vạch phim. Chạm → đếm ngược 3-2-1 kiểu phim cũ, có kim quét tròn → chớp trắng → hai nửa cửa chớp trượt lên xuống | Thước Phim |
| `veil` | Lớp voan kéo lên (mẫu Ngọc Trai, giữ tương thích) | Ngọc Trai |

Mọi kiểu mở đều: khoá cuộn khi chưa mở, có nút mở rõ ràng, phát nhạc nếu có, bắn pháo cánh hoa (trừ chế độ nhẹ), ở chế độ giảm chuyển động thì chỉ mờ đi trong 0,2 giây.

### 2.4 Hiệu ứng nền: `anim.ambient`

| Tên | Mô tả | Số hạt (thường / nhẹ) |
|---|---|---|
| `petals` | Cánh hoa rơi, lắc ngang | 22 / 8 |
| `snow` | Bông tuyết tròn mờ, rơi chậm | 40 / 14 |
| `sparkle` | Đốm sáng lấp lánh tại chỗ | 18 / 6 |
| `dust` | Hạt bụi sáng bay lên (kiểu ánh đèn phim) | 26 / 8 |

Canvas cố định, `pointer-events: none`, tự dừng khi tab bị ẩn.

### 2.5 Gallery: `d.gallery` hoặc `anim.gallery`

| Tên | Mô tả |
|---|---|
| `3d` | Lướt ngang, ảnh hai bên xoay 3D (có sẵn) |
| `grid` / `mosaic` | Lưới hai cột / ghép so le (có sẵn) |
| `strip` | Dải phim cuộn ngang, scroll-snap; ảnh ở giữa phóng to và rõ nét, ảnh hai bên thu nhỏ, mờ đi |
| `polaroid` | Ảnh viền trắng xếp lệch, mỗi ảnh nghiêng ±4°; vào màn hình thì "rơi" xuống chỗ |

Chọn trong trình chỉnh sửa (`d.gallery`). Nếu chưa chọn thì dùng gallery mặc định của mẫu.

### 2.6 Chuyển section: `data-scene`
Section cao 160–200vh, nội dung bên trong `position: sticky`. Engine cập nhật biến `--p` từ 0 đến 1 theo tiến độ cuộn để CSS tạo hiệu ứng (phóng ảnh, chữ chạy ngang, đổi nền). Ở chế độ nhẹ, `--p` giữ bằng 1.

### 2.7 Vi tương tác
- Bấm nút: nút lún 2px (`:active`).
- Gửi xác nhận tham dự thành công: tim nảy, có pháo nhỏ.
- Hộp quà: nắp bật, pháo giấy (có sẵn).
- Lịch: ngày cưới có tim đập (có sẵn).
- Nhạc: đĩa xoay, cột sóng nhạc (có sẵn).
