/* Stands in for Resend in tests, on this computer only. Start: node tests/fake-email.js 4193
   GET /_last?to=ADDRESS gives the newest email to that address. POST /_down {down} makes every send fail. */
const http = require("http");
const sent = []; let down = false;
http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    const send = (code, data) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/_last") return send(200, sent.filter((m) => m.to === url.searchParams.get("to")).at(-1) ?? null);
    if (url.pathname === "/_down") { down = JSON.parse(body).down; return send(200, {}); }
    if (down) return send(500, { message: "Down for the test" });
    if (req.headers.authorization !== "Bearer re_fake") return send(401, { message: "API key is invalid" });
    if (req.method === "POST" && url.pathname === "/emails") { sent.push(JSON.parse(body)); return send(200, { id: `em_${sent.length}` }); }
    send(404, { message: "No such address" });
  });
}).listen(Number(process.argv[2] || 4193), "localhost");
