# Lộ trình nâng cấp Thiệp Xinh

Đây là **đề xuất chờ duyệt**. Chưa có phần nào được triển khai.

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
| **0. Vá lỗi** | Sửa L1–L5 trên máy chủ hiện tại, chặn lập chỉ mục thiệp khách, sửa nút bật/tắt không tên | Có kiểm thử luồng khách hàng, đạt ở máy tính và điện thoại |
| **1. Design System và trang chủ** | Bảng màu ivory, champagne, beige, olive; chữ; nút, thẻ, ô nhập, hộp thoại, trạng thái tải/trống/lỗi; trang chủ mới | Đạt tương phản AA, duyệt bản xem trước rồi mới lên trang thật |
| **2. Kho mẫu** | Tìm tên, lọc màu/phong cách/hạng, trang chi tiết có đường dẫn riêng, xem điện thoại và máy tính, chỉ tải mã mẫu đang xem | `t.html?demo=` cũ còn chạy |
| **3. Nền Supabase** | Dự án thử, bảng, RLS, đăng nhập, lớp `api.js` mới, chuyển thử bản sao dữ liệu | Kiểm thử quyền đạt; số dòng và nội dung khớp 100% |
| **4. Bảng điều khiển và trình sửa** | Nháp tách khỏi bản xuất bản, tự lưu có chống ghi đè, nhân bản, thùng rác, lượt xem | |
| **5. Khách mời** | Nhập Excel có xem trước và báo dòng lỗi, nhóm, link và QR riêng, đã gửi/đã xem/đã xác nhận, lọc, xuất Excel | Thử với 1.000 khách, dùng được bằng một tay trên điện thoại |
| **6. Admin** | Người dùng, thiệp, đơn hàng, gói, nhạc, danh mục, nội dung trang chủ | Người thường không vào được cả giao diện lẫn API |
| **7. Chuyển hẳn và kinh doanh** | Tên miền, nơi đặt web mới, ảnh chia sẻ riêng, đơn hàng xác nhận tay | Thanh toán tự động chỉ làm khi đã chọn nhà cung cấp |

Đợt 1 và 2 không phụ thuộc Supabase nên làm được ngay trên hạ tầng hiện tại.
"Đã gửi" là trạng thái chủ thiệp bấm hoặc tự ghi khi bấm nút chia sẻ; web không biết chắc tin Zalo đã đến. "Đã xem" ghi khi link riêng được mở, nên khách chuyển tiếp link cũng tính.

## Chuyển dữ liệu và quay lui

1. Sao chép Sheet và Drive, không xoá bản gốc.
2. Nhập vào dự án thử, giữ nguyên mã thiệp, đối chiếu từng thiệp.
3. Chọn giờ ít khách, tạm khoá sửa, nhập lần cuối, đổi `api.js`.
4. Apps Script để ở chế độ chỉ đọc ít nhất 30 ngày. Có sự cố thì đổi lại `api.js` cũ và chép ngược phần phát sinh.
5. Mỗi đợt có nhánh riêng, gắn thẻ `truoc-dot-N` trước khi lên trang thật.
6. Link cũ `?id=…&k=Tên` luôn được đọc; link mới dùng mã khách.

## Cần chủ dự án quyết định

1. Dùng Supabase hay ở lại Apps Script.
2. Tên miền và nơi đặt web thay GitHub Pages.
3. Bảng gói ở trên: giới hạn và thời hạn gói Free.
4. Nhà cung cấp thanh toán tự động (chưa cần ngay).
