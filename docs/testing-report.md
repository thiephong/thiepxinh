# Báo cáo kiểm thử

## 28/12/2026, Phase 1 và 2
Môi trường: Chromium giả lập màn hình. Chưa thử trên iPhone thật.

| Hạng mục | Cách thử | Kết quả |
|---|---|---|
| Tràn ngang | 11 trang ở 360, 390, 430, 768, 1024, 1440 | Không trang nào tràn |
| Lỗi JavaScript, tệp thiếu | như trên | Không có |
| Trợ năng (axe, WCAG A/AA) | 390 và 1440; trang chủ mới ở cả 6 cỡ | Đạt, trừ trình sửa: 12 nút lồng nhau, để sang Phase 4 |
| Trang chủ mới | mở thiệp trong điện thoại, đổi màn tính năng, gõ tên khách và mở phong bì | Đạt |
| Tải lần đầu trên điện thoại | đo tệp cùng tên miền, chưa nén | 281 KB |

Bộ kiểm thử tự động trong `tests/`, cách chạy ghi ở đầu mỗi tệp.

## 28/12/2026, Phase 4
`tests/kieu_test.py`: thiệp không chọn gì thì y nguyên; màu mới giữ độ sáng của màu gốc; 45 mẫu × mọi phông không tràn khung; hoàn tác, làm lại, đổi thứ tự trên máy tính và iPhone 13 giả lập. Đạt. Các bộ cũ chạy lại đều đạt.

## 28/12/2026, Phase 5 đến 9
Chromium giả lập, máy chủ giả lập chạy đúng `backend/Code.gs`. Chưa thử trên iPhone thật.

| Hạng mục | Cách thử | Kết quả |
|---|---|---|
| Máy chủ | `backend_test.js`, 213 bài | Đạt |
| Bàn tiệc, check-in | `ban_quet_test.py`: máy ảnh giả đọc QR thật, mất mạng, tải lại, tắt link | Đạt |
| Giới hạn dùng thử, đánh giá, kho ảnh | `goi_test.py`, máy tính và điện thoại | Đạt |
| Tràn ngang, lỗi JavaScript, tệp thiếu | 11 trang ở 6 cỡ màn hình | Không có |
| Trợ năng (axe, WCAG A/AA) | 11 trang ở 390 và 1440 | Đạt |
| Chèn mã HTML | `chen_ma_test.py`: mọi ô khách nhập, 21 màn hình | Không trang nào chạy mã |
| Quyền | mọi lệnh ngoài nhóm dành cho khách mời đều đòi đăng nhập | Đạt |
| Tải lần đầu trên điện thoại (chưa tính phông) | trang chủ 245 KB, thiệp mẫu 145 KB | |

## 28/12/2026, chạy thử trên trang thật
Tài khoản quản trị, một thiệp thử, đã xoá sau khi thử. Tìm ra 4 lỗi (chữ và số tài khoản mẫu lên thiệp công khai, khách không có mã QR, trang đứng khi yêu cầu bị treo, chậm); đã sửa và có bài thử `chu_mau_test.py`.

## 29/12/2026, soát lại theo yêu cầu tổng
Chromium giả lập. Chưa thử trên iPhone thật.

| Hạng mục | Cách thử | Kết quả |
|---|---|---|
| Tràn ngang, lỗi JavaScript, tệp thiếu, ảnh hỏng | 12 trang ở 360, 390, 430, 768, 1024, 1440 | Không có |
| Trợ năng (axe, WCAG A/AA) | 12 trang ở 390 và 1440 | Đạt, đã sửa 2 lỗi ở studio |
| 56 mẫu thiệp | mở thật, cuộn hết thiệp | Không lỗi mã, ảnh hỏng hay tràn ngang |
| Dữ liệu cấu trúc | trang chủ, 45 trang mẫu | JSON hợp lệ; chưa kiểm bằng công cụ của Google |
