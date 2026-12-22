# Lan Ngọc — Ghi chú triển khai

## 1. Hướng đi

- **Dạng mẫu:** mẫu **canvas** (dữ liệu JSON gồm các phần và các lớp), giống `templates/canvas-tulip.js`.
  - Mẫu gốc cũng là một canvas tự do, nên đây là cách tái tạo sát nhất.
  - Studio (Canvas Editor) đã hỗ trợ sửa kiểu mẫu này.
- **Id mẫu:** `lan-ngoc`. Tệp `templates/lan-ngoc.js`.
- **Git:** làm trên branch riêng `lan-ngoc`, tách từ `main`. Không sửa các mẫu đang có.
- **Khổ thiết kế:** 430px, khổ chuẩn của canvas Thiệp Xinh. Toạ độ đo từ mẫu gốc (375px) nhân hệ số 1,147.
- **Dữ liệu tách khỏi giao diện:** tên, ngày, gia đình, địa điểm, ảnh, ngân hàng lấy từ dữ liệu thiệp qua các trường bind (`couple.groom`, `date.dmy`, `guest`…). Các widget dạng dòng chảy dùng engine sẵn có: lịch, RSVP, lời chúc, mừng cưới, thư viện ảnh, bản đồ.

## 2. Bố cục phần (dự kiến)

| Phần canvas | Kiểu | Nội dung |
|---|---|---|
| cover | opening `envelope-pearl` | Phong bì ngà, khuy ngọc, thẻ lời mời |
| s-hero | free | Khẩu hiệu, ảnh mặt nạ sóng, khung kính-ngọc, lan, tấm kính lời mời, tên hội tụ, ngọc lơ lửng |
| s-family | free | Hoạ tiết tim, tiêu đề, câu Hurricane, 2 thẻ kính, ảnh tròn lơ lửng |
| s-time | free + widget lịch | Tấm vòm, giờ, ngày, âm lịch, lịch, cột chữ dọc |
| s-collage | free | Dải satin, 3 ảnh mặt nạ hữu cơ, lan, câu phụ |
| s-album | flow `album` (coverflow) | Thư viện coverflow tự chạy |
| s-grid | free | 4 ảnh mặt nạ bo sóng |
| s-venue | free + widget bản đồ | Chữ dọc, ảnh sảnh, thẻ kính địa điểm, câu Hurricane |
| s-rsvp | flow `rsvp`, `wishes` | Thẻ kính mờ |
| s-gift | flow `gift` | Hộp quà hồng hai trạng thái đóng / mở |
| s-thanks | free | Cảm ơn, ảnh vòm, dải kết chữ tay |

## 3. Bổ sung cho engine canvas (tương thích ngược)

Chỉ THÊM thuộc tính mới. Mẫu cũ không dùng thì không bị ảnh hưởng.

1. `props.mask` cho lớp ảnh: `mask-image` bằng SVG (lib hoặc data URI), `mask-size: 100% 100%`. Có sẵn các mặt nạ: wave, oval, arch, wavy-rect, blob.
2. `props.blur` cho mọi lớp: `filter: blur(Npx)`, tạo tiền cảnh ngoài tiêu điểm. Kết hợp được với `dropShadow` đã có.
3. Lớp `shape` kiểu `glass`: kính mờ lượn sóng. Thông số: đường mép, độ blur, gradient ánh ngọc, viền vàng.
4. Hiệu ứng xuất hiện `converge` trong `anim.js`: tách ký tự, mỗi ký tự lệch ngẫu nhiên có seed cố định, thời lượng và độ trễ theo mục 3 của animation-analysis.
5. Opener mới `envelope-pearl` trong `anim.js`, chạy đúng mốc thời gian đã đo:
   - Nút mờ đi (0,58s).
   - Nắp lật.
   - Thẻ trượt lên.
   - Chữ hiện (0,75s / 0,9s).
   - Giữ lại để khách đọc.
   - Lớp phủ tan: opacity, blur 8px, scale 1,015, trong 1,2s.
6. Biến thể hộp quà ảnh hai trạng thái: `page.gift = {closed, open, qrWin}`.
7. Lặp `float` chỉnh được biên độ 10px và chu kỳ 3s. Đã có `data-bob`, cần thêm tham số.
8. Coverflow: chỉnh thông số cho khớp mẫu (rộng 40%, các mức scale .8/.65/.48, opacity, chuyển cảnh 0,5s, tự chạy 3s), nhưng chỉ áp dụng khi mẫu yêu cầu.

## 4. Canvas Editor

Studio đã hỗ trợ sẵn cho mẫu canvas:
- Sửa chữ, ảnh, font, màu.
- Kéo thả, xoay, lật.
- Đổi nền phần.
- Thêm, xoá phụ kiện.
- Hiệu ứng in/loop.
- Lưu nháp, xuất bản phiên bản, khôi phục.
- Khách hàng tạo bản sao riêng mà không ảnh hưởng mẫu gốc.

Phần cần thêm vào bảng thuộc tính Studio:
- Chọn mặt nạ ảnh.
- Thanh độ mờ (blur).
- Thông số kính (shape glass).
- Hiệu ứng `converge` trong danh sách hiệu ứng.
- Opener `envelope-pearl` trong danh sách màn mở.

## 5. Kiểm thử

- Chụp mẫu mới ở 375×812 tại cùng các mốc cuộn với ảnh đối chiếu (lưu nội bộ, không commit). Ghép ảnh song song để so bố cục, tỷ lệ ảnh, vị trí chữ, font, màu, khoảng cách.
- Đo mốc thời gian màn mở bằng cùng cách lấy mẫu 250ms để so với bảng ở animation-analysis.
- Hồi quy toàn bộ mẫu cũ: `tests/regression.py`. Kiểm thử Studio: `studio_test.py`, `studio_server_test.py`, `studio_mobile_test.py`.
