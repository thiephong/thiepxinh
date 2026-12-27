# Kiểm toán sản phẩm Thiệp Xinh

Ngày kiểm tra: 27/12/2026. Bản được kiểm tra: `main` tại `9e61e10` (đang chạy trên trang thật).
Tài liệu đi kèm: `technical-audit.md` (kỹ thuật), `upgrade-roadmap.md` (kế hoạch).

## Kết luận

Phần **thiệp** đã dùng được thật: 42 mẫu, trình sửa có xem trước, xuất bản, link theo tên khách, xác nhận tham dự, lưu bút, trang thiết kế mẫu cho admin.
Phần **dịch vụ quanh thiệp** còn mỏng: chưa có sổ khách mời, trạng thái đã gửi/đã xem, lượt xem, đơn hàng, gói chỉnh được, trang quản trị.
Có **5 lỗi thật** cần sửa trước khi mời thêm khách trả tiền, nặng nhất là khách gửi xác nhận tham dự khi mất mạng vẫn thấy lời cảm ơn dù câu trả lời không được lưu.

## Cách kiểm tra

- Đọc mã của mọi trang, máy chủ (`backend/Code.gs`) và bộ kiểm thử.
- Chạy luồng tạo, xuất bản, sửa, gửi link, khách xác nhận, xoá ở cỡ máy tính (1280) và iPhone 13 giả lập, nối với `Code.gs` thật chạy trong môi trường giả lập. Không tạo dữ liệu thử trên máy chủ thật.
- Đo thời gian trả lời của máy chủ thật bằng các lệnh chỉ đọc.
- Quét trợ năng bằng axe-core (WCAG 2 A/AA) ở cỡ điện thoại.

Chưa kiểm tra: iPhone và Android thật, đăng nhập Google thật từ đầu đến cuối, kích hoạt thanh toán thật, nhạc tải lên phát trên máy khách.

## Lỗi đã tái hiện

| # | Lỗi | Ảnh hưởng | Mức |
|---|---|---|---|
| L1 | Khách bấm gửi xác nhận tham dự lúc mất mạng hoặc máy chủ lỗi: thiệp vẫn báo cảm ơn, không lưu gì. Theo mã, lời chúc cũng xử lý như vậy (`t.html` chỉ ghi lỗi vào console). | Cô dâu chú rể đếm thiếu khách mà không ai biết | Nặng |
| L2 | Mở cùng một thiệp ở 2 nơi (ví dụ cô dâu và chú rể): lần lưu sau ghi đè toàn bộ lần trước, không cảnh báo. | Mất nội dung đã sửa | Nặng |
| L3 | Tự lưu gặp lỗi mạng thì chỉ báo một lần, không thử lại cho tới lần gõ tiếp theo. Trên điện thoại dòng trạng thái lưu bị ẩn. | Tưởng đã lưu | Nặng |
| L4 | Chọn mẫu, gõ nội dung, chưa xuất bản, rồi mở lại cũng từ nút "Dùng mẫu này": nội dung trống, gõ tiếp là đè mất bản nháp cũ. | Khách mới bỏ cuộc | Vừa |
| L5 | Một khách gửi xác nhận 2 lần thành 2 dòng, tổng số người bị cộng đôi. | Đặt thừa mâm | Vừa |

**Đã sửa và đưa lên trang thật ngày 27/12/2026**: L1 đến L5. Các bảng bên dưới ghi hiện trạng lúc kiểm tra, trước khi sửa. Kiểm thử: `tests/luong_khach_test.py`, `tests/backend_test.js`.

Phát hiện thêm khi sửa: 29/42 mẫu chỉ có nút gửi lời chúc, không có chỗ hiện lời chúc, trong khi trang chủ viết "lời chúc hiện ngay trên thiệp". Đã thêm lời báo đã gửi cho khách; việc thêm khối hiện lời chúc hoặc sửa câu quảng cáo để ở đợt 1.

## Phân loại từng phần

### Trang chủ
| Tính năng | Tình trạng | Ghi chú |
|---|---|---|
| Hero, dải mẫu, tính năng, ba bước, giá, hỏi đáp, kêu gọi cuối trang | Cần cải tiến | Chạy tốt nhưng phong cách "dễ thương" (chấm bi, hình dán, nút 3D hồng) trái với hướng cao cấp mới |
| Rê chuột thì thiệp tự phát | Đã hoàn thiện | Điện thoại: ngừng cuộn thì thiệp giữa màn hình tự phát |
| Trình diễn màn mở thiệp ở hero | Chưa có | |
| Form xác nhận dùng thử | Đã hoàn thiện | Có ghi rõ là bản xem thử, không gửi đi đâu |

### Kho mẫu
| Tính năng | Tình trạng | Ghi chú |
|---|---|---|
| 42 mẫu, ảnh bìa tải dần | Đã hoàn thiện | 29 Tiêu chuẩn, 13 Cao cấp |
| Lọc theo hạng và phong cách | Đã hoàn thiện | Tối đa 8 nhãn |
| Tìm theo tên, lọc theo màu | Chưa có | README nói có lọc màu, thực tế không còn |
| Nhãn Mới | Đã hoàn thiện | |
| Nhãn Nổi bật, Phổ biến | Chưa có | "Phổ biến" cần số liệu thật, không nên gắn bừa |
| Mẫu miễn phí | Chưa có | Hiện mọi mẫu đều dùng thử 3 ngày rồi trả tiền |
| Xem trước | Cần cải tiến | Chỉ có khung điện thoại, chưa có chế độ máy tính |
| Trang chi tiết từng mẫu | Chưa có | Mới có hộp thoại, không có đường dẫn riêng để chia sẻ hay cho Google tìm thấy |

### Trình sửa thiệp
| Tính năng | Tình trạng | Ghi chú |
|---|---|---|
| Form nhiều mục, xem trước trực tiếp, đổi mẫu giữ nội dung | Đã hoàn thiện | |
| Tải ảnh, nén ảnh, album, VietQR 31 ngân hàng, âm lịch, bản đồ | Đã hoàn thiện | |
| Tự lưu sau xuất bản | Đang lỗi | L2, L3 |
| Bản nháp | Đang lỗi | L4; nháp chỉ nằm trên máy đang dùng |
| Tách bản nháp và bản đã xuất bản | Chưa có | Thiệp đã xuất bản: gõ gì khách thấy ngay sau vài giây |
| Hoàn tác, lịch sử phiên bản của khách | Chưa có | |
| Thư viện nhạc | Cần cải tiến | Khung có sẵn; `config.js` chưa có bài nào |

### Thiệp của tôi
| Tính năng | Tình trạng | Ghi chú |
|---|---|---|
| Danh sách, sửa, xem, xoá, trạng thái dùng thử | Đã hoàn thiện | |
| Nhân bản thiệp | Chưa có | |
| Lượt xem | Chưa có | |
| Thống kê xác nhận tham dự | Cần cải tiến | Có số người đến, tổng người, lời chúc; chưa theo nhóm, chưa có biểu đồ |
| Xoá thiệp | Cần cải tiến | Xoá hẳn cùng sổ khách và lời chúc, không có thùng rác |

### Khách mời và xác nhận tham dự
| Tính năng | Tình trạng | Ghi chú |
|---|---|---|
| Link có tên khách, "Thân mời…" | Cần cải tiến | Tên nằm trên đường link, ai sửa link cũng đổi được tên; danh sách tên không được lưu lại |
| Xác nhận tham dự, số người, bên nhà ai, câu hỏi thêm | Đang lỗi | L1, L5 |
| Lưu bút, ẩn lời chúc | Cần cải tiến | Hoạt động; cùng lỗi mất mạng như L1 |
| Nhập Excel, xuất Excel | Chưa có | Mới sao chép để dán vào Excel |
| Nhóm khách, lọc, tìm | Chưa có | |
| Mã QR từng khách | Chưa có | |
| Đã gửi, đã xem, đã xác nhận | Chưa có | |

### Quản trị
| Tính năng | Tình trạng | Ghi chú |
|---|---|---|
| Studio kéo thả mẫu, nháp, xuất bản, lịch sử, khôi phục | Đã hoàn thiện | Chặn quyền ở máy chủ, đã có kiểm thử |
| Kích hoạt thiệp đã trả tiền | Cần cải tiến | Làm tay trong Google Sheet |
| Quản lý người dùng, thiệp, đơn hàng, gói, nội dung trang chủ, danh mục, hiệu ứng | Chưa có | |
| Quản lý nhạc | Cần cải tiến | Gõ trực tiếp vào Sheet |

### Điện thoại, trợ năng, tìm kiếm
| Hạng mục | Tình trạng | Ghi chú |
|---|---|---|
| Hiển thị ở iPhone 13 giả lập và 1440 | Đã hoàn thiện | 6 trang không tràn ngang, không lỗi JS |
| Trợ năng | Cần cải tiến | Trang chủ: 97 chỗ chữ thiếu tương phản. Trình sửa: 12 nút bật/tắt không có tên đọc được, lại nằm trong thanh bấm khác. Studio: 2 lỗi |
| SEO | Cần cải tiến | Có title và mô tả; thiếu `robots.txt`, sitemap, ảnh chia sẻ, canonical, biểu tượng trang |
| Ảnh chia sẻ Zalo/Facebook theo từng thiệp | Chưa có | Mọi thiệp hiện cùng một tiêu đề chung |
| Thiệp của khách không cho Google lập chỉ mục | Chưa có | Nên thêm sớm vì có tên, địa chỉ, số tài khoản |
