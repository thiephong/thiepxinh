# Thiệp Online: web dịch vụ tạo thiệp cưới

Web tĩnh (HTML/JS, không cần build) + backend Google Apps Script lưu dữ liệu vào Google Sheet và ảnh vào Google Drive.

## Cấu trúc

| File | Vai trò |
|---|---|
| `index.html` | Trang chủ, thư viện mẫu (lọc theo màu, xem trước, xem demo), hỏi đáp. Không ghi giá ở đây |
| `bang-gia.html` | Bảng giá, nơi duy nhất hiện giá ngoài lúc thanh toán |
| `editor.html` | Trình chỉnh sửa: form bên trái, xem trước trực tiếp bên phải (điện thoại thì có 2 tab), tự lưu, đổi mẫu, xuất bản |
| `quan-tri.html` | Trang quản trị (chỉ tài khoản trong `ADMINS` của `Code.gs`): đơn chờ duyệt, kích hoạt, nâng hạng, gia hạn, khách hàng, giá, hạng và ẩn hiện mẫu, nhạc, nhật ký |
| `my.html` | Thiệp của tôi: số liệu, việc nên làm tiếp, bản nháp, nhân bản, thùng rác 30 ngày, trạng thái dùng thử, lấy link theo tên khách, danh sách khách tham dự, lời chúc, kích hoạt, xoá |
| `khach.html` | Sổ khách mời: nhập/xuất Excel, nhóm, link và QR riêng, đã gửi/đã xem/đã trả lời, lời chúc. Mã ở `assets/khach.js`, đọc ghi Excel ở `assets/excel.js` |
| `t.html` | Trang khách xem thiệp: `t.html?id=MÃ_THIỆP&g=MÃ_KHÁCH` (link riêng trong sổ khách) hoặc `&k=Tên khách` (link kiểu cũ, vẫn dùng được) |
| `assets/config.js` | **Cấu hình duy nhất cần sửa** |
| `assets/engine.js` | Bộ máy dựng thiệp, các khối dùng chung và hiệu ứng |
| `templates/*.js` | Mỗi file là một mẫu thiệp |
| `backend/Code.gs` | Backend Apps Script |

## Chạy thử ngay (chế độ demo)

Để `API_URL` trống trong `assets/config.js`. Mở thư mục bằng một web server bất kỳ, ví dụ:

```
cd thiep-online
python -m http.server 8000
```

Rồi vào `http://localhost:8000`. Ở chế độ demo, đăng nhập là giả và dữ liệu chỉ lưu trong trình duyệt. Có thêm nút "Giả lập đã kích hoạt" để thử luồng thanh toán.

## Cài backend

1. Tạo một Google Sheet mới, vào **Tiện ích mở rộng > Apps Script**, xoá code mẫu và dán toàn bộ `backend/Code.gs`.
2. Điền `CLIENT_ID` (bước 4) và email của bạn vào `ADMINS`.
3. Chọn hàm `setup`, bấm **Chạy** và cấp quyền. Sheet sẽ có 4 trang Users, Cards, RSVP, Wishes, và Drive có thư mục chứa ảnh khách tải lên.
4. Lấy Client ID: vào Google Cloud Console > APIs & Services > Credentials > Create OAuth client ID > Web application. Thêm tên miền web vào **Authorized JavaScript origins**, ví dụ `https://thiepxinh.vn` và `http://localhost:8000`.
5. Vào **Triển khai > Tùy chọn triển khai mới > Ứng dụng web**, chọn *Thực thi với tư cách: Tôi* và *Người có quyền truy cập: Bất kỳ ai*. Copy URL kết thúc bằng `/exec`.
6. Mỗi lần sửa `Code.gs`: giữ lại dòng `DEFAULT_SHEET_ID` đang có trong Apps Script (kho mã công khai để trống), rồi vào **Quản lý tùy chọn triển khai > Sửa > Phiên bản mới** để URL cũ nhận code mới.

## Cấu hình web (`assets/config.js`)

- `API_URL`: URL `/exec` ở bước 5
- `CLIENT_ID`: giống trong `Code.gs`
- `BRAND`, `PRICE`, `PRICE_NOTE`, `TRIAL_DAYS` (phải khớp với `Code.gs`)
- `BANK`: `bin` là mã ngân hàng theo VietQR (VCB 970436, TCB 970407, MB 970422, ACB 970416, VPB 970432, TPB 970423, BIDV 970418, VTB 970415), kèm số tài khoản và tên chủ tài khoản. Mã QR thanh toán tự điền số tiền và nội dung `TX <mã thiệp>`.
- `DEMO_PHOTOS`: ảnh cưới mẫu (bạn có quyền dùng) để thư viện mẫu trông đẹp hơn ô giữ chỗ. Bỏ file vào `assets/demo/` rồi liệt kê đường dẫn.

## Đưa web lên mạng

Đẩy cả thư mục lên GitHub rồi bật **GitHub Pages**, hoặc dùng Cloudflare Pages, Netlify. Gắn tên miền riêng nếu có, và nhớ thêm tên miền đó vào Authorized JavaScript origins.

## Kích hoạt thiệp khi khách đã chuyển khoản

Mở Google Sheet, menu **Thiệp > Kích hoạt theo mã thiệp…**, rồi nhập mã khách gửi qua Zalo. Cách khác: chọn dòng trong trang Cards và bấm **Kích hoạt thiệp ở dòng đang chọn**. Thiệp được mở trong `PAID_DAYS` ngày.

Muốn ẩn một lời chúc không phù hợp: trong trang Wishes, gõ `x` vào cột `hidden`.

### Hạng mẫu và giá
- Tiêu chuẩn 99.000đ, Cao cấp 149.000đ. Sửa giá và danh sách mẫu Cao cấp ở `assets/config.js` (`PRICE`, `PRICE_PREMIUM`, `PREMIUM`) **và** ở đầu `backend/Code.gs` (cùng tên). Hai nơi phải khớp, `node tests/backend_test.js` sẽ báo nếu lệch.
- Khi kích hoạt, Google Sheet hỏi lại đúng số tiền cần nhận theo mẫu đang dùng.
- Khách đã trả hạng Tiêu chuẩn muốn dùng mẫu Cao cấp: chuyển thêm 50.000đ với nội dung `NANG <mã thiệp>`, admin vào menu **Thiệp > Nâng hạng Cao cấp theo mã thiệp…**.
- Nếu Apps Script tạo riêng, không gắn với Sheet (không thấy menu Thiệp): mở dự án Apps Script, điền mã thiệp vào `MA_KICH_HOAT`, chọn hàm `kichHoat` hoặc `nangHang` rồi bấm **Chạy**. Nhật ký thực thi ghi số tiền phải nhận.
- Thiệp kích hoạt trước khi có hạng (cột `paidTier` trống) được đổi mẫu tự do.

## Thêm mẫu thiệp mới

1. Copy một file trong `templates/`, đổi `id`, `name`, `tags`, `color`, rồi sửa biến màu và font trong `css`, phần `cover` (màn mở thiệp) và `hero` (phần đầu thiệp).
2. Chụp ảnh bìa: `python3 tools/chup-anh-bia.py <id>`, rồi chạy `python3 tools/tao-danh-muc.py --anh` để cập nhật danh mục, trang riêng `mau/<id>.html`, ảnh chia sẻ và sitemap. Không phải sửa trang nào bằng tay. **Sửa một tệp mẫu có sẵn cũng phải chạy lại lệnh này** để khách nhận bản mới.

Các khối giữa thiệp (thông tin, album, lịch, bản đồ, lịch trình, lưu bút, hộp quà) dùng chung cho mọi mẫu. Mẫu mới chỉ cần đổi màu và font là đã khác hẳn.

## Tốc độ, sao lưu và sổ khách (máy chủ)

- **Nội dung thiệp được giữ tạm 10 phút** (`CARD_CACHE`). Chủ thiệp lưu, khách gửi lời chúc, ẩn lời chúc hay kích hoạt qua menu thì khách thấy ngay. **Sửa tay thẳng trong Google Sheet** thì chậm nhất 10 phút khách mới thấy.
- **Sao lưu hằng ngày:** đặt lịch một lần trong Apps Script: biểu tượng đồng hồ (Trình kích hoạt) > Thêm trình kích hoạt > hàm `viecHangNgay` > Theo thời gian > Hằng ngày > 2–3 giờ sáng. Bản sao nằm trong thư mục Drive "Thiệp Xinh - Sao lưu dữ liệu", giữ 14 bản. Khôi phục: mở bản sao, chép dữ liệu cần lấy về Sheet chính.
- **Trang `Guests`:** khách mời, mỗi khách một mã link riêng (`&g=`). **Trang `Views`:** lượt mở thiệp, mỗi đêm gộp theo ngày.
- Mã phiên đăng nhập lưu dạng băm. Không thêm lệnh nào cần quyền Google mới (ví dụ `ScriptApp`, `MailApp`) mà không báo trước: chủ script phải cấp quyền lại, trong lúc chờ máy chủ sẽ ngừng.

## Giới hạn cần biết

- **Nhạc từ Google Drive** đôi khi không phát được, nhất là với file lớn hoặc khi nhiều người nghe cùng lúc. Nên khuyên khách dán link mp3 từ nơi khác, hoặc sau này chuyển nhạc sang Cloudflare R2.
- **Ảnh xem trước khi gửi link qua Zalo/Facebook** sẽ giống nhau cho mọi thiệp, vì trang tĩnh không đổi được thẻ og theo từng thiệp. Muốn mỗi thiệp có ảnh riêng thì cần thêm một máy chủ nhỏ (ví dụ Cloudflare Worker).
- **Apps Script** chịu được vài trăm thiệp và vài nghìn lượt xem mỗi ngày. Khi lớn hơn thì chuyển sang Firebase hoặc Supabase. Chỉ cần viết lại `assets/api.js`, giao diện giữ nguyên.
- Mỗi thiệp nhận tối đa 3.000 xác nhận và 3.000 lời chúc, 200 lượt gửi trong 10 phút (`MAX_GUEST_ROWS`, `RATE_CARD`, `RATE_GUEST` trong `Code.gs`).
- Mỗi tài khoản được giữ tối đa 3 thiệp đang dùng thử, để tránh bị lạm dụng.
