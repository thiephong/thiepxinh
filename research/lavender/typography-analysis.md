# Lavender — Phân tích typography

Danh sách font lấy từ `document.fonts` (chỉ font đã tải), cỡ chữ lấy từ CSS đã tính trên khổ 375px. Bên phải mỗi số là cỡ quy đổi sang khổ 430px của Thiệp Xinh (×1,147).

## Font mẫu gốc

Cả 6 font đều là font miễn phí của Google Fonts (giấy phép SIL OFL), có hỗ trợ tiếng Việt, nên **giữ nguyên toàn bộ**.

| Font | Vai trò | Cỡ (375 → 430) |
|---|---|---|
| Playfair Display 400/700 | "TRÂN TRỌNG KÍNH MỜI", "QUÝ KHÁCH", tên cô dâu chú rể (viết hoa), nhãn trong thẻ, tiêu đề địa điểm, đoạn cảm ơn | 40,5–41,3 → 46,5–47,4 (tên); 20 → 23; 17 → 19,5; 10,7–17,4 |
| Lora 400 / 400 nghiêng / 700 | Câu nghiêng ở bìa; dòng "Đến chung vui…" (đậm); ngày "08.08.2028"; thứ ngày; giờ | 22,5 → 25,8 (ngày); 17,4 → 20 (giờ, đậm); 10,8–14,3 |
| Tangerine 400 | Dấu "&" giữa hai tên | 46,6 → 53,4 |
| Allura 400 | Tiêu đề chữ tay: "Hai trái tim / Một hành trình", "Những khoảnh khắc…", "Cùng nhau mãi mãi", "Hẹn gặp bạn…" | 38,6 → 44,3; 22–24 → 25–28 |
| Hurricane 400 | Đoạn chữ tay dài (xác nhận tham dự, mừng cưới) | 25,6 → 29,4; 16,8 → 19,3 |
| Libre Bodoni 400 | Dòng "TRÂN TRỌNG BÁO TIN LỄ THÀNH HÔN…" | 10,4 → 11,9 |
| Arial | Lịch, form xác nhận tham dự (font hệ thống) | → thay bằng **Be Vietnam Pro**, font UI của hệ thống Thiệp Xinh |

## Cách phối chữ

- **Tên cô dâu chú rể** dùng serif viết hoa (Playfair), không dùng chữ tay. Chữ tay chỉ dành cho dấu "&" (Tangerine) và các câu dẫn cảm xúc (Allura, Hurricane).
- **Màu:** toàn bộ chữ một màu tím mận `#5c3666`. Riêng nhãn phụ (THỜI GIAN TỔ CHỨC, ĐÓN KHÁCH, ĐỊA ĐIỂM TỔ CHỨC) dùng `#333`.
- **Căn lề:**
  - Căn giữa toàn bộ.
  - Riêng tên và địa chỉ địa điểm căn trái, đặt cạnh ghim bản đồ.
- **Giãn chữ:** mặc định (`normal`). Mẫu này không giãn chữ in hoa như mẫu Lan Ngọc.
