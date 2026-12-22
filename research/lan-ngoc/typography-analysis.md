# Lan Ngọc — Phân tích typography

Đo bằng `getComputedStyle` trên khung điện thoại 375px. Cỡ chữ của mẫu gốc là số lẻ vì toàn bộ canvas được co giãn theo chiều rộng màn hình.

## 1. Font mẫu gốc đang dùng

Danh sách lấy từ `document.fonts`, chỉ tính các font đã tải, cộng với font khai báo trên các lớp chữ.

| Font | Vai trò | Giấy phép |
|---|---|---|
| **MTD LeJardin Floral** | Tên cô dâu chú rể, "&", câu "Hạnh phúc hơn khi có bạn ở đây" | Font thương mại (bộ MTD Việt hoá). **Không dùng được.** |
| **MTD Feliz En Vista** | "HẸN GẶP BẠN TRONG NGÀY ĐẶC BIỆT" | Font thương mại. **Không dùng được.** |
| **Playfair Display** 400/700 | Hầu hết chữ in hoa: khẩu hiệu, lời mời, tiêu đề, nhãn, địa chỉ | SIL OFL, có tiếng Việt |
| **Bodoni Moda** 400 | Số: ngày "08/08/2028", giờ "17:00" | SIL OFL, có tiếng Việt |
| **Hurricane** 400 | Câu chữ tay phụ (gia đình, địa điểm, RSVP) | SIL OFL, có tiếng Việt |
| **Cormorant Garamond** 400 | Đoạn văn mời mừng cưới | SIL OFL, có tiếng Việt |
| **Spectral** 400 | Dòng phụ rất nhỏ ở phần cảm ơn | SIL OFL, có tiếng Việt |
| Georgia | Chữ trên màn mở (thẻ lời mời, nút) | Font hệ thống |
| Arial | Lịch, form RSVP | Font hệ thống |

Lưu ý: trên thẻ lời mời ở màn mở, MTD LeJardin hiển thị thiếu dấu ("Cao Cườn g", "Minh Ngo c"). Đây là lỗi của mẫu gốc, mẫu mới phải tránh.

## 2. Chọn font thay thế (giấy phép hợp lệ)

Tôi đã thử 10 font chữ tay của Google Fonts với chuỗi "Cao Cường & Minh Ngọc · Hữu Chiến". Cả 10 đều hiển thị đủ dấu (`document.fonts.check` = true) và được xem trực quan.

- **Imperial Script** — CHỌN cho tên và "&".
  - Lý do giống LeJardin Floral: nét mảnh đều, chữ hoa có nét hoa mỹ, độ nghiêng vừa phải, khoảng chữ thoáng.
  - Dấu tiếng Việt đặt gọn, không đè lên chữ.
- Ephesis: phương án dự phòng, mềm hơn nhưng chữ hoa ít trang trí.
- Great Vibes và Pinyon Script: nét quá đậm, đậm-nhạt tương phản mạnh, khác tinh thần mẫu.
- **Thay MTD Feliz En Vista:** dùng **Cormorant Garamond 500**, viết hoa, giãn chữ .06em. Đây là chữ serif mảnh, cao, gần với dòng kết của mẫu.
- Năm font OFL còn lại giữ nguyên như mẫu: Playfair Display, Bodoni Moda, Hurricane, Cormorant Garamond, Spectral.
- **Thay Georgia và Arial:**
  - Màn mở dùng Playfair Display, để cùng họ chữ với bìa chính.
  - Các widget (lịch, RSVP, nút) dùng **Be Vietnam Pro**, font UI chung của hệ thống Thiệp Xinh. Font này tốt hơn Arial cho tiếng Việt.

Tất cả đều tải từ Google Fonts qua khoá `page.fonts` của canvas.

## 3. Thang cỡ chữ

Bảng quy đổi sang khổ thiết kế 430px của Thiệp Xinh, hệ số ×1,147.

| Cấp | Mẫu gốc (375) | Khổ 430 | Font | Đậm | Giãn chữ | Dòng | Màu |
|---|---|---|---|---|---|---|---|
| Tên chú rể | 47,3 | 54 | Imperial Script | 400 | 0 | 1,2 | `#936c75` |
| Tên cô dâu | 35,2 | 40 | Imperial Script | 400 | 0 | 1,2 | `#936c75` |
| "&" | 67,5 | 70 | Imperial Script | 400 | 0 | 1,2 | `#9b7066` |
| Tiêu đề phần | 23,9 | 27 | Playfair Display | 400 | 2,8px | 1,2 | `#786a5e` |
| Giờ | 30,6 | 35 | Bodoni Moda | 400 | .8px | 1,2 | `#786a5e` |
| Ngày | 20,8 | 24 | Bodoni Moda | 400 | 0 | 1,2 | `#786a5e` |
| "QUÝ KHÁCH" | 20,8 | 24 | Playfair Display | 400 | 0 | 1,2 | `#786a5e` |
| Câu chữ tay phụ | 18,2–20,6 | 21–24 | Hurricane | 400 | 2,8px | 1,25 | `#786a5e` |
| Đoạn văn | 16,9 | 19 | Cormorant Garamond | 400 | 0 | 1,25 | `#786a5e` |
| Nhãn NHÀ TRAI/GÁI | 15,5 | 18 | Playfair Display | 400 | −.8px | 1,2 | `#786a5e` |
| Địa chỉ | 14,8 | 17 | Playfair Display | 400 | −.8px | 1,2 | `#786a5e` |
| Chữ nhỏ in hoa | 9,7–12,8 | 11–14,5 | Playfair Display | 400 | 1,2–2,8px | 1,2 | `#786a5e` |
| Kết "HẸN GẶP BẠN" | 17,8 | 20,5 | Cormorant Garamond | 500 | .06em | 1,3 | `#766a5f` |
| Dòng phụ cảm ơn | 8,9 | 10,5 | Spectral | 400 | .04em | 1,35 | `#766a5f` |

## 4. Cách phối chữ

- **Ba tầng tương phản:**
  1. Serif viết hoa nhỏ, thưa (Playfair) cho thông tin.
  2. Chữ tay to (LeJardin, ở mẫu mới là Imperial Script) cho cảm xúc và tên.
  3. Serif số cổ điển (Bodoni) cho ngày giờ.
- Câu chữ tay phụ (Hurricane) luôn đứng ngay dưới một tiêu đề in hoa, đóng vai trò "lời thì thầm".
- **Chữ in hoa ngắt dòng có chủ đích**, từng 1–3 từ một dòng. Ví dụ "NƠI / TÌNH YÊU / BẮT ĐẦU / CHƯƠNG MỚI" hay "CÙNG / NHAU / ĐI…". Kiểu ngắt này dùng ở cột hẹp sát mép trang để tạo nhịp.
- **Căn lề:**
  - Phần lớn căn giữa.
  - Khẩu hiệu và chữ dọc bám mép: trái → căn trái, phải → căn phải.
  - Thẻ gia đình căn đối xứng: Nhà trai căn trái, Nhà gái căn phải.
- **Chữ không đen tuyền:** mọi chữ là nâu xám ấm `#786a5e`. Chữ tay dùng hồng-mận `#936c75`. Riêng tên địa điểm là xanh đen `#1a1a2e` để nổi bật.
