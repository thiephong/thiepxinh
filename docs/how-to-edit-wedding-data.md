# Cách thay đổi dữ liệu thiệp

Người dùng sửa dữ liệu bằng **trình chỉnh sửa** (`editor.html`). Tài liệu này dành cho người cần sửa trực tiếp, ví dụ thiệp riêng như `huuchien-thanhnga`, hoặc sửa dữ liệu trong Google Sheet (cột `data` của trang `Cards`, dạng JSON).

Mọi mẫu đọc **cùng một cấu trúc**, nên đổi mẫu không mất dữ liệu. Thiếu trường nào thì `TX.norm()` tự lấy giá trị mặc định. Thiệp kiểu cũ (có `ceremony`, `party`, `party2`) được chuyển tự động sang danh sách `events`.

```js
{
  title: "Save the date",                 // dòng chữ đầu thiệp
  groom: { full: "Nguyễn Minh Quân", short: "Minh Quân", role: "Trưởng nam",
           father: "Ông …", mother: "Bà …", addr: "Địa chỉ nhà trai" },
  bride: { full, short, role, father, mother, addr },
  brideFirst: false,                      // true: hiện tên cô dâu trước
  coverNote: "Lời dẫn dưới ảnh đầu thiệp",
  intro: "Trân trọng báo tin lễ thành hôn của con chúng tôi",
  invite: "Thân mời",                     // chữ trước tên khách trên link riêng

  events: [                               // các buổi tiệc, theo thứ tự hiển thị
    { title: "Lễ thành hôn", date: "2027-01-16", time: "09:00", welcome: "",
      venue: "Tư gia nhà trai", address: "…", map: "https://maps.app.goo.gl/…",
      lat: 21.02, lng: 105.85,            // có toạ độ thì bản đồ ghim đúng chỗ
      showMap: true }                     // false: ẩn khung bản đồ, vẫn giữ nút Chỉ đường
  ],
  sd: { event: 1,                         // buổi tiệc làm mốc cho lịch, đếm ngược, Thêm vào lịch
        timeFmt: "24",                    // "24" hoặc "12" (sáng/chiều)
        countdown: true, envPhoto: "", calBg: "" },

  photos: { cover: "", album: ["url", …], groom: "", bride: "", foot: "" },
  gallery: "",                            // "" theo mẫu | grid | mosaic | 3d | strip | polaroid
  story: [{ when: "2019", title: "Lần đầu gặp gỡ", text: "…" }],
  timeline: [["17:30", "Đón khách", "camera"]],   // biểu tượng: camera rings dinner dance cake cheers car music heart
  dress: ["#6b1420", "#c59a55"], dressNote: "…",
  banks: [{ who: "Chú rể", name: "NGUYEN MINH QUAN", bank: "Vietcombank", bin: "970436", num: "0123…", qr: "" }],
                                          // có bin thì tự tạo mã VietQR; ví điện tử để bin trống và tải ảnh QR vào qr
  rsvp: { mode: "button", limit: false, max: 0, questions: ["Bạn có ăn chay không?"] },
  music: "url mp3", musicTitle: "",
  thanks: "Lời cảm ơn",
  show: { note, family, couple, story, album, sd, events, timeline, dress, rsvp, wishes, gift, thanks }  // true/false
}
```

Lưu ý:
- Ngày dạng `YYYY-MM-DD`, giờ dạng `HH:MM` (24 giờ). Cách hiển thị sáng/chiều do `sd.timeFmt` quyết định.
- Ảnh phải là đường link (ảnh đã tải lên Drive qua trình chỉnh sửa). Không lưu ảnh dạng base64, máy chủ sẽ từ chối.
- Cả gói dữ liệu một thiệp tối đa khoảng 45.000 ký tự.
- `lat`/`lng` được trình chỉnh sửa tự lấy khi dán link Google Maps.
