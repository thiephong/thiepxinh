# Nâng cấp toàn bộ thư viện mẫu — Khảo sát & Kế hoạch

Nhánh làm việc: `nang-cap-thu-vien` (tách từ `main` @ 6ac6243).
Phạm vi: thư viện mẫu của Thiệp Xinh (`thiephong.github.io/thiepxinh`). Thiệp riêng Hữu Chiến không bị ảnh hưởng.
Ảnh hiện trạng (trước nâng cấp), mỗi mẫu 5 khung — bìa, sau khi mở, và 3 vị trí cuộn: `truoc/<mẫu>.jpg`.

---

## 1. Khảo sát thieponline.app

Mình đã mở demo thật trên khung điện thoại 375×812: bấm mở thiệp, cuộn hết trang, liệt kê từng file ảnh trang trí mà mẫu tải về.
Không lưu và không dùng lại bất kỳ ảnh nào của họ. Mục này chỉ ghi lại *cách* họ dựng thiệp.

### 1.1 Hoa Tulip – Xanh Rêu (`tulip-olive`), dài khoảng 7.500px

| Lớp | File của họ (kích thước) | Vai trò |
|---|---|---|
| Nền bìa | `silk.webp` 941×1672 | Ảnh chụp lụa kem có nếp gấp, phủ toàn màn hình phía sau thẻ |
| Phụ kiện bìa | `bouquet.webp` 500×750, `pearl-heart.webp` | Bó tulip nhỏ cài góc thẻ; trái tim xếp bằng ngọc trai |
| Hero | `hero-bg.webp` 941×1672 | Khung giấy **dập nổi** viền lượn ở giữa, **tulip trắng thật** ôm mép trên và mép dưới. Chữ HTML đặt lên trên: SAVE / the / DATE (serif + script), tên viết tay |
| Dải bên | `silk-tulips.webp` 704×2233 | Dải dọc lụa + tulip, làm nền cho khối thông tin gia đình |
| Chuyển khối | `torn-strip.webp` 1050×637 | Mép **giấy xé** màu olive, dùng mở/đóng khối xanh rêu |
| Đường phân cách | `pearl-string.webp` 1050×53 | Chuỗi ngọc trai nằm ngang |
| Ảnh cô dâu, chú rể | `polaroid.webp` 860×860, `wax-seal.webp`, `pin.webp` | Khung polaroid bằng ảnh thật, xoay nghiêng; dấu sáp đỏ và ghim gắn lên ảnh |
| Lịch | `heart-outline.webp`, `pearl-tulip-heart.webp` | Tim ngọc trai khoanh ngày cưới |
| Icon lịch trình | `icon-rings / icon-toast / icon-camera.webp` | Icon là ảnh minh hoạ, không dùng icon nét |
| Album | (ảnh cưới) | Băng chuyền 3D: ảnh giữa to, hai bên thu nhỏ và nghiêng; nền lụa; chuỗi ngọc trên/dưới |

**Tổng cộng:** khoảng 12 ảnh riêng cho mẫu, nặng khoảng 400 KB.

**Bảng màu:** olive `#4f5f26` / kem `#f1ede4`. Chữ Lora serif kết hợp script mảnh.

### 1.2 Minimalism – Đỏ Đậm (`minimalism-dark-red`)

- **Thẻ bìa:** nền kem, hai cụm hoa hồng đỏ rượu màu nước cài ở hai góc chéo.
- **Hero:**
  - Phong bì đỏ rượu (`envelope-background.webp` 1013×1168) kẹp ảnh cưới thật, có dấu sáp vàng.
  - Bó hoa hồng cắm sau phong bì.
  - Phía dưới là bản vẽ lâu đài nét mảnh in chìm (`castle-background.webp`).
- **Thân:**
  - Khối đỏ bo góc chứa chữ kem.
  - Cành hồng dọc (`flower2-decoration.webp` 811×1938) chìa ra mép khối.
  - Nền giấy (`paper.webp`).
- **Icon:** cake / camera / cook là ảnh minh hoạ màu nước, khoảng 800–1000px.

### 1.3 Giấy Dập Nổi – Nâu

- Toàn bộ nền là ảnh **giấy kem dập nổi hoa lá** (`paper.webp`).
- Tên đặt trong **miếng ren giấy** (`doily.webp` 662×826, có bóng đổ).
- Thông tin nằm trên thẻ ngà nổi lên khỏi nền.
- Icon (cake / ring / water) là ảnh nhỏ 225–320px.

### 1.4 Hoa Khô V2 – Xanh

- Hero dùng một **vòng hoa dại màu nước** (`flower.webp` 1086×1448) ôm tên.
- Có các cành dài `flower2/3` (793×1983), dải ngang `flower6` (1916×821) và lá rơi.
- Nền giấy, icon minh hoạ cỡ lớn 1254².
- Ảnh hoa khá nặng (250–400 KB mỗi file).

### 1.5 Hoàng Kim – Đỏ (sang trọng)

- Một nền nhung đỏ dài (1024×8892).
- **Khung viền vàng ghép từ mảnh nhỏ:** góc 91×91 và cạnh 106×35, tổng chỉ khoảng 7 KB. Khung co giãn theo nội dung mà không vỡ hình.
- Bông hoa vàng làm điểm nhấn.

### 1.6 Rút ra cho Thiệp Xinh

1. **Mỗi mẫu có bộ ảnh riêng, khoảng 6–12 file.** Hoa, nền và phụ kiện đều là ảnh thật hoặc màu nước. SVG chỉ dùng cho icon nhỏ (tim trong lịch, nút).
2. **Ghép nhiều lớp, không dùng một ảnh chụp cả thiệp:**
   - nền texture
   - khung (ảnh hoặc ghép 9 mảnh)
   - cụm hoa PNG đặt riêng ở góc / mép
   - ảnh cưới trong khung polaroid / vòm
   - phụ kiện (sáp, ghim, ngọc)
   - chữ HTML
3. **Chuyển khối bằng vật liệu** (giấy xé, chuỗi ngọc, dải lụa) thay vì kẻ đường thẳng.
4. **Hiệu ứng ít và nhẹ:**
   - mở thiệp
   - chữ hiện lần lượt
   - hoa lắc rất nhẹ
   - album băng chuyền
   - vài cánh hoa rơi thưa

   Chất lượng đến từ hình ảnh, không đến từ số lượng animation.
5. **Kiểm soát dung lượng:** 300–600 KB ảnh trang trí mỗi mẫu. Ảnh hoa dài để khoảng 800px ngang. Khung dùng mảnh nhỏ.

---

## 2. Hiện trạng thư viện Thiệp Xinh

14 mẫu gốc, 24 biến thể. Trang trí hiện nay chủ yếu do `assets/lib.js` vẽ bằng SVG/CSS:
- giấy noise
- sáp
- băng keo
- ngọc trai
- hoa khô line-art
- mây, đèn lồng
- khung deco
- nơ

Mới có 2 bộ ảnh thật: `hoa-kho-nau` (dùng cho Hộp Kỷ Niệm · Hoa Màu Nước) và `green-love`. Ngoài ra có vài ảnh lẻ: vinyl, velvet, máy bay.

| # | Mẫu (biến thể) | Trang trí hiện tại | Vấn đề chính | Ưu tiên |
|---|---|---|---|---|
| 1 | **Tulip Trắng** | Tulip nét vector, nền kem gradient, khối olive phẳng | Hoa giống icon, nền đơn điệu, khối thiếu chiều sâu | **1 – mẫu chuẩn** |
| 2 | **Vườn Xuân** | Dây hoa hồng/hồng phấn vẽ phẳng kiểu hoạt hình, nền hồng trơn | Trông như clipart, kém sang nhất thư viện | **2** |
| 3 | **Nhung Đỏ** | Phong bì CSS, hoa hồng SVG, sáp SVG | Phong bì và hoa thiếu chất liệu | **2** |
| 4 | **Thư Tay** | Phong bì CSS, sáp SVG, giấy noise | Thiếu cảm giác giấy cao cấp | **2** |
| 5 | **Ngọc Trai** | Ảnh cưới lớn, ngọc SVG, cánh hoa CSS | Bố cục ổn; ngọc và voan cần ảnh thật | 3 |
| 6 | **Ngà Kim** (+Đen, Navy) | Khung art-deco SVG, ngọc SVG | Khung vàng phẳng, thiếu ánh kim thật | 3 |
| 7 | **Hộp Kỷ Niệm** (+Lam, Hồng; bản Hoa đã có ảnh) | Kraft CSS, washi SVG, hoa khô line-art | 3 biến thể chưa có ảnh; washi, tem, polaroid còn vẽ | 3 |
| 8 | **Cuộn Thư Hỷ** (+Xanh, Lam) | Lụa CSS, đèn lồng / mây / chữ Hỷ SVG | Đèn lồng và lụa thiếu chất liệu | 3 |
| 9 | **Rèm Nhung** (+Lục Bảo) | Rèm ảnh, khung oval CSS, bảng đèn CSS | Khung vàng và bóng đèn còn phẳng | 3 |
| 10 | **Đĩa Than** (+Xanh Rêu) | Đĩa ảnh thật, bìa đĩa CSS | Thiếu lớp scrapbook (giấy, vé, hoa khô) | 4 |
| 11 | **Chuyến Bay** (+Hoàng Hôn) | Vé CSS, mây gradient, máy bay ảnh | Bầu trời phẳng; vé thiếu chất giấy | 4 |
| 12 | **Thước Phim** | Nền tối, chữ lớn, ảnh tràn viền | Cố ý tối giản. Chỉ thêm hạt phim, vệt sáng, dải phim thật | 5 |
| 13 | **Ảnh Tràn Viền** | Ảnh tràn viền, chữ trắng | Tối giản theo ảnh. Thêm texture giấy và bóng lá | 5 |
| 14 | **Green Love** | Đã dùng ảnh (cửa, sáp, nhẫn, tim) | Đã bám mẫu tham khảo. Giữ nguyên | – |

---

## 3. Thư viện tài nguyên

### 3.1 Cấu trúc thư mục

Gộp vào `assets/lib/img/` để không phá các đường dẫn đang chạy. Các bộ cũ `hoa-kho-nau/` và `green-love/` giữ nguyên.

```
assets/lib/img/
  backgrounds/     nền lớn (lụa, giấy dập nổi, nhung, giấy kraft…)   .webp ≤1000px
  textures/        texture lặp (vân giấy, linen, hạt phim)           .webp nhỏ, tile
  flowers/         hoa tươi PNG trong suốt theo bộ: tulip-*, rose-*, peony-*…
  dried-flowers/   hoa khô theo bộ màu: kho-nau-*, kho-lam-*, kho-hong-*
  decorations/     sáp, ngọc, nơ, ruy băng, washi, tem, ghim, ren giấy, đèn lồng…
  frames/          khung ghép mảnh (góc + cạnh) và khung polaroid / vòm / oval
  illustrations/   icon minh hoạ cho lịch trình (nhẫn, bánh, ly, máy ảnh, xe)
```

Font: tiếp tục dùng Google Fonts như hiện nay, không cần tự host.

**Quy ước tên file:** `<bộ>-<vật>-<số>.webp`, ví dụ `tulip-olive-cluster-1.webp`.
`lib.js` sẽ có thêm hàm `A.img(nhóm, tên)` và bảng kê kích thước. Ảnh nằm dưới phần đầu trang được tải lười (lazy).

### 3.2 Sáu bộ phong cách

Mỗi bộ có hoa và phụ kiện riêng. Không mẫu nào dùng chung bộ hoa.

| Bộ | Dùng cho | Tài nguyên chính |
|---|---|---|
| **White Tulip & Olive** | Tulip Trắng | tulip trắng thật, lá olive, lụa kem, giấy dập nổi, ngọc trai, giấy xé olive |
| **Romantic Pink** | Vườn Xuân, Ngọc Trai | hồng / mẫu đơn / baby hồng phấn, vòm hoa, voan, ruy băng satin |
| **Elegant Ivory** | Thư Tay, Ngà Kim (bản ngà) | giấy dập nổi, ren giấy, phong bì giấy mỹ thuật, sáp ngà, nơ lụa |
| **Champagne Gold** | Ngà Kim (Đen, Navy), Rèm Nhung | khung vàng ghép mảnh, ngọc thật, hoa champagne, bóng đèn marquee |
| **Vintage Scrapbook** | Hộp Kỷ Niệm (Lam, Hồng), Đĩa Than, Chuyến Bay | kraft, washi, tem, polaroid, vé giấy, hoa khô xanh lam / hồng đất |
| **Botanical Wedding** | Nhung Đỏ (hồng đỏ rượu), Cuộn Thư Hỷ (mẫu đơn, sen, đèn lồng lụa), Ảnh Tràn Viền | cành hồng đỏ rượu, mẫu đơn, lá xanh, lụa đỏ, đèn lồng thật |

### 3.3 Cách tạo ảnh

- **Công cụ:** ChatGPT (tạo ảnh) trên trình duyệt đã đăng nhập, giống cách đã làm với bộ hoa-kho-nau và Green Love.
- **Vật thể** (hoa, sáp, ngọc…):
  - Yêu cầu PNG **nền trong suốt**.
  - Nếu ảnh trả về nền trắng, mình tách nền bằng script rồi kiểm tra viền trên nền tối, để không còn quầng trắng.
- **Nền:** ảnh chụp chất liệu thật, không có chữ, không có vật thể ở giữa.
- **Không:** watermark, chữ, logo, người thật, hay bắt chước bố cục / ảnh của thieponline.
- **Xuất file:** WebP chất lượng 80–85. Hoa ≤900px cạnh dài, nền ≤1000×1800, khung mảnh ≤120px.
- **Ước lượng:** khoảng **90–110 ảnh** cho cả thư viện. Mẫu chuẩn Tulip khoảng 14 ảnh.

  Mỗi ảnh tải về máy cần bạn bấm *Save* một lần, và ChatGPT có giới hạn số ảnh mỗi khung giờ. Vì vậy mình sẽ làm **từng mẫu một**: tạo đủ bộ → bạn lưu → mình dựng và kiểm tra → sang mẫu kế tiếp.

---

## 4. Mẫu chuẩn: Tulip Trắng (giai đoạn 4)

### 4.1 Danh sách ảnh cần tạo (bộ `tulip-olive`)

| # | File | Mô tả |
|---|---|---|
| 1 | `backgrounds/tulip-olive-silk.webp` | Lụa kem có nếp gấp mềm, ánh sáng tự nhiên |
| 2 | `backgrounds/tulip-olive-paper.webp` | Giấy kem mịn có vân sợi, dùng cho thân thiệp |
| 3 | `frames/tulip-olive-emboss.webp` | Tấm giấy viền dập nổi hình vòm lượn, giữa trống, có bóng đổ thật |
| 4–5 | `flowers/tulip-olive-cluster-1/2.webp` | Cụm tulip trắng nằm ngang (5–7 bông lớn nhỏ, lá olive) để ôm mép trên và mép dưới hero |
| 6 | `flowers/tulip-olive-spray.webp` | Cành tulip dọc 2–3 bông, đặt ở mép khối |
| 7 | `flowers/tulip-olive-bouquet.webp` | Bó tulip nhỏ buộc ruy băng kem, dùng cho thẻ bìa |
| 8 | `flowers/tulip-olive-petals.webp` | 4–5 cánh tulip rời (sprite), dùng cho cánh rơi |
| 9 | `decorations/tulip-olive-torn.webp` | Mép giấy xé olive, nằm ngang, lặp được |
| 10 | `decorations/pearl-string.webp` | Chuỗi ngọc trai ngang (dùng chung bộ Ivory/Gold) |
| 11 | `decorations/pearl-heart.webp` | Tim xếp bằng ngọc trai (khoanh ngày trên lịch) |
| 12 | `frames/polaroid-cream.webp` | Khung polaroid giấy kem, lỗ ảnh trong suốt |
| 13 | `decorations/seal-olive.webp` | Dấu sáp xanh rêu có hoạ tiết tulip, khác dấu sáp của Green Love |
| 14 | `illustrations/tulip-olive-icons.webp` | 5 icon màu nước olive: nhẫn, ly, bánh, máy ảnh, xe hoa |

### 4.2 Bố cục mới

Giữ tên mẫu, dữ liệu và mọi chức năng hiện có.

1. **Bìa:**
   - Nền lụa.
   - Thẻ giấy dập nổi có bó tulip cài góc và tim ngọc.
   - Nút mở olive.
   - Mở thiệp bằng hiệu ứng thẻ nâng lên rồi mờ dần.
2. **Hero:**
   - Khung dập nổi ở giữa.
   - Cụm tulip đặt **thành lớp riêng** ở trên và dưới (lắc nhẹ ±1.5°, parallax 10–15%).
   - Chữ SAVE THE DATE (serif) + tên (script) hiện lần lượt.
3. **Gia đình hai bên:** nền giấy, cành tulip chìa ở mép, chuỗi ngọc phân cách.
4. **Cô dâu & chú rể:**
   - Khối olive mở và đóng bằng mép giấy xé.
   - Hai ảnh trong khung polaroid xoay ±4°, có sáp và ghim.
5. **Ngày cưới / lịch:** số ngày lớn kiểu serif, tim ngọc khoanh ngày, đếm ngược trên khối olive.
6. **Lịch trình:** icon minh hoạ thay icon nét.
7. **Album:** băng chuyền 3D (ảnh giữa lớn, hai bên nghiêng) trên nền lụa, chuỗi ngọc trên và dưới.
8. **Sổ lưu bút, quà mừng, cảm ơn:** giữ chức năng, thay khung và nền theo bộ mới.

### 4.3 Hiệu ứng thêm vào engine (dùng chung, mẫu nào cần thì bật)

- `data-sway`: cho ảnh PNG (đã có cho SVG, mở rộng cho `<img>`).
- `data-parallax`: lớp trang trí trượt chậm hơn khi cuộn.
- Album kiểu `coverflow`: thêm vào `TXA.gallery`.
- Mép giấy xé: tiện ích `A.torn()`.
- Mọi hiệu ứng tự tắt khi máy bật "Giảm chuyển động".

---

## 5. Thứ tự triển khai & nghiệm thu

| Giai đoạn | Việc | Kết quả |
|---|---|---|
| 1–2 | Khảo sát + kế hoạch (tài liệu này) | ✅ |
| 3 | Tạo bộ White Tulip & Olive (14 ảnh) + hạ tầng thư mục `A.img` | Ảnh trong `assets/lib/img/*` |
| 4 | Dựng lại Tulip Trắng → chụp trước/sau trên điện thoại và desktop, chạy kiểm thử toàn bộ | **Duyệt mẫu chuẩn với bạn** |
| 5a | Vườn Xuân, Nhung Đỏ, Thư Tay (ưu tiên 2) | ✅ 20/12/2026 — bộ Romantic Pink, Burgundy Rose, Elegant Ivory; ảnh trước/sau: `vuon-xuan-truoc-sau.jpg`, `nhung-do-truoc-sau.jpg`, `thu-tay-truoc-sau.jpg` |
| 5b | Ngọc Trai, Ngà Kim ×3, Hộp Kỷ Niệm ×3, Cuộn Thư Hỷ ×3, Rèm Nhung ×2 | ✅ Ngọc Trai, Ngà Kim ×3, Rèm Nhung ×2 (Pearl + Champagne Gold); Cuộn Thư Hỷ ×3 (Botanical đỏ: lụa gấm, đèn lồng, cổng trăng, mẫu đơn/sen/mai); Hộp Kỷ Niệm Kraft/Lam/Hồng (Vintage Scrapbook: washi, sáp, hoa khô, giấy kraft). Câu lệnh: botanical-scrapbook-prompts.md |
| 5c | Đĩa Than, Chuyến Bay, Thước Phim, Ảnh Tràn Viền | |
| 6 | Kiểm thử tổng: 24 biến thể × điện thoại / desktop × có / không hiệu ứng; dung lượng; lỗi ảnh | Gộp vào `main` |

### Tiêu chí nghiệm thu mỗi mẫu

- Không còn hoa / vật trang trí chính dạng vector đơn giản.
- Có ít nhất 3 lớp chiều sâu: nền, khung hoặc hoa, phụ kiện.
- Không hoa bị cắt cụt vô lý, không đè chữ ở 360px và 430px ngang, desktop đạt.
- Ảnh trang trí ≤700 KB mỗi mẫu. Trang đầu hiện trong dưới 2 giây trên 4G.
- `tests/regression.py` không lỗi, không tràn ngang, không kẹt khoá cuộn.
- Ảnh trước/sau lưu ở `research/nang-cap-thu-vien/sau/`.

**Nguyên tắc giữ nguyên:**
- Không xoá chức năng.
- Không đổi khoá dữ liệu.
- Thiệp đã phát hành vẫn mở đúng. Mẫu cũ chỉ đổi giao diện, không đổi cấu trúc dữ liệu.


### Ghi chú quy trình tạo ảnh (rút ra ở đợt 5a)
- Xin ChatGPT **nền xám trơn** thay vì "transparent PNG": nhiều ảnh trả về bàn cờ vẽ dính vào ảnh. Nền xám tách bằng khoảng cách màu + khoét mảng kín (`/tmp/ungray.py` → nên đưa vào `tools/`).
- Gom ảnh thành **một file zip** ngay trong trang ChatGPT → người dùng chỉ bấm Save một lần.
- Khi trình duyệt tích hợp bị ẩn, hẹn giờ trong trang chạy rất chậm → điều khiển từng bước từ bên ngoài, chỉ gửi câu tiếp khi ảnh cuối trên trang đã đổi.
