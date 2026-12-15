# Hệ thống thiết kế – 3 mẫu mới

## Chọn mẫu và lý do

| Mẫu mới | Định hướng | Lấy ý tưởng từ mẫu khảo sát | Lý do chọn |
|---|---|---|---|
| **Thư Tay** (`thu-tay`) | Thanh lịch, tối giản, sang trọng | #2 Save The Date tối giản, #5 Mộc Lan trắng, #6 chữ dọc | Hai mẫu này cho thấy khoảng trắng, số ngày cỡ lớn và một màu nhấn là đủ sang. Thêm trải nghiệm **mở thư thật** (phong bì, dấu sáp) để có cảm giác cầm thiệp giấy. |
| **Vườn Xuân** (`vuon-xuan`) | Lãng mạn, nhiều ảnh, hoa | #5 Mộc Lan (khung vòm, cành hoa), #3 Ngày chung đôi (ảnh nghiêng, băng dính), #6 hoa hai bên | Đây là nhóm khách đông nhất. Hoa vẽ SVG lắc nhẹ hai bên mép, cổng hoa mở, cánh hoa rơi và album polaroid giữ người xem lâu hơn. |
| **Thước Phim** (`thuoc-phim`) | Hiện đại, chuyển động, tương tác | #1 Parallax ấm áp (chữ khổng lồ), #7 Overlay magazine (chữ góc), #10 Parallax lãng mạn (mở cửa, Ken Burns) | Khác hẳn hai mẫu kia: nền tối, chữ display khổng lồ, parallax, section dính khi cuộn, dải ảnh như cuộn phim. Hợp cặp đôi trẻ có ảnh cưới phong cách điện ảnh. |

Ba mẫu khác nhau ở **bố cục** (một cột cổ điển / lệch, nhiều lớp ảnh / tràn viền, dính khi cuộn), **trải nghiệm mở thiệp** (thư / cổng / phim) và **cách xem album** (lưới tinh gọn / polaroid / dải phim). Không mẫu nào chỉ là đổi màu của mẫu khác.

## Token chung

| Token | Ý nghĩa |
|---|---|
| `--bg` `--bg2` | nền chính, nền phụ |
| `--ink` `--soft` | chữ chính, chữ phụ |
| `--accent` `--accent-ink` | màu nhấn, chữ trên màu nhấn |
| `--gold` | màu kim loại phụ |
| `--line` `--line2` | đường kẻ trên nền tối / sáng |
| `--block` `--block-ink` `--hl` | khối nổi bật (dùng cho section chung) |
| `--serif` `--sans` `--script` `--display` | bốn nhóm font |
| `--petals` `--confetti` | danh sách màu cho hạt |
| `--radius` | bo góc |

Khoảng cách: bội số 4px; padding section dọc 56–88px; khung nội dung tối đa 460px. Chạm: tối thiểu 44 × 44px.

## 1. Thư Tay – tối giản thanh lịch
- **Màu:** nền giấy ngà `#f7f3ec`, nền phụ `#efe8dc`, mực `#2b2722`, chữ phụ `#7a7166`, nhấn xanh ô liu đậm `#4a5a3a`, dấu sáp đỏ rượu `#7d2430`, đường kẻ `#d8cfc0`.
- **Font:** Cormorant Garamond (serif, tiêu đề và tên), Be Vietnam Pro 300 (sans mảnh, nhãn in hoa giãn 0,3em), Great Vibes (chữ ký trên dấu sáp và lời cảm ơn). Ban đầu định dùng Jost và Pinyon Script nhưng đã bỏ vì không chắc có bộ chữ tiếng Việt.
- **Bố cục:** một cột hẹp (340px nội dung), mỗi phần là một "chương" đánh số La Mã (I. Lời mời, II. Hai gia đình…), kẻ chỉ mảnh vẽ dần khi cuộn. Hero là số ngày khổng lồ "16·01" xếp dọc, ảnh khung vòm nhỏ ở giữa. Các buổi tiệc dạng "thẻ vé" có đường răng cưa. Album lưới gọn hai cột, ảnh đầu tiên khổ rộng.
- **Hiệu ứng:** mở phong bì có dấu sáp; chữ tên hiện từng ký tự; đường kẻ SVG vẽ dần; không có hạt nền (giữ sự tĩnh lặng), chỉ có một lớp vân giấy rất nhẹ.

## 2. Vườn Xuân – lãng mạn, hoa
- **Màu:** nền hồng phấn `#fbf1ee`, nền phụ `#f6e2dc`, chữ `#4a3236`, chữ phụ `#8b6f73`, nhấn hồng đất `#c4697a`, xanh lá `#7f9a72`, vàng nhuỵ `#e8c46a`.
- **Font:** Great Vibes (script cho tên), Lora (serif thân), Quicksand (nhãn).
- **Bố cục:** hai dải hoa SVG cố định ở mép trái và mép phải, lắc nhẹ. Hero là ảnh trong khung vòm có vòng hoa, tên script đè lên chân khung. Ảnh đôi dạng hai polaroid nghiêng có băng dính. Câu chuyện tình yêu dạng thân cây leo, mỗi mốc là một chiếc lá. Album polaroid xếp lệch. Các buổi tiệc là thẻ có bông hoa nhỏ ở góc.
- **Hiệu ứng:** cổng hoa hai cánh mở ra; cánh hoa rơi suốt thiệp; ảnh hiện bằng zoom-in; polaroid rơi về chỗ; nút tim nảy.

## 3. Thước Phim – hiện đại, điện ảnh
- **Màu:** nền than `#121112`, nền phụ `#1c1a1b`, chữ trắng ngà `#f2ede6`, chữ phụ `#a39a91`, nhấn đỏ phim `#e2463b`, kem `#e9d8bd`.
- **Font:** Anton (display in hoa, khổng lồ), Playfair Display nghiêng (tên và trích dẫn; thay Instrument Serif vì thiếu tiếng Việt), Inter (thân).
- **Bố cục:** hero ảnh tràn viền có Ken Burns, chữ "FOREVER." khổng lồ dùng `mix-blend-mode: difference`, tên hai người ở hai góc như poster phim. Dải chữ chạy ngang (marquee) tên và ngày. Section "Save the date" dính khi cuộn, số ngày phóng to dần. Ảnh đôi xếp chéo, có parallax ngược chiều. Câu chuyện tình yêu đánh số như cảnh phim ("SCENE 01"). Các buổi tiệc dạng "lịch chiếu". Album dạng dải phim cuộn ngang có lỗ phim. Thanh tiến độ đỏ chạy ở đỉnh màn hình.
- **Hiệu ứng:** đếm ngược phim 3-2-1 rồi cửa chớp mở; chữ lộ dần bằng mask; parallax; section dính; hạt bụi sáng bay lên.
