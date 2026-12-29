/* ============================================================
   BỘ MÁY THIỆP
   - TX.add(mẫu)  : đăng ký một mẫu thiệp (xem templates/*.js)
   - TX.doc(id, data, opts) : tạo trang HTML hoàn chỉnh để đặt vào iframe
   opts.mode: "live" (khách xem) | "preview" (trình chỉnh sửa) | "thumb" (ảnh thu nhỏ)
   ============================================================ */
(function () {
  const e = s => U.esc(s);
  const TX = { list: [], map: {} };
  /* biến thể chỉ khác màu/hoa: ẩn khỏi danh sách chọn, thiệp khách đang dùng vẫn mở và sửa bình thường. Muốn hiện lại thì xoá id ở đây */
  TX.AN = ["ky-niem-hoa", "ky-niem-lam", "ky-niem-hong", "nga-kim-den", "nga-kim-navy", "cuon-hy-xanh", "cuon-hy-lam", "chuyen-bay-hoang-hon", "dia-nhac-xanh", "rem-nhung-luc"];
  TX.add = t => { if (!t.hidden && !TX.AN.includes(t.id)) { const i = TX.list.findIndex(x => x.id === t.id); i < 0 ? TX.list.push(t) : TX.list[i] = Object.assign({}, TX.list[i], t); if (i < 0) TX.list.sort((a, b) => (b.added || "").localeCompare(a.added || "")); } TX.map[t.id] = t; };   /* added "YYYY-MM-DD": mẫu mới nhất đứng đầu */   /* hidden: mẫu thử nghiệm, chỉ mở bằng link */

  TX.sample = () => ({
    title: "Save the date",
    groom: { full: "Nguyễn Minh Quân", short: "Minh Quân", role: "Trưởng nam", father: "Ông Nguyễn Văn Hải", mother: "Bà Trần Thị Lan", addr: "Phường Hoàn Kiếm, Hà Nội" },
    bride: { full: "Lê Thu Trang", short: "Thu Trang", role: "Thứ nữ", father: "Ông Lê Quốc Bảo", mother: "Bà Phạm Thị Hoa", addr: "Phường Cầu Giấy, Hà Nội" },
    brideFirst: false,
    coverNote: "Chúng tôi đã cùng nhau viết nên câu chuyện tình yêu suốt những năm qua. Và chương tiếp theo sẽ bắt đầu sau…",
    intro: "Trân trọng báo tin lễ thành hôn của con chúng tôi",
    events: [
      { title: "Lễ thành hôn", date: "2027-01-16", time: "09:00", venue: "Tư gia nhà trai", address: "Phường Hoàn Kiếm, Hà Nội", map: "", showMap: false },
      { title: "Tiệc cưới", date: "2027-01-16", time: "18:00", welcome: "17:30", venue: "Trung tâm tiệc cưới Hoa Sen", address: "88 Láng, Đống Đa, Hà Nội", map: "", showMap: true }
    ],
    sd: { event: 1, timeFmt: "24", countdown: true, envPhoto: "", calBg: "" },
    photos: { cover: "", album: ["", "", "", "", ""], groom: "", bride: "", foot: "" },
    gallery: "",
    story: [
      { when: "2019", title: "Lần đầu gặp gỡ", text: "Một ngày rất bình thường, không ai nghĩ rằng đó là khởi đầu của cả một hành trình." },
      { when: "2021", title: "Chính thức yêu nhau", text: "Từ những tin nhắn đầu tiên đến những chuyến đi chung, hai người dần trở thành một phần không thể thiếu của nhau." },
      { when: "2026", title: "Lời cầu hôn", text: "Một lời cầu hôn giản dị mà chân thành, và một cái gật đầu cho quãng đời còn lại." }
    ],
    music: "",
    timeline: [["17:30", "Đón khách", "camera"], ["18:00", "Khai tiệc", "dinner"], ["18:30", "Nghi thức cưới", "rings"], ["19:00", "Cắt bánh & nâng ly", "cake"], ["20:30", "Kết thúc tiệc", "dance"]],
    dress: ["#6b1420", "#c59a55", "#efe2d0", "#3a1d1a"], dressNote: "Rất vui nếu quý khách chọn trang phục theo các tông màu trên.",
    banks: [{ who: "Chú rể", name: "NGUYEN MINH QUAN", bank: "Vietcombank", bin: "970436", num: "0123456789", qr: "" }, { who: "Cô dâu", name: "LE THU TRANG", bank: "Techcombank", bin: "970407", num: "19034567891", qr: "" }],
    rsvp: { mode: "button", max: 0, questions: [] },
    invite: "Thân mời",
    camOn: { bat: false, loi: "Cảm ơn tình cảm và lời chúc bạn dành cho hai đứa mình. Ngày vui trọn vẹn hơn nhờ có bạn.", anh: [] },
    show: { note: true, family: true, couple: true, story: true, album: true, sd: true, events: true, timeline: true, dress: false, rsvp: true, wishes: true, gift: true, thanks: true },
    thanks: "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!",
    sampleWishes: [["Hải Yến", "Chúc hai bạn trăm năm hạnh phúc, sớm có tin vui!"], ["Đức Anh", "Mừng cho cặp đôi, nhớ giữ mãi nụ cười của ngày hôm nay nhé."], ["Ngọc Mai", "Đẹp đôi quá! Chúc gia đình nhỏ luôn ấm áp."], ["Tuấn Kiệt", "Cuối cùng cũng đến ngày vui, chúc mừng hai bạn!"]]
  });

  /* Số tài khoản mẫu không bao giờ được hiện trên thiệp của khách: người mời có thể chuyển tiền nhầm. Giống laMau trong Code.gs */
  const SO_MAU = ["0123456789", "19034567891"];
  TX.laMau = b => !!b && SO_MAU.includes(String(b.num || "").replace(/\D/g, ""));
  /* những phần còn nguyên chữ mẫu: [mã mục trong trình sửa, tên, công tắc ẩn được (trống nếu là phần bắt buộc)] */
  TX.conMau = raw => {
    const d = raw || {}, S = TX.sample(), hien = k => (d.show || {})[k] !== false, ra = [], P = ["groom", "bride"], co = (ks) => P.some(p => ks.some(k => (d[p] || {})[k] && d[p][k] === S[p][k]));
    if (co(["full", "short"])) ra.push(["basic", "Tên cô dâu chú rể", ""]);
    if (hien("events") && (d.events || []).some(x => S.events.some(y => x.venue && x.venue === y.venue && x.address === y.address))) ra.push(["events", "Ngày giờ và địa điểm", ""]);
    if (hien("family") && co(["father", "mother"])) ra.push(["family", "Tên cha mẹ hai bên", "family"]);
    if (hien("story") && (d.story || []).some(x => S.story.some(y => x.text && x.text === y.text))) ra.push(["story", "Câu chuyện tình yêu", "story"]);
    if (hien("timeline") && JSON.stringify((d.timeline || []).map(r => r.slice(0, 2))) === JSON.stringify(S.timeline.map(r => r.slice(0, 2)))) ra.push(["timeline", "Lịch trình ngày cưới", "timeline"]);
    if (hien("gift") && (d.banks || []).some(TX.laMau)) ra.push(["gift", "Số tài khoản mừng cưới", "gift"]);
    return ra;
  };

  /* Chuẩn hoá dữ liệu: ghép với mẫu và chuyển thiệp kiểu cũ (ceremony / party / party2) sang danh sách buổi tiệc */
  TX.norm = raw => {
    const src = raw || {}, S = TX.sample(), S0 = TX.sample();
    const d = Object.assign(S, src);
    d.show = Object.assign(TX.sample().show, src.show || {});
    d.sd = Object.assign(TX.sample().sd, src.sd || {});
    d.rsvp = Object.assign(TX.sample().rsvp, src.rsvp || {});
    d.photos = Object.assign(TX.sample().photos, src.photos || {});
    d.camOn = Object.assign(TX.sample().camOn, src.camOn || {});
    if (!Array.isArray(src.events) && src.party) {
      const ev = [], p = src.party, c = src.ceremony, p2 = src.party2;
      if (c && c.date) ev.push({ title: "Lễ thành hôn", date: c.date, time: c.time, venue: c.place, address: "", map: "", showMap: false });
      ev.push({ title: p.label || "Tiệc cưới", date: p.date, time: p.time, welcome: p.welcome, venue: p.venue, address: p.address, map: p.map || "", lat: p.lat, lng: p.lng, showMap: p.embed !== false });
      const mainIdx = ev.length - 1;
      if (p2 && p2.on !== false && p2.venue) ev.push({ title: p2.label || "Tiệc nhà gái", date: p2.date || p.date, time: p2.time, venue: p2.venue, address: p2.address, map: p2.map || "", lat: p2.lat, lng: p2.lng, showMap: !p2.sameMap && p2.embed !== false });
      d.events = ev; d.sd.event = mainIdx;
    }
    if (raw) {
      if (!Array.isArray(src.story)) d.story = [];
      if (!Array.isArray(src.banks)) d.banks = [];
      d.banks = d.banks.filter(b => !S0.banks.some(m => b && b.num === m.num && b.name === m.name));
      if (!("coverNote" in src)) d.coverNote = "";
      if (!(src.show && "couple" in src.show) && !d.photos.groom && !d.photos.bride) d.show.couple = false;
    }
    d.timeline = (d.timeline || []).map(r => [r[0] || "", r[1] || "", r[2] || ""]);
    if (!Array.isArray(d.events) || !d.events.length) d.events = TX.sample().events;
    const m = d.events[d.sd.event] || d.events.find(x => x.date) || d.events[0];
    d.party = { date: m.date || "2027-01-01", time: m.time || "", welcome: m.welcome || "", venue: m.venue || "", address: m.address || "", label: m.title || "" };
    return d;
  };

  /* ---------- các khối dùng chung ---------- */
  const H = {};
  H.heart = (c = "") => `<svg class="${c}" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21S1 14.2 1 7.2A5.6 5.6 0 0 1 12 4.6 5.6 5.6 0 0 1 23 7.2C23 14.2 12 21 12 21z" fill="currentColor"/></svg>`;
  H.ph = (src, label, cls = "") => src ? `<div class="ph ${cls}"><img src="${e(src)}" alt="${e(label)}" loading="lazy"></div>` : `<div class="ph ${cls}" data-ph="${e(label)}"></div>`;
  H.names = d => d.brideFirst ? [d.bride, d.groom] : [d.groom, d.bride];
  H.dateBox = date => { const p = U.parts(date); return `<div class="datebox"><span class="s">${e(p.dow)}</span><span class="d">${p.d}</span><span class="s">Tháng ${p.m}</span></div><p class="yr">${p.y}</p><p class="lunar">${e(U.lunarText(date))}</p>`; };
  /* giờ theo định dạng đã chọn: 24 giờ hoặc sáng / trưa / chiều / tối */
  H.t = (d, t) => {
    if (!t || !d.sd || d.sd.timeFmt !== "12") return t || "";
    const [h, mi] = String(t).split(":").map(Number); if (isNaN(h)) return t;
    const part = h < 11 ? "sáng" : h < 13 ? "trưa" : h < 18 ? "chiều" : "tối", hh = h > 12 ? h - 12 : (h || 12);
    return `${hh}:${String(mi || 0).padStart(2, "0")} ${part}`;
  };
  H.dm = date => { const p = U.parts(date); return p ? `${p.d}/${p.m}/${p.y}` : ""; };
  /* biểu tượng lịch trình */
  const I = (p) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  H.icons = {
    camera: I('<rect x="6" y="14" width="36" height="24" rx="4"/><path d="M17 14l3-5h8l3 5"/><circle cx="24" cy="26" r="7"/><circle cx="36" cy="19" r="1.2" fill="currentColor"/>'),
    rings: I('<circle cx="19" cy="29" r="10"/><circle cx="30" cy="25" r="10"/><path d="M16 12l3-4 3 4-3 3z"/>'),
    dinner: I('<circle cx="24" cy="26" r="11"/><circle cx="24" cy="26" r="6"/><path d="M6 14v8a3 3 0 0 0 3 3v12M9 14v8M12 14v8M40 14c-3 2-4 6-4 10h4v13"/>'),
    dance: I('<circle cx="18" cy="10" r="4"/><circle cx="31" cy="11" r="3.6"/><path d="M18 14l-2 12 4 14M18 18l-8 6M16 26l-5 12M31 15l2 10-8 13h16l-6-13M31 18l7 5M20 18l9 1"/>'),
    cake: I('<path d="M10 40h28M12 40V28h24v12M15 28v-8h18v8M24 20v-6"/><path d="M24 9c2 2 2 4 0 5-2-1-2-3 0-5z"/><path d="M12 33c3 2 6 2 8 0s5-2 8 0 6 2 8 0"/>'),
    cheers: I('<path d="M12 8h10l-1 12a4 4 0 0 1-8 0zM26 8h10l-1 12a4 4 0 0 1-8 0zM17 24v14M31 24v14M12 40h10M26 40h10"/>'),
    car: I('<path d="M6 30l4-10a4 4 0 0 1 4-3h20a4 4 0 0 1 4 3l4 10v7H6z"/><circle cx="14" cy="37" r="3"/><circle cx="34" cy="37" r="3"/><path d="M6 30h36"/>'),
    music: I('<path d="M18 36V12l20-4v24"/><circle cx="13" cy="36" r="5"/><circle cx="33" cy="32" r="5"/>'),
    heart: I('<path d="M24 40S6 29 6 17a9 9 0 0 1 18-4 9 9 0 0 1 18 4c0 12-18 23-18 23z"/>')
  };
  H.vietqr = b => b.qr || (b.bin && b.num ? `https://img.vietqr.io/image/${encodeURIComponent(b.bin)}-${encodeURIComponent(String(b.num).replace(/\s/g, ""))}-compact.png?accountName=${encodeURIComponent(b.name || "")}` : "");

  const sec = {};
  sec.note = d => `<section class="sec s-note"><p class="note rv">${e(d.coverNote).replace(/\n/g, "<br>")}</p></section>`;
  sec.info = (d, o) => {
    const [a, b] = H.names(d), ev0 = d.events.length > 1 && d.sd.event !== 0 ? d.events[0] : null;
    const fam = p => `<div><small>${p === d.groom ? "Nhà trai" : "Nhà gái"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
    return `<section class="sec s-info"><div class="block rv">
      <h2>Thông tin lễ cưới</h2>
      ${d.show.family ? `<div class="fam">${fam(a)}<span class="bar"></span>${fam(b)}</div>` : ""}
      ${d.intro ? `<p class="ann">${e(d.intro).replace(/\n/g, "<br>")}</p>` : ""}
      <p class="who">${e(a.full)}</p><p class="role">${e(a.role)}</p>
      <p class="and">&amp;</p>
      <p class="who">${e(b.full)}</p><p class="role">${e(b.role)}</p>
      ${ev0 && ev0.date ? `<p class="ann">${e(ev0.title || "Lễ thành hôn")} được cử hành${ev0.venue ? " tại " + e(ev0.venue) : ""}<br>vào lúc ${e(H.t(d, ev0.time))}</p>${H.dateBox(ev0.date)}` : ""}
      <span class="decor dB"></span>
    </div></section>`;
  };
  sec.couple = (d, o) => {
    const [a, b] = H.names(d), src = p => p === d.groom ? d.photos.groom : d.photos.bride, demo = (i) => o.demoPhotos[i] || "";
    const card = (p, i) => `<figure class="cp rv">${H.ph(src(p) || demo(i), p.short)}<figcaption><small>${p === d.groom ? "Chú rể" : "Cô dâu"}</small><b>${e(p.full)}</b></figcaption></figure>`;
    return `<section class="sec s-couple"><h2 class="rv">Cô dâu &amp; Chú rể</h2><div class="cps">${card(a, 9)}<span class="cph rv">${H.heart()}</span>${card(b, 10)}</div></section>`;
  };
  sec.story = d => `<section class="sec s-story"><h2 class="rv">Chuyện tình yêu</h2><ol class="st">${d.story.filter(s => s.title || s.text).map(s => `<li class="rv"><span class="y">${e(s.when)}</span><i class="dt">${H.heart()}</i><div><b>${e(s.title)}</b>${s.text ? `<p>${e(s.text)}</p>` : ""}</div></li>`).join("")}</ol></section>`;
  sec.album = (d, o) => {
    let pics = d.photos.album.filter(Boolean);
    if (!pics.length) pics = o.demoPhotos.length ? o.demoPhotos.slice(1, 9) : ["", "", "", ""];
    const mode = d.gallery || o.gallery || "3d";
    if (mode === "strip" || mode === "coverflow") return `<section class="sec s-album"><h2 class="rv">Album ảnh</h2><div class="g-strip${mode === "coverflow" ? " cf" : ""} rv" data-strip tabindex="0" aria-label="Album ảnh, vuốt ngang để xem">${pics.map((p, i) => `<div class="gs"><div class="gsi">${H.ph(p, "Ảnh " + (i + 1))}</div></div>`).join("")}</div></section>`;
    if (mode === "stack") return `<section class="sec s-album"><h2 class="rv">Album ảnh</h2><div class="g-stack rv" id="gstack" tabindex="0" aria-label="Album ảnh, vuốt ngang để xem">${pics.map((p, i) => `<div class="gk">${H.ph(p, "Ảnh " + (i + 1))}</div>`).join("")}<div class="gd" aria-hidden="true">${pics.map(() => "<i></i>").join("")}</div></div></section>`;
    if (mode === "polaroid") return `<section class="sec s-album"><h2 class="rv">Album ảnh</h2><div class="g-pola">${pics.map((p, i) => `<figure class="gp" style="--r:${[-4, 3, -2, 4, -3, 2][i % 6]}deg" data-a="fall" data-d="${(i % 2) * 120}">${H.ph(p, "Ảnh " + (i + 1))}</figure>`).join("")}</div></section>`;
    if (mode === "grid" || mode === "mosaic") return `<section class="sec s-album"><h2 class="rv">Album ảnh</h2><div class="g-${mode} rv">${pics.map((p, i) => `<div class="gi">${H.ph(p, "Ảnh " + (i + 1))}</div>`).join("")}</div></section>`;
    return `<section class="sec s-album"><h2 class="rv">Album ảnh</h2>
      <div class="track rv" id="track" tabindex="0" aria-label="Album ảnh, vuốt ngang để xem">${pics.map((p, i) => `<div class="slide">${H.ph(p, "Ảnh " + (i + 1))}</div>`).join("")}</div>
      <div class="dots" id="dots">${pics.map((_, i) => `<button type="button" aria-label="Ảnh ${i + 1}"></button>`).join("")}</div>
      <div class="nav"><button type="button" id="prev" aria-label="Ảnh trước">‹</button><button type="button" id="next" aria-label="Ảnh sau">›</button></div></section>`;
  };
  sec.party = d => {
    const p = d.party, m = d.events[d.sd.event] || {};
    const same = d.events.filter(x => x.date === p.date && x.time);
    const boxes = same.length > 1 ? same.slice(0, 3).map(x => [x.title, H.t(d, x.time)]) : p.welcome ? [["Đón khách", H.t(d, p.welcome)], ["Khai tiệc", H.t(d, p.time)]] : [];
    const rs = d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a class="btn solid" href="#rsvpSec">Xác nhận tham dự</a>` : `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>`) : "";
    return `<section class="sec s-party"><div class="block rv">
      ${d.sd.envPhoto ? `<div class="envp">${H.ph(d.sd.envPhoto, "Ảnh cưới")}</div>` : ""}
      <h2>${e(d.title || "Save the date")}</h2>
      <p class="ann">${e(m.title || "Tiệc cưới")} diễn ra vào lúc ${e(H.t(d, p.time))}</p>
      ${H.dateBox(p.date)}
      ${boxes.length ? `<div class="split" style="grid-template-columns:repeat(${boxes.length},minmax(0,1fr))">${boxes.map(([l, t]) => `<div><small>${e(l)}</small><b>${e(t)}</b></div>`).join("")}</div>` : ""}
      <div class="cal"${d.sd.calBg ? ` style="background:linear-gradient(rgba(255,255,255,.82),rgba(255,255,255,.82)),url('${e(d.sd.calBg)}') center/cover"` : ""}><p>Tháng ${U.parts(p.date).mn} / ${U.parts(p.date).y}</p><div class="grid" id="grid"></div></div>
      <div class="btns"><a class="btn line" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${rs}</div>
    </div></section>`;
  };
  const MAP = `<div class="map" aria-hidden="true"><svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"><rect width="300" height="200" class="m0"/><path d="M0 150C60 130 90 170 160 150S260 110 300 120V200H0z" class="m1"/><path d="M210 0C200 40 230 70 300 80V0z" class="m2"/><g class="m3" stroke-width="9" fill="none" stroke-linecap="round"><path d="M-10 70H310"/><path d="M120 -10V210"/><path d="M0 190L300 30"/></g><g class="m3" stroke-width="4" fill="none"><path d="M-10 120H310"/><path d="M220 -10V210"/><path d="M40 -10V210"/></g><g class="m4"><rect x="52" y="82" width="56" height="28" rx="3"/><rect x="132" y="82" width="38" height="28" rx="3"/><rect x="232" y="128" width="52" height="40" rx="3"/><rect x="52" y="10" width="56" height="48" rx="3"/></g></svg><svg class="pin" viewBox="0 0 24 32"><path d="M12 31S2 19 2 11a10 10 0 0 1 20 0c0 8-10 20-10 20z" fill="currentColor"/></svg></div>`;
  const mapHref = p => /^https:\/\//.test(p.map || "") ? p.map : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([p.venue, p.address].filter(Boolean).join(", "));
  /* bản đồ thật: có toạ độ thì nhúng theo toạ độ; thiệp thật không có toạ độ thì tìm theo địa chỉ; bản xem thử dùng hình minh hoạ */
  const embedSrc = (p, o) => p.lat && p.lng ? `https://maps.google.com/maps?q=${+p.lat},${+p.lng}&z=16&hl=vi&output=embed`
    : (o.mode === "live" && p.address ? "https://maps.google.com/maps?q=" + encodeURIComponent([p.venue, p.address].filter(Boolean).join(", ")) + "&z=15&hl=vi&output=embed" : "");
  H.embed = embedSrc; H.mapHref = mapHref; H.MAP = MAP;
  H.count = () => `<div class="count" aria-live="polite"><div><b id="cdD">–</b><span>Ngày</span></div><div><b id="cdH">–</b><span>Giờ</span></div><div><b id="cdM">–</b><span>Phút</span></div><div><b id="cdS">–</b><span>Giây</span></div></div>`;
  sec.venue = (d, o) => {
    const places = d.events.filter(p => p.venue || p.address);
    if (!places.length) return "";
    return `<section class="sec s-venue"><h2 class="rv">${places.length > 1 ? "Các buổi tiệc" : "Địa điểm tổ chức"}</h2>
    ${places.map(p => { const src = p.showMap !== false ? embedSrc(p, o) : ""; return `<div class="place rv"><p class="plabel">${e(p.title || "")}${p.time ? " · " + e(H.t(d, p.time)) : ""}${p.date ? " · " + e(H.dm(p.date)) : ""}</p><p class="venue">${e(p.venue)}</p><p class="addr">${e(p.address)}</p>${src ? `<div class="gmap"><iframe src="${e(src)}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : (p.showMap !== false && o.mode !== "live" ? MAP : "")}${p.map || p.address ? `<div class="btns"><a class="btn solid" href="${e(mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>` : ""}</div>`; }).join("")}</section>`;
  };
  sec.dress = d => `<section class="sec s-dress"><h2 class="rv">Dress code</h2><div class="sw rv">${d.dress.map(c => `<span style="background:${/^#[0-9a-f]{3,8}$/i.test(c) ? c : "#ccc"}"></span>`).join("")}</div><p class="t rv">${e(d.dressNote)}</p></section>`;
  sec.timeline = d => `<section class="sec s-tl"><h2 class="rv">Lịch trình ngày cưới</h2><div class="tl" id="tl"><span class="fill" id="tlFill"></span><ul>${d.timeline.filter(r => r[0] || r[1]).map(([t, x, ic]) => `<li class="rv"><b>${e(H.t(d, t))}</b><i class="dot"></i><span>${H.icons[ic] ? `<em class="ic">${H.icons[ic]}</em>` : ""}${e(x)}</span></li>`).join("")}</ul></div></section>`;
  const rsvpForm = d => {
    const n = d.rsvp.limit === false ? 0 : (+d.rsvp.max || 0), opts = n > 0 ? Array.from({ length: n }, (_, i) => `<option>${i + 1}</option>`).join("") : "<option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option>";
    return `<form id="rsvpF"><h3>Xác nhận tham dự</h3>
      <label>Tên của bạn<input name="name" required maxlength="60" autocomplete="name"></label>
      <label>Bạn sẽ đến chứ?</label>
      <div class="seg"><label><input type="radio" name="attend" value="Có" checked><span>Chắc chắn sẽ đến</span></label><label><input type="radio" name="attend" value="Không"><span>Rất tiếc, không đến được</span></label></div>
      <label>Số người${n === 1 ? `<input value="1" readonly name="count">` : `<select name="count">${opts}</select>`}</label>
      <label>Bạn là khách của<select name="side"><option>Nhà trai</option><option>Nhà gái</option></select></label>
      ${(d.rsvp.questions || []).filter(Boolean).map((q, i) => `<label>${e(q)}<input name="q${i}" maxlength="200"></label>`).join("")}
      <div class="row">${d.rsvp.mode === "inline" ? "" : `<button class="btn line" type="button" data-close>Để sau</button>`}<button class="btn solid" type="submit">Gửi xác nhận</button></div>
      <button class="xemve" type="button" hidden>Đã trả lời rồi? Xem mã vào tiệc</button>
    </form>
    <div class="ok" hidden>${H.heart()}<h3>Cảm ơn bạn!</h3><p id="rsvpMsg"></p><div class="ve" hidden><img alt="Mã QR vào tiệc của bạn" width="200" height="200"><p>Đưa mã này cho người đón khách ở cửa tiệc. Bạn nên chụp màn hình để dành.</p></div><button class="xemve" type="button" data-sualai hidden>Sửa câu trả lời</button>${d.rsvp.mode === "inline" ? "" : `<div class="row"><button class="btn solid" type="button" data-close>Đóng</button></div>`}</div>`;
  };
  sec.rsvp = d => `<section class="sec s-rsvp" id="rsvpSec"><div class="sheet inline rv" id="rsvp">${rsvpForm(d)}</div></section>`;
  sec.wishes = () => `<section class="sec s-book"><h2 class="rv">Sổ lưu bút</h2><div class="wish-list rv"><div class="wish-roll" id="roll"></div></div><div class="btns rv"><button class="btn solid" type="button" data-open="wishM">Gửi lời chúc</button></div></section>`;
  /* phong bì nhiều lớp: chạm → nắp lật ra sau, thẻ QR + ảnh cưới + hoa trượt lên; chạm lần nữa → cửa sổ mừng cưới (QR lớn, sao chép STK) */
  const giftEnv = (d, o, E) => {
    const bk = d.banks.filter(b => b.num).slice(0, 2), ph = d.photos.cover || d.photos.album.filter(Boolean)[0] || o.demoPhotos[0] || "";
    const qr = b => { const u = H.vietqr(b); return `<span class="ec q"><b>${e(b.bank)}</b>${u ? `<img src="${e(u)}" alt="Mã QR ${e(b.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='block'">` : ""}<i${u ? ' style="display:none"' : ""}>${e(b.num)}</i><small>${e(b.who || b.name)}</small></span>`; };
    const im = (c, u) => u ? `<img class="${c}" src="${e(u)}" alt="" aria-hidden="true">` : "";
    return `<section class="sec s-gift"><h2 class="rv">Hộp quà mừng</h2>
    <button class="envl n${bk.length}" type="button" id="giftBtn" aria-expanded="false" aria-label="Mở phong bì mừng cưới">${im("ei", E.inner)}<span class="ef">${im("", E.flap)}</span>${ph ? `<span class="ec p">${im("", ph)}</span>` : ""}${bk.map(qr).join("")}${im("eh", E.tips)}${im("eb", E.front)}${im("es", E.seal)}</button>
    <p class="hint">Chạm vào phong bì để mở</p></section>`;
  };
  sec.gift = (d, o) => o && o.giftEnv ? giftEnv(d, o, o.giftEnv) : `<section class="sec s-gift"><h2 class="rv">Hộp quà mừng</h2>
    <button class="box rv" type="button" id="giftBtn" aria-label="Mở hộp quà mừng"><span class="shadow"></span><span class="base"></span><span class="rib"></span><span class="lidgrp"><span class="lid"></span><svg class="bow" viewBox="0 0 70 34"><path d="M35 26C24 8 6 4 4 14s16 14 31 12zM35 26C46 8 64 4 66 14S50 28 35 26z"/><circle cx="35" cy="26" r="6"/></svg></span><i class="spark" style="left:-6px;top:40px"></i><i class="spark" style="right:-4px;top:70px;animation-delay:1s"></i></button>
    <p class="hint">Nhấn để mở</p></section>`;
  sec.thanks = d => { const [a, b] = H.names(d); return `<footer class="thanks">${d.photos.foot ? `<div class="foot rv">${H.ph(d.photos.foot, "Ảnh cưới")}</div>` : ""}<p class="rv">${e(d.thanks)}</p><p class="sig rv">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p></footer>`; };

  sec.camOn = (d, o) => { const [a, b] = H.names(d), im = (d.camOn.anh || []).filter(Boolean), p = U.parts(d.party.date); return `<section class="camon" id="camOn" role="dialog" aria-label="Lời cảm ơn"><div class="camon-in">
    <h2>Cảm ơn ${e(o.guest || "bạn")}</h2><p class="camon-loi">${e(d.camOn.loi).replace(/\n/g, "<br>")}</p><p class="camon-ten">${e(a.short).replace(/ /g, "&nbsp;")}&nbsp;&amp; ${e(b.short).replace(/ /g, "&nbsp;")}</p>
    ${im.length ? `<div class="camon-anh">${im.map((x, i) => `<img src="${e(x)}" alt="Ảnh ngày cưới ${i + 1}"${i ? ' loading="lazy"' : ""}>`).join("")}</div>` : ""}
    <div class="camon-nut"><button class="btn solid" type="button" data-camon>Xem lại thiệp cưới</button>${d.show.wishes ? `<button class="btn line" type="button" data-open="wishM">Gửi lời chúc</button>` : ""}</div></div></section>`; };

  const modals = d => `
  ${d.show.rsvp && d.rsvp.mode !== "inline" ? `<div class="modal" id="rsvp" role="dialog" aria-modal="true" aria-label="Xác nhận tham dự"><div class="sheet">${rsvpForm(d)}</div></div>` : ""}
  <div class="modal" id="wishM" role="dialog" aria-modal="true" aria-label="Gửi lời chúc"><div class="sheet">
    <form id="wishF"><h3>Gửi lời chúc</h3>
      <label>Tên của bạn<input name="name" required maxlength="40" autocomplete="name"></label>
      <label>Lời chúc<textarea name="msg" rows="4" required maxlength="300"></textarea></label>
      <div class="row"><button class="btn line" type="button" data-close>Huỷ</button><button class="btn solid" type="submit">Gửi lời chúc</button></div>
    </form></div></div>
  <div class="modal" id="giftM" role="dialog" aria-modal="true" aria-label="Gửi quà mừng"><div class="sheet"><h3>Gửi quà mừng</h3>
    <div class="banks">${d.banks.filter(b => b.num).map(b => { const qr = H.vietqr(b); return `<div class="bank">${qr ? `<img src="${e(qr)}" alt="Mã QR ${e(b.name)}">` : `<span class="noqr">${e(b.bank)}</span>`}<div><small>${e(b.who)}</small><b>${e(b.name)}</b><div>${e(b.bank)}</div><div class="num">${e(b.num)}</div><button class="copy" type="button" data-num="${e(String(b.num).replace(/\s/g, ""))}">Sao chép số tài khoản</button></div></div>`; }).join("")}</div>
    <div class="row"><button class="btn solid" type="button" data-close>Đóng</button></div></div></div>`;

  /* ---------- CSS dùng chung cho mọi mẫu (mẫu ghi đè bằng biến và css riêng) ---------- */
  const BASE_CSS = `
*{box-sizing:border-box;min-width:0}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--outer);color:var(--ink);font:16px/1.6 var(--sans);overflow-x:clip}
body.locked{overflow:hidden;height:100vh}
h1,h2,h3,p,figure{margin:0}
button{font:inherit;cursor:pointer;color:inherit}
.page{max-width:460px;margin:0 auto;background:var(--bg);min-height:100vh;position:relative;overflow:hidden;box-shadow:0 0 80px rgba(0,0,0,.35)}
.sec{position:relative;padding:56px 24px;text-align:center}
.sec>h2{font:600 22px var(--serif);letter-spacing:.14em;color:var(--accent);text-transform:uppercase}
.rv{transition:opacity 1.15s cubic-bezier(.33,.2,.3,1),transform 1.3s cubic-bezier(.22,.61,.24,1);transition-delay:var(--d,0ms)}
.rv.pre{opacity:0;transform:translateY(18px)}
[class*=fam] b,[class*=fam] em,.sec>h2,.sec h2,.block h2,.note,.ann,.fam b,.fam em,.addr,.venue,.lunar,.thanks p,.hint{text-wrap:balance}
.guest{font:italic 500 18px var(--serif);color:var(--soft);margin-top:10px}
.guest b{font-style:normal;color:var(--accent)}
.ph{position:relative;width:100%;height:100%;overflow:hidden;background:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.55),transparent 55%),linear-gradient(165deg,var(--ph1),var(--ph2));display:grid;place-items:end center}
.ph[data-ph]::before{content:"";position:absolute;inset:8% 12% 0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 260'%3E%3Cg fill='none' stroke='%23ffffff' stroke-opacity='.75' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='82' cy='62' r='15'/%3E%3Cpath d='M70 92c-14 8-18 40-20 80M96 92c10 10 12 40 10 80M58 172h52M68 98l14 26 14-26M82 124v48'/%3E%3Ccircle cx='124' cy='70' r='14'/%3E%3Cpath d='M112 56c-6 10-4 30 6 36M136 56c6 12 4 30-4 36M114 96c-6 30-30 90-40 150h120c-10-60-34-120-40-150M110 100c-10 6-16 18-20 30M138 100c8 8 10 20 10 30'/%3E%3Cpath d='M94 132c8-4 14-6 20-4'/%3E%3C/g%3E%3C/svg%3E") center bottom/contain no-repeat}
.ph[data-ph]::after{content:attr(data-ph);position:relative;margin-bottom:8%;font:italic 500 13px var(--serif);letter-spacing:.06em;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.25);opacity:.9}
.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 14%}
.block{position:relative;margin:0 14px;padding:40px 22px 36px;background:var(--block);color:var(--block-ink);border-radius:var(--radius,14px);text-align:center}
.block::before{content:"";position:absolute;inset:8px;border:1px solid var(--line);border-radius:calc(var(--radius,14px) - 5px);pointer-events:none}
.block h2{font:600 22px var(--serif);letter-spacing:.12em;color:var(--hl);text-transform:uppercase}
.s-info,.s-party{padding-inline:0}
.fam{display:grid;grid-template-columns:minmax(0,1fr) 1px minmax(0,1fr);gap:12px;margin-top:20px;font-size:14px}
.fam .bar{background:var(--line)}
.fam small{display:block;color:var(--hl);font-size:12px;letter-spacing:.1em;text-transform:uppercase}
.fam b{display:block;font:700 16px/1.35 var(--serif)}
.fam em{display:block;font-style:normal;opacity:.75;font-size:12.5px;margin-top:4px}
.ann{margin-top:24px;font:600 15px/1.6 var(--serif);letter-spacing:.08em;text-transform:uppercase}
.who{margin-top:14px;font:400 clamp(32px,9vw,40px)/1.2 var(--script);color:var(--hl)}
.role{font-size:11.5px;letter-spacing:.32em;text-transform:uppercase;opacity:.8}
.and{font:italic 500 30px var(--serif);color:var(--gold);margin:4px 0}
.datebox{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:14px;margin:18px auto 0;max-width:300px}
.datebox .s{font:600 15px var(--serif);letter-spacing:.1em;border-block:1px solid var(--line);padding:6px 0}
.datebox .d{font:700 56px/1 var(--serif);color:var(--hl)}
.datebox,.yr,.split b,.ann,.cal p{font-variant-numeric:lining-nums}
.yr{font:600 20px var(--serif);letter-spacing:.4em;margin-top:6px;padding-left:.4em}
.lunar{margin-top:8px;font:italic 500 16px var(--serif);opacity:.85}
.decor{position:absolute;pointer-events:none}
.track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;padding:26px 22% 10px;scrollbar-width:none;perspective:900px}
.track::-webkit-scrollbar{display:none}
.slide{flex:0 0 56%;scroll-snap-align:center;aspect-ratio:.72;padding:0 4px;transition:transform .35s ease,filter .35s}
.slide .ph{border-radius:12px;box-shadow:0 18px 30px -16px rgba(0,0,0,.45)}
.dots{display:flex;justify-content:center;gap:6px;margin-top:14px}
.dots button{width:8px;height:8px;padding:0;border:0;border-radius:99px;background:var(--line2);transition:width .3s,background .3s}
.dots button[aria-current=true]{width:22px;background:var(--accent)}
.nav{display:flex;justify-content:center;gap:12px;margin-top:14px}
.nav button{width:44px;height:44px;border-radius:50%;border:1px solid var(--accent);background:transparent;color:var(--accent);font-size:20px}
.split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin-top:18px}
.split div{border:1px solid var(--line);border-radius:8px;padding:10px 4px}
.split small{display:block;font-size:11.5px;letter-spacing:.2em;text-transform:uppercase;opacity:.8}
.split b{font:700 26px var(--serif);color:var(--hl)}
.cal{margin-top:22px;background:var(--bg);color:var(--ink);border-radius:10px;padding:16px 12px 12px}
.cal p{font:400 30px var(--script);color:var(--accent)}
.grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px 0;margin-top:6px;font-variant-numeric:tabular-nums}
.grid span{height:34px;display:grid;place-items:center;font-size:14px}
.grid .h{font-size:11px;font-weight:600;color:var(--gold);height:24px}
.grid .wd{position:relative;color:var(--accent-ink);font-weight:700}
.grid .wd svg{position:absolute;width:39px;height:36px;color:var(--accent);animation:pulse 3.4s ease-in-out infinite}
.grid .wd i{position:relative;font-style:normal}
.btns{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:20px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 24px;border-radius:999px;font:600 14.5px var(--sans);text-decoration:none;border:1px solid var(--accent);color:var(--accent);background:transparent}
.btn.solid{background:var(--accent);color:var(--accent-ink)}
.block .btn{border-color:var(--block-ink);color:var(--block-ink)}
.block .btn.solid{background:var(--block-ink);color:var(--block)}
.btn:focus-visible,button:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.map{position:relative;margin:22px auto 0;max-width:360px;aspect-ratio:1.5;border-radius:14px;overflow:hidden;border:1px solid var(--line2)}
.map svg{width:100%;height:100%;display:block}
.map .m0{fill:var(--map0,#efe6d8)}.map .m1{fill:#d9e2d4}.map .m2{fill:#cfdde3}.map .m3{stroke:#fff}.map .m4{fill:rgba(0,0,0,.07)}
.map svg.pin{position:absolute;left:58%;top:42%;width:34px;height:44px;margin:-44px 0 0 -17px;color:var(--accent);animation:drop 3.8s ease-in-out infinite}
.place+.place{margin-top:30px;padding-top:26px;border-top:1px solid var(--line2)}
.gmap{margin:16px auto 0;max-width:380px;aspect-ratio:1.35;border-radius:14px;overflow:hidden;border:1px solid var(--line2);box-shadow:0 18px 30px -22px rgba(0,0,0,.35);background:var(--bg2)}
.gmap iframe{width:100%;height:100%;border:0;display:block}
.plabel{margin-top:18px;font:600 12px var(--sans);letter-spacing:.22em;text-transform:uppercase;color:var(--gold)}
.venue{margin-top:16px;font:700 26px/1.2 var(--serif);color:var(--accent)}
.addr{color:var(--soft);font-size:15px;max-width:32ch;margin:6px auto 0}
.s-dress{background:var(--bg2)}
.sw{display:flex;justify-content:center;flex-wrap:wrap;gap:12px;margin-top:20px}
.sw span{width:46px;height:46px;border-radius:50%;box-shadow:0 0 0 3px var(--bg2),0 0 0 4px var(--line2)}
.s-dress .t{margin:14px auto 0;color:var(--soft);max-width:30ch}
.tl{position:relative;max-width:320px;margin:26px auto 0;text-align:left}
.tl::before{content:"";position:absolute;left:66px;top:6px;bottom:6px;width:2px;background:var(--line2)}
.tl .fill{position:absolute;left:66px;top:6px;width:2px;height:0;padding:0;background:var(--accent)}
.tl ul{margin:0;padding:0}
.tl li{display:grid;grid-template-columns:54px 24px minmax(0,1fr);align-items:center;padding:12px 0;list-style:none}
.tl b{font:700 18px var(--serif);color:var(--accent);text-align:right;padding-right:6px}
.tl .dot{width:14px;height:14px;margin-left:6px;border-radius:50%;background:var(--bg);border:2px solid var(--accent);position:relative;z-index:1}
.tl span{padding-left:12px;font-size:15.5px}
.s-book{background:var(--block);color:var(--block-ink)}
.s-book>h2{color:var(--hl)}
.s-book .btn.solid{background:var(--block-ink);color:var(--block);border-color:var(--block-ink)}
.wish-list{height:300px;overflow:hidden;margin-top:22px;-webkit-mask-image:linear-gradient(transparent,#000 5%,#000 84%,transparent);mask-image:linear-gradient(transparent,#000 5%,#000 84%,transparent)}.wish-list:not(.it){padding-top:14px}
.wish-list.it{height:auto;-webkit-mask-image:none;mask-image:none}
.wish-roll{display:flex;flex-direction:column;gap:10px;animation:roll var(--rollT,40s) linear infinite}
.wish-list:hover .wish-roll{animation-play-state:paused}
.wish{background:rgba(255,255,255,.08);border:1px solid var(--line);border-radius:10px;padding:12px 14px;text-align:left}
.wish b{color:var(--hl);font:700 16px var(--serif)}
.wish p{font-size:14.5px;opacity:.92;margin-top:2px}
.s-gift{padding-bottom:40px}
.box{position:relative;display:block;width:150px;height:170px;margin:30px auto 0;border:0;background:none;padding:0;animation:bob 5.6s ease-in-out infinite}
.box .base{position:absolute;left:12px;right:12px;bottom:14px;height:96px;background:var(--box,var(--accent));border-radius:4px;box-shadow:inset 0 -18px 30px rgba(0,0,0,.18)}
.box .lid{position:absolute;left:4px;right:4px;top:46px;height:30px;background:var(--box,var(--accent));filter:brightness(1.12);border-radius:4px}
.box .rib{position:absolute;left:50%;width:20px;margin-left:-10px;top:46px;bottom:14px;background:linear-gradient(90deg,#b8894a,#f1d9a4,#b8894a)}
.box .bow{position:absolute;left:50%;top:18px;width:70px;height:34px;margin-left:-35px;fill:#d9b06c;stroke:#9c7434}
.box .shadow{position:absolute;left:30px;right:30px;bottom:0;height:10px;border-radius:50%;background:rgba(0,0,0,.18);animation:shad 5.6s ease-in-out infinite}
.box .lidgrp{position:absolute;inset:0;transition:transform .9s cubic-bezier(.22,.61,.24,1)}
.box.opened .lidgrp{transform:translateY(-36px) rotate(-14deg)}
.hint{margin-top:10px;font:italic 500 17px var(--serif);color:var(--soft);animation:hintP 3.6s ease-in-out infinite}
.spark{position:absolute;width:10px;height:10px;background:var(--gold2);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:twinkle 2.6s ease-in-out infinite;pointer-events:none}
.thanks{padding:30px 24px 100px;text-align:center}
.thanks p{font:italic 500 19px/1.5 var(--serif);color:var(--soft);max-width:30ch;margin:0 auto}
.thanks .sig{font:400 46px/1.2 var(--script);color:var(--accent);margin-top:12px;max-width:none}
.confetti{position:fixed;width:10px;height:14px;z-index:90;pointer-events:none;animation:conf 1.6s cubic-bezier(.15,.6,.4,1) forwards}
.tx-bar{position:fixed;z-index:55;display:flex;gap:2px;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(calc(-50% - 30px));padding:5px;border-radius:18px;background:rgba(255,255,255,.93);box-shadow:0 6px 20px rgba(0,0,0,.16);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.tx-bar button,.tx-bar a{display:flex;flex-direction:column;align-items:center;gap:2px;width:54px;padding:6px 0 5px;border:0;border-radius:13px;background:transparent;color:#3a3433;font:500 10px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;text-decoration:none;white-space:nowrap}
.tx-bar button:active,.tx-bar a:active{background:rgba(0,0,0,.06)}
.tx-bar svg{width:20px;height:20px;color:var(--accent)}
.tx-play{position:fixed;right:20px;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 68px);z-index:56;width:46px;height:46px;border:0;border-radius:50%;background:rgba(255,255,255,.95);color:var(--accent);box-shadow:0 6px 18px rgba(0,0,0,.2);display:grid;place-items:center;cursor:pointer}
.tx-play svg{width:22px;height:22px}.tx-play .i-pause{display:none}.tx-play.on .i-pause{display:block}.tx-play.on .i-play{display:none}
.tx-toast{position:fixed;left:50%;bottom:96px;z-index:80;transform:translate(-50%,20px);padding:10px 16px;border-radius:99px;background:rgba(20,20,20,.88);color:#fff;font:500 13px system-ui,sans-serif;opacity:0;pointer-events:none;transition:.3s;white-space:nowrap}
.tx-toast.on{opacity:1;transform:translate(-50%,0)}
@media (max-width:699px){body:not(:has(#music:not([hidden]))) .tx-bar{transform:translateX(-50%)}}
body.locked .tx-bar,body.locked .tx-play,body.locked .tx-toast{opacity:0;pointer-events:none}
@media (min-width:700px){.tx-bar{flex-direction:column;left:auto;right:18px;bottom:auto;top:50%;transform:translateY(-50%)}.tx-play{right:22px;bottom:92px}}
.music{position:fixed;right:16px;bottom:16px;z-index:50;width:54px;height:54px;border-radius:50%;border:0;background:var(--accent);box-shadow:0 8px 20px rgba(0,0,0,.35);display:grid;place-items:center}
.music .disc{position:absolute;inset:4px;border-radius:50%;border:1px dashed rgba(255,255,255,.6)}
.music .eq{display:flex;align-items:flex-end;gap:3px;height:18px}
.music .eq i{width:3px;height:30%;border-radius:2px;background:var(--accent-ink)}
.music.on .disc{animation:spin 6s linear infinite}
.music.on .eq i{animation:dance .9s ease-in-out infinite}
.music.on .eq i:nth-child(2){animation-delay:-.3s}.music.on .eq i:nth-child(3){animation-delay:-.6s}.music.on .eq i:nth-child(4){animation-delay:-.15s}
.modal{position:fixed;inset:0;z-index:80;display:grid;place-items:end center;background:rgba(0,0,0,.55);opacity:0;pointer-events:none;transition:opacity .3s}
.modal.show{opacity:1;pointer-events:auto}
.sheet{width:100%;max-width:440px;max-height:90vh;overflow:auto;background:var(--bg);color:var(--ink);border-radius:20px 20px 0 0;padding:28px 22px 30px;transform:translateY(40px);transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.modal.show .sheet{transform:none}
@media (min-width:600px){.modal{place-items:center}.sheet{border-radius:18px}}
.sheet h3{font:600 26px var(--serif);color:var(--accent);text-align:center}
.sheet label{display:block;margin-top:14px;font-size:14px;font-weight:500;text-align:left}
.sheet input,.sheet select,.sheet textarea{width:100%;margin-top:6px;font:16px var(--sans);padding:12px 14px;border:1px solid var(--line2);border-radius:10px;background:#fff;color:#222}
.seg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:6px}
.seg label{margin:0;position:relative}
.seg input{position:absolute;opacity:0;width:1px}
.seg span{display:flex;align-items:center;justify-content:center;min-height:46px;border:1px solid var(--line2);border-radius:10px;font-size:14.5px;text-align:center;padding:4px}
.seg input:checked+span{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.row{display:flex;gap:10px;margin-top:20px}.row .btn{flex:1}
.ok{text-align:center;padding:10px 0}.ok svg{width:56px;height:52px;color:var(--accent);animation:pop .6s cubic-bezier(.3,1.6,.5,1)}.ok p{margin-top:8px;color:var(--soft)}
body.co-camon{overflow:hidden}
.camon{position:fixed;inset:0;z-index:58;overflow:auto;background:var(--bg);color:var(--ink);-webkit-overflow-scrolling:touch}.camon[hidden]{display:none}
.camon-in{max-width:460px;margin:0 auto;padding:clamp(48px,12vh,96px) 22px 48px;text-align:center}
.camon h2{font:600 clamp(28px,8vw,36px)/1.25 var(--serif);color:var(--ink);text-wrap:balance;overflow-wrap:anywhere}
.camon-loi{max-width:32ch;margin:18px auto 0;font-size:17.5px;line-height:1.65;text-wrap:pretty}
.camon-ten{margin-top:18px;font:400 30px/1.3 var(--script,var(--serif,serif));color:var(--ink)}
.camon-anh{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:30px}.camon-anh img{display:block;width:100%;height:100%;aspect-ratio:3/4;object-fit:cover}.camon-anh img:first-child,.camon-anh img:last-child:nth-child(even){grid-column:1/-1;aspect-ratio:auto;height:auto}
.camon-nut{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:30px}.camon .btn.line{color:var(--ink);border-color:currentColor;background:none}
.role:empty{display:none!important}
.ve{margin-top:16px}.ve[hidden],.xemve[hidden]{display:none}.ve img{display:block;width:220px;height:220px;margin:0 auto;padding:16px;background:#fff;border-radius:8px;box-shadow:0 0 0 1px rgba(0,0,0,.12)}.ve p{max-width:30ch;margin:12px auto 0;font-size:15px}
.xemve{display:block;min-height:44px;margin:10px auto 0;padding:0 10px;border:0;background:none;color:inherit;font-size:15px;text-decoration:underline;text-underline-offset:4px}
.banks{display:grid;gap:14px;margin-top:18px}
.bank{display:grid;grid-template-columns:96px minmax(0,1fr);gap:14px;align-items:center;padding:12px;border:1px solid var(--line2);border-radius:12px;background:#fff;color:#222;animation:pop .6s both;text-align:left}
.bank img,.bank .noqr{width:96px;height:96px;object-fit:contain;border-radius:8px}
.bank .noqr{display:grid;place-items:center;background:var(--bg2);font-size:12px;text-align:center;padding:6px;color:var(--accent)}
.bank small{color:#777;font-size:12.5px}
.bank b{display:block;font:700 18px var(--serif);color:var(--accent)}
.bank .num{font-variant-numeric:tabular-nums}
.copy{margin-top:6px;min-height:36px;padding:0 14px;border-radius:99px;border:1px solid var(--accent);background:none;color:var(--accent);font-size:13px}
.lb{position:fixed;inset:0;z-index:95;background:rgba(10,6,8,.92);display:grid;place-items:center;opacity:0;pointer-events:none;transition:opacity .3s}
.lb.show{opacity:1;pointer-events:auto}
.lb img{max-width:94vw;max-height:86vh;object-fit:contain;border-radius:6px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.lb button{position:absolute;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:24px}
.lb .ct{position:absolute;top:28px;left:0;right:0;text-align:center;color:#fff;font:500 14px var(--sans);opacity:.8;pointer-events:none}
.lb .x{top:16px;right:16px}.lb .pv{left:10px;top:50%}.lb .nx{right:10px;top:50%}
.slide img{cursor:zoom-in}
.expired{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:rgba(0,0,0,.75);color:#fff;text-align:center;padding:30px;font:18px/1.6 var(--sans)}
.s-note{padding:40px 30px 10px}.note{font:italic 500 18px/1.7 var(--serif);color:var(--soft);max-width:30ch;margin:0 auto}
.cps{display:grid;grid-template-columns:minmax(0,1fr) 34px minmax(0,1fr);align-items:center;gap:6px;margin-top:24px}
.cp{margin:0}.cp .ph{aspect-ratio:.75;border-radius:999px 999px 14px 14px;box-shadow:0 18px 30px -18px rgba(0,0,0,.45)}
.cp figcaption{margin-top:10px}.cp small{display:block;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}
.cp b{display:block;font:400 26px/1.2 var(--script);color:var(--accent)}
.cph svg{width:26px;height:24px;color:var(--accent);animation:pulse 3.4s ease-in-out infinite}
.st{list-style:none;margin:26px auto 0;padding:0;max-width:360px;position:relative;text-align:left}
.st::before{content:"";position:absolute;left:64px;top:8px;bottom:8px;width:1px;background:var(--line2)}
.st li{display:grid;grid-template-columns:52px 26px minmax(0,1fr);gap:0 0;padding:12px 0}
.st .y{font:700 17px var(--serif);color:var(--accent);text-align:right;padding-right:6px}
.st .dt{display:grid;place-items:center;height:22px;position:relative;z-index:1}.st .dt svg{width:14px;height:13px;color:var(--accent);background:var(--bg);padding:1px}
.st b{font:600 17px/1.3 var(--serif);color:var(--ink);text-transform:uppercase;letter-spacing:.04em}
.st p{font-size:14.5px;color:var(--soft);margin-top:4px}
.g-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:22px}
.g-grid .gi .ph{aspect-ratio:.8;border-radius:10px}
.g-mosaic{columns:2;column-gap:8px;margin-top:22px}
.g-mosaic .gi{break-inside:avoid;margin-bottom:8px}.g-mosaic .gi .ph{border-radius:10px;aspect-ratio:.75}
.g-mosaic .gi:nth-child(3n+1) .ph{aspect-ratio:.62}.g-mosaic .gi:nth-child(4n+2) .ph{aspect-ratio:1}
.gi img{cursor:zoom-in}
.envp{margin:-40px -22px 24px;height:190px;border-radius:var(--radius,14px) var(--radius,14px) 0 0;overflow:hidden}
.envp .ph{height:100%}
.tl .ic{display:inline-grid;vertical-align:middle;width:26px;height:26px;margin-right:8px;color:var(--accent)}.tl .ic svg{width:26px;height:26px}
.s-rsvp .sheet.inline{transform:none;max-width:420px;margin:0 auto;border-radius:16px;border:1px solid var(--line2);max-height:none;box-shadow:0 20px 40px -30px rgba(0,0,0,.4)}
.foot{max-width:320px;margin:0 auto 22px;aspect-ratio:.8;border-radius:14px;overflow:hidden}.foot .ph{height:100%}
.nocd .count{display:none!important}
.g-strip{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:20px 18% 14px;margin:8px -24px 0;scrollbar-width:none}
.g-strip::-webkit-scrollbar{display:none}
.gs{flex:0 0 64%;scroll-snap-align:center}
.gsi{transform:scale(calc(.86 + .14 * var(--k,1)));opacity:calc(.45 + .55 * var(--k,1));transition:transform .2s linear,opacity .2s linear}
.g-stack{position:relative;height:300px;margin:6px 0 10px;touch-action:pan-y;user-select:none;outline:0}
.g-stack .gk{position:absolute;top:0;bottom:0;left:30%;width:40%;transform-origin:center;transition:transform .5s cubic-bezier(.25,.46,.45,.94),opacity .5s;will-change:transform,opacity}
.g-stack .gk{cursor:pointer}
.g-stack .gd{position:absolute;left:0;right:0;bottom:7px;z-index:11;display:flex;justify-content:center;gap:4px;pointer-events:none}
.g-stack .gd i{width:4px;height:4px;border-radius:4px;background:rgba(255,255,255,.65);box-shadow:0 0 2px rgba(0,0,0,.35);transition:width .3s}.g-stack .gd i.on{width:13px;background:#fff}
.envl{position:relative;display:block;width:358px;max-width:88%;aspect-ratio:760/482;margin:37px auto 0;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;font-family:var(--sans)}
.envl>*{position:absolute}.envl>img{display:block;pointer-events:none}
.envl .ei,.envl .eb{inset:0;width:100%;height:100%}.envl .ei{z-index:1}.envl .eb{z-index:5;filter:drop-shadow(0 -2px 3px rgba(70,40,90,.22))}
.envl .ef{left:0;top:0;width:100%;height:70.54%;z-index:6;transform-origin:50% 1.5%;transform:perspective(900px) rotateX(0) scaleY(1.07);filter:drop-shadow(0 4px 4px rgba(70,40,90,.3));transition:transform .75s cubic-bezier(.4,.1,.3,1),z-index 0s .34s,filter .4s}
.envl .ef img{display:block;width:100%;height:100%}
.envl .es{z-index:7;left:37.2%;top:33%;width:25.7%;filter:drop-shadow(0 3px 4px rgba(70,30,60,.35))}
.envl .ec{z-index:3;border-radius:3px;overflow:hidden;box-shadow:0 5px 14px rgba(60,35,80,.3);opacity:0;transform:translateY(0) rotate(0);transition:transform .7s cubic-bezier(.2,.8,.3,1),opacity .15s}
.envl .p{z-index:2;width:36%;aspect-ratio:3/4;top:12%;left:32%;border:4px solid #fff;background:#fff}.envl .p img{width:100%;height:100%;object-fit:cover;object-position:50% 15%;display:block}
.envl .q{width:41%;aspect-ratio:3/4;top:14%;left:7%;padding:8px 9px 0;background:linear-gradient(150deg,#fff,#f4ecf8);color:var(--ink);text-align:center;display:block}
.envl .q b{display:block;font-size:12px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.envl .q small{display:block;font-size:10.5px;line-height:1.4;opacity:.8}.envl .q i{display:block;margin:38% 0;font:600 12px var(--sans);word-break:break-all}
.envl .q img{display:block;width:100%;aspect-ratio:1;object-fit:contain;margin:3px 0 1px;background:#fff;border-radius:3px}
.envl.n1 .q{left:51%}.envl.n1 .p{left:9%;width:40%}.envl.n2 .q+.q{left:52%}
.envl .eh{z-index:4;left:37%;width:26%;bottom:18%;opacity:0;transform:translateY(12%);transition:transform .6s cubic-bezier(.25,.1,.25,1),opacity .15s}
.envl.on .ef{z-index:1;transform:perspective(900px) rotateX(180deg) scaleY(1);filter:brightness(.9)}
.envl.on .ec,.envl.on .eh{opacity:1}
.envl.on .q{transform:translateY(-73%) rotate(-5deg);transition-delay:.5s,.45s}.envl.on.n2 .q+.q,.envl.on.n1 .q{transform:translateY(-73%) rotate(5deg);transition-delay:.6s,.5s}
.envl.on .p{transform:translateY(-104%) rotate(-1deg);transition-delay:.4s,.4s}.envl.on.n1 .p{transform:translateY(-66%) rotate(-6deg)}
.envl.on .eh{transform:translateY(-40%);transition-delay:.65s,.55s}
@media (prefers-reduced-motion:reduce){.envl *{transition:none!important}}
.g-stack .gk .ph,.g-stack .gk img{width:100%;height:100%;object-fit:cover;border-radius:6px;box-shadow:0 1.5px 5px rgba(0,0,0,.2);display:block}
.g-strip.cf{perspective:900px;gap:0;padding:26px 22% 18px}.g-strip.cf .gs{flex-basis:58%}
.g-strip.cf .gsi{transform:rotateY(calc((1 - var(--k,1)) * var(--s,0) * -38deg)) scale(calc(.78 + .22 * var(--k,1)));opacity:calc(.55 + .45 * var(--k,1));box-shadow:0 18px 30px -16px rgba(0,0,0,.4);border-radius:14px;overflow:hidden;transform-style:preserve-3d}
.gsi .ph{aspect-ratio:.72;border-radius:6px}
.g-pola{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 14px;margin-top:26px;padding:0 4px}
.gp{margin:0;padding:8px 8px 30px;background:#fff;box-shadow:0 14px 26px -16px rgba(0,0,0,.45);transform:rotate(var(--r,0deg))}
.gp .ph{aspect-ratio:.85;height:auto}
/* tấm cuối lẻ đôi: đặt giữa, không bỏ trống nửa bên */
.gp:nth-child(3n+2):last-child{grid-column:span 2;width:52%;justify-self:center}.gp:nth-child(3n+1){grid-column:span 2;width:78%;justify-self:center}.gp:nth-child(3n+1) .ph{aspect-ratio:1.25}
@keyframes pulse{50%{transform:scale(1.045)}}
@keyframes drop{50%{transform:translateY(-4px)}}
@keyframes roll{to{transform:translateY(-50%)}}
@keyframes bob{50%{transform:translateY(-5px)}}
@keyframes shad{50%{transform:scaleX(.8);opacity:.6}}
@keyframes hintP{50%{opacity:.68}}.cover.dang-mo .hint,.cover.dang-mo .hint i{animation:none!important;opacity:0!important;transition:opacity .35s}
@keyframes twinkle{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
@keyframes conf{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes dance{0%,100%{height:25%}50%{height:100%}}
@keyframes pop{from{transform:scale(.6);opacity:0}}
@keyframes float{50%{transform:var(--fr,rotate(3deg)) translateY(-10px)}}
@keyframes sway{50%{transform:rotate(-5deg)}}
.thumb *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}`;

  /* ---------- mã chạy bên trong thiệp ---------- */
  const RUNTIME = function () {
    const C = window.CARD, d = C.data, o = C.opts, LIVE = o.mode === "live", THUMB = o.mode === "thumb";
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
    const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const reduce = THUMB || matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* thiệp thật: chờ trang ngoài báo máy chủ đã lưu rồi mới cảm ơn khách. Bản xem thử thì không gửi đi đâu */
    /* khung ảnh chung: ảnh dọc nằm trong ô thấp thì cắt phía trên không quá 3%, để không mất đầu người */
    /* tên người, tên cha mẹ, địa chỉ hai nhà: co nhẹ cho vừa một dòng; quá dài thì xuống dòng như cũ */
    const motDong = (els, min) => {
      els = [...els].filter(x => x.clientWidth && !x.closest(".cv-l")); if (!els.length) return;
      els.forEach(x => { x.style.fontSize = ""; x.style.whiteSpace = "nowrap"; x._cs = x._cs || parseFloat(getComputedStyle(x).fontSize); });
      const k = Math.min(1, ...els.map(x => x.clientWidth / x.scrollWidth));
      if (k < 1) els.forEach(x => { if (k < min) x.style.whiteSpace = ""; else x.style.fontSize = Math.floor(x._cs * k * 20) / 20 + "px"; });
    };
    const canTen = () => {
      /* hai tên trong cùng một phần luôn cùng cỡ chữ */
      document.querySelectorAll(".sec").forEach(m => ["[class$=who]", "figcaption b", "figure>b"].forEach(q => motDong(m.querySelectorAll(q), .66)));
      document.querySelectorAll("[class$=fam],[class*='fam ']").forEach(f => { motDong(f.querySelectorAll("b"), .8); motDong(f.querySelectorAll("em"), .86); });
    };
    canTen(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(canTen);
    const canh = m => { const b = m.parentNode; if (!m.naturalWidth || !b.clientWidth || !b.closest || !b.closest(".ph")) return; const lo = b.clientHeight / (b.clientWidth * m.naturalHeight / m.naturalWidth); m.style.objectPosition = lo < .97 && m.naturalHeight > m.naturalWidth && 14 * (1 - lo) > 3 ? "50% " + (3 / (1 - lo)).toFixed(1) + "%" : ""; };
    $$(".ph>img").forEach(m => { if (m.complete) canh(m); else m.addEventListener("load", () => canh(m), { once: true }); });
    const waits = {}; let seq = 0;
    const send = (type, payload) => {
      if (o.mode !== "live") { parent.postMessage({ tx: 1, type, payload }, "*"); return Promise.resolve(); }
      return new Promise((res, rej) => {
        const n = ++seq; waits[n] = { res, rej };
        setTimeout(() => { if (waits[n]) { delete waits[n]; rej(new Error("Mạng đang chậm. Bạn bấm gửi lại nhé.")); } }, 45000);
        parent.postMessage({ tx: 1, type, payload, n }, "*");
      });
    };
    addEventListener("message", ev => { const m = ev.data || {}, w = m.tx && m.type === "ack" && ev.source === parent && waits[m.n]; if (!w) return; delete waits[m.n]; m.ok ? w.res() : w.rej(new Error(m.error || "Chưa gửi được.")); });
    /* báo ngắn ở cuối màn hình (nhiều mẫu không có chỗ hiện lời chúc, khách cần biết là đã gửi) */
    const note = t => {
      const n = document.createElement("p"); n.className = "sent-ok"; n.setAttribute("role", "status"); n.textContent = t;
      n.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:120;margin:0;width:max-content;max-width:86vw;padding:12px 20px;border-radius:99px;background:#2b2320;color:#fff;font:500 15px/1.4 var(--sans,sans-serif);text-align:center";
      document.body.appendChild(n); setTimeout(() => n.remove(), 3500);
    };
    /* khoá nút khi đang gửi; lỗi thì giữ nguyên chữ khách đã gõ và báo ngay trong form */
    const sendForm = async (f, type, payload, done) => {
      const b = f.querySelector("[type=submit]"); if (b.disabled) return;
      let er = f.querySelector(".sent-err");
      if (!er) { er = document.createElement("p"); er.className = "sent-err"; er.setAttribute("role", "alert"); er.style.cssText = "margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#fdecec;color:#8f1d2c;font-size:14.5px;line-height:1.5"; b.parentNode.before(er); }
      er.hidden = true; const t = b.textContent; b.disabled = true; b.textContent = "Đang gửi…"; b.setAttribute("aria-busy", "true");
      try { await send(type, payload); done(); } catch (x) { er.textContent = x.message; er.hidden = false; }
      b.disabled = false; b.textContent = t; b.removeAttribute("aria-busy");
    };
    const T = new Date(`${d.party.date}T${d.party.time || "18:00"}:00+07:00`);

    /* lịch */
    const grid = $("#grid");
    if (grid) {
      const [y, m, wd] = d.party.date.split("-").map(Number);
      const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, days = new Date(y, m, 0).getDate();
      let h = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map(x => `<span class="h">${x}</span>`).join("") + "<span></span>".repeat(lead);
      for (let i = 1; i <= days; i++) h += i === wd ? `<span class="wd"><svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21S1 14.2 1 7.2A5.6 5.6 0 0 1 12 4.6 5.6 5.6 0 0 1 23 7.2C23 14.2 12 21 12 21z" fill="currentColor"/></svg><i>${i}</i></span>` : `<span>${i}</span>`;
      grid.innerHTML = h;
      const f = x => x.toISOString().replace(/[-:]|\.\d+/g, ""), end = new Date(T.getTime() + 3 * 3600e3);
      const names = d.brideFirst ? [d.bride.short, d.groom.short] : [d.groom.short, d.bride.short];
      const gc = $("#gcal"); if (gc) gc.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Đám cưới " + names.join(" & ")) + "&dates=" + f(T) + "/" + f(end) + "&location=" + encodeURIComponent(d.party.venue + ", " + d.party.address);
    }

    /* đếm ngược */
    if ($("#cdD")) {
      const pad = n => String(n).padStart(2, "0");
      const tick = () => { if (!$("#cdD")) return; const s = Math.max(0, Math.floor((T - Date.now()) / 1000)); $("#cdD").textContent = Math.floor(s / 86400); $("#cdH").textContent = pad(Math.floor(s % 86400 / 3600)); $("#cdM").textContent = pad(Math.floor(s % 3600 / 60)); $("#cdS").textContent = pad(s % 60); };
      tick(); if (!THUMB) setInterval(tick, 1000);
    }

    /* album lướt 3D */
    const track = $("#track");
    let cur = 0, flow = () => {}, startAuto = () => {};
    if (track) {
      const slides = [...track.children], dots = [...$("#dots").children];
      flow = () => {
        const mid = track.scrollLeft + track.clientWidth / 2; let best = 0, bd = 1e9;
        slides.forEach((s, i) => {
          const dd = (s.offsetLeft + s.offsetWidth / 2 - mid) / s.offsetWidth, a = Math.max(-1, Math.min(1, dd));
          s.style.transform = `rotateY(${-a * 28}deg) scale(${1 - Math.abs(a) * .14})`; s.style.filter = `brightness(${1 - Math.abs(a) * .15})`;
          if (Math.abs(dd) < bd) { bd = Math.abs(dd); best = i; }
        });
        cur = best; dots.forEach((b, i) => b.setAttribute("aria-current", i === cur));
      };
      const go = i => { i = (i + slides.length) % slides.length; const s = slides[i]; track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" }); };
      track.addEventListener("scroll", () => requestAnimationFrame(flow), { passive: true });
      addEventListener("resize", flow);
      dots.forEach((b, i) => b.addEventListener("click", () => go(i)));
      $("#prev").addEventListener("click", () => go(cur - 1)); $("#next").addEventListener("click", () => go(cur + 1));
      track.addEventListener("keydown", ev => { if (ev.key === "ArrowRight") { go(cur + 1); ev.preventDefault(); } if (ev.key === "ArrowLeft") { go(cur - 1); ev.preventDefault(); } });
      let touched = false;
      ["pointerdown", "wheel", "touchstart"].forEach(ev => track.addEventListener(ev, () => { touched = true; }, { passive: true }));
      startAuto = () => { if (!reduce) setInterval(() => { const r = track.getBoundingClientRect(); if (!touched && r.top < innerHeight && r.bottom > 0) go(cur + 1); }, 3200); };
      setTimeout(() => go(1), 50);
    }
    /* thư viện "stack": ảnh giữa 40% bề ngang, hai bên thu nhỏ dần (.8/.65/.48) và mờ dần, tự chuyển 3s, vuốt được */
    const gk = $("#gstack");
    if (gk) {
      const cards = $$(".gk", gk), n = cards.length, dots = $$(".gd i", gk); let cur = 0, hold = 0, sx = null, moved = false;
      const rest = () => { hold = Date.now() + 6000; };   /* khách vừa chạm: ngừng tự chạy 6 giây */
      const SC = [1, .8, .65, .48], OP = [1, 1, .3, 0];
      const lay = () => cards.forEach((c, i) => { let k = i - cur; if (k > n / 2) k -= n; if (k < -n / 2) k += n; const a = Math.min(3, Math.abs(k)); c.style.transform = `translateX(${k * 65}%) scale(${a > 3 ? .48 : SC[a]})`; c.style.opacity = Math.abs(k) > 3 ? 0 : OP[a]; c.style.zIndex = 10 - a; c.style.pointerEvents = Math.abs(k) <= 2 ? "auto" : "none"; dots[i] && dots[i].classList.toggle("on", !k); });
      const go = gk.go = i => { cur = (i + n) % n; lay(); };
      lay();
      /* vuốt / kéo chuột để lướt; chạm ảnh bên cạnh → ảnh đó vào giữa; chạm ảnh giữa → xem toàn màn hình */
      gk.addEventListener("pointerdown", ev => { sx = ev.clientX; moved = false; rest(); });
      gk.addEventListener("dragstart", ev => ev.preventDefault());
      addEventListener("pointerup", ev => { if (sx == null) return; const dx = ev.clientX - sx; sx = null; if (Math.abs(dx) > 30) { moved = true; go(cur + (dx < 0 ? 1 : -1)); setTimeout(() => { moved = false; }, 60); } });
      addEventListener("pointercancel", () => { sx = null; });
      gk.addEventListener("click", ev => { const c = ev.target.closest(".gk"), i = cards.indexOf(c); if (moved || (c && i !== cur)) { ev.stopPropagation(); if (!moved) go(i); } }, true);
      gk.addEventListener("keydown", ev => { if (ev.key === "ArrowRight") { rest(); go(cur + 1); } if (ev.key === "ArrowLeft") { rest(); go(cur - 1); } });
      if (!reduce) setInterval(() => { const r = gk.getBoundingClientRect(); if (Date.now() > hold && sx == null && !document.querySelector(".lb.show") && r.top < innerHeight && r.bottom > 0) go(cur + 1); }, 3000);
    }
    {
      /* xem ảnh toàn màn hình */
      const imgs = $$(".s-album img");
      if (imgs.length) {
        const lb = document.createElement("div"); lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Xem ảnh");
        lb.innerHTML = `<img alt=""><span class="ct"></span><button class="x" type="button" aria-label="Đóng">×</button><button class="pv" type="button" aria-label="Ảnh trước">‹</button><button class="nx" type="button" aria-label="Ảnh sau">›</button>`;
        document.body.appendChild(lb);
        let li = 0;
        const show = i => { li = (i + imgs.length) % imgs.length; lb.querySelector("img").src = imgs[li].src; lb.querySelector(".ct").textContent = `${li + 1} / ${imgs.length}`; if (gk && imgs[li].closest(".gk")) gk.go(li); };
        imgs.forEach((im, i) => im.addEventListener("click", () => { show(i); lb.classList.add("show"); }));
        lb.addEventListener("click", ev => { if (ev.target.closest(".pv")) show(li - 1); else if (ev.target.closest(".nx")) show(li + 1); else lb.classList.remove("show"); });
        addEventListener("keydown", ev => { if (!lb.classList.contains("show")) return; if (ev.key === "Escape") lb.classList.remove("show"); if (ev.key === "ArrowRight") show(li + 1); if (ev.key === "ArrowLeft") show(li - 1); });
        let sx = 0; lb.addEventListener("touchstart", ev => { sx = ev.touches[0].clientX; }, { passive: true });
        lb.addEventListener("touchend", ev => { const dx = ev.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(li + (dx < 0 ? 1 : -1)); }, { passive: true });
      }
    }

    /* lịch trình */
    const tl = $("#tl"), tlFill = $("#tlFill");
    const tlDraw = () => { if (!tl) return; const r = tl.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .7 - r.top) / r.height)); tlFill.style.height = p * (r.height - 12) + "px"; };
    addEventListener("scroll", () => requestAnimationFrame(tlDraw), { passive: true });

    /* lưu bút */
    let wishes = (o.wishes && o.wishes.length ? o.wishes.map(w => [w.name, w.msg]) : (LIVE ? [] : d.sampleWishes || []));
    const drawW = () => {
      const roll = $("#roll"); if (!roll) return;
      roll.parentElement.classList.toggle("it", wishes.length < 3);
      if (!wishes.length) { roll.style.animation = "none"; roll.innerHTML = `<div class="wish"><p>Hãy là người đầu tiên gửi lời chúc!</p></div>`; return; }
      const h = wishes.map(([n, m]) => `<div class="wish"><b>${esc(n)}</b><p>${esc(m)}</p></div>`).join("");
      roll.style.animation = wishes.length < 3 ? "none" : ""; roll.innerHTML = wishes.length < 3 ? h : h + h;
      roll.style.setProperty("--rollT", Math.max(16, wishes.length * 7) + "s");
    };
    drawW();
    addEventListener("message", ev => { const m = ev.data || {}; if (m.tx && m.type === "wishes") { wishes = m.payload.map(w => [w.name, w.msg]); drawW(); } if (m.tx && m.type === "rsvpDone") { const f = $("#rsvpF"); f.hidden = true; $("#rsvp .ok").hidden = false; } });

    /* hộp thoại */
    let last = null;
    const openM = id => { last = document.activeElement; const m = $("#" + id); m.classList.add("show"); setTimeout(() => (m.querySelector("input,button") || m).focus(), 60); };
    const closeM = m => { m.classList.remove("show"); last && last.focus && last.focus(); };
    $$(".cv-gift").forEach(b => b.addEventListener("click", () => { if (b.classList.contains("on")) openM("giftM"); else { b.classList.add("on"); b.setAttribute("aria-label", "Xem mã QR lớn và số tài khoản"); } }));
    $$("[data-open]").forEach(b => b.addEventListener("click", () => openM(b.dataset.open)));
    $$(".modal").forEach(m => m.addEventListener("click", ev => { if (ev.target === m || ev.target.closest("[data-close]")) closeM(m); }));
    addEventListener("keydown", ev => { if (ev.key === "Escape") { const m = $(".modal.show"); if (m) closeM(m); } });
    const co = $("#camOn"); if (co) { document.body.classList.add("co-camon"); co.querySelector("[data-camon]").addEventListener("click", () => { co.hidden = true; document.body.classList.remove("co-camon"); scrollTo(0, 0); }); }
    const rf = $("#rsvpF");
    if (rf) {
      if (o.guest) rf.name.value = o.guest;
      rf.addEventListener("submit", ev => {
        ev.preventDefault(); const f = Object.fromEntries(new FormData(rf));
        const qs = (d.rsvp && d.rsvp.questions || []).filter(Boolean); if (qs.length) { f.answers = qs.map((q, i) => q + ": " + (f["q" + i] || "")).join(" | "); qs.forEach((_, i) => delete f["q" + i]); }
        $("#rsvpMsg").textContent = f.attend === "Có" ? `Hẹn gặp ${f.name} trong ngày vui nhé.` : `Cảm ơn ${f.name} đã báo, gia đình rất tiếc vì không gặp được bạn.`;
        sendForm(rf, "rsvp", f, () => { xong(f.attend === "Có"); });
      });
      /* khách có link riêng: báo đến rồi thì thấy mã QR để đưa ở cửa tiệc; mở lại thiệp vẫn xem được */
      const ok = $("#rsvp .ok"), ve = $("#rsvp .ve"), sl = $("#rsvp [data-sualai]"), xv = rf.querySelector(".xemve");
      const xong = den => { rf.hidden = true; ok.hidden = false; if (o.ve) { ve.hidden = !den; sl.hidden = false; } };
      if (o.ve) {
        ve.querySelector("img").src = o.ve.qr; xv.hidden = false;
        const lai = () => { $("#rsvpMsg").textContent = `Hẹn gặp ${o.guest || "bạn"} trong ngày vui nhé.`; xong(true); };
        xv.addEventListener("click", lai); sl.addEventListener("click", () => { ok.hidden = true; rf.hidden = false; });
        if (o.ve.da) lai();
      }
    }
    const wf = $("#wishF");
    if (wf) {
      if (o.guest) wf.name.value = o.guest;
      wf.addEventListener("submit", ev => {
        ev.preventDefault(); const f = Object.fromEntries(new FormData(wf));
        f.name = f.name.trim(); f.msg = f.msg.trim(); if (!f.name || !f.msg) return;
        sendForm(wf, "wish", f, () => { if (o.mode !== "live") { wishes.unshift([f.name, f.msg]); drawW(); } wf.msg.value = ""; closeM($("#wishM")); note("Đã gửi lời chúc. Cảm ơn bạn!"); });
      });
    }

    /* hộp quà */
    const confetti = (x, y, n) => {
      if (reduce) return;
      const cols = getComputedStyle(document.body).getPropertyValue("--confetti").split(/,(?![^(]*\))/).map(s => s.trim()).filter(Boolean);
      if (!cols.length) return;
      for (let i = 0; i < n; i++) {
        const c = document.createElement("i"); c.className = "confetti";
        const a = Math.random() * Math.PI * 2, dd = 90 + Math.random() * 160;
        c.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]};--x:${Math.cos(a) * dd}px;--y:${Math.sin(a) * dd - 60}px;--r:${Math.random() * 720}deg;border-radius:${i % 3 ? 2 : 50}%`;
        document.body.appendChild(c); setTimeout(() => c.remove(), 1700);
      }
    };
    const gb = $("#giftBtn");
    if (gb && gb.classList.contains("envl")) gb.addEventListener("click", () => {
      if (gb.classList.contains("on")) return openM("giftM");
      gb.classList.add("on"); gb.setAttribute("aria-expanded", "true"); gb.setAttribute("aria-label", "Xem mã QR lớn và số tài khoản");
      const h = gb.parentElement.querySelector(".hint"); if (h) h.textContent = "Chạm vào thẻ để xem QR lớn & sao chép số tài khoản";
    });
    else if (gb) gb.addEventListener("click", () => { const r = gb.getBoundingClientRect(); gb.classList.add("opened"); confetti(r.left + r.width / 2, r.top + r.height / 3, 40); setTimeout(() => { openM("giftM"); gb.classList.add("was"); gb.classList.remove("opened"); }, reduce ? 0 : 700); });
    const banks = $(".banks");
    if (banks) banks.addEventListener("click", ev => { const b = ev.target.closest(".copy"); if (!b) return; navigator.clipboard.writeText(b.dataset.num).then(() => { b.textContent = "Đã sao chép"; }, () => { b.textContent = b.dataset.num; }); });

    /* hiện dần */
    const io = "IntersectionObserver" in window && !reduce ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.remove("pre"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
    if (io) addEventListener("scroll", () => { if (innerHeight + scrollY >= document.documentElement.scrollHeight - 24) $$(".pre").forEach(el => { if (el.getBoundingClientRect().top < innerHeight) { el.classList.remove("pre"); io.unobserve(el); } }); }, { passive: true });
    const reveal = () => { if (!io) return; $$(".sec,.thanks,.hero").forEach(s => [...s.querySelectorAll(".rv")].forEach((el, i) => { el.style.setProperty("--d", Math.min(i * 120, 600) + "ms"); if (el.getBoundingClientRect().top > innerHeight * .9) { el.classList.add("pre"); io.observe(el); } })); };

    /* hoa rơi */
    const petals = () => {
      const c = $("#petals"); if (!c || reduce) return;
      const x = c.getContext("2d"); let W, Hh;
      const size = () => { const dp = Math.min(devicePixelRatio || 1, 2); W = innerWidth; Hh = innerHeight; c.width = W * dp; c.height = Hh * dp; x.setTransform(dp, 0, 0, dp, 0, 0); };
      size(); addEventListener("resize", size);
      const cols = getComputedStyle(document.body).getPropertyValue("--petals").split(/,(?![^(]*\))/).map(s => s.trim()).filter(Boolean);
      const mk = top => ({ x: Math.random() * W, y: top ? -20 : Math.random() * -Hh, r: 4 + Math.random() * 5, vy: .5 + Math.random() * .8, w: Math.random() * 6, ws: .01 + Math.random() * .02, a: Math.random() * 6, va: (Math.random() - .5) * .05, c: cols[Math.random() * cols.length | 0] });
      const P = Array.from({ length: W < 500 ? 16 : 24 }, () => mk(false));
      (function f() { x.clearRect(0, 0, W, Hh); P.forEach((p, i) => { p.w += p.ws; p.y += p.vy; p.x += Math.sin(p.w) * .7; p.a += p.va; if (p.y > Hh + 20) { P[i] = mk(true); return; } x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.beginPath(); x.moveTo(0, -p.r); x.quadraticCurveTo(p.r, 0, 0, p.r); x.quadraticCurveTo(-p.r * .6, 0, 0, -p.r); x.fill(); x.restore(); }); requestAnimationFrame(f); })();
    };

    /* tự cuộn — window.TXS.start()/stop() cho nút phát của mẫu; phát sự kiện "txs" khi đổi trạng thái */
    const TXS = window.TXS = { on: false };
    const txsFire = () => document.dispatchEvent(new Event("txs"));
    TXS.stop = () => { if (!TXS.on) return; TXS.on = false; txsFire(); };
    TXS.start = () => {
      if (TXS.on) return; TXS.on = true; txsFire(); let lt = null, acc = 0;
      const step = t => { if (!TXS.on) return; if (lt !== null) { acc += 40 * (t - lt) / 1000; const px = Math.floor(acc); if (px) { scrollBy(0, px); acc -= px; } } lt = t; if (scrollY < document.documentElement.scrollHeight - innerHeight - 1) requestAnimationFrame(step); else TXS.stop(); };
      requestAnimationFrame(step);
    };
    ["wheel", "touchstart", "pointerdown", "keydown"].forEach(ev => addEventListener(ev, e => { if (e.target && e.target.closest && e.target.closest("[data-txs]")) return; TXS.stop(); }, { passive: true }));
    const autoScroll = () => { if (!reduce) TXS.start(); };

    /* thanh thao tác nhanh: chia sẻ + phát/dừng tự cuộn */
    const toastEl = $(".tx-toast"), toast = t => { if (!toastEl) return; toastEl.textContent = t; toastEl.classList.add("on"); clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove("on"), 2200); };
    const shareLink = () => { let u = ""; try { u = parent.location.href; } catch (er) {} if (!u || /^about:/.test(u)) u = document.referrer || location.href; try { const x = new URL(u); x.searchParams.delete("k"); x.hash = ""; u = x.toString(); } catch (er) {} return u; };
    $$("[data-share]").forEach(b => b.addEventListener("click", () => {
      const u = shareLink();
      const fb = () => { const a = document.createElement("textarea"); a.value = u; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); toast("Đã sao chép link thiệp"); } catch (er) { toast(u); } a.remove(); };
      const copy = () => { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(() => toast("Đã sao chép link thiệp"), fb); else fb(); };
      if (navigator.share) navigator.share({ title: document.title, url: u }).catch(er => { if (!er || er.name !== "AbortError") copy(); }); else copy();
    }));
    const pBtn = $("[data-play]");
    if (pBtn) {
      const syncP = () => { pBtn.classList.toggle("on", TXS.on); pBtn.setAttribute("aria-pressed", TXS.on); pBtn.setAttribute("aria-label", TXS.on ? "Dừng tự cuộn" : "Tự cuộn thiệp"); };
      document.addEventListener("txs", syncP);
      pBtn.addEventListener("click", () => { if (TXS.on) TXS.stop(); else { if (scrollY >= document.documentElement.scrollHeight - innerHeight - 2) scrollTo(0, 0); TXS.start(); } });
    }

    /* nhạc */
    const au = $("#bgm"), mBtn = $("#music"); let playing = false;
    const setM = on => { playing = on; mBtn.classList.toggle("on", on); mBtn.setAttribute("aria-pressed", on); mBtn.setAttribute("aria-label", on ? "Tắt nhạc nền" : "Bật nhạc nền"); };
    const play = () => { if (!au) return; try { const p = au.play(); setM(true); p && p.catch(() => setM(false)); } catch (er) { setM(false); } };
    if (mBtn) mBtn.addEventListener("click", () => { if (playing) { au.pause(); setM(false); } else play(); });
    if (au) { au.addEventListener("error", () => { mBtn.hidden = true; }); document.addEventListener("visibilitychange", () => { if (document.hidden) au.pause(); else if (playing) au.play().catch(() => {}); }); }


    /* pháo cánh hoa khi mở thiệp: hai "ống pháo" ở hai góc dưới bắn cánh hoa lên rồi rơi lả tả */
    const petalBurst = () => {
      if (reduce) return;
      const cv = document.createElement("canvas");
      cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:120";
      document.body.appendChild(cv);
      const x = cv.getContext("2d"), dp = Math.min(devicePixelRatio || 1, 2), W = innerWidth, Hh = innerHeight;
      cv.width = W * dp; cv.height = Hh * dp; x.setTransform(dp, 0, 0, dp, 0, 0);
      const cols = (getComputedStyle(document.body).getPropertyValue("--petals") + "," + getComputedStyle(document.body).getPropertyValue("--confetti")).split(/,(?![^(]*\))/).map(c => c.trim()).filter(Boolean);
      if (!cols.length) { cv.remove(); return; }
      const P = [];
      const shoot = (ox, oy, dir, n) => { for (let i = 0; i < n; i++) { const a = (-90 + dir * (12 + Math.random() * 34)) * Math.PI / 180, v = Hh * (0.018 + Math.random() * 0.014); P.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 6 + Math.random() * 7, a: Math.random() * 6.28, va: (Math.random() - .5) * .3, w: Math.random() * 6.28, ws: .05 + Math.random() * .08, c: cols[Math.random() * cols.length | 0], heart: Math.random() < .18 }); } };
      shoot(-10, Hh + 10, 1, 70); shoot(W + 10, Hh + 10, -1, 70);
      setTimeout(() => { for (let i = 0; i < 40; i++) P.push({ x: Math.random() * W, y: -20 - Math.random() * 200, vx: 0, vy: 1 + Math.random(), r: 6 + Math.random() * 6, a: Math.random() * 6.28, va: (Math.random() - .5) * .2, w: Math.random() * 6.28, ws: .04 + Math.random() * .05, c: cols[Math.random() * cols.length | 0], heart: Math.random() < .15 }); }, 450);
      const t0 = performance.now();
      const petal = p => { x.beginPath(); if (p.heart) { const s = p.r / 10; x.moveTo(0, 3 * s); x.bezierCurveTo(-10 * s, -4 * s, -4 * s, -11 * s, 0, -5 * s); x.bezierCurveTo(4 * s, -11 * s, 10 * s, -4 * s, 0, 3 * s); } else { x.moveTo(0, -p.r); x.quadraticCurveTo(p.r * .9, -p.r * .2, 0, p.r); x.quadraticCurveTo(-p.r * .9, -p.r * .2, 0, -p.r); } x.fill(); };
      (function f(t) {
        x.clearRect(0, 0, W, Hh);
        const el = t - t0, fade = el > 4200 ? Math.max(0, 1 - (el - 4200) / 800) : 1;
        P.forEach(p => { p.vy += .12; p.vx *= .985; p.vy = Math.min(p.vy, 2.6); p.w += p.ws; p.x += p.vx + Math.sin(p.w) * .9; p.y += p.vy; p.a += p.va; x.save(); x.globalAlpha = fade; x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, .6 + .4 * Math.abs(Math.sin(p.w))); x.fillStyle = p.c; petal(p); x.restore(); });
        if (el < 5000) requestAnimationFrame(f); else cv.remove();
      })(t0);
    };
    const A = window.TXA, AC = C.anim || null;
    const start = () => { reveal(); flow(); tlDraw(); if (!AC) petals(); startAuto(); if (A) A.start(); };
    const cover = $("#cover");
    const opener = A && AC && AC.open && A.openers[AC.open];
    if (cover && o.cover && opener) {
      document.body.classList.add("locked");
      let busy = false;
      $("#open").addEventListener("click", () => {
        if (busy) return; busy = true;
        if (au) { au.preload = "auto"; play(); }
        cover.classList.add("dang-mo");
        opener(cover, () => {
          if (AC.burst !== false) petalBurst();
          document.body.classList.remove("locked"); scrollTo(0, 0);
          if (mBtn && au) mBtn.hidden = false;
          start(); cover.classList.add("gone");
          if (LIVE && !reduce && !$("#camOn")) setTimeout(autoScroll, 3000);
        });
      });
      // Màn mở nhiều lớp: chạm bất kỳ đâu trên bìa (phong bì, cánh cửa, bông sen…) cũng mở thiệp
      if (AC.open === "stage" || cover.querySelector(".mc-nut")) { cover.style.cursor = "pointer"; cover.addEventListener("click", e => { if (!e.target.closest("#open")) $("#open").click(); }); }
    } else if (cover && o.cover) {
      document.body.classList.add("locked");
      $("#open").addEventListener("click", () => {
        if (au) { au.preload = "auto"; play(); }
        petalBurst();
        cover.classList.add("go"); document.body.classList.remove("locked"); scrollTo(0, 0);
        if (mBtn && au) mBtn.hidden = false;
        if (window.TPL_OPEN) window.TPL_OPEN(cover);
        start(); setTimeout(() => cover.classList.add("gone"), reduce ? 100 : 1900);
        if (LIVE && !reduce && !$("#camOn")) setTimeout(autoScroll, 3400);
      });
    } else {
      if (cover) cover.remove();
      if (mBtn && au && !THUMB) mBtn.hidden = false;
      start();
    }
  };

  /* ---------- màu nhấn, phông tên, thứ tự phần do khách chọn (d.kieu, d.thuTu). Không chọn thì thiệp giữ nguyên như mẫu ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), sangRgb = c => { const f = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  TX.mauGoc = t => { const m = /^#([0-9a-f]{6})$/i.exec((t.palette || {}).accent || "") || /--accent:\s*#([0-9a-f]{6})\b/i.exec(t.css || ""); return m ? "#" + m[1].toLowerCase() : ""; };
  /* giữ sắc màu khách chọn nhưng chỉnh đậm nhạt cho sáng bằng màu gốc của mẫu, nhờ vậy chữ và nút luôn đọc được như mẫu */
  TX.hopMau = (mau, goc) => {
    if (!/^#[0-9a-f]{6}$/i.test(mau || "")) return goc;
    const [r, g, b] = rgb(mau).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l0 = (M + m) / 2, D = M - m, S = D ? D / (1 - Math.abs(2 * l0 - 1)) : 0, H = !D ? 0 : M === r ? ((g - b) / D + 6) % 6 : M === g ? (b - r) / D + 2 : (r - g) / D + 4;
    const tu = l => { const c = (1 - Math.abs(2 * l - 1)) * S, x = c * (1 - Math.abs(H % 2 - 1)), k = l - c / 2, v = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(H) % 6]; return v.map(z => Math.round(Math.max(0, Math.min(1, z + k)) * 255)); };
    const dich = sangRgb(rgb(goc)); let a = 0, z = 1; for (let i = 0; i < 18; i++) { const l = (a + z) / 2; if (sangRgb(tu(l)) < dich) a = l; else z = l; }
    return "#" + tu(z).map(v => v.toString(16).padStart(2, "0")).join("");
  };
  /* phông tên: chỉ đổi ở những chỗ ghi tên hai người (từ 20px trở lên), chỉnh cỡ để rộng bằng phông cũ nên không tràn khung */
  TX.phongChon = tid => { const P = window.TX_PHONG; return P ? P.ds.filter(x => x.n !== P.mau[tid]) : []; };
  const DOI_TEN = function (T) {
    const kh = s => s.replace(/\s+/g, " ").trim().toLowerCase(), ten = T.ten.filter(Boolean), nho = ten.map(kh);
    const w = document.createTreeWalker(document.body, 4), ds = []; let n;
    while ((n = w.nextNode())) { const s = kh(n.data), p = n.parentElement; if (!s || !p || p.closest("script,style,.tx-bar,.modal")) continue; if (nho.includes(s) || (nho.some(x => s.includes(x)) && nho.reduce((r, x) => r.split(x).join(""), s).replace(/&|và|and|\s|[+·.,|–-]/g, "") === "")) ds.push([n, p]); }
    ds.map(([n, p]) => { const c = getComputedStyle(p); return [n, p, parseFloat(c.fontSize), c.fontFamily.split(",")[0].replace(/["']/g, "").trim(), c.textTransform === "uppercase", c.lineHeight, parseFloat(c.letterSpacing) || 0]; }).forEach(([n, p, z, fam, tt, lh, ls]) => {
      if (z < 20) return;
      let hoa = tt || (n.data === n.data.toUpperCase() && /[A-ZĐ]{2}/.test(n.data));
      const cu = T.rong[fam], w0 = cu ? cu[hoa ? 1 : 0] : 0;
      if (T.tay) { if (hoa) { p.style.textTransform = "none"; n.data = ten.slice().sort((a, b) => b.length - a.length).reduce((s, x) => s.replace(new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), x), n.data); hoa = false; } if (ls > 0) p.style.letterSpacing = "0"; }
      const r = w0 ? Math.max(.62, Math.min(1.45, w0 / T.moi[hoa ? 1 : 0])) : 1;
      let B = p; while (B.parentElement && getComputedStyle(B).display.startsWith("inline")) B = B.parentElement;
      p.style.fontFamily = '"TX Ten",' + (T.tay ? "cursive" : "serif"); p.style.fontSize = (z * r).toFixed(1) + "px"; p.style.lineHeight = lh === "normal" ? (z * 1.25).toFixed(1) + "px" : lh; if (T.tay) p.style.fontStyle = "normal";
      /* phông mới làm tên rớt thêm một dòng thì thu nhỏ dần */
      const vua = () => {
        const f1 = p.style.fontFamily, z1 = p.style.fontSize; p.style.fontFamily = '"' + fam + '",serif'; p.style.fontSize = z + "px"; const h0 = B.offsetHeight; p.style.fontFamily = f1; p.style.fontSize = z1;
        for (let i = 0; i < 12 && h0 && B.offsetHeight > h0 * 1.4; i++) p.style.fontSize = (parseFloat(p.style.fontSize) * .95).toFixed(1) + "px";
      };
      Promise.all(['"TX Ten"', '"' + fam + '"'].map(x => document.fonts.load("20px " + x, n.data))).then(vua, vua);
    });
  };
  const kieuDo = (t, tid, d) => {
    const K = d.kieu || {}, goc = K.mau && TX.mauGoc(t), moi = goc && TX.hopMau(K.mau, goc), P = window.TX_PHONG, f = K.chu && P && P.ds.find(x => x.k === K.chu); let css = "", js = "";
    if (f) {
      const VN = "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB";
      css = (f.tay ? [400] : [400, 700]).map(w => [["vietnamese", VN], ["latin", "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2122"]].map(([s, u]) => `@font-face{font-family:"TX Ten";src:url(assets/phong/${f.k}-${s}-${w}.woff2) format("woff2");font-weight:${f.tay ? "100 900" : w === 400 ? "100 550" : "551 900"};font-display:swap;unicode-range:${u}}`).join("")).join("");
      js = `(${DOI_TEN.toString()})(${JSON.stringify({ ten: [d.groom.full, d.bride.full, d.groom.short, d.bride.short], rong: P.rong, moi: P.rong[f.n], tay: f.tay }).replace(/</g, "\\u003c")});`;
    }
    return { css, js, sua: h => moi && moi !== goc ? String(h).replace(new RegExp(goc + "\\b", "gi"), moi) : String(h) };
  };
  /* các phần đổi chỗ được; phần đầu và lời cảm ơn đứng yên. Mẫu kể theo mạch riêng (canvas) không đổi được */
  TX.PHAN = { couple: "Ảnh đôi", story: "Câu chuyện tình yêu", party: "Save the date", venue: "Các buổi tiệc", album: "Thư viện ảnh", timeline: "Lịch trình ngày cưới", dress: "Dress code", rsvp: "Xác nhận tham dự", wishes: "Sổ lưu bút", gift: "Hộp mừng cưới" };
  TX.thuTu = (t, chon) => {
    const o = t.order || [], cu = o.filter(k => TX.PHAN[k]); if (cu.length < 4) return o;
    const moi = [...new Set((Array.isArray(chon) ? chon : []).filter(k => cu.includes(k)))];
    if (!moi.length) return o;
    /* phần chưa có trong danh sách khách xếp (mẫu khác, bản cũ) chen vào sau phần đứng trước nó trong mẫu */
    cu.forEach((k, i) => { if (!moi.includes(k)) { const tr = cu.slice(0, i).reverse().find(x => moi.includes(x)); moi.splice(tr ? moi.indexOf(tr) + 1 : 0, 0, k); } });
    let n = 0; return o.map(k => TX.PHAN[k] ? moi[n++] : k);
  };

  /* màn mở hiện trước: ảnh của bìa tải ưu tiên, ảnh bên dưới nhường đường truyền */
  const uuTien = (h, muc) => String(h).replace(/<img (?![^>]*fetchpriority)/g, `<img fetchpriority="${muc}" `);
  TX.doc = function (tid, data, opts = {}) {
    const t = TX.map[tid] || TX.map[(TX.list[0] || {}).id];
    if (!t) throw new Error("Chưa tải mẫu " + tid + ", hãy gọi TX.load trước");
    const d = TX.norm(data);
    if (data) d.banks = d.banks.filter(b => !TX.laMau(b));
    /* sau ngày cưới, chủ thiệp bật lời cảm ơn: khách thấy lời cảm ơn trước rồi mới tới thiệp, và không còn hỏi tham dự */
    const camOn = !!(data && d.camOn.bat && opts.mode !== "thumb" && (opts.mode === "live" || opts.camOn));
    if (data && d.camOn.bat) d.show = Object.assign({}, d.show, { rsvp: false }); if (!camOn) delete d.camOn;
    /* ảnh mẫu chỉ dùng cho bản xem thử của mẫu (chưa có dữ liệu thật), không bao giờ chen vào thiệp của khách */
    const o = Object.assign({ mode: "preview", cover: false, guest: "", wishes: [], demoPhotos: (!data && ((TX.map[tid] || {}).demo || (window.APP && APP.DEMO_PHOTOS))) || [] }, opts);
    if (!d.photos.cover && o.demoPhotos.length) d.photos = Object.assign({}, d.photos, { cover: o.demoPhotos[0] });
    const guestLine = o.guest ? `<p class="guest">${e(d.invite || "Thân mời")} <b>${e(o.guest)}</b></p>` : "";
    const ctx = { e, H, d, o, guestLine, sec, A: window.TXL };
    o.tid = tid; o.gallery = t.anim && t.anim.gallery; o.giftEnv = t.anim && t.anim.giftEnv;
    const S = d.show;
    if (t.order) {
      /* mẫu tự khai báo thứ tự section; section riêng của mẫu ghi đè section chung */
      const WHEN = {
        hero: () => true, note: () => S.note && d.coverNote, info: () => true, couple: () => S.couple,
        story: () => S.story && d.story.some(x => x.title || x.text), album: () => S.album, party: () => S.sd, venue: () => S.events,
        timeline: () => S.timeline && d.timeline.some(r => r[0] || r[1]), dress: () => S.dress && (d.dress || []).length,
        rsvp: () => S.rsvp && d.rsvp.mode === "inline", wishes: () => S.wishes, gift: () => S.gift && d.banks.some(b => b.num), thanks: () => S.thanks
      };
      const run = k => { const f = (t.sections && t.sections[k]) || (k === "hero" ? t.hero : sec[k]); if (!f || (WHEN[k] && !WHEN[k]())) return ""; return f.length > 1 ? f(d, o) : f(k === "hero" || (t.sections && t.sections[k]) ? ctx : d); };
      var body = TX.thuTu(t, d.thuTu).map(k => { try { return run(k); } catch (er) { console.error("section " + k, er); return ""; } }).join("\n");
    } else var body = [
      t.hero(ctx),
      S.note && d.coverNote ? sec.note(d) : "",
      sec.info(d, o),
      S.couple ? sec.couple(d, o) : "",
      S.story && d.story.some(x => x.title || x.text) ? sec.story(d) : "",
      S.album ? sec.album(d, o) : "",
      S.sd ? sec.party(d, o) : "",
      S.events ? sec.venue(d, o) : "",
      S.timeline && d.timeline.some(r => r[0] || r[1]) ? sec.timeline(d) : "",
      S.dress && (d.dress || []).length ? sec.dress(d) : "",
      S.rsvp && d.rsvp.mode === "inline" ? sec.rsvp(d) : "",
      S.wishes ? sec.wishes(d) : "",
      S.gift && d.banks.some(b => b.num) ? sec.gift(d, o) : "",
      S.thanks ? sec.thanks(d) : ""
    ].join("\n");
    const [a, b] = H.names(d), KD = kieuDo(t, tid, d);
    const C = JSON.stringify({ data: d, anim: t.anim || null, opts: { mode: o.mode, cover: o.cover, guest: o.guest, wishes: o.wishes, ve: o.ve } }).replace(/</g, "\\u003c");
    return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Thiệp cưới ${e(a.short)} & ${e(b.short)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fonts}&display=swap">
<style>${KD.css}${KD.sua(`${BASE_CSS}\n${t.palette ? ":root{" + Object.entries(t.palette).map(([k, v]) => `--${k}:${v}`).join(";") + "}" : ""}\n${t.anim && window.TXA_SRC ? TXA_SRC.css : ""}\n${t.css}`)}</style></head>
<body class="${o.mode === "thumb" ? "thumb" : ""}${d.sd.countdown === false ? " nocd" : ""}">
${t.cover ? KD.sua(uuTien(t.cover(ctx), "high")) : ""}
${t.anim ? "" : `<canvas id="petals" aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30"></canvas>`}
<main class="page">${KD.sua(o.cover && t.cover ? uuTien(body, "low") : body)}</main>
${camOn ? KD.sua(sec.camOn(d, o)) : ""}
${o.mode === "thumb" ? "" : KD.sua(modals(d))}
${o.mode === "thumb" || t.ownBar ? "" : quickBar(d)}
${d.music && o.mode !== "thumb" && !o.silent ? `<button class="music" id="music" type="button" aria-label="Bật nhạc nền" aria-pressed="false" hidden><span class="disc"></span><span class="eq"><i></i><i></i><i></i><i></i></span></button><audio id="bgm" src="${e(d.music)}" preload="none" loop></audio>` : ""}
${o.expired ? `<div class="expired"><p>Thiệp này đang tạm khoá vì đã hết thời gian dùng thử.<br>Vui lòng liên hệ cô dâu chú rể.</p></div>` : ""}
<script>addEventListener("error",function(e){try{if(e.message&&!/ResizeObserver loop/.test(e.message)&&!/^https?:/.test(e.filename.replace(parent.location.href.split(/[?#]/)[0],"")))parent.BaoLoi(e.message.replace(/^Uncaught /,""),"thiệp mẫu "+${JSON.stringify(tid)}+", dòng "+e.lineno)}catch(x){}})</script>
<script>${KD.js}window.CARD=${C};${t.anim && window.TXA_SRC ? "\n(" + TXA_SRC.js + ")();" : ""}${t.script || ""}\n(${RUNTIME.toString()})();</script>
</body></html>`;
  };
  /* ngữ cảnh hiển thị (dùng cho trình thiết kế canvas: dựng lại từng layer mà không dựng cả thiệp) */
  TX.ctx = function (data, opts = {}) {
    const d = TX.norm(data);
    const o = Object.assign({ mode: "preview", cover: false, guest: "", wishes: [], demoPhotos: (!data && (opts.demo || (window.APP && APP.DEMO_PHOTOS))) || [] }, opts);
    if (!d.photos.cover && o.demoPhotos.length) d.photos = Object.assign({}, d.photos, { cover: o.demoPhotos[0] });
    const guestLine = o.guest ? `<p class="guest">${e(d.invite || "Thân mời")} <b>${e(o.guest)}</b></p>` : "";
    return { e, H, d, o, guestLine, sec, A: window.TXL };
  };
  /* thanh thao tác nhanh dùng chung: Lời chúc · Quà mừng · Tham dự · Chia sẻ + nút phát/dừng tự cuộn (mẫu tự làm thanh riêng thì đặt t.ownBar) */
  const QI = {
    wish: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="13" rx="1.5"/><path d="M3 12h18M12 8v13M12 8S10.5 3 8 3.5 7 8 12 8zM12 8s1.5-5 4-4.5S17 8 12 8z"/></svg>',
    rsvp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>'
  };
  const quickBar = d => `<nav class="tx-bar" aria-label="Thao tác nhanh">
${d.show.wishes ? `<button type="button" data-open="wishM">${QI.wish}Lời chúc</button>` : ""}
${d.show.gift && d.banks.some(x => x.num) ? `<button type="button" data-open="giftM">${QI.gift}Quà mừng</button>` : ""}
${d.show.rsvp ? (d.rsvp.mode === "inline" ? `<a href="#rsvpSec">${QI.rsvp}Tham dự</a>` : `<button type="button" data-open="rsvp">${QI.rsvp}Tham dự</button>`) : ""}
<button type="button" data-share>${QI.share}Chia sẻ</button></nav>
<button class="tx-play" type="button" data-txs data-play aria-label="Tự cuộn thiệp" aria-pressed="false"><svg class="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><svg class="i-pause" viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg></button>
<div class="tx-toast" role="status"></div>`;
  TX.H = H;
  window.TX = TX;
})();
