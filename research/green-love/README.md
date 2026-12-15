# Phân tích mẫu "Green Love" (mongmer.com) — 15/12/2026

Nguồn: https://mongmer.com/mau-thiep/canvas-template/929f6c87-6c7b-4ec0-845c-b15bdf1de80a
Mục đích: tái tạo bố cục và hành vi cho thiệp Hữu Chiến & Thanh Nga, dùng **ảnh cưới của cặp đôi + tài nguyên tự tạo**, không dùng mã nguồn, ảnh hay font độc quyền của Mộng Mer.

## 0. Cách khảo sát và giới hạn

- Trang xem trước chạy được trong trình duyệt tích hợp nhưng **tab bị sập sau vài giây** (trang rất nặng). Đã làm:
  - đọc dữ liệu thiết kế công khai mà trang gửi xuống trình duyệt (mô tả từng phần tử: vị trí, kích thước, font, màu, hiệu ứng) → số đo ở mục 3 là **số chính xác**, không phải ước lượng;
  - xem ảnh chụp dài (long thumbnail) của mẫu để đối chiếu hình;
  - chụp được trạng thái sau khi mở thiệp trên desktop (khung điện thoại giữa màn hình + thanh công cụ bên phải);
  - đọc CSS công khai của hiệu ứng cửa trượt và các kiểu hiện phần tử.
- **Không quan sát được trực tiếp**: khoảnh khắc cửa trượt mở (tab sập trước khi kịp chụp), tấm thiệp mời "floral" trên cửa (chỉ biết có tuỳ chọn `invitationThemeId: floral`, chữ màu #9B2A2A). Phần này dựng theo CSS đã đọc, các điểm không rõ ghi là **ước lượng**.

## 1. Thông số chung

| Mục | Giá trị |
|---|---|
| Khổ thiết kế | 430 × 5035 px, co giãn theo bề ngang điện thoại; desktop: khổ 430 giữa màn hình, nền #eeeeee |
| Nền thiệp | trắng #FFFFFF |
| Màu chủ đạo | xanh olive **#5D733F** (khối nền, nút, chữ tiêu đề); chữ thân **#30451C** |
| Mở thiệp | cửa trượt 2 cánh màu **#E4D5C0** + vân giấy (multiply, 88%), **dấu sáp** giữa khe cửa, đổ bóng; mở = 2 cánh trượt ra hai bên quá mép một nửa dấu sáp + 24px, `cubic-bezier(.65,0,.35,1)` 3 giây; không cần chạm (`openOnTap: false`) |
| Nhạc | tự phát (bật sẵn), đoạn 0–205 giây, nút nhạc tròn góc trên phải |
| Tự cuộn | bật, tốc độ 0.06 |
| Thanh công cụ nổi | Lời chúc · Quà mừng · Tham dự · Chia sẻ (bên phải trên desktop) |
| Hộp quà | QR ngân hàng, tiêu đề "Hộp quà yêu thương" |
| RSVP | nút "Gửi xác nhận" (viên thuốc, nền olive), có ô số người tham dự |

## 2. Sơ đồ cấu trúc (từ trên xuống, toạ độ y trên khổ 430)

```
[0–645]      HERO: ảnh cưới tràn viền 430×645
               └ [400–645] lớp chuyển tối dưới ảnh (trong suốt → đen 60%)
               └ "Wedding" script cỡ ~106px, trắng 60% (y400)
               └ TÊN CHÚ RỂ / TÊN CÔ DÂU in hoa, trắng 36px (y510, 2 dòng)
               └ ngày 26.12.2026 trắng 20px (y595)
[680–745]    Câu thơ script olive 22px, 2 dòng: "Hôn nhân là chuyện cả đời, / Yêu người vừa ý, cưới người mình thương..."
[776–865]    HAI CỘT GIA ĐÌNH (mỗi cột 215px): NHÀ TRAI | NHÀ GÁI (in đậm 14.6) → Ông/Bà (13.8 in hoa) → tỉnh/thành
[870–950]    Trái tim nét tay olive 72×80, nhịp đập (pulse)
[962–1024]   CHÚ RỂ | CÔ DÂU (in đậm) + tên viết tay 32px
[1065–1375]  KHỐI OLIVE 430×310, 2 ảnh dọc 195×285 cạnh nhau (lề 12.5, khe 15)
[1411–1570]  "TRÂN TRỌNG KÍNH MỜI" (đậm 18) → TÊN KHÁCH (26px) → "ĐẾN DỰ TIỆC MỪNG / CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI"
[1655–1885]  3 ẢNH: giữa 150×230 (y1655), hai bên 120×175 (y1685) — ảnh giữa cao hơn
[1915–2225]  KHỐI TIỆC CƯỚI: tiêu đề đậm 20 → "ĐƯỢC TỔ CHỨC VÀO LÚC 16:30, THỨ BẢY" → [THÁNG 12 | 29 lớn 80px | NĂM 2026] → (âm lịch) → "TẠI TƯ GIA NHÀ TRAI" → địa chỉ → nút "XEM CHỈ ĐƯỜNG" (viên thuốc olive 195×29, chữ trắng, nhịp đập)
[2264–2312]  Biểu tượng 2 nhẫn cưới nét tay 53×47
[2343–2643]  KHỐI LỄ THÀNH HÔN: lặp y hệt khối tiệc (giờ 09:30)
[2700–4185]  KHỐI OLIVE LỚN 430×1485:
               └ "GOLDEN HOUR" (trắng 32, căn trái) + "of" script 42 + "LOVE" (y2740)
               └ đoạn văn trắng 13.8 căn đều (y2795)
               └ ảnh ngang 400×265 (y2890, lật vào)
               └ ảnh 250×390 trái (y3160) + 2 ảnh nhỏ 148×200 / 151×183 phải
               └ 2 hàng ảnh 195×285 ×2 (y3560, y3855)
[4203–4540]  RSVP: lời nhắn 16px olive → "R.S.V.P." → "Xác nhận tham dự" → nút "Gửi xác nhận"
[4529–4690]  "Countdown" script 48 olive → 4 ô đếm ngược olive bo 10px (ngày/giờ/phút/giây)
[4722–5035]  ẢNH CUỐI tràn viền 430×313 + lớp tối dưới + "Thank you" script 36 trắng + lời cảm ơn trắng 13.8
```

## 3. Hiệu ứng (số đo đọc từ dữ liệu mẫu)

Cơ chế chung: phần tử ẩn (opacity 0 + dịch chuyển), **hiện một lần khi cuộn tới** (IntersectionObserver, ngưỡng 10%, lề dưới −50px), `transition: <thời lượng> <easing> <trễ>`.

| Kiểu | Trạng thái đầu | Dùng ở | Thời lượng / trễ / easing |
|---|---|---|---|
| slide-up | translateY(50px), mờ | hầu hết chữ | 1.5s / 0.5s (hero 0s) / ease |
| slide-left | translateX(50px) | cột NHÀ GÁI, ảnh bên phải, "năm 2026" | 1.5s / 0.5s / ease |
| slide-right | translateX(−50px) | cột NHÀ TRAI, ảnh bên trái, "tháng 12" | 1.5s / 0.5s / ease |
| slide-down | translateY(−50px) | 1 ảnh nhỏ khối Golden Hour | 1.5s / 0.5s |
| zoom-in | thu nhỏ (ước lượng scale .5) | số ngày "29", ảnh giữa, chữ "Countdown" | 1.5s / 0.5s |
| flip-in | perspective(400px) xoay (ước lượng rotateY 90°) | ảnh ngang Golden Hour | 1.5s / 0.5s |
| fade-in | mờ → rõ | trái tim, nút chỉ đường | 1–1.5s / 0.5s |
| pulse (lặp) | scale 1 → 1.05 → 1 | trái tim (1.5s), nút "Xem chỉ đường" (1s) | vô hạn |
| cửa trượt | 2 cánh khép, dấu sáp giữa | mở thiệp | 3s, cubic-bezier(.65,0,.35,1) |

Không có hoa lá động hay hạt rơi trong mẫu này (`backgroundEffect` mặc định).

## 4. Font (mẫu dùng font riêng của Mộng Mer → thay bằng font Google tương đương, có dấu tiếng Việt khi cần)

| Vai trò | Mẫu | Thay bằng |
|---|---|---|
| Chữ thân, tiêu đề in hoa | Lora | **Lora** (giống hệt) |
| "Wedding" lớn | Arcittya Begatri | **Great Vibes** |
| Tên in hoa trên ảnh | Hastegi | **Cormorant Garamond 500** |
| Câu thơ | Pinyon | **Pinyon Script** |
| Tên viết tay | HoaTay1 | **Great Vibes** |
| Số ngày "29" | Alisheia | **Cormorant Garamond 400** |
| "Countdown", "Thank you" | Monsieur La Doulaise | **Monsieur La Doulaise** (Google) |
| "of" | UVN script | **Great Vibes** |

## 5. Tài nguyên cần tự tạo (không dùng ảnh của Mộng Mer)

| Món | Cách làm |
|---|---|
| Ảnh cưới (13 vị trí) | ảnh thật của Hữu Chiến & Thanh Nga (12 ảnh có sẵn) |
| Vân giấy cánh cửa | AI (ChatGPT): giấy/lanh màu be |
| Dấu sáp | AI: sáp đỏ trầm, hoa nổi, nền trong suốt |
| Trái tim nét tay, nhẫn cưới nét tay | AI: nét mực olive, nền trong suốt |
| Khối olive, lớp chuyển tối, nút | CSS (đúng như mẫu, mẫu cũng là khối màu phẳng) |

## 6. Khác biệt có chủ đích

- Trình duyệt chặn tự phát nhạc khi chưa chạm → cửa vẫn tự mở sau ~2.5s như mẫu, nhạc bắt đầu ở lần chạm đầu tiên (hoặc khi chạm vào dấu sáp).
- Câu chữ dùng dữ liệu thật của thiệp (2 buổi: Tiệc nhà trai 27/12 16:00, Lễ thành hôn 28/12 11:30).

## 7. Kết quả đối chiếu (15/12/2026)

- Đã dựng mẫu `templates/green-love.js` (khổ 430, toạ độ theo số đo ở mục 2) và áp vào thiệp Hữu Chiến & Thanh Nga.
- Đối chiếu với ảnh dài của mẫu và ảnh chụp desktop: thứ tự section, vị trí ảnh/chữ, màu olive, khối olive, nút chỉ đường, đếm ngược, thanh công cụ nổi đều khớp.
- Khác do dữ liệu: thiệp Hữu Chiến có 3 buổi (Lễ thành hôn, Tiệc nhà trai, Tiệc nhà gái) → 3 khối sự kiện, phần dưới tự dời xuống 428px.
- Chưa làm: bong bóng lời chúc chạy trên màn hình (tuỳ chọn "liveComments" của mẫu) — mẫu gốc không hiện trong ảnh chụp nên không đủ căn cứ dựng.
- Không đối chiếu được song song trực tiếp vì tab mẫu gốc bị sập sau vài giây trong trình duyệt tích hợp.
