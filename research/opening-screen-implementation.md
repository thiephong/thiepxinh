# Đã làm

**Hệ dùng chung:** `TXL.mc` trong `assets/lib.js`

| Phần | Hàm | Việc |
|---|---|---|
| OpeningBackground | `mc.nen({src, sang, toi})` | Chất liệu, ánh sáng, tối mép |
| OpeningArtwork | mẫu tự dựng, `mc.vat(ảnh, css, hướng bay, lắc)` | Vật chính, hoa thật, hoa nhoè |
| OpeningTypography | mẫu tự dựng | Tên, chữ lồng |
| OpeningCTA | `mc.nut(nhãn, dòng khách)` | Nút và tên khách |
| OpeningAnimationController | `TXA.openers` trong `assets/anim.js`, lớp `.dang-mo` | Thứ tự mở |

Mọi kiểu nằm trong `.cover`, không chạm nội dung thiệp. Màu nút đặt qua biến `--mcn`, `--mcc`, `--mcp`. Mẫu canvas khai báo cùng ý tưởng bằng lớp (`layers` thuộc phần `cover`).

**3 mẫu thử:** Hộp Thư Hồng (hoa, lãng mạn), Ngà Kim (tối giản, sang), Cuộn Thư Hỷ (truyền thống), kèm 4 bản màu.

**Nhân rộng 9 mẫu:** Đĩa Nhạc, Kỷ Niệm, Thư Tay, Green Love, Thiên Nga, Thư Phong, Nến Trắng, Ren Hồng, Lụa Ngọc.

**Phần 2, 5 mẫu:** Thước Phim, Băng Tinh, Giấy Dó, Nắng Kem, Chuyến Bay.

**Mọi mẫu canvas:** link có tên khách mà màn chờ chưa có chỗ ghi thì gắn nhãn "Thân mời …" cạnh nút.
