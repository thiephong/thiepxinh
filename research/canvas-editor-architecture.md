# Kiến trúc triển khai Canvas Editor — Thiệp Xinh

Nhánh: `canvas-editor` · Tài liệu đi kèm: `research/canvas-editor-analysis.md`

---

## 1. Hiện trạng dự án (đã kiểm tra)

| Phần | Hiện tại | Ràng buộc |
|---|---|---|
| **Frontend** | HTML + JavaScript thuần, **không build**. Chạy trên GitHub Pages (`thiephong.github.io/thiepxinh`). Gồm `index.html` (thư viện mẫu), `editor.html` (biểu mẫu 17 mục + xem trước iframe), `my.html` (thiệp của tôi), `t.html` (thiệp khách xem). | Không đổi framework, không thêm bước build. |
| **Engine thiệp** | `assets/engine.js` (`TX.add / TX.doc` sinh HTML cho iframe), `anim.js` (hiệu ứng, màn mở), `lib.js` (tài nguyên). 14 mẫu / 24 biến thể **viết bằng code**. | Giữ nguyên. Không mẫu cũ nào bị đổi. |
| **Backend** | Google Apps Script `backend/Code.gs` + Google Sheet: `Users, Cards, RSVP, Wishes, Music`. File tải lên lưu Drive. | **Một ô Sheet tối đa 50.000 ký tự.** Hiện chặn `data` > 45 KB. Thiết kế canvas một mẫu khoảng 60–150 KB JSON, **không nhét vào một ô được**. |
| **Đăng nhập** | Google ID token → `login` trả về `token` 30 ngày (trang Users). `auth(b)` kiểm tra mọi hành động ghi. | Dùng lại. |
| **Phân quyền** | Hằng `ADMINS = [...]` trong Code.gs. `isAdmin(u)` kiểm tra **phía server** (sửa/xoá thiệp người khác). | Mở rộng cho mẫu. |
| **Dữ liệu thiệp** | `Cards.data` = JSON nội dung (tên, ngày, sự kiện, ảnh…) + `template` = id mẫu code. | Thiệp canvas cần thêm *thiết kế*. |

---

## 2. Quyết định công nghệ

### 2.1 Thiệp hiển thị bằng **DOM đặt tuyệt đối**, không vẽ lên `<canvas>`

Lý do:
- Mộng Mer làm giống vậy.
- Chữ sắc nét và đọc được bằng trình đọc màn hình.
- Form RSVP, bản đồ, nút bấm, nhạc chạy bình thường.
- Tái dùng được toàn bộ `anim.js` và các tiện ích sẵn có trong `engine.js` (RSVP, lời chúc, quà, đếm ngược, album).

Vì thế **không chọn Fabric.js / Konva**. Hai thư viện này vẽ pixel lên `<canvas>`, nên phải viết thêm một bộ hiển thị thứ hai cho khách, dễ lệch "thấy gì được nấy".

### 2.2 Thư viện

| Việc | Chọn | Ghi chú |
|---|---|---|
| Kéo, đổi kích thước, xoay, đường gióng, chọn nhiều | **Moveable** (daybrush, MIT, bản vanilla, không cần React) | Chỉ tải trong editor, ghim phiên bản, tự host `assets/vendor/moveable.min.js` |
| Soạn chữ | `contenteditable` + lệnh tự viết (đậm, nghiêng, căn lề, xuống dòng) | Không dùng thư viện rich-text nặng |
| Cắt ảnh | Tự viết: ảnh trong khung, lưu `{fx,fy,zoom}` | Dùng chung cho khách và admin |
| Hiệu ứng | `anim.js` sẵn có + bổ sung loại | Không cần GSAP |
| Undo/redo, autosave, lịch sử | Tự viết (mục 5) | |

Tổng thư viện ngoài: **1 file**.

---

## 3. Mô hình dữ liệu thiết kế (JSON, có `schema` để nâng cấp sau)

```jsonc
{
  "schema": 1,
  "width": 430,                         // khổ thiết kế; hiển thị co giãn theo bề ngang
  "page": {
    "bg": { "color":"#f4ecdf", "image":"lib:backgrounds/tulip-olive-paper", "size":"480px", "repeat":"repeat",
            "position":"0 0", "overlay":"", "overlayOpacity":0, "brightness":1, "opacity":1 },
    "fonts": ["Great Vibes","Cormorant Garamond"],
    "opening": { "type":"lift" | "door" | "envelope" | ..., "props":{...} },
    "ambient": { "type":"fall", "sprites":["lib:flowers/tulip-olive-petal-1", ...] },
    "music": { "url":"", "start":0 }, "autoScroll": true,
    "toolbar": { "wish":true, "gift":true, "rsvp":true, "share":true }
  },
  "sections": [                          // Thiệp Xinh có section; Mộng Mer không có
    { "id":"s_hero", "name":"Bìa chính", "height":860, "hidden":false,
      "bg": { ...giống page.bg... } }
  ],
  "layers": [                            // mỗi đối tượng = 1 layer; thứ tự mảng = thứ tự vẽ (z)
    { "id":"l_7f3a", "sec":"s_hero", "type":"text" | "image" | "deco" | "shape" | "widget",
      "name":"Tên chú rể",
      "x":40, "y":312, "w":350, "h":60, "rot":0, "flipX":false, "flipY":false, "opacity":1,
      "locked":false, "hidden":false,
      "bind":"groom.short",              // gắn dữ liệu thiệp (giống semanticField); "" = chữ tự do
      "perm": { "customer": "content" }, // none | content (sửa chữ / thay ảnh) | full (di chuyển, xoá)
      "anim": { "in": { "type":"fade-up", "dur":1.2, "delay":0.3, "ease":"ease" },
                "loop": { "type":"none" | "sway" | "pulse" | "float", "dur":4 },
                "parallax": 0 },
      "props": { /* theo loại, xem dưới */ } }
  ],
  "meta": { "rev": 17, "updated": 1797400000000, "by": "admin@..." }
}
```

`props` theo loại:

- **text:**
  - `html` (chỉ cho phép thẻ `p br b i span`)
  - `font, size, weight, italic, color, align, lineHeight, letterSpacing, transform, curve`
  - `stroke, shadow, bg, padding, radius`
- **image:**
  - `src` (URL hoặc `lib:` hoặc `data:` tên trường ảnh)
  - `fit: "cover" | "contain"`, `crop: {fx, fy, zoom}`
  - `radius, shadow, border, frame` (khung polaroid / vòm), `replaceable`
- **deco:** `src` (thư viện ảnh `lib:`), `shadow`, `tint`
- **shape:** `kind: "rect" | "ellipse" | "line" | "divider"`, `fill, stroke, radius`
- **widget:**
  - `kind: "countdown" | "calendar" | "rsvp" | "wishes" | "gift" | "map" | "album" | "timeline" | "events" | "family"`
  - `style` (màu, font). Nội dung lấy từ dữ liệu thiệp, hiển thị bằng chính các hàm `sec.*` của `engine.js`.

**Dữ liệu thiệp (`Cards.data`) giữ nguyên cấu trúc hiện tại.** Thiết kế chỉ *gắn* vào dữ liệu qua `bind`. Nhờ vậy:
- Khách sửa bằng **biểu mẫu cũ** (17 mục) hay sửa **trực tiếp trên canvas** đều ra cùng một kết quả.
- `semanticField` của Mộng Mer tương ứng với `bind` của mình.

---

## 4. Lưu trữ & phiên bản (Apps Script + Sheet + Drive)

Thiết kế nằm trong **file JSON trên Drive** (mỗi phiên bản 1 file), Sheet chỉ giữ thông tin quản lý. Cách này tránh giới hạn 50.000 ký tự của một ô.

### Trang mới trong Sheet

| Trang | Cột |
|---|---|
| **Templates** | `id, name, category, kind(canvas), status(draft/published/archived), currentVersion, draftFileId, draftRev, thumb, tags, updated, updatedBy, created` |
| **TemplateVersions** | `templateId, version, fileId, note, created, by` (chỉ ghi khi **xuất bản**) |
| **Cards** (thêm cột) | `kind(code/canvas), tplId, tplVersion, designFileId, designRev` |
| **CardVersions** | `cardId, version, fileId, at, by` (giữ 20 bản gần nhất) |

### Bốn khái niệm tách bạch

| Khái niệm | Lưu ở | Ai ghi |
|---|---|---|
| **Template gốc** | Bản nháp: `Templates.draftFileId` | Admin |
| **Phiên bản template** | `TemplateVersions` + file **không bao giờ sửa** | Admin (khi bấm xuất bản) |
| **Thiết kế của khách** | Bản sao riêng: `Cards.designFileId` | Chủ thiệp |
| **Phiên bản thiệp khách** | `CardVersions` | Chủ thiệp (mỗi lần lưu thủ công) |

### Quy tắc

- **Xuất bản mẫu:** chép bản nháp thành file mới bất biến, tạo dòng `TemplateVersions`, đặt `currentVersion` = n.
- **Khách tạo thiệp:**
  - Server **sao chép** file của *phiên bản hiện hành* thành file thiết kế riêng của thiệp.
  - Ghi `tplVersion` vào thiệp.
  - Sau này admin xuất bản bản mới thì **thiệp đã tạo không đổi**.
- **Khôi phục:**
  - Mẫu: admin chọn phiên bản cũ → chép thành bản nháp → xuất bản lại thành phiên bản mới. Không xoá lịch sử.
  - Thiệp: chọn bản trong `CardVersions` → chép thành bản hiện tại.
- **Chống ghi đè nhầm:**
  - Mỗi lần lưu gửi kèm `baseRev`.
  - Server so với `draftRev` / `designRev`. Lệch thì trả lỗi `CONFLICT` kèm bản mới nhất, không ghi.
  - Thao tác ghi bọc trong `LockService`.
- **Thiệp khách xem:**
  - `card()` trả về thiết kế. Server đọc file và lưu vào `CacheService` 6 giờ (mỗi khoá tối đa 100 KB; nếu dài hơn thì chia nhiều khoá).
  - Khi lưu thiệp, server xoá cache.

### Hành động API mới (đều kiểm tra quyền **phía server**)

| Hành động | Quyền |
|---|---|
| `tplList` | Khách: chỉ `published`. Admin: tất cả. |
| `tplGet(id, version \| 'draft')` | `draft` chỉ admin |
| `tplSaveDraft(id, design, baseRev)` | Admin |
| `tplPublish(id, note)`, `tplArchive(id)`, `tplRestore(id, version)`, `tplCreate`, `tplDuplicate` | Admin |
| `cardCreateFromTpl(tplId)` | Đã đăng nhập (giới hạn số thiệp dùng thử như hiện nay) |
| `cardSaveDesign(id, design, baseRev, manual)` | Chủ thiệp hoặc admin |
| `cardVersions(id)`, `cardRestore(id, version)` | Chủ thiệp hoặc admin |
| `upload` | Đã có. Thêm thư mục con theo người dùng. |

### Kiểm tra dữ liệu phía server khi lưu

- JSON hợp lệ, `schema` hỗ trợ.
- Tổng ≤ 400 KB; số layer ≤ 400.
- `src` chỉ nhận `lib:` / `https://` thuộc danh sách tên miền cho phép (Drive / `lh3` / thư mục `assets`); không nhận `data:`.
- `html` của chữ được lọc chỉ còn thẻ cho phép.
- **Thiệp của khách:** server so với phiên bản template gốc. Layer có `perm.customer = "none"` mà bị đổi thì bị trả lại.

Như vậy phân quyền nằm ở server, không chỉ là ẩn nút.

---

## 5. Undo/Redo, tự động lưu, mất kết nối

- **Undo/Redo:**
  - Mỗi thao tác là một lệnh `{do, undo}` áp lên tài liệu (thêm / xoá / sửa thuộc tính layer, section).
  - Kéo thả liên tục được gộp thành 1 lệnh.
  - Lưu tối đa 200 bước. Phím tắt `Ctrl+Z` / `Ctrl+Y` (`Ctrl+Shift+Z`).
- **Tự động lưu, hai lớp:**
  1. **Trong máy:** ghi `IndexedDB` sau mỗi thay đổi (trễ 1 giây). Mở lại editor thấy bản trong máy mới hơn bản server thì hỏi "Khôi phục bản nháp chưa lưu?".
  2. **Lên server:** 30 giây một lần nếu có thay đổi. Ghi đè bản nháp, không tạo phiên bản.
- **Lưu thủ công:** tạo phiên bản (`CardVersions`). Admin thì lưu nháp, còn "Xuất bản" là nút riêng.
- **Mất mạng / lưu lỗi:**
  - Thanh trên hiện trạng thái: *Đã lưu* · *Đang lưu…* · *Chưa lưu (mất mạng)*.
  - Tự thử lại theo khoảng tăng dần.
  - Không mất thay đổi vì đã có bản trong máy.
  - Lỗi `CONFLICT` thì mở hộp so sánh và cho chọn giữ bản nào.
- **Đóng tab khi chưa lưu lên server:** trình duyệt cảnh báo `beforeunload`.

---

## 6. Giao diện editor (`studio.html`, trang mới, không đụng `editor.html`)

```
┌ Logo | Tên thiết kế ✎ | ↶ ↷ | − 100% + | trạng thái lưu | Xem trước | Lưu | Xuất bản | ✕ ┐
├ Trái (tab) ───────┬────────────── Canvas ─────────────────┬ Phải ─────────────────────┤
│ Section            │  thước + nền ô caro, khung 430px      │ Thuộc tính theo loại       │
│ Văn bản            │  zoom (Ctrl+cuộn, nút), kéo vùng      │ (chữ / ảnh / trang trí /   │
│ Ảnh                │  (Space+kéo), khung chọn + 8 tay nắm   │  hình / tiện ích / nền /   │
│ Trang trí (thư viện│  + tay xoay, đường gióng tâm/mép,     │  section / trang)          │
│  assets/lib/img)   │  chọn nhiều (Shift, kéo vùng)          │ Hiệu ứng (vào + lặp)       │
│ Nền                │                                       │ Quyền của khách (admin)    │
│ Tiện ích           │                                       ├───────────────────────────┤
│ Dữ liệu (gắn bind) │                                       │ Layer: tên, 👁, 🔒, kéo    │
└────────────────────┴───────────────────────────────────────┴ đổi thứ tự, ⧉, 🗑 ────────┘
```

### Phím tắt

| Phím | Việc |
|---|---|
| `Ctrl+Z / Y` | Hoàn tác / Làm lại |
| `Ctrl+C / V` | Sao chép / Dán |
| `Ctrl+D` | Nhân bản |
| `Delete` | Xoá |
| Mũi tên | Dời 1px (`Shift` + mũi tên: 10px) |
| `Ctrl+]` / `Ctrl+[` | Đưa lên / xuống một lớp |
| `Ctrl+Shift+]` / `Ctrl+Shift+[` | Đưa lên đầu / xuống cuối |
| `Ctrl+L` | Khoá |
| `Ctrl+H` | Ẩn |
| `Esc` | Bỏ chọn |

### Theo thiết bị

- **Desktop / tablet:** đủ công cụ như sơ đồ trên.
- **Điện thoại** (< 760px): **chế độ rút gọn**
  - Thiệp toàn màn hình. Chạm đối tượng sẽ mở bảng trượt dưới: sửa chữ, thay ảnh, cắt ảnh.
  - Kéo dời chỉ cho đối tượng khách được phép.
  - Nút "Thông tin" mở biểu mẫu nhanh.
  - **Không** có bảng layer và thước.

### Vai trò

| | Admin | Khách |
|---|---|---|
| Mở trang | `studio.html?tpl=<id>` | `studio.html?card=<id>` |
| Quyền | Thấy mọi công cụ: quyền khách theo layer, hiệu ứng, section, xuất bản / lịch sử phiên bản | Chỉ thấy những gì `perm` cho phép. Không có nút xuất bản mẫu. |

---

## 7. Hiển thị cho khách xem

- **Engine:** thêm `assets/canvas.js`, gồm `TXC.render(design, data, opts)` → HTML.
  - Layer → `div` tuyệt đối trong section (`position: relative; height`).
  - Cả thiệp co giãn bằng `zoom = bề ngang / 430`. Cách này đã chạy ổn ở Green Love; trước đó đã thêm phần bù cỡ chữ hệ thống.
- **Hiệu ứng:**
  - `anim.in` → `data-a` / `data-d` / `data-t`
  - `anim.loop` → `data-sway` / `pulse`
  - `parallax` → `data-px`
- **Tiện ích:** gọi `sec.*` có sẵn, đặt trong hộp của layer.
- **Màn mở:** `TXA.openers`.
- **Thanh công cụ:** thanh dùng chung đã làm.
- `t.html` / `editor.html` / `my.html` nhận biết `kind: "canvas"` để gọi `TXC`. **Mẫu code cũ chạy đúng như cũ.**
- Editor dùng **cùng** `TXC.render` để vẽ canvas, nên những gì thấy trong editor đúng với bản khách xem.

---

## 8. Lộ trình (mỗi giai đoạn: nhánh riêng → kiểm thử → mới gộp)

| GĐ | Nội dung | Kết quả kiểm chứng | Ước lượng |
|---|---|---|---|
| **0** | Khảo sát + kiến trúc (tài liệu này) | | ✅ |
| **1** | Định dạng thiết kế + `canvas.js` (hiển thị) + **chuyển mẫu Tulip Trắng sang dạng canvas** làm mẫu thử | Thiệp Tulip canvas hiển thị giống bản code; chạy được trong `t.html` | 1–2 ngày |
| **2** | `studio.html`, lõi editor: canvas, zoom/pan, chọn / kéo / đổi cỡ / xoay (Moveable), bảng thuộc tính, layer, section, chữ / ảnh / trang trí / nền / tiện ích, cắt ảnh, undo/redo, phím tắt, nháp trong máy. Bản đầu chạy với file JSON tại chỗ. | Kiểm thử thao tác tự động (Playwright): các mục 1–11 trong brief | 4–6 ngày |
| **3** | Backend: Templates / Versions / file Drive, lưu nháp / xuất bản / khôi phục / sao chép mẫu, phân quyền server, chống ghi đè | Mục 12, 13, 16. Lưu lỗi, mất mạng, tải lại trang. | 2 ngày |
| **4** | Thiệp khách: tạo từ mẫu (bản sao), quyền theo layer, gắn dữ liệu + biểu mẫu, lưu / lịch sử / khôi phục, link riêng, giao diện điện thoại | Mục 14, 15. Thiệp cũ không đổi khi mẫu xuất bản bản mới. | 3 ngày |
| **5** | Kiểm thử tổng, tài liệu sử dụng cho admin, gộp vào `main` | Toàn bộ checklist. Regression 24 mẫu code vẫn đạt. | 1–2 ngày |
| **6** (sau) | Chuyển dần các mẫu khác sang canvas, theo kế hoạch nâng cấp thư viện | | |

---

## 9. Điều bạn cần làm / quyết định

1. **Thêm email admin vào `ADMINS`** trong Code.gs. Sau GĐ3 cần **triển khai lại Apps Script** (bản mới). Mình sẽ viết hướng dẫn từng bước như lần trước.
2. *(Tuỳ chọn)* Đăng nhập Mộng Mer trên máy tính để mình quan sát editor thật, bổ sung các mục *(CHƯA THẤY)* trong tài liệu phân tích.
3. Sau GĐ1 bạn duyệt mẫu Tulip dạng canvas, rồi mới làm GĐ2.

---

## 10. Kết quả giai đoạn 1 (16/12/2026)

- **`assets/canvas.js` (TXC):** hiển thị thiết kế JSON, gồm:
  - section `free` / `flow`, bìa (`cover`)
  - layer `text / image / deco / shape / widget`
  - gắn dữ liệu (`TXC.BINDS`, 31 trường), khung ảnh (polaroid)
  - cắt ảnh `crop{fx,fy,zoom}`, lật, xoay, độ mờ, neo mép dưới
  - hiệu ứng vào / lặp / parallax, icon lịch trình theo bộ thiết kế
  - bù cỡ chữ hệ thống
- **`TX.addCanvas(meta, design)`:** biến thiết kế thành một mẫu của engine. Modal, RSVP, lời chúc, nhạc, thanh nút, màn mở đều dùng lại.
- **`templates/canvas-tulip.js`:** mẫu thử *Tulip Trắng · Canvas*: 12 section, 55 layer, cùng bộ ảnh White Tulip & Olive.
  - **Ẩn khỏi thư viện** (`hidden: true`), xem bằng `t.html?demo=tulip-canvas`.
  - Hiển thị gần như trùng bản code (`research/nang-cap-thu-vien/canvas-vs-code.jpg`).
- **Regression:** tất cả mẫu + `tulip-canvas` × 3 bộ dữ liệu × 2 chế độ hiệu ứng: không lỗi, không tràn ngang, không kẹt khoá cuộn.
- **Engine:** `TX.add` bỏ qua danh sách công khai nếu `t.hidden`.

---

## 11. Kết quả giai đoạn 2 — Studio (16/12/2026)

**Mở:** `studio.html?tpl=tulip-canvas`. Không cần build. Phần điều khiển kéo / đổi cỡ / xoay **tự viết**, không dùng Moveable:
- máy làm việc không tải được thư viện ngoài để kiểm thử;
- trang không phụ thuộc CDN.

| Khu vực | Đã có |
|---|---|
| **Thanh trên** | Logo · tên thiết kế (sửa trực tiếp) · Hoàn tác / Làm lại · Zoom − / + / 100% / Vừa khung · trạng thái lưu · Xem trước · Lưu · Xuất bản (khoá tới GĐ3) · menu ⋯ (xuất / nhập JSON, bỏ nháp) · Thoát |
| **Trái — Section** | Danh sách (gồm Bìa), thêm section tự do / tiện ích, nhân bản (kèm layer), xoá (hỏi xác nhận), lên / xuống, ẩn / hiện |
| **Trái — Văn bản** | Tiêu đề, đoạn văn, chữ nhỏ cách đều, nội dung tuỳ chỉnh. 10 dòng gắn dữ liệu: tên cô dâu / chú rể (ngắn, đầy đủ), ngày, âm lịch, thứ · giờ, nơi tổ chức, địa chỉ, khách mời |
| **Trái — Ảnh** | Tải từ máy (tự thu nhỏ 1600px, WebP), thư viện ảnh mẫu, ô ảnh cưới khách thay được, ảnh khung polaroid. Chọn sẵn một ảnh thì bấm ảnh khác sẽ thay. |
| **Trái — Trang trí** | Thư viện `assets/lib/img/index.json` theo nhóm (phụ kiện, hoa, khung, minh hoạ, bộ Green Love, bộ hoa khô nâu), hình dạng (chữ nhật, tròn, đường kẻ). Chọn sẵn thì bấm để thay, Shift để thêm. |
| **Trái — Nền** | Nền / texture thư viện hoặc tải lên, áp cho section đang chọn hoặc toàn thiệp |
| **Trái — Tiện ích** | Đếm ngược, nút mở thiệp (đặt tự do). 13 khối chạy theo dòng (thông tin, tiệc, album, RSVP, lời chúc, quà…) thêm vào section tiện ích hoặc tạo section mới. |
| **Canvas** | Hiển thị đúng khổ 430px bằng chính bộ hiển thị của thiệp khách. Zoom 25–300% (nút, Ctrl + cuộn, Ctrl ±/0). Kéo vùng (Space + kéo, chuột giữa). Rê chuột hiện viền. Bấm để chọn, Alt + bấm chọn lớp bên dưới. Kéo thả có đường gióng (mép / giữa section và các layer khác; Alt tắt gióng). 8 tay nắm đổi cỡ đúng cả khi đã xoay; ảnh giữ tỉ lệ. Tay xoay bám 0 / 45 / 90° (Shift: bước 15°). Kéo đáy để đổi chiều cao section. Nháy đúp sửa chữ trực tiếp. Menu chuột phải. |
| **Phải — Thuộc tính** | **Chữ:** gắn dữ liệu / chữ tự do, font (15 font Google có tiếng Việt, tự nạp), cỡ, màu, đậm, nghiêng, in hoa, căn lề, giãn dòng, giãn chữ, bóng chữ. **Ảnh:** nguồn (ảnh bìa / chú rể / cô dâu / album…), thay, xoá, lấp đầy / vừa khung, cắt (ngang, dọc, phóng), bo góc, bóng, khung polaroid. **Trang trí:** thay hình, lật ngang / dọc, bóng đổ. **Hình dạng:** nền, viền. **Mọi đối tượng:** X / Y / rộng / cao / xoay / độ mờ, neo mép trên / dưới, khoá, ẩn, căn giữa, hiệu ứng (xuất hiện 8 kiểu + trễ + thời lượng, lặp: lắc / bồng bềnh / nhịp, parallax), quyền của khách. **Section:** tên, cao hoặc lề, tiện ích, nền, lớp CSS. **Thiệp:** màu chủ đạo, nền, màn mở, hiệu ứng nền, kiểu album, CSS nâng cao. |
| **Phải — Layer** | Danh sách theo section đang chọn (trên cùng trước), đồng bộ với canvas. Đổi tên (nháy đúp), ẩn, khoá, kéo thả đổi thứ tự, lên / xuống / lên đầu / xuống cuối, nhân bản, xoá. |
| **Phím tắt** | Ctrl+Z / Y (Ctrl+Shift+Z), Ctrl+C / V, Ctrl+D, Delete, mũi tên (Shift ×10), Ctrl+] / [ (+Shift), Ctrl+L, Ctrl+H, Ctrl+S, Esc |
| **Lưu** | Undo / redo 200 bước. Tự lưu nháp trong trình duyệt sau 0,8 giây. Lưu thủ công (Ctrl+S). Mở lại hỏi khôi phục nháp. Cảnh báo khi đóng tab chưa lưu. Xuất / nhập file JSON. |
| **Xem trước** | Mở tab mới với thiệp hoàn chỉnh như khách thấy: bìa, nút mở, hiệu ứng. |

**Kiểm thử tự động:** `tests/studio_test.py` mô phỏng chuột và bàn phím thật, **43/43 đạt**. Các bước:
1. Chọn đối tượng, kéo, đổi cỡ giữ tỉ lệ, xoay.
2. Thêm chữ rồi sửa trực tiếp; đổi font / cỡ / đậm / căn.
3. Thêm ảnh, cắt ảnh, gắn khung; thêm hoa, lật.
4. Đổi nền section.
5. Layer: đồng bộ, lên / xuống cuối, ẩn, khoá, đổi tên.
6. Phím tắt: copy / paste, nhân bản, xoá, undo / redo, mũi tên.
7. Section: thêm, nhân bản, đổi thứ tự, xoá; thêm tiện ích.
8. Zoom; hiệu ứng.
9. Lưu → tải lại trang → khôi phục; xem trước.
10. Không có lỗi JavaScript.

**Chưa làm (để GĐ3–4):**
- lưu lên máy chủ, xuất bản, lịch sử phiên bản, phân quyền server
- ảnh tải lên Drive (hiện là dataURL trong bản nháp)
- chọn nhiều đối tượng cùng lúc
- chữ uốn cong
- giao diện điện thoại

## 12. Kết quả Giai đoạn 3 — Lưu trữ máy chủ, phiên bản, phân quyền

**Admin:** `vhdvip@gmail.com` và `duongcool.official@gmail.com` (admin cũ, giữ lại) (hằng `ADMINS` trong `backend/Code.gs`, so khớp không phân biệt hoa thường). Muốn thêm admin: thêm email vào mảng rồi triển khai phiên bản mới.

### Dữ liệu
| Nơi | Nội dung |
|---|---|
| Sheet `Templates` | id, name, category, status (draft/published/archived), currentVersion, draftFileId, draftRev, thumb, desc, tags, created, updated, updatedBy |
| Sheet `TemplateVersions` | templateId, version, fileId, note, created, by |
| Drive "Thiệp Xinh - Thiết kế mẫu (JSON)" | `<id>.draft.json` (ghi đè khi lưu nháp) và `<id>.vN.json` (bất biến, tạo khi xuất bản) |

### API (Apps Script)
`whoami`, `tplList`, `tplGet(id, version='current'|'draft'|n)`, `tplCreate`, `tplSaveDraft(baseRev)`, `tplPublish(baseRev)`, `tplVersions`, `tplRestore`, `tplStatus`, `tplDuplicate`.

- **Phân quyền ở máy chủ:** mọi thao tác ghi, xem nháp, xem phiên bản cũ đều qua `needAdmin` → `FORBIDDEN`. Khách chỉ thấy mẫu `published` và đúng phiên bản hiện hành; mẫu `archived` ẩn khỏi danh sách.
- **Chống ghi đè:** mỗi lần lưu tăng `draftRev`; client gửi `baseRev`, lệch → `CONFLICT` kèm `{rev, updated, by}`. Studio hỏi: tải bản máy chủ hoặc ghi đè có chủ ý.
- **Làm sạch dữ liệu:** kiểm tra schema/loại layer/section; nguồn ảnh chỉ `lib:`, `assets/`, ảnh Drive; chặn `data:`; HTML chữ chỉ giữ thẻ định dạng đơn giản; CSS bỏ `<`, `@import`, `javascript:`, `expression(`, url ngoài; giới hạn 600 KB / 600 layer.
- `LockService` cho mọi thao tác ghi; `CacheService` (chia khúc 90 KB) cho bản khách đọc.

### Studio
- Cổng vào: chưa đăng nhập → nút Google; không phải admin → bị chặn (máy chủ vẫn kiểm tra từng lệnh).
- Lưu (Ctrl+S) → ảnh tải từ máy được đưa lên Drive trước → lưu nháp. **Tự lưu mỗi 30 giây** khi có thay đổi.
- Mất mạng / lỗi: giữ bản nháp trong trình duyệt (`txs:draft:<id>` kèm `baseRev`), tự thử lại sau 20 giây; tải lại trang sẽ hỏi khôi phục.
- Xuất bản (ghi chú phiên bản) · Lịch sử phiên bản (xem, khôi phục thành nháp) · Lưu trữ/hiện lại · Quản lý mẫu (mở, nhân bản, mẫu mới, đưa mẫu dựng sẵn lên máy chủ).
- Thiệp khách đã tạo không bị ảnh hưởng khi xuất bản phiên bản mới (GĐ4 sẽ ghim phiên bản vào thiệp).

### Kiểm thử
- `tests/backend_test.js` — 44/44 (Code.gs chạy trong giả lập `tests/gas_mock.js`).
- `tests/studio_server_test.py` — 30/30 đầu–cuối với máy chủ giả lập `tests/mock_api.js` (chạy chính Code.gs): quyền khách/chưa đăng nhập, gọi thẳng API bị chặn, tạo/lưu/xuất bản v1–v2, khách chỉ thấy bản xuất bản, lịch sử & khôi phục, xung đột, mất mạng + tải lại trang, tự lưu 30 giây, lưu trữ, nhân bản.
- `tests/studio_test.py` — 43/43 (GĐ2, chạy chế độ demo).

### Triển khai
1. Mở dự án Apps Script → dán `backend/Code.gs` mới → Lưu.
2. Chạy hàm `setup` một lần (tạo 2 sheet mới + thư mục Drive).
3. Triển khai → Quản lý tùy chọn triển khai → ✏️ Sửa → Phiên bản: **Phiên bản mới** → Triển khai. (Giữ nguyên URL `/exec`.)
