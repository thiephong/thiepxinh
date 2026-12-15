# Kế hoạch triển khai và tiến độ

| Giai đoạn | Việc | Trạng thái |
|---|---|---|
| 1 | Khảo sát 10 mẫu (ảnh toàn trang và mã CSS/JS), rà cấu trúc dự án | Xong. Giới hạn: chưa xem được hiệu ứng chạy thật (xem `template-catalog.md`) |
| 2 | Chọn 3 mẫu, ghi lý do | Xong (`design-system.md`) |
| 3 | Kiến trúc Template Engine, Animation Engine, dữ liệu, responsive | Xong (`architecture.md`, `animation-catalog.md`) |
| 4a | Engine: `order`, `sections`, `palette`, `anim` trong `TX.add`; nhúng `anim.js` || Xong |
| 4b | `assets/anim.js`: reveal, parallax, scene, openers (envelope, gate, film), ambient, gallery strip/polaroid, chế độ nhẹ || Xong |
| 4c | Mẫu Thư Tay || Xong |
| 4d | Mẫu Vườn Xuân || Xong |
| 4e | Mẫu Thước Phim || Xong |
| 4f | Thêm vào thư viện và trình chỉnh sửa (thêm kiểu album "Dải phim", "Polaroid") || Xong |
| 5 | Kiểm thử bằng Playwright: điện thoại 390px, máy tính 1280px, mở thiệp, cuộn, bấm nút, lỗi JS, thiếu ảnh/dữ liệu, chế độ giảm chuyển động; chụp màn hình và tinh chỉnh || Xong: 7 mẫu × 3 bộ dữ liệu × 2 chế độ chuyển động đạt; chụp màn hình 390px và 1280px |
| 6 | Tài liệu `docs/` || Xong |

## Phương án bảo toàn
- Không đổi cấu trúc dữ liệu thiệp. Chỉ thêm giá trị mới cho `gallery` (`strip`, `polaroid`).
- Mẫu cũ không khai báo `order`/`sections`/`anim` nên đi theo nhánh cũ của engine. Kiểm thử hồi quy: dựng lại 4 mẫu cũ với dữ liệu mẫu và dữ liệu kiểu cũ, so sánh danh sách section và lỗi JS trước/sau.
- Commit riêng từng giai đoạn để có thể quay lại.
- Không đụng repo `thiephong.github.io` và thiệp `huuchien-thanhnga`.
