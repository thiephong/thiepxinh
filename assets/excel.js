/* Đọc và ghi tệp Excel (.xlsx) ngay trong trình duyệt, không cần thư viện, không gửi tệp đi đâu.
   - await XL.read(file)  : tệp .xlsx, .csv, .tsv -> mảng các dòng, mỗi dòng là mảng chữ (trang tính đầu tiên)
   - XL.text(chuỗi)       : chữ dán từ Excel hoặc CSV -> như trên
   - XL.write(tên trang, các dòng, độ rộng cột) : Blob .xlsx, dòng đầu là tiêu đề in đậm, có bộ lọc. Mọi ô ghi dạng chữ trừ số thật */
(function () {
  const MAX = 5 * 1024 * 1024, MAX_RA = 60 * 1024 * 1024, MAX_DONG = 5000;
  const loi = m => { const e = new Error(m); e.xl = 1; return e; };
  async function giaiNen(u8, cach) {
    if (cach === 0) return u8;
    if (cach !== 8) throw loi("Tệp Excel dùng kiểu nén lạ. Hãy mở bằng Excel rồi lưu lại dạng .xlsx.");
    if (!window.DecompressionStream) throw loi("Trình duyệt này chưa đọc được tệp Excel. Hãy mở tệp, chọn các ô, sao chép rồi dán vào ô bên dưới.");
    const r = new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), ds = []; let n = 0;
    for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MAX_RA) { r.cancel(); throw loi("Tệp quá lớn."); } ds.push(value); }
    const o = new Uint8Array(n); let i = 0; ds.forEach(x => { o.set(x, i); i += x.length; }); return o;
  }
  function mucLuc(b) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let e = b.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw loi("Đây không phải tệp Excel .xlsx hợp lệ.");
    const n = v.getUint16(e + 10, true), o = {}; let p = v.getUint32(e + 16, true);
    for (let i = 0; i < n && p + 46 <= b.length; i++) {
      const c = v.getUint16(p + 10, true), nz = v.getUint32(p + 20, true), ln = v.getUint16(p + 28, true), lx = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), at = v.getUint32(p + 42, true);
      const ten = new TextDecoder().decode(b.subarray(p + 46, p + 46 + ln)), d = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true);
      o[ten.toLowerCase()] = () => giaiNen(b.subarray(d, d + nz), c); p += 46 + ln + lx + lc;
    }
    return o;
  }
  const cotSo = r => { let n = 0; for (const c of r.replace(/\d+/g, "")) n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };
  const the = (x, t) => [...x.getElementsByTagNameNS("*", t)];
  async function xlsx(b) {
    const z = mucLuc(b), doc = async t => { const f = z[t]; if (!f) return null; const d = new DOMParser().parseFromString(new TextDecoder().decode(await f()), "application/xml"); if (d.querySelector("parsererror")) throw loi("Tệp Excel bị hỏng, không đọc được."); return d; };
    const wb = await doc("xl/workbook.xml"), rel = await doc("xl/_rels/workbook.xml.rels"); if (!wb) throw loi("Đây không phải tệp Excel .xlsx hợp lệ.");
    const sh = the(wb, "sheet").find(s => !/hidden/i.test(s.getAttribute("state") || "")) || the(wb, "sheet")[0];
    const rid = sh && (sh.getAttribute("r:id") || sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id")), rl = rel && the(rel, "Relationship").find(x => x.getAttribute("Id") === rid);
    let p = rl ? rl.getAttribute("Target") : "worksheets/sheet1.xml"; p = (p[0] === "/" ? p.slice(1) : "xl/" + p).toLowerCase();
    const sd = await doc("xl/sharedstrings.xml"), chu = si => the(si, "t").filter(t => t.parentNode.localName !== "rPh").map(t => t.textContent).join("");
    const ss = sd ? the(sd, "si").map(chu) : [], ws = await doc(p); if (!ws) throw loi("Không tìm thấy trang tính nào trong tệp.");
    const out = [];
    for (const r of the(ws, "row")) {
      const so = +r.getAttribute("r") || 0; while (out.length < so - 1 && out.length < MAX_DONG) out.push([]);   // giữ đúng số dòng như trong Excel
      const o = []; let k = 0;
      for (const c of the(r, "c")) {
        const at = c.getAttribute("r"); k = at ? cotSo(at) : k; if (k > 60) break;
        const t = c.getAttribute("t"), v = the(c, "v")[0]; let x = t === "inlineStr" ? chu(c) : v ? v.textContent : "";
        if (t === "s") x = ss[+x] || ""; else if (t === "b") x = x === "1" ? "TRUE" : "FALSE"; else if (t === "e") x = ""; else if (!t || t === "n") x = x && /e/i.test(x) ? String(Number(x)) : x;
        o[k++] = x.trim();
      }
      out.push(Array.from(o, x => x || "")); if (out.length > MAX_DONG) throw loi(`Tệp có quá ${MAX_DONG} dòng. Hãy tách nhỏ.`);
    }
    return out;
  }
  function text(s) {
    s = String(s).replace(/^\ufeff/, "").replace(/\r\n?/g, "\n"); const d1 = s.split("\n")[0], dem = c => d1.split(c).length, sep = dem("\t") > 1 ? "\t" : dem(";") > dem(",") ? ";" : ",";
    /* chữ dán không có cột (mỗi dòng một tên) thì dấu phẩy là một phần của tên */
    const cot = sep === "\t" || /[",;]/.test(d1) && s.trim().split("\n").every(x => x.split(sep).length === d1.split(sep).length || /"/.test(x)) && dem(sep) > 1 && s.trim().includes("\n") && /ten|name|khach|sdt|nhom/i.test(d1.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
    if (!cot) return s.split("\n").map(x => [x.trim()]);
    const out = [[]]; let o = "", q = false;
    for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '"') { if (s[i + 1] === '"') { o += '"'; i++; } else q = false; } else o += c; } else if (c === '"' && !o) q = true; else if (c === sep) { out[out.length - 1].push(o.trim()); o = ""; } else if (c === "\n") { out[out.length - 1].push(o.trim()); o = ""; out.push([]); } else o += c; }
    out[out.length - 1].push(o.trim()); return out;
  }
  async function read(f) {
    if (f.size > MAX) throw loi("Tệp quá 5 MB. Danh sách khách thường nhỏ hơn nhiều, hãy xoá ảnh hoặc trang thừa rồi thử lại.");
    const b = new Uint8Array(await f.arrayBuffer());
    if (b[0] === 0x50 && b[1] === 0x4b) return xlsx(b);
    if (b[0] === 0xd0 && b[1] === 0xcf) throw loi("Tệp .xls đời cũ (hoặc có đặt mật khẩu) chưa đọc được. Hãy mở bằng Excel, chọn Lưu thành, kiểu .xlsx.");
    let s; try { s = new TextDecoder("utf-8", { fatal: true }).decode(b); } catch (e) { try { s = new TextDecoder(b[0] === 0xff ? "utf-16le" : "windows-1258").decode(b); } catch (e2) { throw loi("Không đọc được tệp này."); } }
    if (/[\u0000-\u0008]/.test(s)) throw loi("Không đọc được tệp này. Hãy chọn tệp .xlsx hoặc .csv.");
    return text(s);
  }
  /* ---------- ghi ---------- */
  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const crc = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ c >>> 8; return ~c >>> 0; };
  function zip(fs) {
    const E = new TextEncoder(), ps = [], cs = []; let at = 0;
    const dau = (sig, len) => { const v = new DataView(new ArrayBuffer(len)); v.setUint32(0, sig, true); return v; };
    fs.forEach(([ten, nd]) => {
      const n = E.encode(ten), d = typeof nd === "string" ? E.encode(nd) : nd, c = crc(d), h = dau(0x04034b50, 30), k = dau(0x02014b50, 46);
      [[h, 4], [k, 6]].forEach(([v, o]) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 8, 33, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, d.length, true); v.setUint16(o + 22, n.length, true); });
      h.setUint16(12, 33, true); h.setUint16(10, 0, true); k.setUint16(14, 33, true); k.setUint16(12, 0, true); k.setUint16(4, 20, true); k.setUint32(42, at, true);
      ps.push(h.buffer, n, d); cs.push(k.buffer, n); at += 30 + n.length + d.length;
    });
    const len = cs.reduce((s, x) => s + x.byteLength, 0), e = dau(0x06054b50, 22); e.setUint16(8, fs.length, true); e.setUint16(10, fs.length, true); e.setUint32(12, len, true); e.setUint32(16, at, true);
    return new Blob([...ps, ...cs, e.buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }
  const x = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cotChu = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : "") + String.fromCharCode(65 + i % 26);
  function write(ten, ds, rong) {
    const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', N = "http://schemas.openxmlformats.org/", M = N + "spreadsheetml/2006/main", R = N + "officeDocument/2006/relationships", nc = Math.max(...ds.map(r => r.length)), vung = `A1:${cotChu(nc - 1)}${ds.length}`;
    const dong = ds.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => { const a = cotChu(j) + (i + 1), s = i ? 2 : 1; return typeof v === "number" ? `<c r="${a}" s="${s}"><v>${v}</v></c>` : v ? `<c r="${a}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>` : ""; }).join("")}</row>`).join("");
    return zip([
      ["[Content_Types].xml", `${H}<Types xmlns="${N}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ["_rels/.rels", `${H}<Relationships xmlns="${N}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `${H}<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="${x(ten)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
      ["xl/_rels/workbook.xml.rels", `${H}<Relationships xmlns="${N}package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", `${H}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFEFA"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF535F2E"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="49" applyNumberFormat="1"/></cellXfs></styleSheet>`],
      ["xl/worksheets/sheet1.xml", `${H}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${Array.from({ length: nc }, (_, i) => `<col min="${i + 1}" max="${i + 1}" width="${(rong && rong[i]) || 16}" customWidth="1"/>`).join("")}</cols><sheetData>${dong}</sheetData><autoFilter ref="${vung}"/></worksheet>`]
    ]);
  }
  window.XL = { read, text, write, zip: fs => new Blob([zip(fs)], { type: "application/zip" }), tai(blob, ten) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } };
})();
