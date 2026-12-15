# 3 mẫu được chọn — brief thiết kế

Ba mẫu thuộc 3 nhóm khác biệt nhất trong khảo sát. Mỗi mẫu là **thiết kế mới**, chỉ kế thừa *nguyên lý* (vật liệu, xếp lớp, cặp font, nhịp chuyển động), không chép bố cục hay tài nguyên của mẫu nào.

---

## Mẫu A — "Hộp Kỷ Niệm" (`ky-niem`) · Scrapbook / Vintage / Hoa khô

**Học từ:** mẫu 1, 2, 16, 21 (polaroid nghiêng, tem răng cưa, sáp, hoa khô).
**Khác biệt của mình:** thiệp là *một cuốn sổ kỷ niệm bìa kraft buộc dây gai*, mỗi màn là một trang sổ dán đồ vật.

- **Bảng màu:** kraft `#c8a77e`, giấy kem `#f4ecdd`, mực nâu `#3b2a1e`, gỉ sét `#9c4a2b`, xanh xô thơm `#7f8f73`.
- **Font** (đều có bộ dấu tiếng Việt): **Dancing Script** (tên, ghi chú viết tay) + **Cormorant Garamond** (nội dung) + **IBM Plex Mono** (nhãn kiểu máy đánh chữ trên tem/vé).
- **Màn mở (mới):** bìa sổ kraft có nhãn dán tên + dây gai buộc chéo + dấu sáp. Chạm → dây tuột (đường dây rút về bằng stroke-dashoffset) → bìa lật mở 3D (rotateY −165° quanh gáy trái) → trang trong hiện ra, các món đồ **bay/rơi vào chỗ** lần lượt (polaroid rơi + xoay, băng keo "dán" xuống, tem lật vào).
- **Hero:** trang giấy kẻ dòng mờ; 2 polaroid chồng nghiêng ±5° dán băng washi; tem răng cưa chứa ngày; tên viết tay lớn; cụm hoa khô SVG (cỏ lau, baby, lá) cắm sau ảnh, lắc nhẹ.
- **Thân:** vé xé (cuống vé răng cưa) cho từng buổi lễ; lịch như tờ lịch xé; album dạng "ảnh rải trên bàn" (polaroid xoay ngẫu nhiên, chạm phóng to); ghi chú dán băng keo cho lời chúc; nhãn máy đánh chữ cho tiêu đề.
- **Hạt nền:** cánh hoa khô nâu rơi rất thưa.

## Mẫu B — "Ngà Kim" (`nga-kim`) · Elegant / Minimal / Sang trọng

**Học từ:** mẫu 3, 4, 18, 19 (1 màu + ngà + kim loại, ngọc trai, voan, serif mảnh).
**Khác biệt:** lấy cảm hứng *art-deco tối giản*: khung đường vàng mảnh vẽ dần, chữ ánh kim có vệt sáng chạy, chuỗi ngọc trai rủ thật bằng đường cong — không dùng hoa.

- **Bảng màu:** ngà `#f5f0e6`, champagne `#e8dcc6`, mực `#23211d`, vàng foil (gradient `#9c7a43 → #e9d29c → #b48c4f`), ngọc trai trắng-hồng.
- **Font** (có dấu tiếng Việt): **Playfair Display** (tên, số — nét tương phản cao) + **Be Vietnam Pro** mảnh (nhãn in hoa giãn chữ) + **Pinyon Script** (chỉ cho ký tự "&").
- **Màn mở (mới):** thiệp ngà đứng giữa nền champagne, viền foil, monogram ánh kim, chuỗi ngọc vắt ngang có móc ngọc. Chạm → chuỗi ngọc trượt rơi khỏi thiệp, thiệp **lật 180°** cho thấy mặt sau (tên + ngày), rồi đẩy sát vào người xem (scale 1→3 + mờ) để "bước vào" hero.
- **Hero:** khung vòm art-deco đường vàng kép vẽ dần quanh ảnh cưới; tên Bodoni rất lớn chồng một phần lên mép khung; chuỗi ngọc trai rủ từ hai góc trên; vệt sáng foil chạy qua tên mỗi 6s.
- **Thân:** nhiều khoảng trắng; số ngày khổng lồ dạng foil; đường kẻ vàng 1px; ảnh vuông viền ngà dày; album dải ngang vuốt; lời chúc trong thẻ ngà có góc art-deco.
- **Hạt nền:** ánh lấp lánh vàng (sparkle) rất nhỏ, thưa.

## Mẫu C — "Cuộn Thư Hỷ" (`cuon-hy`) · Truyền thống / Nghệ thuật / Mở thiệp độc đáo

**Học từ:** mẫu 5, 11, 14, 20, 22 (đỏ son + vàng, chữ Hỷ, đèn lồng, tranh xếp lớp, màn mở có câu chuyện).
**Khác biệt:** *cuộn thư lụa đỏ* mở ra từ giữa theo hai trục gỗ, nghệ thuật hoạ tiết mây "tường vân" và cổng trăng (cửa tròn) — không dùng tranh nhân vật.

- **Bảng màu:** đỏ son `#a8231b`, đỏ thẫm `#6e120d`, vàng kim `#d6b26a`, giấy dó `#f5ead3`, mực `#3a1a10`.
- **Font** (có dấu tiếng Việt): **Noto Serif Display** (in hoa, tiêu đề) + **Lora** (nội dung) + **Charm** (script có dấu tiếng Việt, nét bút lông mềm).
- **Màn mở (mới):** cuộn thư cuộn kín nằm ngang giữa màn hình (2 trục gỗ sát nhau, dây đỏ + ấn triện đỏ). Chạm ấn → dây buông, **hai trục trượt lên/xuống** đồng thời tấm lụa mở dần (clip-path), chữ 囍 vàng hiện bằng nét vẽ, mây tường vân trôi từ hai bên vào, 2 đèn lồng thả xuống từ trên và đung đưa.
- **Hero:** khung cổng trăng (tròn) chứa ảnh cưới, viền vàng kép; chữ 囍 lớn mờ phía sau; tên in hoa vàng trên nền đỏ; đèn lồng đung đưa 2 bên; mây trôi chậm (parallax).
- **Thân:** nền giấy dó với hoa văn góc vàng; khối "Lễ Vu Quy / Lễ Thành Hôn" dạng thẻ đỏ viền vàng; ảnh khung quạt; dải hoa văn mây làm vạch phân cách; lịch ngày khoanh triện đỏ.
- **Hạt nền:** cánh hoa đào/đốm vàng bay lên chậm (ambient-rise).

---

## Yêu cầu chung cho cả 3

- Chạy đủ dữ liệu Wedding Data hiện tại (cha mẹ, nhiều sự kiện, bản đồ, album, lịch trình, dress code, RSVP, lời chúc, quà, nhạc).
- Mobile 360–430px là chuẩn; desktop: khổ thiệp 480px giữa nền màu chủ đạo.
- Không phụ thuộc ảnh ngoài; toàn bộ trang trí là SVG/CSS từ Asset Library (sau này thay bằng ảnh AI qua manifest).
- Chế độ `lite` + `prefers-reduced-motion`: bỏ màn mở dài, chỉ fade.

> Lưu ý chọn font: rất nhiều font đẹp (Homemade Apple, Special Elite, Bodoni Moda, Jost…) **không có dấu tiếng Việt** → tên "Hữu Chiến" bị vỡ font. Chỉ chọn font có bộ ký tự vietnamese.
