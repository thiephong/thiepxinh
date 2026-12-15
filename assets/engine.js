/* ============================================================
   BỘ MÁY THIỆP
   - TX.add(mẫu)  : đăng ký một mẫu thiệp (xem templates/*.js)
   - TX.doc(id, data, opts) : tạo trang HTML hoàn chỉnh để đặt vào iframe
   opts.mode: "live" (khách xem) | "preview" (trình chỉnh sửa) | "thumb" (ảnh thu nhỏ)
   ============================================================ */
(function () {
  const e = s => U.esc(s);
  const TX = { list: [], map: {} };
  TX.add = t => { TX.list.push(t); TX.map[t.id] = t; };

  TX.sample = () => ({
    title: "Save the date",
    groom: { full: "Nguyễn Minh Quân", short: "Minh Quân", role: "Trưởng nam", father: "Ông Nguyễn Văn Hải", mother: "Bà Trần Thị Lan", addr: "Phường Hoàn Kiếm, Hà Nội" },
    bride: { full: "Lê Thu Trang", short: "Thu Trang", role: "Thứ nữ", father: "Ông Lê Quốc Bảo", mother: "Bà Phạm Thị Hoa", addr: "Phường Cầu Giấy, Hà Nội" },
    brideFirst: false,
    intro: "Trân trọng báo tin lễ thành hôn của con chúng tôi",
    ceremony: { date: "2027-01-16", time: "09:00", place: "Tư gia nhà trai" },
    party: { date: "2027-01-16", welcome: "17:30", time: "18:00", venue: "Trung tâm tiệc cưới Hoa Sen", address: "88 Láng, Đống Đa, Hà Nội", map: "" },
    photos: { cover: "", album: ["", "", "", "", ""] },
    music: "",
    timeline: [["17:30", "Đón khách"], ["18:00", "Khai tiệc"], ["18:30", "Nghi thức cưới"], ["19:00", "Cắt bánh & nâng ly"], ["20:30", "Kết thúc tiệc"]],
    dress: ["#6b1420", "#c59a55", "#efe2d0", "#3a1d1a"], dressNote: "Rất vui nếu quý khách chọn trang phục theo các tông màu trên.",
    banks: [{ who: "Chú rể", name: "Nguyễn Minh Quân", bank: "Vietcombank", num: "0123456789", qr: "" }, { who: "Cô dâu", name: "Lê Thu Trang", bank: "Techcombank", num: "19034567891", qr: "" }],
    show: { album: true, timeline: true, dress: true, wishes: true, gift: true, rsvp: true },
    thanks: "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!",
    sampleWishes: [["Hải Yến", "Chúc hai bạn trăm năm hạnh phúc, sớm có tin vui!"], ["Đức Anh", "Mừng cho cặp đôi, nhớ giữ mãi nụ cười của ngày hôm nay nhé."], ["Ngọc Mai", "Đẹp đôi quá! Chúc gia đình nhỏ luôn ấm áp."], ["Tuấn Kiệt", "Cuối cùng cũng đến ngày vui, chúc mừng hai bạn!"]]
  });

  /* ---------- các khối dùng chung ---------- */
  const H = {};
  H.heart = (c = "") => `<svg class="${c}" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21S1 14.2 1 7.2A5.6 5.6 0 0 1 12 4.6 5.6 5.6 0 0 1 23 7.2C23 14.2 12 21 12 21z" fill="currentColor"/></svg>`;
  H.ph = (src, label, cls = "") => src ? `<div class="ph ${cls}"><img src="${e(src)}" alt="${e(label)}" loading="lazy"></div>` : `<div class="ph ${cls}" data-ph="${e(label)}"></div>`;
  H.names = d => d.brideFirst ? [d.bride, d.groom] : [d.groom, d.bride];
  H.dateBox = date => { const p = U.parts(date); return `<div class="datebox"><span class="s">${e(p.dow)}</span><span class="d">${p.d}</span><span class="s">Tháng ${p.m}</span></div><p class="yr">${p.y}</p><p class="lunar">${e(U.lunarText(date))}</p>`; };

  const hasP2 = d => !!(d.party2 && d.party2.on !== false && d.party2.venue);
  const sec = {};
  sec.info = d => {
    const [a, b] = H.names(d);
    const fam = p => `<div><small>${p === d.groom ? "Nhà trai" : "Nhà gái"}</small><b>${e(p.father)}</b><b>${e(p.mother)}</b><em>${e(p.addr)}</em></div>`;
    return `<section class="sec s-info"><div class="block rv">
      <h2>Thông tin lễ cưới</h2>
      <div class="fam">${fam(a)}<span class="bar"></span>${fam(b)}</div>
      <p class="ann">${e(d.intro)}</p>
      <p class="who">${e(a.full)}</p><p class="role">${e(a.role)}</p>
      <p class="and">&amp;</p>
      <p class="who">${e(b.full)}</p><p class="role">${e(b.role)}</p>
      <p class="ann">Lễ thành hôn được cử hành tại ${e(d.ceremony.place)}<br>vào lúc ${e(d.ceremony.time)}</p>
      ${H.dateBox(d.ceremony.date)}
      <span class="decor dB"></span>
    </div></section>`;
  };
  sec.album = (d, o) => {
    const pics = d.photos.album.length ? d.photos.album : ["", "", ""];
    const src = (p, i) => p || (o.demoPhotos[i % (o.demoPhotos.length || 1)] || "");
    return `<section class="sec s-album"><h2 class="rv">Album ảnh</h2>
      <div class="track rv" id="track" tabindex="0" aria-label="Album ảnh, vuốt ngang để xem">${pics.map((p, i) => `<div class="slide">${H.ph(src(p, i + 1), "Ảnh " + (i + 1))}</div>`).join("")}</div>
      <div class="dots" id="dots">${pics.map((_, i) => `<button type="button" aria-label="Ảnh ${i + 1}"></button>`).join("")}</div>
      <div class="nav"><button type="button" id="prev" aria-label="Ảnh trước">‹</button><button type="button" id="next" aria-label="Ảnh sau">›</button></div></section>`;
  };
  sec.party = d => {
    const p = d.party;
    return `<section class="sec s-party"><div class="block rv">
      <h2>Thông tin tiệc cưới</h2>
      <p class="ann">Tiệc cưới diễn ra vào lúc ${e(p.time)}</p>
      ${H.dateBox(p.date)}
      ${hasP2(d) ? `<div class="split"><div><small>${e(p.label || "Tiệc nhà trai")}</small><b>${e(p.time)}</b></div><div><small>${e(d.party2.label || "Tiệc nhà gái")}</small><b>${e(d.party2.time || p.time)}</b></div></div>` : `<div class="split"><div><small>Đón khách</small><b>${e(p.welcome)}</b></div><div><small>Khai tiệc</small><b>${e(p.time)}</b></div></div>`}
      <div class="cal"><p>Tháng ${U.parts(p.date).mn} / ${U.parts(p.date).y}</p><div class="grid" id="grid"></div></div>
      <div class="btns"><a class="btn line" id="gcal" target="_blank" rel="noopener">Thêm vào lịch</a>${d.show.rsvp ? `<button class="btn solid" type="button" data-open="rsvp">Xác nhận tham dự</button>` : ""}</div>
    </div></section>`;
  };
  const MAP = `<div class="map rv" aria-hidden="true"><svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice"><rect width="300" height="200" class="m0"/><path d="M0 150C60 130 90 170 160 150S260 110 300 120V200H0z" class="m1"/><path d="M210 0C200 40 230 70 300 80V0z" class="m2"/><g class="m3" stroke-width="9" fill="none" stroke-linecap="round"><path d="M-10 70H310"/><path d="M120 -10V210"/><path d="M0 190L300 30"/></g><g class="m3" stroke-width="4" fill="none"><path d="M-10 120H310"/><path d="M220 -10V210"/><path d="M40 -10V210"/></g><g class="m4"><rect x="52" y="82" width="56" height="28" rx="3"/><rect x="132" y="82" width="38" height="28" rx="3"/><rect x="232" y="128" width="52" height="40" rx="3"/><rect x="52" y="10" width="56" height="48" rx="3"/></g></svg><svg class="pin" viewBox="0 0 24 32"><path d="M12 31S2 19 2 11a10 10 0 0 1 20 0c0 8-10 20-10 20z" fill="currentColor"/></svg></div>`;
  const mapHref = p => /^https:\/\//.test(p.map || "") ? p.map : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([p.venue, p.address].filter(Boolean).join(", "));
  /* bản đồ thật: có toạ độ thì nhúng Google Maps theo toạ độ; thiệp thật (live) không có toạ độ thì tìm theo địa chỉ;
     bản xem thử không có toạ độ thì dùng hình minh hoạ */
  const embedSrc = (p, o) => p.lat && p.lng ? `https://maps.google.com/maps?q=${+p.lat},${+p.lng}&z=16&hl=vi&output=embed`
    : (o.mode === "live" && p.embed !== false ? "https://maps.google.com/maps?q=" + encodeURIComponent([p.venue, p.address].filter(Boolean).join(", ")) + "&z=15&hl=vi&output=embed" : "");
  sec.venue = (d, o) => {
    const places = [d.party, hasP2(d) ? d.party2 : null].filter(p => p && p.venue);
    const two = places.length > 1, solo = p => p !== d.party && p.sameMap, srcs = places.map(p => solo(p) ? "" : embedSrc(p, o)), anyMap = srcs.some(Boolean);
    return `<section class="sec s-venue"><h2 class="rv">${two ? "Địa điểm tổ chức" : "Tiệc cưới tổ chức tại"}</h2>${anyMap ? "" : MAP}
    ${places.map((p, i) => `<div class="place rv">${two ? `<p class="plabel">${e(p.label || "")}${p.time ? " · " + e(p.time) : ""}</p>` : ""}<p class="venue">${e(p.venue)}</p><p class="addr">${e(p.address)}</p>${srcs[i] ? `<div class="gmap"><iframe src="${e(srcs[i])}" title="Bản đồ ${e(p.venue)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : ""}${solo(p) ? "" : `<div class="btns"><a class="btn solid" href="${e(mapHref(p))}" target="_blank" rel="noopener">Chỉ đường</a></div>`}</div>`).join("")}</section>`;
  };
  sec.dress = d => `<section class="sec s-dress"><h2 class="rv">Dress code</h2><div class="sw rv">${d.dress.map(c => `<span style="background:${/^#[0-9a-f]{3,8}$/i.test(c) ? c : "#ccc"}"></span>`).join("")}</div><p class="t rv">${e(d.dressNote)}</p></section>`;
  sec.timeline = d => `<section class="sec s-tl"><h2 class="rv">Lịch trình ngày cưới</h2><div class="tl" id="tl"><span class="fill" id="tlFill"></span><ul>${d.timeline.filter(r => r[0] || r[1]).map(([t, x]) => `<li class="rv"><b>${e(t)}</b><i class="dot"></i><span>${e(x)}</span></li>`).join("")}</ul></div></section>`;
  sec.wishes = () => `<section class="sec s-book"><h2 class="rv">Sổ lưu bút</h2><div class="wish-list rv"><div class="wish-roll" id="roll"></div></div><div class="btns rv"><button class="btn solid" type="button" data-open="wishM">Gửi lời chúc</button></div></section>`;
  sec.gift = () => `<section class="sec s-gift"><h2 class="rv">Hộp quà mừng</h2>
    <button class="box rv" type="button" id="giftBtn" aria-label="Mở hộp quà mừng"><span class="shadow"></span><span class="base"></span><span class="rib"></span><span class="lidgrp"><span class="lid"></span><svg class="bow" viewBox="0 0 70 34"><path d="M35 26C24 8 6 4 4 14s16 14 31 12zM35 26C46 8 64 4 66 14S50 28 35 26z"/><circle cx="35" cy="26" r="6"/></svg></span><i class="spark" style="left:-6px;top:40px"></i><i class="spark" style="right:-4px;top:70px;animation-delay:1s"></i></button>
    <p class="hint">Nhấn để mở</p></section>`;
  sec.thanks = d => { const [a, b] = H.names(d); return `<footer class="thanks"><p class="rv">${e(d.thanks)}</p><p class="sig rv">${e(a.short)} &amp; ${e(b.short)}</p></footer>`; };

  const modals = d => `
  <div class="modal" id="rsvp" role="dialog" aria-modal="true" aria-label="Xác nhận tham dự"><div class="sheet">
    <form id="rsvpF"><h3>Xác nhận tham dự</h3>
      <label>Tên của bạn<input name="name" required maxlength="60" autocomplete="name"></label>
      <label>Bạn sẽ đến chứ?</label>
      <div class="seg"><label><input type="radio" name="attend" value="Có" checked><span>Chắc chắn sẽ đến</span></label><label><input type="radio" name="attend" value="Không"><span>Rất tiếc, không đến được</span></label></div>
      <label>Số người<select name="count"><option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option></select></label>
      <label>Bạn là khách của<select name="side"><option>Nhà trai</option><option>Nhà gái</option></select></label>
      <div class="row"><button class="btn line" type="button" data-close>Để sau</button><button class="btn solid" type="submit">Gửi xác nhận</button></div>
    </form>
    <div class="ok" hidden>${H.heart()}<h3>Cảm ơn bạn!</h3><p id="rsvpMsg"></p><div class="row"><button class="btn solid" type="button" data-close>Đóng</button></div></div>
  </div></div>
  <div class="modal" id="wishM" role="dialog" aria-modal="true" aria-label="Gửi lời chúc"><div class="sheet">
    <form id="wishF"><h3>Gửi lời chúc</h3>
      <label>Tên của bạn<input name="name" required maxlength="40" autocomplete="name"></label>
      <label>Lời chúc<textarea name="msg" rows="4" required maxlength="300"></textarea></label>
      <div class="row"><button class="btn line" type="button" data-close>Huỷ</button><button class="btn solid" type="submit">Gửi lời chúc</button></div>
    </form></div></div>
  <div class="modal" id="giftM" role="dialog" aria-modal="true" aria-label="Gửi quà mừng"><div class="sheet"><h3>Gửi quà mừng</h3>
    <div class="banks">${d.banks.filter(b => b.num).map(b => `<div class="bank">${b.qr ? `<img src="${e(b.qr)}" alt="Mã QR ${e(b.name)}">` : `<span class="noqr">${e(b.bank)}</span>`}<div><small>${e(b.who)}</small><b>${e(b.name)}</b><div>${e(b.bank)}</div><div class="num">${e(b.num)}</div><button class="copy" type="button" data-num="${e(String(b.num).replace(/\s/g, ""))}">Sao chép số tài khoản</button></div></div>`).join("")}</div>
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
.rv{transition:opacity .9s ease,transform .9s cubic-bezier(.2,.7,.2,1);transition-delay:var(--d,0ms)}
.rv.pre{opacity:0;transform:translateY(28px)}
.guest{font:italic 500 18px var(--serif);color:var(--soft);margin-top:10px}
.guest b{font-style:normal;color:var(--accent)}
.ph{position:relative;width:100%;height:100%;overflow:hidden;background:radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.55),transparent 55%),linear-gradient(165deg,var(--ph1),var(--ph2));display:grid;place-items:end center}
.ph[data-ph]::before{content:"";position:absolute;inset:8% 12% 0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 260'%3E%3Cg fill='none' stroke='%23ffffff' stroke-opacity='.75' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='82' cy='62' r='15'/%3E%3Cpath d='M70 92c-14 8-18 40-20 80M96 92c10 10 12 40 10 80M58 172h52M68 98l14 26 14-26M82 124v48'/%3E%3Ccircle cx='124' cy='70' r='14'/%3E%3Cpath d='M112 56c-6 10-4 30 6 36M136 56c6 12 4 30-4 36M114 96c-6 30-30 90-40 150h120c-10-60-34-120-40-150M110 100c-10 6-16 18-20 30M138 100c8 8 10 20 10 30'/%3E%3Cpath d='M94 132c8-4 14-6 20-4'/%3E%3C/g%3E%3C/svg%3E") center bottom/contain no-repeat}
.ph[data-ph]::after{content:attr(data-ph);position:relative;margin-bottom:8%;font:italic 500 13px var(--serif);letter-spacing:.06em;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.25);opacity:.9}
.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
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
.grid .wd{position:relative;color:var(--accent-ink);font-weight:600}
.grid .wd svg{position:absolute;width:34px;height:32px;color:var(--accent);animation:pulse 1.6s ease-in-out infinite}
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
.map svg.pin{position:absolute;left:58%;top:42%;width:34px;height:44px;margin:-44px 0 0 -17px;color:var(--accent);animation:drop 1.8s ease-in-out infinite}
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
.tl .fill{position:absolute;left:66px;top:6px;width:2px;height:0;background:var(--accent)}
.tl ul{margin:0;padding:0}
.tl li{display:grid;grid-template-columns:54px 24px minmax(0,1fr);align-items:center;padding:12px 0;list-style:none}
.tl b{font:700 18px var(--serif);color:var(--accent);text-align:right;padding-right:6px}
.tl .dot{width:14px;height:14px;margin-left:6px;border-radius:50%;background:var(--bg);border:2px solid var(--accent);position:relative;z-index:1}
.tl span{padding-left:12px;font-size:15.5px}
.s-book{background:var(--block);color:var(--block-ink)}
.s-book>h2{color:var(--hl)}
.s-book .btn.solid{background:var(--block-ink);color:var(--block);border-color:var(--block-ink)}
.wish-list{height:300px;overflow:hidden;margin-top:22px;-webkit-mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent)}
.wish-roll{display:flex;flex-direction:column;gap:10px;animation:roll var(--rollT,40s) linear infinite}
.wish-list:hover .wish-roll{animation-play-state:paused}
.wish{background:rgba(255,255,255,.08);border:1px solid var(--line);border-radius:10px;padding:12px 14px;text-align:left}
.wish b{color:var(--hl);font:700 16px var(--serif)}
.wish p{font-size:14.5px;opacity:.92;margin-top:2px}
.s-gift{padding-bottom:40px}
.box{position:relative;display:block;width:150px;height:170px;margin:30px auto 0;border:0;background:none;padding:0;animation:bob 2.6s ease-in-out infinite}
.box .base{position:absolute;left:12px;right:12px;bottom:14px;height:96px;background:var(--box,var(--accent));border-radius:4px;box-shadow:inset 0 -18px 30px rgba(0,0,0,.18)}
.box .lid{position:absolute;left:4px;right:4px;top:46px;height:30px;background:var(--box,var(--accent));filter:brightness(1.12);border-radius:4px}
.box .rib{position:absolute;left:50%;width:20px;margin-left:-10px;top:46px;bottom:14px;background:linear-gradient(90deg,#b8894a,#f1d9a4,#b8894a)}
.box .bow{position:absolute;left:50%;top:18px;width:70px;height:34px;margin-left:-35px;fill:#d9b06c;stroke:#9c7434}
.box .shadow{position:absolute;left:30px;right:30px;bottom:0;height:10px;border-radius:50%;background:rgba(0,0,0,.18);animation:shad 2.6s ease-in-out infinite}
.box .lidgrp{position:absolute;inset:0;transition:transform .6s cubic-bezier(.3,1.6,.5,1)}
.box.opened .lidgrp{transform:translateY(-36px) rotate(-14deg)}
.hint{margin-top:10px;font:italic 500 17px var(--serif);color:var(--soft);animation:hintP 2s ease-in-out infinite}
.spark{position:absolute;width:10px;height:10px;background:var(--gold2);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:twinkle 2.6s ease-in-out infinite;pointer-events:none}
.thanks{padding:30px 24px 100px;text-align:center}
.thanks p{font:italic 500 19px/1.5 var(--serif);color:var(--soft);max-width:30ch;margin:0 auto}
.thanks .sig{font:400 46px/1.2 var(--script);color:var(--accent);margin-top:12px;max-width:none}
.confetti{position:fixed;width:10px;height:14px;z-index:90;pointer-events:none;animation:conf 1.6s cubic-bezier(.15,.6,.4,1) forwards}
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
.lb .x{top:16px;right:16px}.lb .pv{left:10px;top:50%}.lb .nx{right:10px;top:50%}
.slide img{cursor:zoom-in}
.expired{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:rgba(0,0,0,.75);color:#fff;text-align:center;padding:30px;font:18px/1.6 var(--sans)}
@keyframes pulse{50%{transform:scale(1.08)}}
@keyframes drop{50%{transform:translateY(-8px)}}
@keyframes roll{to{transform:translateY(-50%)}}
@keyframes bob{50%{transform:translateY(-8px)}}
@keyframes shad{50%{transform:scaleX(.8);opacity:.6}}
@keyframes hintP{50%{opacity:.45}}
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
    const send = (type, payload) => parent.postMessage({ tx: 1, type, payload }, "*");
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
      $("#gcal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Đám cưới " + names.join(" & ")) + "&dates=" + f(T) + "/" + f(end) + "&location=" + encodeURIComponent(d.party.venue + ", " + d.party.address);
    }

    /* đếm ngược */
    if ($("#cdD")) {
      const pad = n => String(n).padStart(2, "0");
      const tick = () => { const s = Math.max(0, Math.floor((T - Date.now()) / 1000)); $("#cdD").textContent = Math.floor(s / 86400); $("#cdH").textContent = pad(Math.floor(s % 86400 / 3600)); $("#cdM").textContent = pad(Math.floor(s % 3600 / 60)); $("#cdS").textContent = pad(s % 60); };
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
      /* xem ảnh toàn màn hình */
      const imgs = slides.map(s => s.querySelector("img")).filter(Boolean);
      if (imgs.length) {
        const lb = document.createElement("div"); lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Xem ảnh");
        lb.innerHTML = `<img alt=""><button class="x" type="button" aria-label="Đóng">×</button><button class="pv" type="button" aria-label="Ảnh trước">‹</button><button class="nx" type="button" aria-label="Ảnh sau">›</button>`;
        document.body.appendChild(lb);
        let li = 0;
        const show = i => { li = (i + imgs.length) % imgs.length; lb.querySelector("img").src = imgs[li].src; };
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
    $$("[data-open]").forEach(b => b.addEventListener("click", () => openM(b.dataset.open)));
    $$(".modal").forEach(m => m.addEventListener("click", ev => { if (ev.target === m || ev.target.closest("[data-close]")) closeM(m); }));
    addEventListener("keydown", ev => { if (ev.key === "Escape") { const m = $(".modal.show"); if (m) closeM(m); } });
    const rf = $("#rsvpF");
    if (rf) {
      if (o.guest) rf.name.value = o.guest;
      rf.addEventListener("submit", ev => {
        ev.preventDefault(); const f = Object.fromEntries(new FormData(rf));
        $("#rsvpMsg").textContent = f.attend === "Có" ? `Hẹn gặp ${f.name} trong ngày vui nhé.` : `Cảm ơn ${f.name} đã báo, gia đình rất tiếc vì không gặp được bạn.`;
        send("rsvp", f); rf.hidden = true; $("#rsvp .ok").hidden = false;
      });
    }
    const wf = $("#wishF");
    if (wf) {
      if (o.guest) wf.name.value = o.guest;
      wf.addEventListener("submit", ev => {
        ev.preventDefault(); const f = Object.fromEntries(new FormData(wf));
        f.name = f.name.trim(); f.msg = f.msg.trim(); if (!f.name || !f.msg) return;
        wishes.unshift([f.name, f.msg]); drawW(); send("wish", f); wf.msg.value = ""; closeM($("#wishM"));
      });
    }

    /* hộp quà */
    const confetti = (x, y, n) => {
      if (reduce) return;
      const cols = getComputedStyle(document.body).getPropertyValue("--confetti").split(/,(?![^(]*\))/).map(s => s.trim()).filter(Boolean);
      for (let i = 0; i < n; i++) {
        const c = document.createElement("i"); c.className = "confetti";
        const a = Math.random() * Math.PI * 2, dd = 90 + Math.random() * 160;
        c.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]};--x:${Math.cos(a) * dd}px;--y:${Math.sin(a) * dd - 60}px;--r:${Math.random() * 720}deg;border-radius:${i % 3 ? 2 : 50}%`;
        document.body.appendChild(c); setTimeout(() => c.remove(), 1700);
      }
    };
    const gb = $("#giftBtn");
    if (gb) gb.addEventListener("click", () => { const r = gb.getBoundingClientRect(); gb.classList.add("opened"); confetti(r.left + r.width / 2, r.top + r.height / 3, 40); setTimeout(() => { openM("giftM"); gb.classList.remove("opened"); }, reduce ? 0 : 700); });
    const banks = $(".banks");
    if (banks) banks.addEventListener("click", ev => { const b = ev.target.closest(".copy"); if (!b) return; navigator.clipboard.writeText(b.dataset.num).then(() => { b.textContent = "Đã sao chép"; }, () => { b.textContent = b.dataset.num; }); });

    /* hiện dần */
    const io = "IntersectionObserver" in window && !reduce ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.remove("pre"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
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

    /* tự cuộn */
    const autoScroll = () => {
      if (reduce) return; let stop = false, lt = null, acc = 0;
      ["wheel", "touchstart", "pointerdown", "keydown"].forEach(ev => addEventListener(ev, () => { stop = true; }, { passive: true, once: true }));
      const step = t => { if (stop) return; if (lt !== null) { acc += 40 * (t - lt) / 1000; const px = Math.floor(acc); if (px) { scrollBy(0, px); acc -= px; } } lt = t; if (scrollY < document.documentElement.scrollHeight - innerHeight - 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };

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
    const start = () => { reveal(); flow(); tlDraw(); petals(); startAuto(); };
    const cover = $("#cover");
    if (cover && o.cover) {
      document.body.classList.add("locked");
      $("#open").addEventListener("click", () => {
        if (au) { au.preload = "auto"; play(); }
        petalBurst();
        cover.classList.add("go"); document.body.classList.remove("locked"); scrollTo(0, 0);
        if (mBtn && au) mBtn.hidden = false;
        if (window.TPL_OPEN) window.TPL_OPEN(cover);
        start(); setTimeout(() => cover.classList.add("gone"), reduce ? 100 : 1900);
        if (LIVE && !reduce) setTimeout(autoScroll, 3400);
      });
    } else {
      if (cover) cover.remove();
      if (mBtn && au && !THUMB) mBtn.hidden = false;
      start();
    }
  };

  TX.doc = function (tid, data, opts = {}) {
    const t = TX.map[tid] || TX.list[0];
    const d = Object.assign(TX.sample(), data || {});
    d.show = Object.assign(TX.sample().show, d.show || {});
    /* ảnh mẫu chỉ dùng cho bản xem thử của mẫu (chưa có dữ liệu thật), không bao giờ chen vào thiệp của khách */
    const o = Object.assign({ mode: "preview", cover: false, guest: "", wishes: [], demoPhotos: (!data && window.APP && APP.DEMO_PHOTOS) || [] }, opts);
    if (!d.photos.cover && o.demoPhotos.length) d.photos = Object.assign({}, d.photos, { cover: o.demoPhotos[0] });
    if (o.demoPhotos.length && !d.photos.album.some(Boolean)) d.photos = Object.assign({}, d.photos, { album: o.demoPhotos.slice(1, 9) });
    const guestLine = o.guest ? `<p class="guest">Thân mời <b>${e(o.guest)}</b></p>` : "";
    const ctx = { e, H, d, o, guestLine };
    const body = [
      t.hero(ctx),
      sec.info(d, o),
      d.show.album ? sec.album(d, o) : "",
      sec.party(d, o),
      sec.venue(d, o),
      d.show.dress && (d.dress || []).length ? sec.dress(d) : "",
      d.show.timeline && (d.timeline || []).some(r => r[0] || r[1]) ? sec.timeline(d) : "",
      d.show.wishes ? sec.wishes(d) : "",
      d.show.gift && d.banks.some(b => b.num) ? sec.gift(d) : "",
      sec.thanks(d)
    ].join("\n");
    const [a, b] = H.names(d);
    const C = JSON.stringify({ data: d, opts: { mode: o.mode, cover: o.cover, guest: o.guest, wishes: o.wishes } }).replace(/</g, "\\u003c");
    return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Thiệp cưới ${e(a.short)} & ${e(b.short)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${t.fonts}&display=swap">
<style>${BASE_CSS}\n${t.css}</style></head>
<body class="${o.mode === "thumb" ? "thumb" : ""}">
${t.cover ? t.cover(ctx) : ""}
<canvas id="petals" aria-hidden="true" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30"></canvas>
<main class="page">${body}</main>
${o.mode === "thumb" ? "" : modals(d)}
${d.music && o.mode !== "thumb" ? `<button class="music" id="music" type="button" aria-label="Bật nhạc nền" aria-pressed="false" hidden><span class="disc"></span><span class="eq"><i></i><i></i><i></i><i></i></span></button><audio id="bgm" src="${e(d.music)}" preload="none" loop></audio>` : ""}
${o.expired ? `<div class="expired"><p>Thiệp này đang tạm khoá vì đã hết thời gian dùng thử.<br>Vui lòng liên hệ cô dâu chú rể.</p></div>` : ""}
<script>window.CARD=${C};${t.script || ""}\n(${RUNTIME.toString()})();</script>
</body></html>`;
  };
  TX.H = H;
  window.TX = TX;
})();
