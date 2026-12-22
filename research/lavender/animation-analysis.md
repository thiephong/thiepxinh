# Lavender — Phân tích hiệu ứng

Cách kiểm tra:
- Liệt kê mọi phần tử có `animationName` khác `none`, đo hai lần: ở đầu trang và sau khi cuộn tới giữa trang.
- Đo transition của các thành phần tương tác.

| Thành phần | Hiệu ứng | Thông số đo được |
|---|---|---|
| Màn mở | Không có. Thiệp hiện ngay sau màn tải logo của nền tảng | — |
| Các lớp nội dung | Không có hiệu ứng xuất hiện khi cuộn (không fade, không trượt) | Hai lần đo đều chỉ thấy `tc-music-spin` |
| Đĩa nhạc | Xoay tròn | 4s, tuyến tính, lặp vô hạn |
| Carousel ảnh | Coverflow tự chạy | Thẻ giữa rộng 62%. Các mức scale 1 / .8 / .65 / .48 và opacity 1 / 1 / .3 / 0. Chuyển 0,5s cubic-bezier(.25,.46,.45,.94). Tự chuyển khoảng 3s (đã đo: sau 4,5s vị trí đổi một bậc) |
| Phong bì mừng cưới (bấm) | Nắp lật mở; ảnh, thẻ QR và nhành lavender trượt lên | Nắp: `rotateX` khoảng 110°, 0,65s, cubic-bezier(0,.55,.45,1). Thẻ trượt lên: 0,55–0,6s, cubic-bezier(.25,.1,.25,1). Sau khi mở hiện nút "Xem ảnh bên trong" |
| Nút tim, lời chúc, chia sẻ | Giống mẫu Lan Ngọc | — |

**Cách làm ở mẫu mới:**
- Giữ đúng tinh thần "tĩnh" của mẫu gốc: các lớp không có hiệu ứng xuất hiện, trừ những phần mẫu gốc có hiệu ứng (carousel, phong bì, nhạc).
- Màn mở dùng kiểu mở sẵn của engine. Ở chế độ chia sẻ thiệp, hệ thống Thiệp Xinh luôn có màn chạm để mở, cần cho việc phát nhạc. Tôi chọn kiểu nhẹ nhất là mờ dần (`fade`) để gần với mẫu gốc nhất.
