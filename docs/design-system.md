# Bộ thiết kế Thiệp Xinh

Nguồn: `assets/app.css` (biến ở `:root`). Trang chủ, trình sửa và Thiệp của tôi dùng chung. Thiệp của khách **không** dùng bộ này, mỗi mẫu có phong cách riêng.

Ý tưởng: bộ đồ giấy cưới. Giấy ngà, thẻ be, chỉ champagne, sáp ô liu.

## Màu
| Biến | Mã | Dùng cho |
|---|---|---|
| `--bg` | `#fbf8f0` | Nền trang (ivory) |
| `--paper` | `#fffefa` | Thẻ, hộp thoại, ô nhập |
| `--beige` | `#f0e8d8` | Dải nền xen kẽ, nền phụ |
| `--champagne` | `#cdb27c` | Đường chỉ, viền nhấn. Không dùng cho chữ |
| `--rose`, `--rose-soft` | `#b98079`, `#f3e4de` | Hồng khô: nền một dải duy nhất mỗi trang, chỗ nói về cảm xúc. Không dùng cho nút |
| `--brand`, `--brand-2` | `#535f2e`, `#3a4420` | Ô liu: nút chính, liên kết, dải tối |
| `--ink`, `--soft` | `#26281c`, `#646350` | Chữ chính, chữ phụ |
| `--gold` | `#8b6a2b` | Chữ nhấn, viền khi chọn bằng bàn phím |
| `--ok`, `--warn`, `--bad` | | Trạng thái |

Mọi cặp chữ và nền phải đạt tương phản WCAG AA.

## Chữ
- Tiêu đề: Noto Serif Display 400–500, đủ dấu tiếng Việt. Bậc `--t1`, `--t2`, `--t3`.
- Nội dung: Be Vietnam Pro 400–600, tối thiểu 16px; chú thích tối thiểu 12,5px.
- Viết tay: Ephesis, chỉ dùng cho tên khách trên phong bì.
- Viết hoa chữ đầu câu, không viết hoa cả dòng, không nhấn màu một từ trong tiêu đề.

## Khoảng cách và góc
`--s1` 8 → `--s6` 72–136px giữa các phần. Góc gần vuông như giấy: `--r1` 3px, `--r2` 6px. Không dùng bóng đổ cho thẻ; chỉ tấm thiệp trên phong bì có bóng.

## Thành phần
| Lớp | Ghi chú |
|---|---|
| `.btn` + `.primary` `.ghost` `.danger` `.light` · `.sm` `.lg` | Cao tối thiểu 44px (`.sm` 38px) |
| `.field`, `.copyrow` | Ô nhập có nhãn phía trên |
| `.pill` + `.ok` `.warn` `.bad` | Trạng thái thiệp |
| `App.dialog()` | Hộp thoại, trên điện thoại trượt từ dưới lên |
| `U.toast()` | Báo ngắn |
| `.skel` · `.empty` · `.err` | Đang tải · trống · lỗi. Lỗi luôn nói cách xử lý |
| `.top`, `.tabbar` | Thanh trên; thanh dưới cho điện thoại |

| `.dt` | Khung điện thoại, đo theo `--w`; `--nen` là màu thanh giờ. Khung: `assets/img-trang-chu/khung-may.svg` |

## Hình ảnh
Hoa, giấy, lụa, dấu sáp phải là ảnh có chất liệu thật, không vẽ mảng phẳng. Minh hoạ tính năng dùng màn hình chụp từ sản phẩm (`tools/chup-trang-chu.py`), không dựng giả.

## Chuyển động
Chỉ có khi trả lời thao tác (mở thiệp, mở hộp thoại) và thiệp mẫu tự phát, mỗi lúc một thiệp. Tôn trọng Giảm chuyển động.
