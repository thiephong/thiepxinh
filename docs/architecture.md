# Kiến trúc

| Lớp | Hiện tại | Tệp |
|---|---|---|
| Giao diện | Web tĩnh HTML/CSS/JS, không cần build, trên GitHub Pages | `*.html`, `assets/` |
| Thiệp | `TX` dựng thiệp từ mẫu + dữ liệu; mẫu kéo thả dùng `TXC` | `assets/engine.js`, `assets/canvas.js`, `templates/` |
| Máy chủ | Google Apps Script, một cổng `doPost`, chọn việc theo `a` | `backend/Code.gs` |
| Dữ liệu | Google Sheet; ảnh, nhạc trên Google Drive; bộ nhớ tạm CacheService | xem `database-schema.md` |
| Đăng nhập | Google; máy chủ kiểm token rồi cấp phiên riêng | |

## Nguyên tắc
- Quyền chủ thiệp và quyền admin kiểm ở máy chủ trong từng lệnh. Giao diện chỉ ẩn nút cho gọn.
- `localStorage` chỉ giữ phiên đăng nhập và bản đang soạn khi mất mạng. Dữ liệu thật nằm trên máy chủ.
- Không có khoá bí mật trong mã giao diện.
- Sao lưu Sheet mỗi đêm, giữ 14 bản; sao lưu tay trước mỗi lần đổi máy chủ.
- Quay lui: web dùng thẻ git trước mỗi lần đưa lên; máy chủ chọn lại phiên bản triển khai trước.

## Khi nào chuyển máy chủ
Chủ dự án đã chọn dùng Apps Script miễn phí. Dấu hiệu cần chuyển sang Supabase và thiết kế sẵn: xem `upgrade-roadmap.md`.
