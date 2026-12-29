# Nhật ký thay đổi

## 29/12/2026
- Màn chờ, phần 2: Thước Phim, Băng Tinh, Giấy Dó, Nắng Kem, Chuyến Bay; Sương Cẩm Tú có tên khách ở màn chờ.
- Màn chờ mở thiệp: hệ dùng chung `TXL.mc` (nền chất liệu, hoa nhoè tiền cảnh, nút), làm lại 12 mẫu; tên khách hiện ở màn chờ của mọi mẫu canvas trừ Sương Cẩm Tú. Nghiên cứu: `research/vivu-opening-screen-*.md`.
- Trang tạo thiệp: chưa thêm ảnh thì khung xem trước mượn ảnh mẫu (có ghi rõ, không lưu vào thiệp).
- Bảng giá: thêm bảng so sánh Dùng thử, Tiêu chuẩn, Cao cấp.
- Dữ liệu cấu trúc cho Google ở trang chủ và trang mẫu; mô tả riêng cho hai trang pháp lý; sửa trợ năng ở studio.

## 28/12/2026
- Rà soát mẫu, đợt 4: màn mở trên máy tính của 13 mẫu tràn viền nằm trong một cột như tờ thiệp, hết cắt cụt hai bên; tờ thiệp canvas có bóng trên nền ngoài; 11 mẫu ẩn được kiểm cùng tiêu chuẩn; 56 mẫu không lỗi mã, ảnh hỏng hay tràn ngang.
- Rà soát mẫu, đợt 3 (màn mở): Lavender thành vòm tử đằng vén ra, sương tan lộ ảnh; Đĩa Nhạc sáng hơn, đĩa bay đúng vào mâm đĩa đầu thiệp; Kỷ Niệm mở ra trang dán ảnh; Bưu Ảnh bỏ chữ đè ảnh; Ngà Kim bớt phóng to. Dòng "Chạm để…" không hiện lại sau khi mở.
- Rà soát mẫu, đợt 2 (bên trong 45 mẫu đang bán): tờ lịch 5 hàng giãn đầy khung; tên người, cha mẹ, địa chỉ co cho vừa một dòng; nút lời chúc bo góc theo mẫu; phong bì mừng khép sát lời ghi; Cuộn Thư Hỷ đổi khung quạt sang khung tròn; Vườn Xuân chú thích nằm trong khung ảnh; Green Love Việt hoá, lời cảm ơn không đè mặt; Lan Ngọc, Lavender đúng phông ở lời chúc; Rượu Vang, Vườn Ô Liu hoa không che ngày cuối tháng.
- Rà soát mẫu, đợt 1 (màn chờ và hiệu ứng mở của 45 mẫu đang bán): thiệp hé ra từ giữa thay cho mờ chồng hai ảnh, bớt đoạn đứng yên; Ngọc Trai không hiện lại bìa sau khi voan bay; Green Love chờ khách chạm mới mở; Lan Ngọc và Thư Tay có chữ, có chiều sâu ngay khi rút thư; Màn Nhung, Nến Trắng, Sen Sớm chỉnh ánh sáng và chữ; chữ nhắc mở thiệp to và rõ hơn ở 7 mẫu.
- Mẫu: Hộp Thư Hồng ảnh không thò khỏi đáy phong bì; Rượu Vang hoa không che mặt; Lan Ngọc hộp quà mở không chồng hình, dải ảnh không mất đầu; Sen Sớm khung cánh sen thay mép cọ; Voan Sương đưa voan ra sau ảnh. Khung ảnh ngang ở mọi mẫu không cắt mất đầu người.
- Thiệp làm tay: nút Xem mở đúng trang riêng.
- Đi thử như khách mới trên trang thật, sửa: nhập danh sách không có dòng tiêu đề không còn mất người đầu; bản dùng thử cho thêm phần còn chỗ; hộp chuyển khoản có nút sao chép và cách lưu mã trên điện thoại; nút Tạo thiệp mới tới thẳng kho mẫu.
- Trang web tự báo lỗi về mục Lỗi trong Quản trị (trang `Errors`, giữ 30 ngày, không có tên, email hay mã thiệp); máy chủ cũng ghi lỗi của chính nó và của việc hằng ngày. (máy chủ v19)
- Email báo khách khi thiệp được kích hoạt, nâng hạng, gia hạn; admin bỏ chọn được. Email nhắc trước khi hết dùng thử (36 giờ) và hết 12 tháng (14 ngày), mỗi mốc một thư, tắt được trong Thiệp của tôi. (máy chủ v19: `Users.khongNhac`, `Cards.nhacHan`)
- Email báo đơn mới tới tài khoản quản trị (máy chủ v18, cần quyền gửi email: chạy `thuEmail` một lần và đồng ý trước khi triển khai).
- Nhắc khách chưa trả lời, và lời cảm ơn sau cưới kèm ảnh (máy chủ v17: cột `Guests.nhacAt`, `Guests.camAt`; `data.camOn` chỉ gửi cho khách khi đã bật).
- Tạo thiệp nhanh bốn bước (tên, ngày giờ, địa điểm, ảnh) cho thiệp mới. Trình sửa đầy đủ giữ nguyên, bấm "Tự điền từng mục" để vào thẳng.
- Sau khi chạy thử trên trang thật (máy chủ v16): số tài khoản mẫu không bao giờ hiện cho khách mời; bấm Xuất bản thì trang chỉ ra phần nào còn chữ mẫu; khách có link riêng thấy mã QR vào tiệc sau khi báo đến; lệnh đọc bị treo thì tự gọi lại; sổ khách mở bằng một lượt gọi; tải ba ảnh cùng lúc; ẩn và xoá thiệp đổi ngay trên màn hình.
- Bản dùng thử: tối đa 20 khách và 5 ảnh, sửa được trong Quản trị. Thiệp đã trả tiền không giới hạn; thiệp đã vượt sẵn không bị chặn lưu. (máy chủ v15)
- Quản trị: nhập đánh giá thật của khách (phải xác nhận khách đồng ý), kho ảnh trang trí dùng trong Studio.
- Sổ khách: xếp bàn tiệc, check-in bằng QR cả khi mất mạng, link nhờ người đón khách, QR hàng loạt, Excel có bàn và giờ tới. (máy chủ v14)
- Thiệp của tôi: tổng quan khi có nhiều thiệp, thanh khách trả lời, tạm ẩn thiệp.
- Trình sửa: hoàn tác và làm lại (nút và Ctrl+Z), màu nhấn, 13 phông cho tên, đổi thứ tự các phần, nút bật tắt không còn lồng trong tiêu đề.
- Kho mẫu: 10 phong cách xếp tay (`tools/xep-loai-mau.txt`), lọc bố cục và mùa, nút Xem thử và Dùng mẫu trên thẻ. Trang mẫu: nút nhảy tới từng phần của thiệp.
- Trang chủ mới: thông điệp "Một đám cưới. Hàng trăm lời mời riêng.", điện thoại mở thiệp thật ngay ở đầu trang, tính năng minh hoạ bằng màn hình thật, phần thiệp mang tên khách, phần sổ khách.
- Phong bì bằng ảnh giấy thật; nút Zalo màu xanh; giá chuyển sang trang Bảng giá riêng.
- Mẫu mới: Giấy Dó, Rượu Vang, Giai Điệu Tím. Ảnh cưới riêng cho 10 mẫu cũ.

## 27/12/2026
- Quản trị, bản nháp, nhân bản, thùng rác, sổ khách mời, Excel, QR riêng, kho mẫu có tìm và lọc, bộ thiết kế mới. Xem `upgrade-roadmap.md`.
