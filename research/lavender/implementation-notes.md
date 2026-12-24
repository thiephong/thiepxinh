# Lavender — Ghi chú triển khai

- **Dạng mẫu:** mẫu canvas `templates/lavender.js`, id `lavender`, làm trên branch `lavender`.
  - Khổ thiết kế 430px; toạ độ đo từ mẫu gốc 375px được nhân hệ số 1,147.
  - Mẫu đang ẩn (`hidden`): chưa hiện trong thư viện cho tới khi duyệt.
- **Các phần:**
  - Bìa
  - Báo tin + gia đình
  - Thời gian + lịch (lịch là một layer `calendar`)
  - Khoảnh khắc (2 ảnh mặt nạ `arch-wave`)
  - Album: kiểu coverflow `stack`, thẻ giữa rộng 62% như mẫu gốc
  - Địa điểm (layer `map`)
  - Xác nhận tham dự (khung gạch đứt; bấm vào nút hoặc ô thì mở form của hệ thống)
  - Mừng cưới: hộp quà của engine, dùng 2 ảnh phong bì đóng / mở
  - Cảm ơn (ảnh lớn tan 4 mép)
- **Bổ sung engine** (tương thích ngược):
  - Mặt nạ gradient tan mép: `fade-bottom`, `fade-left-bottom`, `fade-edges`, `fade-oval`.
  - Hình `arch-wave` (vòm trên, đáy lượn sóng).
  - Viền gạch đứt cho hình chữ nhật (`strokeStyle`).
  - Các trường dữ liệu mới: `date.dots`, `date.full`, `welcome.time`.
  - Studio thêm các lựa chọn mặt nạ mới.
- **Sửa engine:** thông số `blur` của tấm kính không còn làm mờ cả lớp (trước đó viền kính bị nhoè, ảnh hưởng cả Lan Ngọc); thẻ bo góc dùng border-radius theo px; thêm kiểu mở `fade`.
- **Khác mẫu gốc:**
  - Hệ thống Thiệp Xinh cần một màn chạm để mở, để trình duyệt cho phép phát nhạc. Tôi dùng màn mở mờ dần, đơn giản nhất.
  - Form xác nhận tham dự mở trong cửa sổ của hệ thống, không nhập ngay trong thẻ như mẫu gốc.
  - Phong bì mừng cưới chuyển trạng thái đóng → mở bằng hai ảnh, không có các lớp nắp lật và thẻ trượt riêng như mẫu gốc. Mã QR hiện trong cửa sổ quà mừng của hệ thống.

## Phong bì mừng cưới nhiều lớp và album chạm để lướt (24/12)
- `page.giftEnv` (inner, flap, front, seal, tips) bật phong bì 3 lớp trong `engine.js` (`giftEnv`, class `.envl`). Mẫu không khai báo vẫn dùng hộp quà cũ.
- Lớp ảnh cắt từ hai ảnh phong bì AI bằng `tools/tach-lop-phong-bi.py`.
- Chạm lần 1: nắp lật ra sau, ảnh cưới + thẻ VietQR (tối đa 2) + hoa trượt lên. Chạm lần 2: cửa sổ QR lớn, sao chép STK. Ảnh QR lỗi mạng thì thẻ hiện số tài khoản.
- Album `stack`: chạm ảnh bên → vào giữa; chạm ảnh giữa → toàn màn hình; vuốt/kéo chuột; chấm vị trí; ngừng tự chạy 6 giây sau khi chạm. Lan Ngọc dùng chung.
