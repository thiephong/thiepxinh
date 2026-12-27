/* ============================================================
   CẤU HÌNH CHUNG — chỉ cần sửa file này khi triển khai
   ============================================================ */
window.APP = {
  BRAND: "Thiệp Xinh",                 // tên thương hiệu hiện trên web
  // Link Web App của Apps Script (Deploy > Web app > URL kết thúc bằng /exec).
  // Để trống = chạy CHẾ ĐỘ DEMO: mọi dữ liệu lưu trong trình duyệt, đăng nhập giả.
  API_URL: "https://script.google.com/macros/s/AKfycbzB9DqbTL8VpdQqS_vat9q5LNg6iO3TUBrOoj80TdklXJOtpLCL0--hhro9b_NxrK-kFw/exec",
  // OAuth Client ID cho nút "Đăng nhập bằng Google" (Google Cloud Console > Credentials).
  // Nhớ thêm tên miền web vào "Authorized JavaScript origins".
  CLIENT_ID: "1085532673245-89i2eco44eqvo94c4rna8221o6bj3im1.apps.googleusercontent.com",

  TRIAL_DAYS: 3,                        // số ngày dùng thử (phải khớp với Code.gs)
  PRICE: 99000,                         // giá kích hoạt 1 thiệp hạng Tiêu chuẩn (VNĐ)
  PRICE_PREMIUM: 149000,                // giá kích hoạt 1 thiệp hạng Cao cấp (VNĐ)
  // Mã các mẫu hạng Cao cấp. Mẫu không có trong danh sách là Tiêu chuẩn. PHẢI khớp với PREMIUM trong backend/Code.gs.
  PREMIUM: ["lan-ngoc", "lavender", "da-kim", "so-dac-biet", "thu-phong", "song-hy", "hop-thu-hong", "sen-som", "suong-cam-tu", "lua-ngoc", "phong-tranh", "phung-kim", "ren-hong"],
  // Mẫu hiện ở nút lọc "Nổi bật" trên trang chủ, do chủ web tự chọn. Để trống thì ẩn nút.
  NOI_BAT: ["vuon-o-liu", "sen-som", "phong-tranh", "trang-doi", "ren-hong", "khu-vuon", "song-hy", "nang-kem"],
  PRICE_NOTE: "Thiệp hoạt động 12 tháng, sửa không giới hạn",

  // Thông tin nhận tiền: dùng để tạo mã VietQR tự điền số tiền + nội dung
   BANK: { bin: "970436", code: "VCB", account: "9979992697", name: "VU HOANG DUONG" },
  ZALO: "0979992697",                  // số Zalo để khách báo đã chuyển khoản

  // Ảnh mẫu cho trang demo của từng mẫu thiệp (để trống = ô giữ chỗ).
  // Ví dụ: ["assets/demo/1.jpg","assets/demo/2.jpg",...]
  // Thư viện nhạc chọn sẵn. Chỉ thêm bài bạn có quyền sử dụng.
  // Có thể thêm ở đây, hoặc thêm dòng vào trang "Music" trong Google Sheet (cột title, artist, url).
  MUSIC: [
    // { title: "Tên bài", artist: "Tác giả", url: "https://…/bai-hat.mp3" },
  ],
  DEMO_PHOTOS: Array.from({ length: 12 }, (_, i) => "assets/demo/" + String(i + 1).padStart(2, "0") + ".webp")
};
