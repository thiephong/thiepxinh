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
