# Lan Ngọc (ViVu Studio) — Phân tích bố cục

Nguồn quan sát: `https://thiepcuoi.vivustudio.com/thiepcuoi-preview?templateSlug=lan-ngoc&variant=base`. Ngày quan sát: 22/12/2026.

Trình duyệt: trình duyệt tích hợp trong ứng dụng Claude, vì Claude in Chrome không kết nối được. Người dùng đã đồng ý dùng trình duyệt này.

Khung xem: điện thoại 375×812 (giả lập Android) và desktop 813×906.

Cách đo: đọc DOM và CSS đã tính (`getComputedStyle`), kết hợp ảnh chụp từng màn.

Ảnh chụp đối chiếu chỉ lưu nội bộ để so sánh, KHÔNG đưa lên repo công khai vì đó là thiết kế và ảnh của bên khác.

## 1. Kiến trúc trang

- Toàn bộ thiệp là **một canvas tự do**: khoảng 89 lớp (layer) định vị tuyệt đối, khổ thiết kế rộng 375px, cao 5 479px. Mỗi lớp là ảnh, chữ hoặc widget (lịch, bản đồ, RSVP, carousel, hộp quà).
- Nền trang là một lớp màu `#ebe3db` (be hồng) phủ toàn chiều cao (z-index 2). Trên đó là các lớp hoa/texture mờ (opacity 0,15–0,4) để tạo chiều sâu.
- Desktop: thiệp nằm giữa, rộng bằng khổ điện thoại; hai bên là nền mờ (blur) của chính thiệp.
- Lớp nổi cố định:
  - Đĩa nhạc ở góc phải trên (44px, nền đen, nhãn vàng).
  - Cột 3 nút tròn 52px ở mép phải, khoảng y = 552 / 616 / 680 trên màn 812: thả tim, lời chúc (có số đếm), chia sẻ.
  - Chân trang "NỀN TẢNG THIỆP CƯỚI CỦA VIVU STUDIO" (nhãn của nền tảng, mẫu mới không dùng).
- Thiệp tự cuộn chậm khoảng 60px/giây sau khi mở.

## 2. Thứ tự các phần (toạ độ y theo khổ 375)

| # | Phần | y (px) | Thành phần chính |
|---|---|---|---|
| 0 | Màn mở (toàn màn hình) | — | Nền lụa ngà; hoa lan hồng/trắng ở góc trên trái, giữa phải, dưới; dây vàng mảnh xâu ngọc trai; phong bì ngà ở giữa có khuy ngọc. Nút **MỞ THIỆP** dạng viên thuốc, dòng gợi ý "Chạm để mở lời mời" |
| 1 | Bìa chính (hero) | 0–1 100 | Khẩu hiệu 2 góc trên; ảnh cưới trong mặt nạ lượn sóng; khung kính-ngọc lượn sóng phủ lên; cụm lan bên trái; ngọc lớn bên phải; tấm kính lượn sóng chứa lời mời, tên, ngày |
| 2 | Gia đình | 1 073–1 520 | Hoạ tiết tim; tiêu đề "HÀNH TRÌNH CỦA CHÚNG TÔI"; câu chữ tay; 2 thẻ kính mờ Nhà trai / Nhà gái; ảnh tròn ở giữa (lơ lửng) |
| 3 | Thời gian | 1 613–2 040 | Tấm vòm (arch) 252×428 chứa giờ, thứ ngày, âm lịch, lịch tháng; cột chữ dọc bên phải kèm vạch dọc |
| 4 | Cắt ghép ảnh | 1 765–2 730 | Dải lụa lượn sóng; ảnh mặt nạ hữu cơ (sóng, oval, chữ nhật bo sóng); lan trắng; câu "VÀ CÒN NHIỀU HƠN THẾ NỮA..." |
| 5 | Carousel coverflow | 2 557 (cao 272) | 10 ảnh; ảnh giữa rộng 40%; ảnh hai bên thu nhỏ, mờ dần; tự chạy |
| 6 | Lưới 4 ảnh | 2 935–3 372 | 4 ảnh 168×218, góc bo hữu cơ; nhành lan hồng |
| 7 | Địa điểm | 3 436–3 880 | Chữ dọc "NƠI / TÌNH YÊU / BẮT ĐẦU / CHƯƠNG MỚI"; dải ảnh sảnh tiệc mặt nạ sóng; thẻ kính tên + địa chỉ + bản đồ Google nhúng; câu chữ tay bên phải |
| 8 | Xác nhận tham dự | 3 943–4 264 | Câu chữ tay; thẻ trắng mờ: tiêu đề, ô họ tên, 2 nút Có tham dự / Không thể, nút Gửi xác nhận |
| 9 | Hộp mừng cưới | 4 318–4 700 | Câu mời bên trái (cột hẹp); hộp quà satin hồng có dấu sáp vàng và nơ ngọc; lan trắng xung quanh; nút "HỘP MỪNG CƯỚI · BẤM ĐỂ MỞ" |
| 10 | Cảm ơn | 4 927–5 479 | "CẢM ƠN" và dòng phụ bên trái; ảnh vòm bên phải; dải kính lượn sóng ở đáy chứa câu chữ tay, hoạ tiết tim, "HẸN GẶP BẠN / TRONG NGÀY ĐẶC BIỆT" |

## 3. Chi tiết từng phần

### 0. Màn mở

- **Nền:** ảnh poster phủ kín (cover), gồm lụa satin ngà có nếp gợn, hoa lan, ngọc và phong bì. Màu nền dự phòng `#f5f0ea`.
- **Phong bì:**
  - Rộng 100%, nằm khoảng 33–67% chiều cao màn.
  - Có đường viền vàng mảnh ở mép nắp.
  - Khuy ngọc trai đường kính khoảng 32px nằm ở giao điểm nắp.
- **Nút MỞ THIỆP:**
  - Vị trí và kích thước: cách đáy 11dvh, rộng `min(62%, 270px)`.
  - Hình dáng: viền 1px `#e1c285`, bo tròn hoàn toàn, padding 11×25.
  - Nền và bóng: gradient 135° `#c89598` → `#9f666c`, bóng trong màu trắng ở cạnh trên, bóng ngoài `0 8px 22px rgba(91,55,51,.2)`.
  - Chữ: Georgia 500, cỡ `clamp(16px, 4.2vw, 23px)`, giãn chữ .08em, màu trắng.
- **Dòng gợi ý:** Georgia `clamp(11px, 2.8vw, 14px)`, màu `#523b36`, có bóng chữ trắng.
- **Thẻ lời mời** (hiện ra khi phong bì mở):
  - Bố cục: padding `20dvh 12% 38dvh`, độ rộng tối đa 450px.
  - Chữ (từ trên xuống):
    - "TRÂN TRỌNG KÍNH MỜI": viết hoa, giãn chữ .15em.
    - "Quý khách": `#8f4f55`, `clamp(21px, 5.5vw, 33px)`.
    - Vạch vàng `#b69257`, rộng 66%, có khe hở ở giữa.
    - "ĐẾN DỰ LỄ THÀNH HÔN CỦA CHÚNG TÔI".
    - Tên viết bằng font chữ tay.
    - "&": Georgia nghiêng, `#b08b4f`.
    - Ngày dạng "08 · 08 · 2028", giãn chữ .1em.

### 1. Bìa chính

- **Khẩu hiệu:**
  - Góc trái (24, 23): Playfair Display 11,7px, căn trái, màu `#333`.
  - Góc phải (300, 49): 10,1px, căn phải, ngắt dòng từng chữ.
- **Ảnh cưới:**
  - Vị trí: 335×446 tại (20, 85), `object-fit: fill`.
  - Có **mask-image** dạng khung lượn sóng.
  - Phủ lên trên là khung kính-ngọc trong suốt 393×585 tại (−13, 65), có viền vàng, mép kính bóng và ngọc trai.
- **Hoa:**
  - Lan hồng gồm 3 lớp: (−52, 96) 168×178; (−36, 150) 153×154; (−128, 334) 263×258.
  - Lan trắng lớn tại (−4, 448) 140×117.
  - Ngọc trai đặt bên phải khung.
  - Một cành lan rất mờ (blur 6px) tràn từ trên mép trang xuống, tạo hiệu ứng tiền cảnh mờ.
- **Tấm kính lời mời:**
  - Ảnh 422×659 tại (−29, 390), mép trên lượn sóng, viền vàng mảnh, phản chiếu ánh ngọc.
  - Chữ trên tấm kính (căn giữa, màu chính `#786a5e`):
    - "TRÂN TRỌNG KÍNH MỜI": 10,4px, giãn chữ 1px.
    - "QUÝ KHÁCH": 20,8px.
    - Hoạ tiết vạch 114×8.
    - "ĐẾN THAM DỰ LỄ THÀNH HÔN / CỦA HAI CHÚNG TÔI": 10,4px.
    - Tên chú rể: chữ tay 47px, màu `#936c75`.
    - "&": chữ tay 67px, màu `#9b7066`.
    - Tên cô dâu: chữ tay 35px.
    - "08/08/2028": Bodoni Moda 20,8px.
    - "CÙNG VIẾT TIẾP NHỮNG NGÀY HẠNH PHÚC": 9,7px, giãn chữ 2,4px.
    - Hoạ tiết vạch nhỏ 26×8.
- **Ngọc trai lớn:** 316×316 tại (111, 763), opacity 0,65, bóng đổ `drop-shadow(0 10px 10px #d0bebe)`, lơ lửng lên xuống.

### 2. Gia đình

- **Hoạ tiết tim:** 148×20, căn giữa, gồm vạch vàng hai bên và tim hồng ở giữa.
- **Viên ngọc nhỏ:** 48px tại (308, 1 096), có `blur(1.4px)` và bóng đổ (hiệu ứng ngoài tiêu điểm).
- **Tiêu đề và câu chữ tay:**
  - "HÀNH TRÌNH / CỦA CHÚNG TÔI": Playfair Display 23,9px, giãn chữ 2,4px.
  - "Từ hai gia đình / đến một hạnh phúc": Hurricane 20,6px, giãn chữ 2,4px.
- **Hai thẻ kính mờ:** 158×192 tại (15, 1 342) và (205, 1 342). Mỗi thẻ có:
  - Nhãn NHÀ TRAI / NHÀ GÁI: Playfair 15,5px, giãn chữ −0,7px.
  - Tên bố mẹ: 11,7px; thẻ Nhà trai căn trái, thẻ Nhà gái căn phải.
  - Vạch ngắn 30×8.
  - Địa chỉ: 14,8px.
- **Ảnh tròn:** 178×180 tại (99, 1 467), có viền trắng mờ, lơ lửng lên xuống. Ảnh nằm đè lên đáy hai thẻ.
- **Nền:** hoa lan mờ, opacity 0,2.

### 3. Thời gian

- **Tấm vòm:** 252×428 tại (62, 1 613), nền ngà nhạt.
- **Chữ trong vòm:**
  - "THỜI GIAN TỔ CHỨC": 11,5px.
  - "17:00": Bodoni Moda 30,6px.
  - "Thứ Ba / ngày 8 tháng 8 năm 2028 / Ngày 18 tháng 6 năm Mậu Thân": 10,1px.
- **Lịch:**
  - Tiêu đề "THÁNG 8 . 2028": Arial 12,3px 500, viết hoa, màu `#d4a5a5`.
  - Hàng thứ T2…CN.
  - Ngày cưới được đánh dấu bằng hai trái tim lồng nhau màu hồng.
- **Cột chữ dọc:** 50px tại (324, 1 737), gồm "CÙNG / NHAU / ĐI / ĐẾN / NGÀY / TUYỆT / VỜI / NÀY" 12,8px, kèm vạch dọc 8×69 bên dưới.

### 4–6. Ảnh

- **Phần cắt ghép:**
  - Dải lụa/kính lượn sóng chạy ngang làm nền.
  - Ảnh dùng mặt nạ hữu cơ:
    - Khối sóng tại (−10, 1 994), opacity 0,8.
    - Oval tại (159, 2 062).
    - Chữ nhật bo sóng tại (28, 2 218).
  - Lan trắng/hồng chen giữa các ảnh.
- **Coverflow:**
  - Rộng 100%, cao 272.
  - Ảnh giữa rộng 40%, bo 5,5px, bóng `0 1.4px 4.9px rgba(0,0,0,.2)`.
  - Chạm vào ảnh mở trình xem "Album ảnh 1/1" có nút đóng.
- **Lưới:**
  - 4 ô 168×218 tại x = 14 / 194, y = 2 935 và 3 154.
  - Mép bo sóng khác nhau giữa các ô.
  - Một nhành lan hồng đặt ở mép trên.

### 7. Địa điểm

- **Chữ dọc trái** "NƠI / TÌNH YÊU / BẮT ĐẦU / CHƯƠNG MỚI": 11,4px.
- **Ảnh sảnh tiệc:** 416×232 tại (−27, 3 507), mép trên và dưới lượn sóng.
- **Thẻ kính:** 235×203 tại (13, 3 675), chứa:
  - "TRUNG TÂM TIỆC CƯỚI": 12,7px, màu `#1a1a2e`.
  - "LA MOKA SÔNG HÀN": 16,6px, đậm 700.
  - Địa chỉ: 10,6px.
  - Bản đồ Google nhúng 184×97.
- **Câu chữ tay bên phải:** Hurricane 18,2px, đặt tại (246, 3 771).

### 8. Xác nhận tham dự

- **Câu chữ tay:** Hurricane 20,5px.
- **Thẻ:** 313×257, nền trắng mờ, bo góc.
- **Tiêu đề** "XÁC NHẬN THAM DỰ": 16,5px 700, màu `#8b636b`.
- **Ô "Họ và tên":** bo tròn.
- **Câu mời:** "Rất mong được đón tiếp bạn…".
- **Hai nút viền** Có tham dự / Không thể, kèm nút đặc "Gửi xác nhận" màu hồng đất.

### 9. Hộp mừng cưới

- **Câu mời bên trái:** Cormorant Garamond 16,9px, cột hẹp 82px.
- **Hộp quà (trạng thái đóng):**
  - Ảnh hộp satin hồng có hoa văn chạm nổi ở góc.
  - Dấu sáp vàng hình tim.
  - Nơ satin đính ngọc trai.
- **Trang trí:** lan trắng xung quanh hộp.
- **Nút** "HỘP MỪNG CƯỚI · BẤM ĐỂ MỞ": dạng viên thuốc, màu hồng.

### 10. Cảm ơn

- **"CẢM ƠN":** Playfair 19px 700.
- **Dòng phụ** "VÌ ĐÃ LÀ 1 PHẦN TRONG NGÀY ĐẶC BIỆT CỦA CHÚNG TÔI": Spectral 8,9px.
- **Ảnh vòm:** bên phải, chiều cao bằng khoảng 45% màn hình.
- **Dải kính lượn sóng ở đáy**, chứa:
  - "Hạnh phúc hơn khi có bạn ở đây": chữ tay 18,8px, màu `#9b7066`.
  - Hoạ tiết tim.
  - "HẸN GẶP BẠN / TRONG NGÀY ĐẶC BIỆT": 17,8px.

## 4. Bảng màu

| Vai trò | Mã |
|---|---|
| Nền trang | `#ebe3db` |
| Nền màn mở | `#f5f0ea` |
| Chữ chính (nâu xám ấm) | `#786a5e` / `#766a5f` |
| Chữ tay (tên) | `#936c75` |
| "&", câu chữ tay | `#9b7066` |
| Nhấn hồng đất (nút, tiêu đề RSVP) | `#8b636b`, `#9f666c` → `#c89598` |
| Vàng (vạch, viền) | `#b69257`, `#e1c285` |
| Lịch | `#d4a5a5` |
| Nút nổi | gradient trắng → `#ffece4` → `#f8dad3` |

## 5. Chiều sâu và lớp

Thiệp tạo chiều sâu bằng 4 tầng:

1. Nền màu.
2. Hoa và texture mờ, opacity 0,15–0,4.
3. Ảnh cưới và các tấm kính.
4. Hoa và ngọc tiền cảnh. Một số lớp tiền cảnh bị blur 1,4–6px như ngoài tiêu điểm, có `drop-shadow` nâu hồng nhạt.

Các tấm kính có mép lượn sóng, viền vàng mảnh và ánh ngọc trai. Đây là điểm nhận diện chính của mẫu.

## 6. Phần CHƯA quan sát được

- Nút **Chia sẻ**: không bấm, vì sẽ mở bảng chia sẻ của hệ thống.
- **Gửi RSVP**, **gửi lời chúc**, **tải QR**: không gửi, để tránh tạo dữ liệu thật trên hệ thống của họ.
- **Thời lượng chính xác** của hiệu ứng nắp hộp quà mở: chỉ thấy trạng thái trước và sau.
- **Các khổ màn khác:** chỉ xem điện thoại 375px và desktop.
