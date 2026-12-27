/* Máy chủ API giả lập (chạy backend/Code.gs thật trong môi trường giả lập) cho kiểm thử Studio đầu–cuối.
   node tests/mock_api.js 8899   → tài khoản: token TA = admin (vhdvip@gmail.com), TK = khách */
const http = require("http"), { makeEnv } = require("./gas_mock");
const E = makeEnv(), far = Date.now() + 864e5;
E.g.append("Users", { email: "vhdvip@gmail.com", name: "Admin", token: E.g.hash("TA"), tokenExp: far });
E.g.append("Users", { email: "khach@gmail.com", name: "Khách", token: E.g.hash("TK"), tokenExp: far });
let fail = 0;   // POST /__fail?n=2 → n lần gọi tiếp theo trả lỗi mạng (mô phỏng mất kết nối)
http.createServer((req, res) => {
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Content-Type": "application/json" };
  if (req.method === "OPTIONS") { res.writeHead(204, cors); return res.end(); }
  if (req.url.startsWith("/__fail")) { fail = +new URL(req.url, "http://x").searchParams.get("n") || 0; res.writeHead(200, cors); return res.end("{}"); }
  let body = ""; req.on("data", c => body += c); req.on("end", () => {
    if (fail > 0) { fail--; res.writeHead(503, cors); return res.end("Service Unavailable"); }
    const out = E.g.doPost({ postData: { contents: body } }).s;
    res.writeHead(200, cors); res.end(out);
  });
}).listen(+process.argv[2] || 8899, () => console.log("mock api ready"));
