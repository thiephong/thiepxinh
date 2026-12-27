# Lộ trình nâng cấp Thiệp Xinh

**Quyết định 27/12/2026: giữ Google Apps Script + Google Sheet miễn phí.** Các phần khác vẫn là đề xuất chờ duyệt.

## Làm gì với Apps Script miễn phí

Các module khách mời, bảng điều khiển và quản trị đều làm được. Chỉ thêm trang dữ liệu mới, không sửa hay xoá cột cũ.

| Trang mới trong Sheet | Cột chính |
|---|---|
| `Guests` (đã có) | id (mã link ngẫu nhiên), cardId, group, title, name, phone, max, note, sentAt, created |
| `Views` (đã có) | cardId, gid, at, n: mỗi lượt mở một dòng, mỗi đêm gộp theo ngày |
| `Plans` | mã, tên, giá, giới hạn (JSON), đang bán |
| `Orders` | mã, cardId, plan, số tiền, trạng thái, người xác nhận |
| `Site` | nội dung trang chủ sửa từ Admin |
| `Log` | ai, làm gì, lúc nào |

Cột thêm vào cuối `Cards`: `published` (bản khách đang xem, tách khỏi bản nháp), `plan`, `deletedAt`.

### Cách giữ cho nhanh và bền
- Lưu tạm nội dung thiệp bằng CacheService: khách mở thiệp không phải đọc Sheet, xoá bản tạm mỗi khi chủ thiệp lưu. Đo lại bằng số thật sau khi làm.
- Nhập Excel đọc ngay trong trình duyệt, gửi lên một lần cả danh sách.
- Mã QR vẽ ngay trong trình duyệt.
- Lượt xem ghi thêm dòng, không khoá, nên không chặn khách xác nhận tham dự.
- Sao chép Sheet hằng ngày sang Drive bằng lịch chạy của Apps Script, giữ 14 bản.

### Giới hạn phải chấp nhận
- 30 lượt chạy cùng lúc cho toàn dịch vụ. Lúc nhiều đám cưới cùng gửi thiệp sẽ chậm hoặc có lượt lỗi, nên khách phải được báo lỗi và gửi lại được (đã làm ở đợt 0).
- Ảnh và nhạc vẫn nằm trên Google Drive.
- Chưa có ảnh chia sẻ Zalo riêng cho từng thiệp.
- Phân quyền dựa hoàn toàn vào mã trong `Code.gs`, nên hành động mới nào cũng phải có kiểm thử "người khác không đọc được".
- GitHub Pages không cho phép dùng miễn phí để chạy dịch vụ kinh doanh. Việc này tách khỏi chuyện máy chủ, vẫn cần chọn chỗ đặt web khác.

### Khi nào nên tính lại Supabase
Một trong các dấu hiệu: hơn 300 thiệp đang hoạt động, mở thiệp thường xuyên trên 3 giây dù đã lưu tạm, hoặc nhật ký Apps Script báo lỗi quá tải nhiều ngày liền. Đây là ngưỡng ước lượng, sẽ chỉnh theo số đo thật.

## Gói dịch vụ (đề xuất để bạn chọn)

| | Free | Premium | Pro |
|---|---|---|---|
| Giá | 0đ | 99.000đ mỗi thiệp | 149.000đ mỗi thiệp |
| Tương ứng hiện nay | Dùng thử 3 ngày | Tiêu chuẩn | Cao cấp |
| Mẫu | Xem và thử mọi mẫu | Mẫu Tiêu chuẩn | Mọi mẫu |
| Khách mời có link riêng | 20 | 300 | Không giới hạn |
| Ảnh album | 5 | 20 | 40 |
| Nhập/xuất Excel, QR từng khách | Không | Có | Có |
| Thời hạn | 3 ngày | 12 tháng | 12 tháng |

Thiệp đã trả tiền giữ nguyên quyền lợi đang có. Mọi con số nằm trong bảng `plans`, sửa được từ Admin.

## Các đợt

| Đợt | Nội dung | Điều kiện xong |
|---|---|---|
| **0. Vá lỗi** | L1–L5, chặn lập chỉ mục thiệp khách, nút bật/tắt có tên, giới hạn gửi dồn dập | Xong, lên trang thật 27/12/2026 |
| **1. Design System và trang chủ** | Bảng màu ivory, champagne, beige, olive; chữ; nút, thẻ, ô nhập, hộp thoại, trạng thái tải/trống/lỗi; trang chủ mới | Xong, lên trang thật 27/12/2026 |
| **2. Kho mẫu** | Tìm tên, lọc màu/phong cách/hạng, trang chi tiết có đường dẫn riêng, xem điện thoại và máy tính, chỉ tải mã mẫu đang xem | Xong, lên trang thật 27/12/2026. "Phổ biến" để sau, khi có số lượt xem thật |
| **3. Tốc độ và nền dữ liệu** | Lưu tạm thiệp, các trang dữ liệu mới, sao lưu hằng ngày | Xong 27/12/2026 (máy chủ phiên bản 9). Mở thiệp: khoảng 3,2 giây còn 1,2 giây ở các lượt sau lượt đầu |
| **4. Khách mời** | Nhập Excel có xem trước và báo dòng lỗi, nhóm, link và QR riêng, đã gửi/đã xem/đã xác nhận, lọc, xuất Excel | Xong, lên trang thật 27/12/2026 (máy chủ phiên bản 10). Đã thử với 1.000 khách |
| **5. Bảng điều khiển và trình sửa** | Nháp tách khỏi bản xuất bản, nhân bản, thùng rác, lượt xem | |
| **6. Admin** | Người dùng, thiệp, đơn hàng, gói, nhạc, danh mục, nội dung trang chủ | Người thường không vào được cả giao diện lẫn API |
| **7. Kinh doanh** | Tên miền, nơi đặt web mới, đơn hàng xác nhận tay | Thanh toán tự động chỉ làm khi đã chọn nhà cung cấp |

"Đã gửi" là trạng thái chủ thiệp bấm hoặc tự ghi khi bấm nút chia sẻ; web không biết chắc tin Zalo đã đến. "Đã xem" ghi khi link riêng được mở, nên khách chuyển tiếp link cũng tính.

## Quay lui

1. Mỗi đợt có nhánh riêng, gắn thẻ `truoc-dot-N` trước khi lên trang thật.
2. `Code.gs` mới luôn chạy được với trang cũ và ngược lại, nên thứ tự cập nhật không làm gián đoạn. Trong Apps Script chọn lại phiên bản triển khai trước đó là quay về.
3. Không đổi mã thiệp. Link cũ `?id=…&k=Tên` luôn được đọc.

## Cần chủ dự án quyết định

1. Bảng gói ở trên: giới hạn và thời hạn gói Free.
2. Tên miền và nơi đặt web thay GitHub Pages.
3. Nhà cung cấp thanh toán tự động (chưa cần ngay).

---

# Phụ lục: phương án Supabase (để dành)

## Kiến trúc đích

```
Tên miền riêng
  ├─ Nơi đặt web tĩnh cho phép kinh doanh: giao diện, 42 mẫu
  │    └─ hàm nhỏ ở biên: thẻ chia sẻ (tên, ảnh) riêng cho từng thiệp
  └─ Supabase
       ├─ Auth: đăng nhập Google
       ├─ Postgres + Row Level Security
       ├─ Storage: ảnh, nhạc
       └─ Edge Functions: việc công khai của khách, việc của admin, đơn hàng
Địa chỉ cũ thiephong.github.io/thiepxinh: giữ chạy, chuyển tiếp kèm nguyên ?id= và &k=
```

Giữ nguyên: bộ dựng thiệp, mẫu, Studio, định dạng dữ liệu thiệp, mã thiệp cũ.

## Bảng dữ liệu

| Bảng | Cột chính |
|---|---|
| `profiles` | id (từ Auth), email, tên, vai trò `user`/`admin` |
| `plans` | mã, tên, giá, giới hạn (JSON), đang bán hay không. Admin sửa được |
| `cards` | mã công khai (giữ mã cũ), chủ, mẫu, `draft`, `published`, `rev`, trạng thái, gói, ngày hết hạn, `deleted_at` |
| `card_members` | thiệp, người, vai trò: để cô dâu và chú rể cùng sửa |
| `guest_groups` | thiệp, tên nhóm (nhà trai, nhà gái, gia đình, bạn bè, tự đặt) |
| `guests` | thiệp, nhóm, danh xưng, tên, điện thoại, mã link ngẫu nhiên, `sent_at`, `first_viewed_at`, `last_viewed_at` |
| `rsvps` | thiệp, khách (**mỗi khách một dòng**), đến hay không, số người, câu trả lời |
| `wishes` | thiệp, khách, nội dung, ẩn |
| `card_views` | thiệp, ngày, số lượt (đếm gộp, không lưu IP) |
| `templates`, `template_versions`, `categories` | chuyển từ Sheet và Drive |
| `assets`, `music` | tệp, loại, giấy phép sử dụng |
| `orders` | thiệp, gói, số tiền, nội dung chuyển khoản, trạng thái, ai xác nhận |
| `site_content` | nội dung trang chủ sửa từ Admin |
| `audit_log` | ai làm gì, lúc nào |

## Phân quyền (RLS)

| Dữ liệu | Người lạ có link | Chủ thiệp | Admin |
|---|---|---|---|
| Thiệp đã xuất bản | Đọc qua hàm, chỉ các trường cần hiển thị | Đọc, sửa thiệp của mình | Có |
| Bản nháp, sổ khách, đơn hàng | Không | Chỉ của mình | Có, có ghi nhật ký |
| Gửi xác nhận, lời chúc | Qua hàm, có giới hạn tần suất | Đọc, ẩn | Có |
| Gói, giá, trạng thái đã trả tiền | Chỉ đọc giá | Chỉ đọc | Chỉ admin sửa |

Khoá `service_role` chỉ nằm trong Edge Functions. Bảng nào cũng bật RLS và có kiểm thử "người khác không đọc được".


## Đợt 5: bảng điều khiển và trình sửa (nhánh `bang-dieu-khien`)

- Bản nháp tách khỏi bản khách đang xem. Trang `Cards` thêm ba cột cuối `draft`, `draftAt`, `deletedAt`; `template` và `data` vẫn là bản khách thấy.
- Nhân bản thiệp, thùng rác 30 ngày (dọn trong lịch chạy hằng đêm).
- Thiệp của tôi: lượt mở, khách mời, người sẽ đến và một việc nên làm tiếp.
- Thứ tự triển khai: máy chủ trước, trang web sau. Quay lui trang web thì không cần quay lui máy chủ, vì lệnh `save` cũ vẫn chạy.

## Đợt 6: trang quản trị (nhánh `quan-tri`)

- `quan-tri.html` + `assets/quan-tri.js`. Máy chủ kiểm quyền admin ở từng lệnh `ad…`.
- Trang tính mới: `Orders` (đơn chờ, đã thu, đã huỷ), `Settings` (giá, hạng, mẫu ẩn, thông báo), `Log` (nhật ký admin).
- Giá và danh sách Cao cấp trong `config.js`, `Code.gs` giờ là giá trị gốc; bản lưu trong `Settings` được ưu tiên.
- Khách bấm "Tôi đã chuyển khoản" thì có đơn chờ, admin xác nhận mới mở thiệp. Có hoàn tác.
- Chưa làm: gói Free/Premium/Pro, thanh toán tự động, sửa toàn bộ nội dung trang chủ, gửi email báo đơn (cần thêm quyền Google).

## Đợt 6b (nhánh `bao-mat-2`, máy chủ phiên bản 13)

- Máy chủ bỏ những mục chủ thiệp đang ẩn khỏi dữ liệu gửi khách (`bocMucAn`), giới hạn số tệp tải lên, dọn tệp của thiệp đã xoá hẳn trong lịch hằng đêm (trang tính `Files`).
- Mẫu tự do: `TXC.theoMuc` áp công tắc ẩn/hiện và tự thêm khối lời chúc, chuyện tình yêu, buổi tiệc khác, trang phục.
- Trang chủ sửa được trong trang quản trị: thẻ nào có `data-nd` trong `index.html` là sửa được.
- Kiểm thử mới: `muc_an_test.py`, `nhanh_test.py`.
