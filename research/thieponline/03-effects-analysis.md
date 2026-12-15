# Phân tích hiệu ứng (22 mẫu)

## 1. Phát hiện kiến trúc quan trọng nhất

Mỗi mẫu có **cùng một bộ keyframes, chỉ khác tiền tố** (`hkt-`, `dtn-`, `ivb-`, `nbr-`, `qsb-`…):
`ambient-fall`, `decor-fly-forward`, `particle-burst`, `envelope-away`, `seal-pulse/break/ring`, `shine`, `spin-cd`, `dance`, `bounce-gentle`, `ping-slow` + bộ kiểu animate.css (`fadeIn*`, `bounceIn*`, `rotateIn*`, `zoomIn`, `flipIn*`, `slideIn*`, `rollIn`, `backInDown`).

→ Họ có **một Animation Engine dùng chung**; mỗi mẫu chỉ khác *tài nguyên + màu + font + vài keyframe riêng* (`flower-sway`, `petal-breeze`, `coin-float`, `arrive`…). Đây là cách họ ra ~180 mẫu. Thiệp Xinh đi đúng hướng này (anim.js), cần bổ sung các mảnh còn thiếu bên dưới.

## 2. Màn mở thiệp (cover → hero)

| Kiểu | Mẫu | Mô tả | Thiệp Xinh hiện có? |
|---|---|---|---|
| Thẻ "Mở thiệp" + nổ hạt | 1, 3, 17, 18, 19… | thẻ giữa màn hình, bấm → thẻ mờ + phóng nhẹ, hạt nổ từ nút, trang trí bay về phía trước (`decor-fly-forward`: scale 0.6→1.15, opacity 0→1→0) | Có (thẻ), thiếu "trang trí bay tới" |
| Phong bì + dấu sáp | 3, 16 | dấu sáp đập nhịp (`seal-pulse`), bấm → sáp vỡ (`seal-break`) + vòng sáng (`seal-ring`), nắp lật, phong bì trượt đi (`envelope-away`) | Có envelope đơn giản, chưa có sáp vỡ |
| Vật thể lăn vào | 21 | đĩa than `rollIn` (xoay -120° + trượt), các mảnh scrapbook mỗi cái vào một kiểu (bounceInRight, rotateInDownLeft, flipInX…) lệch thời gian 80–150ms | Chưa |
| Rèm kéo | 7, 9 | 2 tấm rèm trượt sang 2 bên | Có "gate" (tương tự) |
| Cảnh minh hoạ dựng lớp | 20, 22 | các lớp tranh (mây, đèn lồng, cung điện, cặp đôi) bay vào vị trí theo thứ tự xa→gần | Chưa |
| Nút tương tác đặc biệt | 8, 15 | "IN ẢNH" → máy in nhả ảnh; vé máy bay xé | Chưa |

**Nhịp thời gian chung:** bìa → hero xuất hiện trong **0,6–1,0s**; trang trí tiếp tục vào tới ~2,5s. Không bao giờ bắt khách chờ > 1s mới thấy tên.

## 3. Khi cuộn

- Từng khối hiện khi vào khung nhìn: fadeInUp 30px, 700–900ms, ease-out; con trong khối lệch 100–150ms.
- Hoa/lá ở mép **lắc nhẹ liên tục** (`flower-sway`: rotate ±2–3°, 4–6s, transform-origin ở gốc cành). Đây là chi tiết làm thiệp "sống".
- **Hạt nền** (`ambient-fall`/`ambient-rise`): 8–15 cánh hoa/tim/bông tuyết rơi chậm 8–14s, mờ 0.4–0.7, chỉ vài cái cùng lúc → không rối.
- **Khoá cuộn album** (mẫu 1): cuộn tới album thì cuộn chuột lật ảnh 1/N → N/N rồi mới cho đi tiếp. Ấn tượng nhưng dễ gây khó chịu trên mobile → Thiệp Xinh dùng `data-scene` sticky (cuộn kéo dài, không chiếm sự kiện) — đã có.

## 4. Khi chạm

- Tim nảy + tia (`tap-heart-pop/spark`) khi chạm vào tim/ảnh.
- Hộp quà gợi ý (`present-hint`, `bounce-gentle`) → mở ra QR.
- Nút nhạc: đĩa xoay `spin-cd` 4s linear, khi tắt thì dừng.
- Album: vuốt coverflow, có đếm "2/10".

## 5. Chuyển cảnh

Không có chuyển trang; toàn bộ là **một trang cuộn dọc** dài 5.500–8.000px. "Chuyển cảnh" = đổi nền theo khối (giấy kem → khối màu đậm bo góc → ảnh tràn viền) + đường phân cách hoa/kẻ mảnh.

## 6. Hiệu năng/mobile

- Tài nguyên trang trí WebP nền trong suốt, mỗi cái 20–150KB, ~10–20 cái/mẫu, tải lười.
- Chỉ animate `transform`/`opacity`. Hạt nền ít. → Thiệp Xinh giữ nguyên quy tắc này + chế độ `lite` và `prefers-reduced-motion`.

## 7. Những gì Thiệp Xinh cần bổ sung vào Animation Engine

1. `data-a="fly-in"` cho trang trí (bay từ ngoài vào vị trí, dùng `--from-x/--from-y/--rot`).
2. `data-a="roll"` (lăn vào), `"drop"` (rơi xuống đặt), `"pin"` (dán băng keo: scale 1.1→1 + xoay nhẹ).
3. `sway` liên tục cho hoa (`data-sway`, biên độ/chu kỳ ngẫu nhiên nhỏ để không đồng bộ).
4. Màn mở `seal` (dấu sáp vỡ), `scrapbook` (các mảnh bay vào), `scroll` (cuộn tranh mở ra 2 đầu).
5. `stagger` tự động cho con của khối.
