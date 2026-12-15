# Kế hoạch triển khai (nhánh `thieponline-redesign`)

1. **Asset Library** `assets/lib.js` → `TX.A` (giấy, sáp, băng keo, tem, ngọc trai, foil, hoa khô, mây, đèn lồng, 囍, khung deco, dây gai). Nạp trong engine trước template.
2. **Animation Engine**: thêm `drop/pin/flip/roll/fly`, `data-sway`, `data-stagger`, openers `book/flipcard/scroll`, ambient `rise`. Giữ tương thích 7 mẫu cũ.
3. **Mẫu A `ky-niem`**, **B `nga-kim`**, **C `cuon-hy`** trong `templates/`.
4. Đăng ký vào danh sách mẫu (index/editor/xem thiệp).
5. **Kiểm thử**: `tests/regression.py` (mọi mẫu dựng không lỗi, không cuộn ngang, đủ section) + chụp màn mobile 390px và desktop 1280px, xem bằng mắt từng màn: bìa, giữa lúc mở, hero, thân, cuối.
6. Tinh chỉnh → commit → đẩy nhánh. **Không merge vào main** cho tới khi Dương duyệt.

Ngoài phạm vi đợt này: ảnh AI thật (cần Dương tạo theo prompt ở `04-asset-library.md`).
