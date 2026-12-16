# Phân tích Canvas Editor của Mộng Mer

Ngày khảo sát: 16/12/2026
URL editor: `https://mongmer.com/card/create/canvas?template=929f6c87-6c7b-4ec0-845c-b15bdf1de80a` (mẫu **Green Love**)

---

## 0. Phạm vi đã quan sát được — đọc trước

| Nguồn | Trạng thái |
|---|---|
| **Editor thật** (`/card/create/canvas`) | ❌ **CHƯA thao tác được.** Máy chủ trả về chuyển hướng 30x sang `/login?callbackUrl=…` ngay từ phía server. Trình duyệt tích hợp chưa có phiên Mộng Mer; Claude in Chrome không kết nối được (máy tính đang không mở Chrome). Mình **không** tạo tài khoản hay đăng nhập thay bạn, và không tìm cách vượt qua bước đăng nhập. |
| Dữ liệu thiết kế công khai của mẫu (`/mau-thiep/canvas-template/<id>`) | ✅ Đọc và giải nén được toàn bộ: 67 đối tượng, cấu hình trang, hiệu ứng. Đây là **định dạng lưu thật** của editor. |
| Hướng dẫn chính thức (`/huong-dan/thiet-ke-thiep-cuoi-tu-do`, `/huong-dan/tao-thiep-cuoi-bang-dien-thoai`) | ✅ Đọc toàn bộ. Mô tả bố cục editor, thao tác, lưu, xuất bản. |
| Trang thiệp demo (người xem) | ✅ Đã khảo sát kỹ ở đợt làm Green Love (`research/green-love/`). |

**Hệ quả.** Dưới đây, mục nào ghi *(DỮ LIỆU)* là suy ra chắc chắn từ dữ liệu lưu thật. Mục ghi *(HƯỚNG DẪN)* là theo tài liệu chính thức của họ. Mục ghi *(CHƯA THẤY)* là mình **chưa quan sát trực tiếp**: các hành vi như cảm giác kéo, kiểu tay nắm, phím tắt, thứ tự nút trên thanh công cụ.

Muốn hoàn thiện các mục *(CHƯA THẤY)*: bạn đăng nhập Mộng Mer trên Chrome (có tiện ích Claude in Chrome) hoặc trong trình duyệt tích hợp của app Claude trên máy tính, rồi báo mình. Mình sẽ thao tác thử từng công cụ và bổ sung tài liệu này.

---

## 1. Cấu trúc giao diện editor *(HƯỚNG DẪN)*

```
┌──────────────────── Thanh trên ─────────────────────────────────────────────┐
│ ← | tên thiệp | Hoàn tác  Làm lại | Ô "Tìm cài đặt" | Thông tin (hồ sơ cưới) │
│ "Tự động lưu: Bật" | Xem thiệp | [Lưu thiệp]                                │
├────────┬─────────────────────────────────────────────┬──────────────────────┤
│ Trái   │            Khung thiết kế (canvas)          │ Phải: Thuộc tính     │
│ Văn bản│        thiệp dọc 430px, cuộn dài            │ đổi theo đối tượng   │
│ Hình ảnh│                                            │ đang chọn; không     │
│ Stock  │                                             │ chọn gì = cài đặt    │
│ Nền    │                                             │ chung của thiệp      │
│ Nhạc   │                                             │                      │
│ Hình dạng│                                           │                      │
│ Tiện ích│                                            │                      │
│ Mẫu    │                                             │                      │
│ Hiệu ứng│                                            │                      │
│        │  [Dải "Thay ảnh nhanh": các ảnh đang dùng]   │   zoom ± (góc phải)  │
└────────┴─────────────────────────────────────────────┴──────────────────────┘
```

## 2. Thanh công cụ phía trên *(HƯỚNG DẪN)*

- **Hoàn tác / Làm lại.**
- **Ô "Tìm cài đặt":** gõ "nhạc", "bản đồ"… để mở đúng bảng.
- **Nút "Thông tin"** (hình người): mở hộp *Thông tin cưới*, chọn *Hồ sơ cưới* rồi bấm "Dùng cho thiệp này". Tên, ngày, địa điểm, số tài khoản được điền vào các ô đã gắn trường dữ liệu.
- **Dòng "Tự động lưu: Bật":** bản sao dự phòng trong trình duyệt, **không** cập nhật thiệp khách xem.
- **Xem thiệp; Lưu thiệp:** lưu lần đầu = xuất bản kèm link; các lần sau link không đổi.
- **Zoom:** nút ở góc phải khung.

## 3. Thanh công cụ bên trái *(HƯỚNG DẪN)*

**Văn bản · Hình ảnh · Stock · Nền · Nhạc · Hình dạng · Tiện ích · Mẫu · Hiệu ứng**

- **Tiện ích:** lịch, đếm ngược, bản đồ, liên hệ, xác nhận tham dự, album ảnh…
- **Hiệu ứng:** hai nhóm, *hiệu ứng động khi cuộn* và *hiệu ứng mở màn*.

## 4. Bảng thuộc tính bên phải *(HƯỚNG DẪN + DỮ LIỆU)*

Bảng đổi theo đối tượng đang chọn. Danh sách thuộc tính lưu thật của từng loại đối tượng:

| Loại | Thuộc tính lưu (đầy đủ) |
|---|---|
| **TextBox** | `top,left,width,height,rotation,zIndex,locked,opacity` · `text` (HTML `<p>…</p>`) · `fontFamily,fontId,fontSize,fontWeight,fontStyle,color,textAlign,lineHeight,letterSpacing,textTransform,textDecoration,curve` (chữ uốn cong) · `backgroundColor,padding,borderRadius[4],borderPosition,borderSize,borderStyle,borderColor` · `hasShadow,boxShadow{blur,color,offsetX,offsetY,spread}` · `hasTextShadow,textShadow` · `hyperlink` · `transition` · `continuousAnimation` · `semanticField,semanticFormat` |
| **PhotoBox** | vị trí / kích thước / xoay / z · `imgKey` · `flipX,flipY` · `opacity,borderRadius,padding,shadow,boxShadow,border*` · `hyperlink` · **`isReplaceable`** · `transition,continuousAnimation` · `semanticField` |
| **GeometricBox** (hình dạng) | `shapeType,color,opacity,rotation,borderRadius,border*,boxShadow` … |
| **PluginCountDown** | `selectedDate,selectedTime,direction,spacing,fontSize,fontFamily,color,backgroundColor…` |
| **PluginRsvp** | `rsvpTitle,rsvpDescription,rsvpButtonName,rsvpStyle,rsvpAccentColor,rsvpPaperColor,button*…` |
| **PluginDynamicText** | chữ lấy từ dữ liệu, ví dụ tên khách mời (`fallbackText`) |
| **AppContainer** (gốc) | `width:430,height:5035.3` · `backgroundColor/CustomColor/Gradient/ImageUrl/ImageStyle{baseColor,imageRepeat,imageSize,overlayColor,overlayOpacity}/Pattern/Effect` |

## 5. Khu vực Canvas *(DỮ LIỆU)*

- **Một trang dài duy nhất** rộng 430px, cao 5035px. **Không có khái niệm section.** Mọi đối tượng đặt tuyệt đối (`top/left` tính bằng px trên toàn trang).
- Thiệp xem trên điện thoại được **co giãn theo bề ngang** (khổ thiết kế 430 → màn hình). Đã kiểm chứng khi dựng lại Green Love.
- Mẫu Green Love có 67 đối tượng: 42 chữ, 17 ảnh, 4 hình dạng, 1 đếm ngược, 1 RSVP, 1 chữ động.

## 6–9. Chọn, kéo, đổi kích thước, xoay

- *(HƯỚNG DẪN)* Bấm để chọn, kéo để dời, kéo góc để đổi kích thước.
- *(DỮ LIỆU)* Góc xoay lưu ở `rotation`; có lật `flipX/flipY` và cờ khóa `locked`.
- *(CHƯA THẤY)* Kiểu tay nắm, đường gióng (snap), phím tắt, chọn nhiều đối tượng.

## 10. Sửa văn bản *(HƯỚNG DẪN + DỮ LIỆU)*

- Bấm đúp để sửa nội dung.
- Nội dung lưu dạng HTML đơn giản (`<p>`, `&nbsp;`), tức là có trình soạn rich-text bên trong khung.
- Có chữ uốn cong (`curve`), bóng chữ, viền, nền.

## 11. Thay ảnh *(HƯỚNG DẪN + DỮ LIỆU)*

Có ba cách:
- Chọn ảnh rồi đổi trong bảng thuộc tính.
- Dùng dải "Thay ảnh nhanh" dưới khung.
- Bấm "Cắt ảnh" để căn khung (theo hướng dẫn dành cho điện thoại).

Ảnh do admin đánh dấu `isReplaceable: true` là ảnh khách được thay. Mẫu Green Love có 15/17 ảnh như vậy. Trang mẫu ghi "15 ảnh có thể thay".

## 12. Thêm vật thể trang trí *(HƯỚNG DẪN)*

Có ba nguồn: tab **Stock** (thư viện ảnh/sticker), **Hình dạng** và **Hình ảnh** (tải lên).

## 13. Quản lý layer *(DỮ LIỆU)*

- Thứ tự trước sau = `zIndex` của từng đối tượng.
- Có `locked`. Craft.js có thêm cờ `hidden` cho từng node.
- *(CHƯA THẤY)* Có bảng danh sách layer riêng hay không.

## 14. Lưu thiết kế *(HƯỚNG DẪN + DỮ LIỆU)*

- **Định dạng lưu:** cây node **Craft.js** (thư viện editor kéo thả trên React), gồm:
  - `{ROOT:{type:{resolvedName:"AppContainer"},nodes:[…]}, <id>:{type,props,parent,hidden,nodes,linkedNodes,custom,displayName}}`
  - Chuỗi JSON được nén **LZUTF8 → base64**, nhúng vào `canvasData.pageData`.
- **`canvasData.pageSettings`** chứa:
  - `autoScroll{enabled,speed}`
  - `bgm{music,startTime,endTime,isAutoPlay}`
  - `openingEffect{type:"sliding-door",duration,imageUrl,invitationBackgroundColor…}`
  - `rsvp{rsvpLabels,rsvpOptions}`
  - `giftBox{bankQr{accounts}…}`
  - `guestbook{isPublic,liveComments}`
  - `liveToolbar{components{comments,gifts,rsvp}}`
  - `width,height,locale,thumbnailKey`
- **Bản ghi mẫu** gồm `id, category{id,name}, name, description, thumbnail, longThumbnailKey, sortOrder, status:"published", createdAt, updatedAt, canvasData`.
- **Hai lớp lưu:**
  - tự động lưu cục bộ (dự phòng)
  - "Lưu thiệp" lên server (cập nhật bản khách xem)

## 15. Xem trước *(HƯỚNG DẪN)*

Nút **Xem thiệp** mở giao diện khách. Trên điện thoại có nút **Xem trước** ở mọi lúc.

## 16. Xuất bản / tạo thiệp *(HƯỚNG DẪN)*

- Khách bấm "Dùng mẫu này", và editor mở với **bản sao** của mẫu.
- Lưu lần đầu sẽ tạo thiệp và link.
- Sửa *Hồ sơ cưới* rồi bấm "Lưu và cập nhật thiệp" thì thiệp được cập nhật theo hồ sơ nhưng **giữ những ô đã sửa tay**.

## 17. Gắn dữ liệu (điểm then chốt) *(DỮ LIỆU)*

- Chữ và ảnh có `semanticField`. Các giá trị gặp trong mẫu này:
  - `groomName`, `brideName`, `groomParents`, `brideParents`
  - `eventDateTime`, `eventDay`, `eventMonth`, `eventYear`
  - `venueAddress`, `venueMapLink`, `weddingPhoto`
- Nhờ vậy mẫu **kéo thả tự do** vẫn điền được **tự động từ biểu mẫu**. Đây là cầu nối giữa "Canvas" và "Form".

## 18. Hiệu ứng *(DỮ LIỆU)*

- **Hiệu ứng xuất hiện (khi cuộn)** — `transition`:
  - `effectType`: `fade-in`, `slide-up/down/left/right`, `flip-in`…
  - Kèm `effectEnabled, effectDuration, effectDelay, effectEasing`.
- **Hiệu ứng lặp** — `continuousAnimation`: `type` (`none`, `pulse`…), `duration`, `delay`.
- **Hiệu ứng mở màn** cho cả thiệp: `openingEffect`, ví dụ cửa trượt có dấu sáp.

## 19. Bài học cho Thiệp Xinh

1. **Canvas tự do kết hợp gắn dữ liệu** là lõi. Khách chỉ cần điền form, còn admin thiết kế tự do.
2. Thiệp xem là **DOM đặt tuyệt đối**, không phải ảnh vẽ trên `<canvas>`. Nhờ vậy chữ sắc nét, form RSVP và bản đồ hoạt động, và hiệu ứng làm bằng CSS.
3. Mỗi đối tượng mang theo **hiệu ứng riêng**; cả thiệp có **hiệu ứng mở màn** riêng.
4. **Tiện ích** (RSVP, đếm ngược, bản đồ, album, quà) là **đối tượng đặc biệt** đặt được lên canvas.
5. Họ **không có section**, nên khó chèn hoặc xoá một khối nội dung. Thiệp Xinh nên có **section** để thêm, xoá, đổi thứ tự dễ hơn. Đây là điểm mình làm khác họ.
