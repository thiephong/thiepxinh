# Tài nguyên thiết kế — danh mục và nguồn

## 1. Thieponline dùng gì

Mỗi mẫu có thư mục `themes/<theme>/` gồm 10–20 file **WebP nền trong suốt** (cụm hoa, khung, dấu sáp, icon minh hoạ, nền giấy lặp). Đa số là **tranh màu nước/minh hoạ** (khó làm bằng code), một số là ảnh chụp tách nền (voan, lụa). Họ dùng lại "khung 9-slice dọc" (`frame-top / mid / bottom`) để khối kéo dài theo nội dung.

## 2. Ba cách tạo tài nguyên cho Thiệp Xinh

| Cách | Khi nào | Ưu | Nhược |
|---|---|---|---|
| **CSS/SVG lập trình** | hình học, vật liệu lặp lại, thứ cần đổi màu theo mẫu | nhẹ (vài KB), sắc nét mọi màn hình, đổi màu bằng biến CSS, không lo bản quyền | khó đạt độ "tranh vẽ" của hoa màu nước |
| **Tạo bằng AI** (Midjourney/Ideogram/Flux… rồi tách nền) | hoa màu nước, vòng hoa, cảnh minh hoạ, vải lụa | đẹp kiểu tranh, nhanh, độc quyền của mình | cần tách nền, chỉnh màu, kiểm tra lỗi; mỗi file 50–200KB |
| **Sưu tầm** (CC0 / mua bản quyền) | ảnh chụp thật: giấy, hoa khô thật, voan, ruy băng | chân thật nhất | phải kiểm tra giấy phép; tốn thời gian lọc |

## 3. Bảng quyết định theo từng loại

| Tài nguyên | Đề xuất | Cách làm cụ thể |
|---|---|---|
| Nền giấy (kem, ngà, kraft) | **CSS/SVG** | màu nền + SVG `feTurbulence` (vân sợi) + vignette radial-gradient; 1 file `paper.svg` dùng cho mọi mẫu, đổi tông bằng biến |
| Giấy cũ, vết ố, mép xé | CSS/SVG + AI (tuỳ chọn) | mép xé bằng `clip-path`/mask răng ngẫu nhiên; vết ố radial-gradient nhiều lớp |
| Vải lụa / satin | **AI** (hoặc sưu tầm) | ảnh lụa nếp gấp mềm 1200px, phủ màu bằng `mix-blend-mode: multiply` để đổi tông |
| Voan cưới | **AI** tách nền | PNG/WebP trong mờ; đặt `opacity .8` + sway |
| Texture dập nổi | **CSS/SVG** | SVG `feDiffuseLighting`/`feSpecularLighting` trên path hoa → hiệu ứng nổi trắng-trên-trắng |
| Ánh kim (foil vàng/bạc/hồng) | **CSS** | `linear-gradient` nhiều điểm vàng + `background-clip:text` + vệt sáng `shine` chạy qua |
| Hoa khô (cỏ lau, baby, hồng khô) | **AI** (chính) / SVG đơn giản (dự phòng) | bộ 6–8 cụm màu nước nền trong suốt, mỗi bộ 3 tông (nâu đất, xanh lam, hồng) |
| Tulip, hồng, baby | **AI** | như trên; bản dự phòng SVG nét mảnh (line-art) để dùng ngay |
| Cành lá, vòng hoa | SVG (line-art, vòng hình học) + AI (màu nước) | vòng hoa SVG có thể "vẽ dần" (`stroke-dashoffset`) — điểm mạnh riêng mà ảnh không làm được |
| Hoa màu nước lớn (góc trang) | **AI** | 2 cụm góc/ mẫu, 900–1200px |
| Băng keo giấy (washi) | **CSS** | hình chữ nhật mờ 85%, mép răng cưa bằng mask, hoạ tiết sọc/chấm bằng gradient |
| Ruy băng, nơ | **SVG** | path + gradient bóng satin; nơ là SVG 2 vòng + 2 đuôi |
| Con dấu sáp | **SVG** | hình tròn méo (path ngẫu nhiên) + radial-gradient đỏ/vàng + feSpecularLighting + chữ lồng (monogram) dập chìm — đổi được chữ cái theo tên cô dâu chú rể |
| Ngọc trai | **CSS** | `radial-gradient` trắng-xám-hồng + highlight; chuỗi = SVG path + `offset-path` hoặc lặp hình tròn |
| Khung Polaroid | **CSS** | khung trắng, viền dưới dày, bóng đổ 2 lớp, xoay ±3–6° |
| Khung vintage / tem răng cưa | **CSS/SVG** | răng cưa bằng `mask: radial-gradient` lặp; khung hoa văn góc SVG |
| Đĩa than, dải phim, vé | **CSS** | conic/radial gradient; lỗ phim bằng gradient lặp |
| Hạt nền (cánh hoa, tim, sao) | **SVG nhỏ inline** | 3–5 hình, tô màu theo biến |
| Minh hoạ cảnh (cung điện, cổ phục, đèn lồng, mây) | **AI** tách lớp | mỗi lớp một file để làm parallax/bay vào |
| Vật trang trí nền trong suốt (bướm, chim, nhẫn, bánh, ly) | AI (màu nước) hoặc SVG line-art | icon lịch trình: bộ SVG line-art đồng bộ, đổi màu được |
| Font | **Sưu tầm** Google Fonts (OFL) | chỉ dùng font có hỗ trợ tiếng Việt |

## 4. Quy chuẩn file trong Asset Library

```
assets/lib/
  manifest.js          # danh mục: id, loại, tông, kích thước, tác giả, giấy phép
  svg/                 # tài nguyên lập trình (sinh bằng JS, không cần file)
  img/<bo>/<ten>.webp  # ảnh (AI/sưu tầm), nền trong suốt, cạnh dài ≤1400px, ≤150KB
```
- Đặt tên theo **chức năng** chứ không theo mẫu: `flower-corner`, `flower-spray`, `wreath`, `veil`, `seal`, `tape`…
- Mỗi ảnh khai báo trong manifest kèm `license: "ai-own" | "cc0" | "paid:<nguồn>"`.
- Mẫu gọi tài nguyên qua id (`A.img('dried/spray-01')`, `A.svg('seal', {letter:'N&C', color:'#8a1c1c'})`), không ghi đường dẫn cứng → đổi bộ hoa là đổi cả loạt mẫu.

## 5. Thực trạng phiên này

Môi trường làm việc hiện **không tạo được ảnh AI** và không tải được ảnh ngoài. Vì vậy 3 mẫu đầu tiên sẽ dựng **hoàn toàn bằng SVG/CSS** (giấy, sáp, ngọc trai, ánh kim, băng keo, polaroid, tem, hoa line-art, vòng hoa vẽ dần), có sẵn **khe ảnh** trong manifest: khi Dương tạo ảnh AI (prompt mẫu ở mục 6) và thả vào `assets/lib/img/`, mẫu tự dùng ảnh thay cho bản SVG.

## 6. Prompt mẫu tạo ảnh AI (để Dương tự tạo sau)

- *Hoa khô:* "watercolor dried flower spray, pampas grass, baby's breath, dried roses, muted terracotta and cream palette, isolated on pure white background, soft edges, wedding stationery illustration, no text" → tách nền → WebP.
- *Hoa góc sang trọng:* "watercolor ivory roses with thin gold leaf outlines, corner arrangement, isolated on white, elegant wedding invitation, no text".
- *Truyền thống:* "Vietnamese traditional wedding illustration layer, red paper lanterns, flat gouache style, isolated on white, no text" (từng lớp riêng: đèn lồng, mây, hoa đào).
- *Lụa:* "ivory silk fabric with soft folds, top-down, even lighting, seamless texture".
