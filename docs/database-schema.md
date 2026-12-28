# Dữ liệu

Nguồn đúng: `COLS` trong `backend/Code.gs`. Mỗi bảng là một trang trong Google Sheet riêng tư, chỉ máy chủ Apps Script đọc ghi.
Quy tắc: chỉ thêm cột vào cuối, không đổi tên, không xoá cột cũ. Máy chủ tự thêm cột mới khi chạy.

| Bảng | Cột | Ghi chú |
|---|---|---|
| `Users` | email, name, picture, token, tokenExp, created |  |
| `Cards` | id, owner, template, data, status, trialEnd, paidUntil, created, updated, paidTier, draft, draftAt, deletedAt | template + data = bản khách đang xem; draft = bản nháp chưa xuất bản |
| `RSVP` | cardId, name, attend, count, side, at, answers, gid |  |
| `Wishes` | cardId, name, msg, at, hidden |  |
| `Music` | title, artist, url |  |
| `Guests` | id, cardId, group, title, name, phone, max, note, sentAt, created, table, checkinAt, arrived, nhacAt, camAt | id = mã trên link riêng của khách (&g=); table = `Tables.id`; arrived = số người thực đến |
| `Tables` | id, cardId, name, seats, created | bàn tiệc |
| `Reviews` | id, name, text, date, photo, show, created, by | đánh giá thật do admin nhập; show = 1 thì lên trang chủ |
| `Assets` | id, name, cat, url, w, h, created, by | kho ảnh trang trí riêng, chỉ dùng trong Studio |
| `Views` | cardId, gid, at, n | lượt mở thiệp; mỗi đêm gộp lại theo ngày |
| `Orders` | id, cardId, email, kind, tier, amount, status, created, doneAt, by, note, before | kind: moi / nang / giahan; status: cho / xong / huy |
| `Settings` | key, value, updated, by |  |
| `Files` | id, email, size, at, bo | tệp khách tải lên; bo = lúc thiệp dùng tệp này bị xoá hẳn, chờ dọn |
| `Log` | at, by, what, target, detail | nhật ký thao tác của admin |
| `Templates` | id, name, category, status, currentVersion, draftFileId, draftRev, thumb, desc, tags, created, updated, updatedBy |  |
| `TemplateVersions` | templateId, version, fileId, note, created, by |  |

## Quan hệ
- `Cards.owner` → `Users.email`
- `RSVP`, `Wishes`, `Guests`, `Views`, `Orders` → `Cards.id` qua `cardId`
- `RSVP.gid`, `Views.gid` → `Guests.id` (mã ngẫu nhiên trên link riêng)
- `TemplateVersions.templateId` → `Templates.id`

## Đã thêm ở máy chủ v14, v15
Chỉ thêm cột vào cuối hoặc trang mới, dữ liệu cũ không đổi:
- `Cards`: `an` (lúc tạm ẩn, trống là đang hiện), `maQuet` (mã 20 ký tự trên link đón khách).
- `Settings.cauHinh`: thêm `trialDays`, `thuKhach`, `thuAnh`. Thiếu thì dùng hằng số trong `Code.gs`. 0 là không giới hạn.

## Trong `Cards.data` (JSON)
Hai khoá tuỳ chọn, không có thì thiệp y như mẫu: `kieu` = `{mau: "#rrggbb", chu: "<mã phông>"}`, `thuTu` = danh sách phần theo thứ tự khách chọn.

- Máy chủ v19: trang `Errors` (at, trang, ten, cho, may), không khoá ngoại, tự xoá sau 30 ngày. `Users.khongNhac` = 1 khi tắt email nhắc. `Cards.nhacHan` = mốc hết hạn đã nhắc.
- Máy chủ v17: `Guests.nhacAt` (lần nhắc trả lời gần nhất), `Guests.camAt` (lúc gửi lời cảm ơn). Lời cảm ơn nằm trong `Cards.data.camOn = { bat, loi, anh[] }`.
