# Hồ sơ 10 mẫu thiệp tham khảo – mongmer.com

Ngày khảo sát: 15/12/2026. Nguồn: https://mongmer.com/mau-thiep (nhóm mẫu "Biểu mẫu", có 33 mẫu dạng điền form và khoảng 190 mẫu thiết kế tự do canvas).

## Phương pháp và giới hạn (đọc trước)

| Cách đã thử | Kết quả |
|---|---|
| Mở trang danh sách và trang demo bằng trình duyệt tích hợp (Claude Browser) | **Không được.** Cả trang `/mau-thiep` lẫn từng trang demo `/mau-thiep/template/<id>` đều làm sập tab ngay khi trang dựng xong. Đã thử 5 lần ở 3 mẫu khác nhau. Trang chủ và trang liên hệ vẫn mở bình thường. |
| Mở bằng Chrome của người dùng (Claude in Chrome) | **Không được.** Tiện ích chưa kết nối vì người dùng đang dùng điện thoại. |
| Mở bằng trình duyệt chạy trong môi trường làm việc (Playwright) | **Không được.** Cài đặt mạng của phiên này chặn tên miền mongmer.com. |
| Đọc dữ liệu mẫu từ mã HTML trang danh sách | **Được.** Lấy được tên, mô tả, thẻ phân loại, mã phiên bản thiết kế và "ảnh dài" của từng mẫu. |
| Xem "ảnh dài" của từng mẫu | **Được.** Đây là ảnh chụp toàn bộ thiệp ở bề ngang 450px, cao 5.500–9.900px, gồm mọi section theo đúng thứ tự. Mỗi mẫu được cắt thành 4 đoạn xếp cạnh nhau để xem trọn. |
| Phân tích CSS và JavaScript của trang demo | **Được.** Lấy được tên và nội dung các `@keyframes`, thư viện được dùng, font chữ. Đây là nguồn chính để biết hiệu ứng. |

**Hệ quả:** bố cục, màu, font và trang trí được ghi nhận từ ảnh chụp toàn trang của thiệp thật, không phải từ ảnh thumbnail nhỏ. **Hiệu ứng chuyển động, hover và cách đổi trạng thái chưa được xem chạy thật.** Phần hiệu ứng dưới đây được suy ra từ mã CSS/JS và được đánh dấu *(suy từ mã)*. Muốn xác nhận bằng mắt cần một trong hai cách: mở Chrome trên máy tính có tiện ích Claude, hoặc cho phép tên miền mongmer.com và img.mongmer.com trong Settings → Capabilities.

## Nhận xét chung về hệ thống của họ

- **Mọi mẫu "Biểu mẫu" dùng chung một bộ section** với thứ tự gần giống nhau: Save the date → Lời mời → Thông tin lễ cưới (gia đình hai bên) → Giới thiệu hai bên (profile) → Thời gian từng lễ (khối ngày) → Câu chuyện / Interview → Lịch trình → Lịch tháng + đếm ngược → Địa điểm (nút Chỉ đường từng lễ) → Album → Sổ lưu bút → Mừng cưới (accordion Nhà trai / Nhà gái) → Xác nhận tham dự → Ảnh cảm ơn mờ dần ở cuối. Thứ tạo khác biệt giữa các mẫu là **màn hero, bảng màu, font và lớp trang trí**. Bố cục thân thiệp gần như không đổi.
- Mỗi mẫu gắn một "main design" (v1, v3, v4…v48). Có nhiều kiểu **màn mở thiệp** độc lập, ghép được với mẫu nào cũng được. Theo tên keyframes trong mã: phong bì (`opening-envelope-*`, `envelope-away`), dấu sáp (`slr-ui-seal-pulse/break/ring`), ảnh bìa mở hai cánh cửa (`photo-cover-door-left/right`), Ken Burns, chữ gõ máy (`photo-cover-char-in`), dải ảnh photobooth, "cắt hoá đơn" (`mm-receipt-snip/tear`), rồng bay (`dragon-fly-forward`).
- Hiệu ứng nền: tuyết bằng background-position chạy vô hạn (`card-snow-effect`), hạt bay lên (`ambient-rise`), sóng SVG chạy ngang (`move-forever-*`), pháo hạt (`particle-burst`). Có dùng Lottie và Swiper (album). **Không thấy GSAP.** Dùng `IntersectionObserver` và `requestAnimationFrame` cho hiệu ứng khi cuộn.
- Hiển thị: thiết kế cố định cho bề ngang điện thoại (khoảng 450px). Trên máy tính, thiệp nằm trong khung điện thoại (`.wrap .phone .scroll-view`).
- Font có trong CSS: Lora, Noto Serif, Crimson Pro, Cormorant Garamond, Playfair Display, Gilda Display, Libre Baskerville, Instrument Serif (serif); Manrope, Inter, Nunito, Be Vietnam Pro, Jost, Poppins, Barlow Condensed (sans); Ms Madi, Pinyon-style script, Patrick Hand, Mali (chữ tay).

---

## 1. Parallax ấm áp (design v6)
1. **Tên mẫu:** Parallax ấm áp. Thẻ: parallax, ảnh nền.
2. **Phong cách:** Editorial ngoài trời, trẻ trung, hơi tạp chí.
3. **Bảng màu:** trắng #fff, xanh rừng đậm (#2f5a2f) cho tiêu đề, xanh lá rất nhạt cho nút viên thuốc, chữ thân xám ấm.
4. **Font:** sans đậm hình học, rất lớn, cho chữ hero "for ever."; serif kiểu Times cho tên cô dâu chú rể; chữ nhãn in hoa giãn rộng.
5. **Bố cục:** Hero ảnh tràn viền, chữ trắng khổng lồ đè lên ảnh, tên hai người ở hai góc dưới → khối lời mời căn giữa → ảnh dọc bo góc kèm nút Liên hệ → gia đình hai cột có vạch chia → hai khối ngày (Lễ vu quy, Lễ thành hôn): thứ bên trái, số ngày to ở giữa, tháng bên phải, dòng âm lịch → thẻ "Our story" chữ viết tay, nút "Bắt đầu câu chuyện" → lịch tháng, ngày cưới khoanh tròn đặc → đếm ngược bốn ô → ảnh tràn viền thứ hai → địa điểm, mỗi lễ một nút viên thuốc "Chỉ đường" → album một ảnh lớn kèm dải ảnh nhỏ → sổ lưu bút dạng thẻ hồng nhạt → mừng cưới dạng accordion.
6. **Mở thiệp:** *(suy từ mã)* ảnh bìa có Ken Burns, phóng to rồi thu dần.
7. **Animation:** *(suy từ mã)* parallax ảnh nền khi cuộn; chữ hiện dần.
8. **Cuộn trang:** ảnh hero và ảnh giữa thân dịch chậm hơn chữ (parallax).
9. **Tương tác:** nút Chỉ đường, bấm ảnh nhỏ để đổi ảnh lớn, mở accordion số tài khoản, nút viết lưu bút.
10. **Điện thoại:** thiết kế chính ở 450px, chữ hero co theo bề ngang.
11. **Đáng học:** chữ khổng lồ đè lên ảnh tạo cảm giác tạp chí; khối ngày chia ba (thứ | số | tháng) rất dễ đọc.

## 2. Save The Date – Tối giản (design v1)
1. **Tên mẫu:** Save The Date – Tối giản. Thẻ: cổ điển, save-the-date.
2. **Phong cách:** Tối giản cổ điển, nền hồng phấn rất nhạt.
3. **Bảng màu:** nền #fbf3f1, đỏ rượu (#8a1f2b) cho ngày cưới khoanh tròn và tiêu đề, chữ thân nâu xám, thẻ mừng cưới trắng.
4. **Font:** serif cổ điển cho tiêu đề và tên; số "10.18" serif mảnh, cỡ to; chữ "Two Hearts / One Story" kết hợp chữ viết tay và serif in hoa.
5. **Bố cục:** "SAVE THE DATE" + số ngày lớn + một dòng tên → ảnh cặp đôi khổ dọc → lời mời → gia đình hai bên → profile hai ảnh tròn → hai khối ngày → interview kèm ảnh, nút "Đọc phỏng vấn cùng cô dâu chú rể" → lịch trình dọc dạng zig-zag có biểu tượng → ảnh lớn → lịch tháng + đếm ngược → "Two Hearts / One Story" có thanh tiến trình năm 2020 → 2026 → địa điểm → album lưới → lưu bút → mừng cưới → RSVP → ảnh cuối có lớp phủ tối và lời cảm ơn.
6. **Mở thiệp:** *(suy từ mã)* phong bì trồi lên rồi bay khỏi màn hình (`opening-envelope-rise-up` → `envelope-away`: tịnh tiến lên −120vh, xoay −2°).
7. **Animation:** *(suy từ mã và mô tả của chính họ: "hiệu ứng tuyết")* tuyết rơi phủ toàn thiệp bằng hai lớp background chạy vô hạn trong 16 giây.
8. **Cuộn trang:** các khối hiện dần khi cuộn tới.
9. **Tương tác:** đọc interview (mở hộp thoại), chỉ đường từng lễ, RSVP.
10. **Điện thoại:** bố cục một cột, khoảng trắng rộng.
11. **Đáng học:** dòng thời gian "năm quen → năm cưới" chỉ bằng một thanh mảnh; tuyết làm bằng background-position nên rất nhẹ máy.

## 3. Ngày chung đôi (design v10)
1. **Tên mẫu:** Ngày chung đôi. Thẻ: hai khung ảnh, ngày chung đôi.
2. **Phong cách:** Scrapbook vintage, ấm.
3. **Bảng màu:** nền giấy kem #efe8dc, nâu cam đất (#a8652b) cho tiêu đề, chữ thân nâu đen.
4. **Font:** chữ viết tay nét bút cho "Ngày chung đôi 18.10.2026"; serif cho tiêu đề section; tên in đậm serif.
5. **Bố cục:** Hero là hai khung ảnh nghiêng lệch nhau, có băng dính, chữ viết tay bên dưới → lời mời → ảnh dọc → gia đình → tên lớn → profile so le trái phải (ảnh tròn, đoạn giới thiệu) → hai khối ngày → interview → lịch trình ngang bốn biểu tượng → lịch + đếm ngược → ảnh lớn → "Two Hearts One Story" → địa điểm → album hai ảnh song song → mừng cưới → RSVP → ảnh cuối mờ dần.
6. **Mở thiệp:** *(suy từ mã)* có thể ghép với kiểu photobooth (dải ảnh rung nhẹ `photobooth-strip-jitter`).
7. **Animation:** khung ảnh nghiêng gợi chuyển động lắc nhẹ.
8. **Cuộn trang:** hiện dần.
9. **Tương tác:** như bộ section chung.
10. **Điện thoại:** hai khung ảnh nghiêng chồng lên nhau, vẫn vừa bề ngang.
11. **Đáng học:** chỉ cần băng dính và độ nghiêng là thành phong cách scrapbook, không cần nhiều ảnh trang trí.

## 4. Song Phụng đỏ (design v46)
1. **Tên mẫu:** Song Phụng đỏ. Thẻ: song phụng, truyền thống, phượng.
2. **Phong cách:** Truyền thống Á Đông, trang trọng.
3. **Bảng màu:** nền giấy kem hồng, đỏ son (#b3222a), đỏ đô đậm cho ảnh và khối, viền vàng nhạt.
4. **Font:** serif in hoa cho tên; chữ Hỷ (囍) đỏ làm biểu tượng; nhãn nhỏ in hoa.
5. **Bố cục:** Hero có đôi phượng vẽ nét đỏ ở hai góc, chữ Hỷ giữa dải đỏ, tên ở góc trên trái → lời mời → ảnh áo dài đỏ → gia đình → tên in hoa lớn → khối ngày → địa điểm → album → lịch → lịch trình bốn biểu tượng → mừng cưới (ô chọn Nhà trai / Nhà gái) → RSVP → ảnh cuối.
6. **Mở thiệp:** *(suy từ mã)* có thể ghép kiểu "rồng bay tới" (`dragon-fly-forward`).
7. **Animation:** hoạ tiết phượng đứng yên trên ảnh chụp; không có dấu hiệu chuyển động riêng.
8. **Cuộn trang:** hiện dần.
9. **Tương tác:** chọn Nhà trai / Nhà gái để xem tài khoản.
10. **Điện thoại:** thiệp ngắn nhất trong 10 mẫu (5.546px), ít section.
11. **Đáng học:** dải đỏ chạy ngang chứa chữ Hỷ là điểm nhấn rất mạnh mà vẫn tối giản.

## 5. Mộc Lan trắng (design v48)
1. **Tên mẫu:** Mộc Lan trắng. Thẻ: mộc lan, trắng, thanh lịch.
2. **Phong cách:** Thực vật thanh lịch, trắng xanh.
3. **Bảng màu:** nền trắng ngà, xanh rêu (#4f7a3a) cho tiêu đề, vàng kem nhạt của hoa, xám nhạt.
4. **Font:** chữ ký script mềm (mô tả của họ: The Nautigal) cho tên ở hero; serif xanh đậm cho tên trong thân; serif nhỏ cho chữ thường.
5. **Bố cục:** Hero là khung vòm thuôn dài viền vàng, cành mộc lan ôm góc dưới, tên script ở giữa → gia đình → tên → khối ngày → "Our story" → lịch trình zig-zag → album → lịch → địa điểm → lưu bút → mừng cưới → RSVP → ảnh cuối. Cành lá mờ lặp lại ở mép nhiều section.
6. **Mở thiệp:** không xác định được.
7. **Animation:** *(suy từ mã)* lá trang trí có thể lắc nhẹ (họ có keyframes `tn-sway`, `rg-sway`).
8. **Cuộn trang:** hiện dần.
9. **Tương tác:** như bộ section chung.
10. **Điện thoại:** khung vòm chiếm gần hết màn hình đầu.
11. **Đáng học:** khung vòm + một cành hoa là đủ sang; lặp lại lá mờ ở mép section giữ được chủ đề xuyên suốt thiệp.

## 6. Hoa trang trí hai bên (design v11)
1. **Tên mẫu:** Hoa trang trí hai bên. Thẻ: hoa, pastel.
2. **Phong cách:** Lãng mạn, có chữ dọc.
3. **Bảng màu:** trắng, đỏ hồng đậm (#b42b3a) cho tiêu đề, xám nhạt cho chữ dọc chìm.
4. **Font:** serif in hoa giãn rộng cho tên; chữ "WEDDING CEREMONY" serif mảnh chạy dọc mép trái làm nền.
5. **Bố cục:** Hero là ảnh dọc đặt lệch phải, chữ dọc khổng lồ chìm bên trái, tên in hoa bên dưới → lời mời → ảnh → gia đình → profile → hai khối ngày → interview → lịch + đếm ngược → "Two Hearts One Story" → lịch trình ngang biểu tượng → album lưới ba hàng → ảnh lớn → lưu bút → mừng cưới → RSVP → ảnh cuối đen trắng.
6. **Mở thiệp:** không xác định được.
7. **Animation:** không có dấu hiệu riêng.
8. **Cuộn trang:** hiện dần.
9. **Tương tác:** như bộ section chung.
10. **Điện thoại:** chữ dọc ở mép tạo chiều sâu mà không chiếm chỗ.
11. **Đáng học:** chữ in dọc chìm làm nền là cách trang trí bằng chữ, không cần ảnh.

## 7. Overlay magazine (design v42)
1. **Tên mẫu:** Overlay magazine. Thẻ: overlay, magazine.
2. **Phong cách:** Bìa tạp chí, mạnh và hiện đại.
3. **Bảng màu:** đỏ son (#c4161c) làm chủ đạo, trắng, nền ảnh đỏ hoa.
4. **Font:** serif đậm cho "The Most Beautiful Moment" đặt hai góc; tên in hoa đỏ.
5. **Bố cục:** Hero kiểu bìa tạp chí: tiêu đề góc trên trái, cụm chữ góc dưới phải, tên hai người ở chân → gia đình → tên đỏ lớn → lời mời → ảnh → khối ngày → lịch + đếm ngược → ảnh → địa điểm → "TRUE ♡ LOVE" với ảnh trong khung oval nghiêng → lưu bút → mừng cưới → RSVP → ảnh cuối.
6. **Mở thiệp:** không xác định được.
7. **Animation:** không có dấu hiệu riêng.
8. **Cuộn trang:** hiện dần.
9. **Tương tác:** như bộ section chung.
10. **Điện thoại:** chữ đặt ở góc nên không che mặt người trong ảnh.
11. **Đáng học:** bố cục bìa tạp chí: chữ chiếm các góc, ảnh giữ trung tâm; khung oval nghiêng kèm hai chữ lớn so le.

## 8. Bliss tím nhẹ (design v28)
1. **Tên mẫu:** Bliss tím nhẹ. Thẻ: tím, bliss.
2. **Phong cách:** Typography làm chủ, pastel thanh khiết.
3. **Bảng màu:** nền kem xám (#efebe6), hồng tím nhạt cho chữ BLISS, cam đất (#c97a3d) cho tên và tiêu đề, tím nhạt cho bảng màu trang phục.
4. **Font:** serif in hoa rất to "BLISS" lặp ba hàng làm nền; script viết tay "Love Story" đè lên ảnh; serif cho tên.
5. **Bố cục:** Hero là chữ BLISS khổng lồ ba hàng, ảnh nằm giữa che bớt chữ, tên hai bên một mũi tên → lời mời → ảnh → gia đình → tên → profile → hai khối ngày → lịch trình ngang → ảnh kèm chữ viết tay → địa điểm → lịch + đếm ngược → "Our story" → dress code (ba chấm màu) → album → lưu bút → mừng cưới → RSVP → ảnh cuối.
6. **Mở thiệp:** không xác định được.
7. **Animation:** không có dấu hiệu riêng.
8. **Cuộn trang:** hiện dần.
9. **Tương tác:** như bộ section chung.
10. **Điện thoại:** chữ BLISS cắt mép hai bên, ảnh đè lên tạo lớp chiều sâu.
11. **Đáng học:** chữ khổng lồ lặp lại nằm sau ảnh: lớp chữ, lớp ảnh, lớp chữ tay tạo ba tầng chiều sâu.

## 9. Bong bóng chữ (design v38)
1. **Tên mẫu:** Bong bóng chữ. Thẻ: playful, dễ thương.
2. **Phong cách:** Vui tươi nhưng nhẹ nhàng.
3. **Bảng màu:** trắng, xanh lá ảnh ngoài trời, vàng cam (#c9862d) cho tiêu đề, chữ trắng trên ảnh.
4. **Font:** sans tròn cho tên trên ảnh; serif nhỏ cho tiêu đề section.
5. **Bố cục:** Hero ảnh tràn viền, tên đặt trên ảnh, nhãn "Forever" dạng bong bóng → lời mời → ảnh → profile → hai khối ngày → ảnh đôi xếp dọc → địa điểm → interview → lịch + đếm ngược → album một ảnh lớn kèm dải ảnh nhỏ → lưu bút → mừng cưới → RSVP → ảnh cuối.
6. **Mở thiệp:** không xác định được.
7. **Animation:** *(suy từ mã)* nhãn bong bóng có thể nảy nhẹ (`cd-hop`, `ev-wobble`).
8. **Cuộn trang:** hiện dần.
9. **Tương tác:** như bộ section chung.
10. **Điện thoại:** ảnh hero tràn hết khung đầu.
11. **Đáng học:** một chi tiết nhỏ (bong bóng chữ) đủ đổi tính cách của cả mẫu.

## 10. Parallax lãng mạn (design v8) và Union (design v44)
Hai mẫu này rất gần nhau nên gộp một hồ sơ, chỉ ghi phần khác.
1. **Tên mẫu:** Parallax lãng mạn; Union.
2. **Phong cách:** Điện ảnh, chữ script khổng lồ đè ảnh.
3. **Bảng màu:** Parallax lãng mạn: trắng + xanh rêu đậm. Union: trắng xanh lam nhạt (#eef1f7), xanh navy (#2c3a8c) cho tên.
4. **Font:** script nét mảnh rất to ("Getting Married", "and happily ever after") đè lên ảnh; serif in hoa cho tên.
5. **Bố cục:** Hero ảnh tràn viền + chữ script trắng to → profile → lời mời → ảnh → gia đình → tên → hai khối ngày → ảnh "FOREVER" nhỏ kèm chữ đè → lịch trình biểu tượng → địa điểm → album → lịch → video lễ ăn hỏi (Union) → dress code → lưu bút → mừng cưới → RSVP → ảnh cuối.
6. **Mở thiệp:** *(suy từ mã)* ảnh bìa có thể mở hai cánh cửa (`photo-cover-door-left/right`: hai nửa ảnh trượt sang hai bên, có đường nối giữa) và chữ gõ từng ký tự (`photo-cover-char-in`, 0,12 giây mỗi ký tự).
7. **Animation:** *(suy từ mã)* Ken Burns ảnh bìa: phóng 1,12 lần rồi thu về 1.
8. **Cuộn trang:** parallax ảnh.
9. **Tương tác:** Union có khung video.
10. **Điện thoại:** chữ script vừa bề ngang, có thể tràn mép.
11. **Đáng học:** mở cửa hai cánh trên chính ảnh bìa là kiểu mở thiệp gây ấn tượng mà không cần ảnh phong bì riêng.

---

## Bảng tóm tắt

| # | Mẫu | Nhóm phong cách | Điểm nhấn chính |
|---|---|---|---|
| 1 | Parallax ấm áp | Editorial ngoài trời | Chữ khổng lồ đè ảnh, parallax |
| 2 | Save The Date – Tối giản | Tối giản cổ điển | Số ngày lớn, tuyết rơi, phong bì bay đi |
| 3 | Ngày chung đôi | Scrapbook vintage | Hai khung ảnh nghiêng, băng dính |
| 4 | Song Phụng đỏ | Truyền thống | Dải đỏ + chữ Hỷ, phượng nét vẽ |
| 5 | Mộc Lan trắng | Thực vật thanh lịch | Khung vòm + cành hoa |
| 6 | Hoa trang trí hai bên | Lãng mạn | Chữ dọc chìm làm nền |
| 7 | Overlay magazine | Bìa tạp chí | Chữ ở các góc, khung oval nghiêng |
| 8 | Bliss tím nhẹ | Typography pastel | Chữ BLISS khổng lồ sau ảnh |
| 9 | Bong bóng chữ | Vui tươi | Nhãn bong bóng |
| 10 | Parallax lãng mạn / Union | Điện ảnh | Script khổng lồ, mở cửa hai cánh |
