# Lavender (ViVu Studio) — Phân tích bố cục

**Nguồn quan sát**
- Trang: `https://thiepcuoi.vivustudio.com/thiepcuoi-preview?templateSlug=lavebder&variant=base`. Slug thật đúng là `lavebder`.
- Ngày: 23/12/2026.
- Trình duyệt: trình duyệt tích hợp trong ứng dụng Claude.
- Khung xem: điện thoại 375×812.

**Cách đo:** đọc DOM và CSS đã tính, kết hợp ảnh chụp từng đoạn khi cuộn. Ảnh chụp đối chiếu chỉ lưu nội bộ, không đưa lên repo.

## 1. Kiến trúc

- **Canvas tự do:** 65 lớp định vị tuyệt đối, khổ 375px, cao 5 042px.
- **Không có màn mở:** sau màn tải của nền tảng, thiệp hiện thẳng phần bìa. Đã kiểm tra: không có lớp phủ cố định, không có video.
- **Nền:** một ảnh gradient tím lavender pha hồng phủ toàn trang (lớp 0, cover).
  - Trên đó là lớp nhiễu hạt giấy (SVG `feTurbulence`, opacity 0,1) phủ toàn trang.
  - Một số lớp hoa phóng to, mờ (opacity 0,2–0,3; có lớp `blur(5.4px)`) tạo chiều sâu.
- **Thẻ kính:**
  - `backdrop-filter: blur(3.1px)`.
  - Nền `rgba(248,244,236,.09–.33)`.
  - Bo góc 17px.
  - Bóng `0 2.8px 6.25px rgba(0,0,0,.1)`.
- **Lớp nổi cố định** (giống mẫu Lan Ngọc, đều thuộc nền tảng):
  - Đĩa nhạc ở góc trên phải.
  - 3 nút tròn bên phải: tim, lời chúc, chia sẻ.

## 2. Thứ tự phần (y theo khổ 375)

| # | Phần | y | Thành phần |
|---|---|---|---|
| 1 | Bìa | 0–1 110 | Tử đằng rủ ở góc trái trên (nhiều lớp chồng, có lớp mờ); 2 cành tử đằng ngang ở mép trên; câu nghiêng góc phải; hoạ tiết tim; thẻ kính lớn (25, 181, 325×498) chứa lời mời và tên; ảnh cưới bán thân có mặt nạ tan mép, đè lên đáy thẻ (32, 614, 343×513); cụm hoa tím góc phải dưới |
| 2 | Báo tin + gia đình | 1 109–1 520 | "Hai trái tim / Một hành trình" (chữ tay); hoạ tiết; "TRÂN TRỌNG BÁO TIN LỄ THÀNH HÔN CỦA CHÚNG TÔI"; hai thẻ kính 170×171: Chú rể / Cô dâu, tên, cha mẹ, địa chỉ |
| 3 | Thời gian + lịch | 1 530–2 042 | Thẻ kính lớn 349×512: "THỜI GIAN TỔ CHỨC", thứ ngày, hai cột Đón khách / Lễ thành hôn có vạch dọc ở giữa, hoạ tiết cuộn, lịch tháng có tim gradient ở ngày cưới |
| 4 | Ảnh | 2 063–2 900 | "Những khoảnh khắc của chúng tôi" (chữ tay); hai ảnh 170×251 bo vòm mép lượn; carousel coverflow lớn (cao 402, ảnh giữa rộng 62%); "Cùng nhau mãi mãi" + hoạ tiết tim |
| 5 | Địa điểm | 2 946–3 305 | "Hẹn gặp bạn tại ngày vui của chúng tôi" (chữ tay); thẻ kính 349×262: "ĐỊA ĐIỂM TỔ CHỨC", ghim bản đồ tím, tên và địa chỉ, bản đồ Google; cụm hoa tím ở góc phải |
| 6 | Xác nhận tham dự | 3 398–3 778 | Câu Hurricane 25,6px; thẻ kính có khung viền gạch đứt `1.9px dashed #5c3666` bo 11px: cột trái "Xác nhận tham dự", cột phải hai nút, ô họ tên, nút "Gửi xác nhận"; bó lavender góc trái |
| 7 | Mừng cưới | 3 932–4 400 | Thẻ kính 349×262 chứa **phong bì lavender** có dấu sáp hồng; đoạn chữ Hurricane 16,8px |
| 8 | Cảm ơn | 4 248–5 042 | Ảnh cưới toàn thân cỡ lớn, mặt nạ tan mép, trên nền tử đằng mờ; hàng lavender ở đáy; đoạn cảm ơn Playfair 11,5px đặt trên phần váy |

## 3. Số đo chi tiết

### Bìa

- **Câu nghiêng góc phải** (222, 73, 134×108): "Tình yêu / là hành trình đẹp nhất / mà chúng ta cùng đi...". Font Lora 12px nghiêng, màu `#5c3666`.
- **Hoạ tiết tim** (222, 153, 125×21): vạch và tim, tô màu `#5a3765` qua mask.
- **Thẻ kính** (25, 181, 325×498), chứa:
  - "TRÂN TRỌNG KÍNH MỜI": Playfair 20px, đặt tại (61, 186).
  - Ô kính nhỏ (68, 235, 239×42): bo 10px, blur 4px, nền `rgba(248,244,236,.33)`.
  - "QUÝ KHÁCH": Playfair 17px, nằm trong ô kính nhỏ.
  - "Đến chung vui cùng chúng tôi / trong ngày trọng đại": Lora 11,7px đậm 700.
  - Tên chú rể: Playfair 40,5px, viết hoa.
  - "&": Tangerine 46,6px.
  - Tên cô dâu: Playfair 41,3px.
  - Ngày "08.08.2028": Lora 22,5px.
  - Câu trích nghiêng: Lora 10,8px, đặt tại (56, 562).
- **Ảnh cưới** (32, 614, 343×513): có `mask-image`, tan dần ở mép trái và mép dưới.

### Gia đình

- **Tiêu đề chữ tay** "Hai trái tim / Một hành trình": Allura 38,6px.
- **Dòng báo tin:** Libre Bodoni 10,4px.
- **Thẻ** (8, 1 334) và (196, 1 334), cỡ 170×171, chứa:
  - Nhãn "Chú rể" / "Cô dâu": Playfair 16,3px / 14,8px.
  - Tên: Playfair 17,4px.
  - Khối "Con trai của / ÔNG: … / BÀ: … / _____ / địa chỉ": Playfair 10,7px, căn giữa.

### Thời gian

- **Tiêu đề:** "THỜI GIAN TỔ CHỨC" Playfair 13px, màu `#333`.
- **Thứ ngày:** "THỨ BA, 08 THÁNG 08 NĂM 2028" Lora 14,3px đậm 700.
- **Hai cột giờ:**
  - Nhãn "ĐÓN KHÁCH" / "LỄ THÀNH HÔN": Playfair 13px.
  - Giờ "17:00" / "18:00": Lora 17,4px đậm 700.
  - Vạch dọc ở giữa: 69×8, xoay 90°.
- **Hoạ tiết cuộn:** 125×14.
- **Lịch** (35, 1 731, 302×307):
  - Tiêu đề "Tháng 12.2026": 21px đậm, màu trắng.
  - Ngày cưới đánh dấu bằng trái tim gradient hồng–tím.

### Ảnh

- **Hai ảnh** 170×251 tại (8, 2 134) và (192, 2 134): mép trên bo vòm, mép dưới lượn sóng nhẹ, viền trắng mờ.
- **Coverflow** (−25, 2 440, 425×402): 15 thẻ, thẻ giữa rộng 62%, tự chạy, cơ chế giống Lan Ngọc.
- **Chữ tay** "Cùng nhau mãi mãi": Allura 22px.

### Địa điểm

- **Chữ tay** "Hẹn gặp bạn tại / ngày vui của chúng tôi": Allura 24,3px.
- **Thẻ:**
  - Tiêu đề "ĐỊA ĐIỂM TỔ CHỨC": Playfair 15,3px đậm 700, màu `#333`.
  - Ghim bản đồ tím.
  - Tên và địa chỉ: Playfair 15,3px, căn trái.
  - Bản đồ nhúng chiếm nửa dưới thẻ.

### Xác nhận tham dự

- **Câu Hurricane** 25,6px: "Ngày vui sẽ ý nghĩa hơn khi có bạn ở đó. Hãy xác nhận tham dự cùng chúng mình nhé!"
- **Form** trong khung viền gạch đứt.

### Mừng cưới

- **Phong bì** lavender, có hoạ tiết cành lavender ở các góc nắp và dấu sáp hồng.
- **Khi bấm** (đã thử):
  - Nắp lật mở, `rotateX` khoảng 110°, 0,65s, cubic-bezier(0,.55,.45,1).
  - Ảnh cưới, thẻ QR ngân hàng và nhành lavender trượt lên khỏi phong bì, 0,55–0,6s.
  - Hiện nút "Xem ảnh bên trong".
- **Đoạn chữ:** Hurricane 16,8px, 4 dòng.

### Cảm ơn

- **Ảnh** rộng 630, toàn thân, tan mép.
- **Đoạn chữ:** "Cảm ơn bạn vì đã là một phần…", Playfair 11,5px, đặt tại (141, 4 790).

## 4. Màu

| Vai trò | Mã |
|---|---|
| Chữ chính (tím mận) | `#5c3666` / `#5a3765` |
| Tiêu đề phụ | `#333333` |
| Nền | gradient lavender `#e9dcef` → hồng `#f0dde6` (ảnh) |
| Kính | `rgba(248,244,236,.09–.33)` |

## 5. Hiệu ứng

- **Không có** hiệu ứng xuất hiện khi cuộn. Đã kiểm tra trước và sau khi cuộn: chỉ có `tc-music-spin` (4s, tuyến tính).
- **Coverflow:** tự chạy khoảng 3s, chuyển 0,5s cubic-bezier(.25,.46,.45,.94).
- **Phong bì mừng cưới:** xem mục 3.
- **Các nút nổi** (tim, lời chúc, chia sẻ): giống mẫu Lan Ngọc.

## 6. Chưa quan sát

- Nút "Xem ảnh bên trong" sau khi mở phong bì: chưa bấm.
- Gửi xác nhận tham dự, gửi lời chúc, chia sẻ: không gửi.
