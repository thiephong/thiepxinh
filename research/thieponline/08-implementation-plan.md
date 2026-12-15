# Kế hoạch triển khai (nhánh `thieponline-redesign`)

1. **Asset Library** `assets/lib.js` → `TX.A` (giấy, sáp, băng keo, tem, ngọc trai, foil, hoa khô, mây, đèn lồng, 囍, khung deco, dây gai). Nạp trong engine trước template.
2. **Animation Engine**: thêm `drop/pin/flip/roll/fly`, `data-sway`, `data-stagger`, openers `book/flipcard/scroll`, ambient `rise`. Giữ tương thích 7 mẫu cũ.
3. **Mẫu A `ky-niem`**, **B `nga-kim`**, **C `cuon-hy`** trong `templates/`.
4. Đăng ký vào danh sách mẫu (index/editor/xem thiệp).
5. **Kiểm thử**: `tests/regression.py` (mọi mẫu dựng không lỗi, không cuộn ngang, đủ section) + chụp màn mobile 390px và desktop 1280px, xem bằng mắt từng màn: bìa, giữa lúc mở, hero, thân, cuối.
6. Tinh chỉnh → commit → đẩy nhánh. **Không merge vào main** cho tới khi Dương duyệt.

Ngoài phạm vi đợt này: ảnh AI thật (cần Dương tạo theo prompt ở `04-asset-library.md`).

## Trạng thái (15/12/2026)

- [x] Asset Library `assets/lib.js`
- [x] Animation Engine: drop/pin/flip/roll/fly, sway/bob, stagger, openers book/flipcard/scroll, ambient rise/fall
- [x] 3 mẫu `ky-niem`, `nga-kim`, `cuon-hy` đã đăng ký ở index/editor/my/t
- [x] `tests/regression.py`: 10 mẫu × 3 bộ dữ liệu × 2 chế độ chuyển động — không lỗi, không cuộn ngang, không kẹt khoá cuộn
- [x] Chụp kiểm tra mobile 390px và desktop 1280px
- [ ] Ảnh AI thật cho hoa màu nước (chờ Dương tạo)
- [ ] Dương duyệt → merge vào main

## Đợt 2 (15/12/2026) — mở rộng thư viện

- Biến thể màu bằng `VARIANTS` trong mỗi file mẫu (một thiết kế → nhiều bảng màu, không chép code):
  Hộp Kỷ Niệm (Kraft, Xanh Lam, Hồng Đất), Ngà Kim (Ngà, Đen Ánh Kim, Xanh Navy), Cuộn Thư Hỷ (Đỏ son, Xanh Ngọc, Lam Ngọc).
- 3 thiết kế mới + màn mở mới trong anim.js:
  - Chuyến Bay (`ticket`: xé cuống vé, máy bay lướt qua) — Xanh trời, Hoàng Hôn
  - Đĩa Than (`vinyl`: đĩa trượt khỏi bìa album và quay) — Cam đất, Xanh Rêu
  - Rèm Nhung (`curtain`: kéo rèm sân khấu) — Đỏ nhung, Lục Bảo
- Asset Library thêm: `A.plane`, `A.vinyl`, `A.tonearm`, `A.velvet`.
- Tổng thư viện: 22 mẫu.
