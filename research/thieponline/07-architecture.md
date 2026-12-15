# Kiến trúc dùng chung — để thêm hàng trăm mẫu không phải viết lại hệ thống

```
Wedding Data (TX.norm) ─┐
                        ├─► Template Engine (TX.doc) ─► iframe srcdoc ─► Animation Engine (TXA runtime)
Template (TX.add) ───────┤          │
Asset Library (TX.A) ───┘          └─ Responsive Layout (khung 1 cột + biến CSS)
```

## 1. Wedding Data — `assets/engine.js: TX.norm`
Đã có. Một đối tượng chuẩn: tên, cha mẹ, `events[]` (lễ, giờ, ngày, âm lịch, địa điểm, bản đồ), album, chuyện tình, lịch trình, dress code, quà/QR, nhạc, RSVP. Mẫu **không bao giờ đọc dữ liệu thô**, chỉ đọc `d` đã chuẩn hoá → mọi mẫu dùng chung trình chỉnh sửa (editor.html, 17 mục).

## 2. Template Engine — `TX.add` / `TX.doc`
Đã có. Một mẫu = khai báo:
`{ id, name, tags, palette (biến CSS), fonts, anim:{open, ambient, gallery}, order:[...section], sections:{ghi đè}, cover(ctx), hero(ctx), css }`.
Section chung (info, party, venue, album, timeline, dress, rsvp, wishes, gift, thanks…) do engine dựng; mẫu chỉ ghi đè cái cần khác. → Mẫu mới trung bình 15–20KB.

**Bổ sung trong đợt này:** ngoài `TX.H` (tiện ích), mẫu nhận thêm `ctx.A` = Asset Library để chèn trang trí.

## 3. Asset Library — `assets/lib.js` (MỚI) → `TX.A`
Hàm sinh SVG/CSS thuần, tham số hoá màu/kích thước/hạt giống ngẫu nhiên (seed để mỗi thiệp ổn định):

| Hàm | Trả về |
|---|---|
| `A.paperCSS({tone, grain, vignette})` | `background` CSS: giấy có vân sợi |
| `A.seal({text, color, size, seed})` | SVG dấu sáp méo tự nhiên, chữ lồng dập chìm, highlight |
| `A.tape({color, pattern, w, rot})` | HTML băng keo washi trong mờ mép răng |
| `A.stampMaskCSS(r)` | mask răng cưa cho tem/vé |
| `A.pearls({d, n, size})` | SVG chuỗi ngọc trai theo đường cong |
| `A.foilCSS(name)` | gradient vàng + keyframe vệt sáng |
| `A.dried({kind:'pampas'|'baby'|'leaf'|'spray', color, seed})` | SVG hoa khô line-art có tô màu nước (feTurbulence + displacement) |
| `A.cloud(color)` / `A.lantern({color})` / `A.xi(color)` | hoạ tiết truyền thống |
| `A.decoFrame({w,h,color})` | khung art-deco đường kép (vẽ dần) |
| `A.twine()`, `A.ribbon()`, `A.bow()` | dây gai, ruy băng, nơ |
| `A.img(id)` | nếu manifest có ảnh (AI/sưu tầm) → `<img>`; không có → bản SVG dự phòng |

Mọi trang trí đều nằm trong 1 file dùng chung → mẫu sau chỉ phối lại.

## 4. Animation Engine — `assets/anim.js` (TXA)
Đã có: `data-a` (fade, fade-up, slide, zoom, blur, mask-up, draw, chars, words, type, fall), parallax `data-px`, cảnh dính `data-scene`, openers (envelope, gate, film), ambient (petals, snow, sparkle, dust), lite/rm.

**Bổ sung:**
- `data-a="drop"` (rơi đặt xuống + xoay về `--r`), `"pin"` (dán: scale 1.15→1, bóng co lại), `"flip"` (flipInX), `"roll"` (lăn vào), `"fly"` (bay từ `--fx/--fy`).
- `data-sway` lắc liên tục (biên độ/chu kỳ ngẫu nhiên, gốc xoay ở đáy).
- Stagger tự động: `data-stagger="120"` trên khối → con có `data-a` nhận `--d` tăng dần.
- Openers mới: `book` (sổ kraft), `flipcard` (thiệp lật + bước vào), `scroll` (cuộn thư mở 2 trục).
- Ambient mới: `rise` (bay lên).
- Đăng ký opener bằng `TXA.openers.<tên>` → mẫu sau chỉ cần `anim.open: "<tên>"`.

## 5. Responsive Layout
- Khổ thiệp `.page` max 480px, canh giữa; desktop hiện nền `--outer` + bóng thiệp.
- Đơn vị cỡ chữ `clamp()` theo `vw` nhưng chặn trên theo 480px.
- Trang trí tràn mép dùng `position:absolute` trong section `overflow:hidden` (không gây cuộn ngang).
- Kiểm thử 360, 390, 430 và 1280 px.

## 6. Thêm mẫu thứ N
1. Tạo `templates/<id>.js` với `TX.add({...})`, dùng `A.*` cho trang trí và `anim.open` có sẵn.
2. Thêm `<script>` vào `index.html`/`editor.html`/`t.html` (danh sách mẫu).
3. Chạy `tests/regression.py`.
Không sửa engine trừ khi cần hiệu ứng *mới thật sự* (khi đó thêm vào anim.js/lib.js để mẫu sau dùng lại).
