# Lan Ngọc — Phân tích hiệu ứng

Số liệu lấy từ hai nguồn:
- Quy tắc `@keyframes` và CSS đã tính trong trang.
- Nhật ký đo theo thời gian thực: lấy mẫu mỗi 250ms sau khi bấm MỞ THIỆP, ghi `currentTime` của video, opacity, filter và transform.

## 1. Mở thiệp (đã quan sát toàn bộ)

| t (giây) | Thành phần | Hiệu ứng |
|---|---|---|
| Chờ | Nút MỞ THIỆP | `lan-ngoc-open-breathe` 2,2s ease-in-out lặp vô hạn. Bóng đổ phình ra từ `0 8px 22px rgba(91,55,51,.2)` thành `0 10px 28px rgba(143,79,85,.34)`, kèm vòng sáng 4px `rgba(225,194,133,.12)` |
| 0 | Nút + gợi ý | Ẩn đi: opacity 1→0 trong 0,58s; transform `translateY(-8px) scale(.94)` trong 0,62s, cubic-bezier(.22,.61,.36,1); `blur(5px)` trong 0,5s |
| 0 → 6,0 | Màn mở | Phát một **video 6 giây** (đã tắt tiếng) đặt trên nền poster cùng khung cảnh |
| khoảng 0,5–1,5 | Phong bì | Nắp phong bì gập lên trên (xoay ra sau); khuy ngọc tách ra, đi lên theo nắp |
| khoảng 1,5–3,5 | Thẻ lời mời | Thẻ ngà viền vàng bo vòm trượt lên khỏi phong bì, cao dần tới khoảng 85% chiều cao màn hình |
| khoảng 3,3 → 4,1 | Chữ trên thẻ | Lớp `.lan-ngoc-invite` hiện ra: opacity 0→1 trong 0,75s; transform `translateY(18px) scale(.985)` về `none` trong 0,9s, cubic-bezier(.2,.75,.2,1) |
| 4,1 → 6,0 | — | Giữ nguyên để khách đọc lời mời |
| 6,0 → 7,2 | Lớp phủ | Mờ dần và tan: opacity 1→0, `blur(0)` → `blur(8px)`, `scale(1)` → `scale(1.015)`, trong 1 200ms |
| khoảng 6,0 | Nhạc | Nhạc nền phát lặp (`loop`); đĩa nhạc bắt đầu quay |

**Ghi chú:**
- Video là tài sản của ViVu nên không dùng lại.
- Mẫu mới dựng lại **đúng trình tự này bằng các lớp ảnh và CSS**: nền, thân phong bì, nắp, thẻ, khuy ngọc. Ảnh phong bì sẽ tự tạo bằng AI.

## 2. Hiệu ứng xuất hiện khi cuộn

- **Kiểu chung `sa-slideUp`:**
  - Chạy 0,8s ease-out, 1 lần.
  - Từ trạng thái `opacity: 0` và `translateY(40px)` (biến `--tc-slide-dist`) về `opacity: 1` và `translateY(0)`.
- **Điều kiện kích hoạt:** mỗi lớp bắt đầu ở `animation-play-state: paused` và chạy khi vào khung nhìn (IntersectionObserver). Đã kiểm chứng: lớp ở cuối trang chưa có hiệu ứng, cuộn tới mới chạy. Hiệu ứng chỉ chạy một lần, không chạy lại khi cuộn ngược.
- **Độ trễ:** xen kẽ **0s / 0,15s** giữa các lớp cạnh nhau, để chữ và ảnh nhô lên so le.
- Ảnh nền mờ (opacity ≤ 0,4) và một số lớp sâu không có hiệu ứng.

## 3. Hiệu ứng chữ: tên hội tụ (textConverge)

Áp dụng cho tên cô dâu, tên chú rể và "&".

- **Cách hoạt động:** tách từng ký tự. Mỗi ký tự bắt đầu ở một vị trí lệch ngẫu nhiên, có biến `--char-x`, `--char-y`, `--char-rotate`, với `scale(.82)` và `opacity: 0`.
- **Keyframes:** tới 42% thì opacity đạt .58; từ 82% đến 100% thì `opacity: 1` và `transform: none`.
- **Thời gian và độ trễ:**

| Chữ | Thời lượng cả chữ | Mỗi ký tự | Trễ giữa các ký tự |
|---|---|---|---|
| Tên chú rể | 3,0s | 2,16s | 0,12s |
| Tên cô dâu | 3,3s | 2,376s | 0,132s |
| "&" | 1,8s | 1,296s | — |

  Thời lượng mỗi ký tự bằng 72% thời lượng cả chữ.
- **Easing:** cubic-bezier(.25,.46,.45,.94).
- **Lặp:** 1 lần, chạy khi phần bìa hiện ra sau khi mở thiệp.

## 4. Hiệu ứng lặp

| Thành phần | Keyframes | Thông số |
|---|---|---|
| Ngọc trai lớn (bìa), ảnh tròn (gia đình) | `tc-loop-float`: translateY 0 → −10px → 0 | 3s ease-in-out, vô hạn, trễ 0,8s (chờ slideUp xong) |
| Đĩa nhạc | `tc-music-spin`: xoay 0 → 360° | 4s tuyến tính, vô hạn, chạy khi nhạc phát |
| Nút MỞ THIỆP | breathe (xem mục 1) | 2,2s |

## 5. Thư viện ảnh

- **Coverflow:**
  - Mỗi thẻ ảnh rộng 40%, đặt chính giữa.
  - Vị trí theo khoảng cách k tới thẻ giữa:

  | k | transform | opacity |
  |---|---|---|
  | 0 | `translateX(0) scale(1)` | 1 |
  | ±1 | `translateX(±65%) scale(.8)` | 1 |
  | ±2 | `translateX(±130%) scale(.65)` | 0,3 |
  | ±3 | `translateX(±195%) scale(.48)` | 0 |

  - Chuyển cảnh: `transform .5s cubic-bezier(.25,.46,.45,.94)` và `opacity .5s`.
  - **Tự chạy:** chuyển ảnh sau khoảng 3s (đã đo: sau 3,5s vị trí đổi một bậc).
  - Vuốt ngang được (`touch-action: pan-y`).
- **Trình xem ảnh:** chạm vào ảnh mở lớp phủ tối "Album ảnh 1/1", có nút ✕ tròn.

## 6. Tương tác

- **Hộp mừng cưới:** bấm nút mở hộp.
  - Nắp nhấc lên, để lộ thiệp nhỏ "Cảm ơn bạn đã chung vui với chúng tôi ♥".
  - Lòng hộp lót satin, chứa mã QR.
  - Nhãn nút đổi thành "Tải QR + thông tin".
  - Chưa đo được thời lượng chính xác, chỉ có trạng thái trước và sau.
- **Thả tim:**
  - Hiệu ứng `_wishHeartBurst`: nhiều tim hồng bay toả lên quanh nút.
  - Số đếm +1. Nhãn nút đổi thành "Thu hồi tim", bấm lại thì huỷ.
- **Lời chúc:** mở hộp thoại kính mờ.
  - Tiêu đề chữ tay "Gửi lời chúc" kèm hình phong bì tim.
  - Ô họ tên, ô lời chúc (đếm 0/300), 5 chip cảm xúc.
  - Nút "Gửi lời chúc".
- **Tự cuộn:** khoảng 60px/giây sau khi mở thiệp.
- **Nhạc:** chạy lặp sau khi mở. Bấm đĩa nhạc để bật/tắt.

## 7. Chưa quan sát được, không tự suy đoán

- Thời lượng và easing của nắp hộp quà khi mở.
- Hiệu ứng khi gửi RSVP hoặc lời chúc thành công: không gửi.
- Hành vi nút chia sẻ: không bấm.
