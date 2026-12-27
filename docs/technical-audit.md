# Kiểm toán kỹ thuật Thiệp Xinh

Ngày kiểm tra: 27/12/2026, bản `9e61e10`. Đánh giá bảo mật chi tiết được giữ riêng, không đưa vào kho mã công khai.

## Kiến trúc hiện tại

```
Trình duyệt ── GitHub Pages: HTML/JS tĩnh, không build
     │
     └─ POST ── Google Apps Script (Code.gs) ── Google Sheet (7 trang dữ liệu)
                                             └─ Google Drive (ảnh, nhạc, thiết kế JSON)
```

| Lớp | Tệp | Nhận xét |
|---|---|---|
| Bộ dựng thiệp | `assets/engine.js`, `canvas.js`, `anim.js`, `lib.js`, `templates/*.js` | Tài sản quý nhất, độc lập với máy chủ. **Giữ nguyên** |
| Cổng gọi máy chủ | `assets/api.js` | Mọi trang đi qua `window.API`: đổi máy chủ chỉ cần viết lại lớp này |
| Trang | `index`, `editor`, `my`, `t`, `studio` | CSS và JS viết thẳng trong từng trang, chưa có bộ thành phần chung ngoài `app.css` |
| Máy chủ | `backend/Code.gs` (531 dòng) | Gọn, kiểm quyền ở máy chủ |

## Dữ liệu

| Trang | Cột chính | Hạn chế |
|---|---|---|
| Users | email, token, tokenExp | Mỗi người một phiên: đăng nhập máy mới thì máy cũ bị thoát |
| Cards | id, owner, template, data (JSON), status, trialEnd, paidUntil, paidTier | Không có số phiên bản nên bị ghi đè (L2); JSON tối đa 45.000 ký tự |
| RSVP | cardId, name, attend, count, side, answers | Không có mã khách nên không chống trùng được (L5) |
| Wishes | cardId, name, msg, hidden | |
| Music, Templates, TemplateVersions | | Tốt |

## Tốc độ đo được

Máy chủ thật, mỗi lệnh đo một lần, riêng mở thiệp đo hai lần:

| Lệnh | Thời gian |
|---|---|
| Mở một thiệp | 4,5 giây, lần hai 2,6 giây |
| Danh sách mẫu Studio | 5,6 giây |
| Mã thiệp không tồn tại | 1,8 giây |

Khách mở link thấy vòng xoay vài giây trước khi thiệp hiện. Đây là điểm yếu lớn nhất về trải nghiệm.

| Trang | Mã JS của ta | Ghi chú |
|---|---|---|
| Mọi trang có thiệp, kể cả trang khách xem | gần 1 MB (khoảng 350 KB khi nén), 50 tệp | Khách chỉ xem một mẫu nhưng tải mã của cả kho. Tải đúng một mẫu sẽ nhẹ đi nhiều |

Kho tệp: thư viện hình 24 MB, ảnh mẫu 11 MB, ảnh bìa 4,7 MB. Chưa gồm phông Google và ảnh khách tải lên.

## Giới hạn hạ tầng

1. **GitHub Pages không cho phép dùng làm nơi đặt miễn phí cho dịch vụ kinh doanh trực tuyến hoặc SaaS thương mại**, và có giới hạn mềm 100 GB mỗi tháng ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Trang đang bán thiệp nên cần chuyển chỗ đặt trước khi mở rộng.
2. **Apps Script** giới hạn 30 lượt chạy cùng lúc cho mỗi tài khoản, tài khoản ở đây là chủ script ([Google](https://developers.google.com/apps-script/guides/services/quotas)). Với khoảng 2,5 giây mỗi lượt, trần lý thuyết là 12 lượt mỗi giây cho toàn hệ thống.
3. **Google Sheet** không có chỉ mục hay ràng buộc. Mở một thiệp phải đọc cả trang Wishes; mở "Thiệp của tôi" đọc cả RSVP và Cards. Càng nhiều khách càng chậm.
4. **Google Drive** không phải kho phát ảnh, nhạc chuyên dụng. Nhạc đã có lúc không phát (README).
5. Trang tĩnh không đổi được thẻ chia sẻ theo từng thiệp.

## Bảo mật: phần đang tốt

- Không có khoá bí mật nào trong mã giao diện (`config.js` chỉ chứa thông tin vốn công khai).
- Đăng nhập được máy chủ kiểm lại với Google; quyền chủ thiệp và admin đều kiểm ở máy chủ.
- Đã thử nhồi ký tự lạ vào mọi ô chữ, ảnh, nhạc, link bản đồ, tên khách và lời chúc trên tất cả mẫu, kể cả mẫu ẩn: không mẫu nào chạy mã lạ (có bài đối chứng).

Cần cải tiến: giới hạn tần suất gửi, tách dữ liệu công khai và riêng tư, sao lưu tự động, nhật ký thao tác admin.

## Kiểm thử hiện có

`backend_test` 57 đạt (chạy lại hôm nay). `studio_test`, `tier_test`, `regression`, `tuong_phan` có sẵn, lần chạy gần nhất đều đạt.
Chưa có kiểm thử cho luồng khách hàng (tạo, lưu, xác nhận, mất mạng, hai nơi cùng sửa), nên L1–L5 lọt qua. Chưa có kiểm tra tự động khi đẩy mã.

## Máy chủ mới: Supabase hay giữ Apps Script

| Tiêu chí | Apps Script + Sheet | Supabase |
|---|---|---|
| Phù hợp hiện tại | Vài trăm thiệp | Hàng chục nghìn thiệp |
| Chi phí | 0 đồng | Free 0 USD, Pro từ 25 USD/tháng |
| Tìm, lọc, thống kê khách mời | Chậm dần | Có chỉ mục |
| Phân quyền | Tự viết từng hàm | Row Level Security ở tầng dữ liệu |
| Sao lưu | Tự làm | Pro: hằng ngày, giữ 7 ngày |
| Rủi ro | Hết hạn mức thì cả dịch vụ dừng | Gói Free tạm dừng dự án sau 1 tuần không hoạt động, 500 MB dữ liệu, 1 GB tệp, không có sao lưu |

Nguồn giá: [Supabase Pricing](https://supabase.com/pricing), xem ngày 27/12/2026.

**Quyết định của chủ dự án (27/12/2026): tiếp tục dùng Apps Script miễn phí.** Supabase để lại làm phương án sau, khi chạm một trong các ngưỡng ghi ở `upgrade-roadmap.md`.
Dù chọn máy chủ nào cũng **không** viết lại bằng Next.js/React: bộ dựng thiệp và 42 mẫu đang chạy tốt.
