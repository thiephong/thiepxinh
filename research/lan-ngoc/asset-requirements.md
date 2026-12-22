# Lan Ngọc — Tài nguyên hình ảnh cần có

Nguyên tắc:
- **Không** tải, sao chép hay ghép lại bất kỳ ảnh, video hay âm thanh nào của ViVu Studio. Ví dụ: ảnh poster màn mở, video phong bì, hoa lan, khung kính, hộp quà, ảnh cưới mẫu, bài nhạc.
- Mọi ảnh trang trí được tạo mới bằng AI (ChatGPT) theo mô tả của chính dự án. Sau đó tách nền bằng `tools/tach-nen-xam.py` và xuất WebP.
- Ảnh cưới mẫu dùng bộ ảnh demo sẵn có của Thiệp Xinh.
- Nhạc dùng bài nhạc sẵn có trong thư viện của Thiệp Xinh. Bài trong mẫu gốc là bài hát có bản quyền nên không dùng.

## 1. Ảnh AI cần tạo (12 ảnh)

| Tệp | Loại | Mô tả / câu lệnh | Dùng ở |
|---|---|---|---|
| backgrounds/ivory-satin | nền phủ kín | Lụa satin ngà, nếp gợn mềm, ánh ngọc nhẹ, nhìn từ trên xuống, dọc 2:3 | Màn mở, dải kết |
| backgrounds/ivory-pearl-paper | nền lặp | Giấy ngà ánh ngọc trai có vân sợi mịn, liền mạch | Phong bì, thẻ lời mời, tấm vòm |
| flowers/pink-orchid-spray | vật thể | Cành lan hồ điệp hồng phấn, 4–5 bông, cong xuống, kiểu góc | Bìa, màn mở, tiền cảnh mờ |
| flowers/pink-orchid-stem | vật thể | Cành lan hồng nhỏ 2 bông + nụ xanh | Lưới ảnh, địa điểm |
| flowers/white-orchid-spray | vật thể | Cành lan hồ điệp trắng nhuỵ vàng, nụ xanh olive | Màn mở, gia đình, hộp quà |
| flowers/white-orchid-bloom | vật thể | Một bông lan trắng lớn nhìn chính diện | Bìa (góc dưới khung ảnh) |
| decorations/pearl-gold-wire | vật thể | Dây vàng mảnh uốn cong, xâu vài viên ngọc trai | Màn mở, bìa |
| decorations/big-pearl | vật thể (nền than) | Một viên ngọc trai trắng lớn, ánh hồng | Bìa (lơ lửng), viên ngọc mờ |
| decorations/satin-wave-band | vật thể | Dải lụa satin ngà uốn sóng nằm ngang, mép mềm | Phần cắt ghép ảnh, phần cảm ơn |
| decorations/pink-gift-closed | vật thể | Hộp quà vuông satin hồng, hoa văn chạm nổi ở góc, dấu sáp vàng hình tim, nơ satin hồng đính ngọc | Hộp mừng cưới (đóng) |
| decorations/pink-gift-open | vật thể | Cùng hộp đó nhưng mở nắp: nắp dựng phía sau, lòng hộp lót satin hồng, ở giữa để trống một ô vuông trắng | Hộp mừng cưới (mở, đặt QR vào ô trống) |
| decorations/orchid-pearl-sprig | vật thể | Nhành lan hồng nhỏ kèm 2–3 viên ngọc | Điểm xuyết |

Câu lệnh đầy đủ nằm trong `lan-ngoc-prompts.md`. Ảnh vật thể xin trên nền xám nhạt trơn; ngọc xin trên nền than.

## 2. Dựng bằng code (SVG/CSS), không dùng ảnh

Đây không phải "vector đơn giản thay ảnh thật". Các thành phần này ở mẫu gốc cũng là hình học: kính mờ, viền vàng, đường lượn. Dựng bằng code còn giữ được độ trong suốt thật (`backdrop-filter`), co giãn sắc nét, và admin sửa được trong Studio.

- **Tấm kính lượn sóng** (bìa, cảm ơn), **thẻ kính mờ** (gia đình, địa điểm, RSVP):
  - Kính: `backdrop-filter: blur()` cùng gradient ánh ngọc.
  - Mép lượn sóng: `clip-path` theo đường SVG.
  - Viền vàng: nét SVG tô gradient vàng.
- **Mặt nạ ảnh hữu cơ:** lượn sóng, oval, vòm, chữ nhật bo sóng. Làm bằng SVG và dùng làm `mask-image`.
- **Khung ảnh kính-ngọc ở bìa:** viền SVG lượn sóng vàng, ánh kính, đặt thêm ảnh ngọc trai.
- **Phong bì màn mở:**
  - Thân, nắp và thẻ là các khối CSS dùng texture `ivory-pearl-paper`, viền vàng mảnh và bóng mềm.
  - Khuy là ảnh ngọc trai.
- **Hoạ tiết tim**, **vạch vàng có khe**, **đĩa nhạc**, **trái tim đánh dấu ngày trong lịch**.

## 3. Tận dụng tài nguyên sẵn có của Thiệp Xinh

- `decorations/pearl-1..8`: ngọc nhỏ rải rác.
- Ảnh demo cưới trong `assets/demo`.
