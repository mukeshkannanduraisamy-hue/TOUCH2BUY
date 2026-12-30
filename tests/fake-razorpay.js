/* Stands in for Razorpay in tests, on this computer only. Start: node tests/fake-razorpay.js 4191
   POST /_pay {order_id, status} records a payment, as if someone had paid. POST /_down {down} makes every call fail.
   POST /_fail {payment_id, fail} makes refunds of one payment fail. */
const http = require("http");
const orders = new Map(); const payments = []; const refunds = []; const failing = new Set(); let down = false; let n = 0;
http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    const send = (code, data) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
    const data = body ? JSON.parse(body) : {}; const url = req.url.split("?")[0]; let m;
    if (url === "/_pay") { const p = { id: `pay_T${Date.now()}${++n}`, order_id: data.order_id, amount: orders.get(data.order_id).amount, currency: "INR", status: data.status ?? "captured" }; payments.push(p); return send(200, p); }
    if (url === "/_down") { down = data.down; return send(200, {}); }
    if (url === "/_fail") { failing[data.fail ? "add" : "delete"](data.payment_id); return send(200, {}); }
    if (url === "/_state") return send(200, { orders: [...orders.values()], payments, refunds });
    if (down) return send(503, { error: { code: "SERVER_ERROR", description: "Down for the test" } });
    if (req.headers.authorization !== "Basic " + Buffer.from("rzp_test_fake:fake_secret").toString("base64")) return send(401, { error: { code: "BAD_REQUEST_ERROR", description: "Authentication failed" } });
    if (req.method === "POST" && url === "/v1/orders") { const o = { id: `order_T${Date.now()}${++n}`, ...data, status: "created" }; orders.set(o.id, o); return send(200, o); }
    if ((m = url.match(/^\/v1\/orders\/(\w+)\/payments$/))) { const items = payments.filter((p) => p.order_id === m[1]); return send(200, { entity: "collection", count: items.length, items }); }
    if ((m = url.match(/^\/v1\/payments\/(\w+)\/capture$/))) { const p = payments.find((x) => x.id === m[1]); p.status = "captured"; return send(200, p); }
    if ((m = url.match(/^\/v1\/payments\/(\w+)\/refund$/))) { if (failing.has(m[1])) return send(400, { error: { code: "BAD_REQUEST_ERROR", description: "Not enough balance" } }); const r = { id: `rfnd_T${++n}`, payment_id: m[1], amount: data.amount, notes: data.notes ?? [] }; refunds.push(r); return send(200, r); }
    if ((m = url.match(/^\/v1\/payments\/(\w+)\/refunds$/))) { const items = refunds.filter((r) => r.payment_id === m[1]); return send(200, { entity: "collection", count: items.length, items }); }
    send(404, { error: { description: `No such address: ${url}` } });
  });
}).listen(Number(process.argv[2] || 4191), "localhost");
