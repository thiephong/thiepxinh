/* Tiện ích dùng chung: âm lịch, định dạng ngày, nén ảnh */
(function () {
  const U = {};
  U.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  U.pad = n => String(n).padStart(2, "0");
  U.DOW = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
  U.money = n => Number(n).toLocaleString("vi-VN") + "đ";

  /* ---- Âm lịch (thuật toán Hồ Ngọc Đức, múi giờ +7) ---- */
  const INT = Math.floor, PI = Math.PI;
  function jd(dd, mm, yy) {
    const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let j = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (j < 2299161) j = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return j;
  }
  function newMoon(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let J1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    J1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr) - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr));
    C1 = C1 + 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return J1 + C1 - dt;
  }
  function sunLong(jdn) {
    const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L = L - PI * 2 * INT(L / (PI * 2));
    return L;
  }
  const TZ = 7;
  const nmDay = k => INT(newMoon(k) + 0.5 + TZ / 24);
  const sl = d => INT(sunLong(d - 0.5 - TZ / 24) / PI * 6);
  function m11(yy) {
    const off = jd(31, 12, yy) - 2415021, k = INT(off / 29.530588853);
    let nm = nmDay(k);
    if (sl(nm) >= 9) nm = nmDay(k - 1);
    return nm;
  }
  function leapOff(a11) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last, i = 1, arc = sl(nmDay(k + i));
    do { last = arc; i++; arc = sl(nmDay(k + i)); } while (arc != last && i < 14);
    return i - 1;
  }
  U.lunar = function (dd, mm, yy) {
    const dayNumber = jd(dd, mm, yy), k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    let ms = nmDay(k + 1);
    if (ms > dayNumber) ms = nmDay(k);
    let a11 = m11(yy), b11 = a11, ly;
    if (a11 >= ms) { ly = yy; a11 = m11(yy - 1); } else { ly = yy + 1; b11 = m11(yy + 1); }
    const day = dayNumber - ms + 1, diff = INT((ms - a11) / 29);
    let leap = 0, month = diff + 11;
    if (b11 - a11 > 365) {
      const lo = leapOff(a11);
      if (diff >= lo) { month = diff + 10; if (diff == lo) leap = 1; }
    }
    if (month > 12) month -= 12;
    if (month >= 11 && diff < 4) ly -= 1;
    return { day, month, year: ly, leap };
  };
  const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  U.lunarText = function (dateStr) {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
    const L = U.lunar(d, m, y);
    const dn = L.day <= 10 ? "mùng " + L.day : L.day;
    const mn = L.month === 1 ? "Giêng" : L.month === 12 ? "Chạp" : L.month;
    return `Tức ngày ${dn} tháng ${mn}${L.leap ? " nhuận" : ""} năm ${CAN[(L.year + 6) % 10]} ${CHI[(L.year + 8) % 12]}`;
  };

  /* ---- Ngày giờ ---- */
  U.parts = function (dateStr) {           // "2027-01-16" -> {d,m,y,dow}
    if (!dateStr) return { d: "--", m: "--", y: "----", dow: "" };
    const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
    return { d: U.pad(d), m: U.pad(m), y, dow: U.DOW[new Date(y, m - 1, d).getDay()], dn: d, mn: m };
  };
  U.when = (date, time) => new Date(`${date || "2030-01-01"}T${time || "00:00"}:00+07:00`);

  /* ---- Nén ảnh trước khi tải lên ---- */
  U.compress = function (file, max = 1600, q = .82) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        res(c.toDataURL("image/jpeg", q));
      };
      img.onerror = () => rej(new Error("Không đọc được ảnh"));
      img.src = url;
    });
  };
  U.fileToDataURL = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });

  U.slugify = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16);
  U.toast = function (msg) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
  };
  window.U = U;
})();
