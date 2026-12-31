/* Stands in for Razorpay in tests, on this computer only. It refuses what the real one refuses: taking a payment twice, a second
   payment for an order that is paid, and sending back more than was paid. Start: node tests/fake-razorpay.js 4191
   POST /_pay {order_id, status, amount, currency, ago} records a payment, as if someone had paid `ago` seconds ago. POST /_down {down} makes every call fail.
   POST /_fail {payment_id, fail} makes refunds of one payment fail. POST /_bounce {refund_id} makes the bank turn down a refund that was sent. */
const http = require("http");
const orders = new Map(); const payments = []; const refunds = []; const failing = new Set(); let down = false; let n = 0;
const wrong = (description) => [400, { error: { code: "BAD_REQUEST_ERROR", description } }];
const refunded = (id) => refunds.filter((r) => r.payment_id === id && r.status !== "failed").reduce((a, r) => a + r.amount, 0);

const tests = {
  "/_pay": ({ order_id, status = "captured", amount, currency = "INR", ago = 0 }) => { const p = { id: `pay_T${Date.now()}${++n}`, order_id, amount: amount ?? orders.get(order_id).amount, currency, status, created_at: Math.floor(Date.now() / 1000) - ago }; payments.push(p); return [200, p]; },
  "/_down": (data) => { down = data.down; return [200, {}]; },
  "/_fail": (data) => { failing[data.fail ? "add" : "delete"](data.payment_id); return [200, {}]; },
  "/_bounce": (data) => { const r = refunds.find((x) => x.id === data.refund_id); r.status = "failed"; return [200, r]; },
  "/_state": () => [200, { orders: [...orders.values()], payments, refunds }],
};
const real = [
  ["POST", /^\/v1\/orders$/, (_, data) => { if (!(data.amount >= 100)) return wrong("Order amount less than minimum amount allowed"); const o = { id: `order_T${Date.now()}${++n}`, ...data, status: "created" }; orders.set(o.id, o); return [200, o]; }],
  ["GET", /^\/v1\/orders\/(\w+)\/payments$/, (id) => { const items = payments.filter((p) => p.order_id === id); return [200, { entity: "collection", count: items.length, items }]; }],
  ["GET", /^\/v1\/payments\/(\w+)$/, (id) => [200, payments.find((p) => p.id === id)]],
  ["POST", /^\/v1\/payments\/(\w+)\/capture$/, (id, data) => {
    const p = payments.find((x) => x.id === id);
    if (p.status !== "authorized") return wrong("This payment has already been captured");
    if (payments.some((x) => x.order_id === p.order_id && x.status === "captured")) return wrong("Your payment has not been captured as the order is already paid");
    if (data.amount !== p.amount) return wrong("Capture amount must be equal to the amount authorized");
    p.status = "captured"; return [200, p];
  }],
  ["POST", /^\/v1\/payments\/(\w+)\/refund$/, (id, data) => {
    const p = payments.find((x) => x.id === id);
    if (failing.has(id)) return wrong("Not enough balance");
    if (p.status !== "captured") return wrong("The payment status should be captured for action to be taken");
    if (refunded(id) + data.amount > p.amount) return wrong("The total refund amount is greater than the refund payment amount");
    const r = { id: `rfnd_T${Date.now()}${++n}`, payment_id: id, amount: data.amount, notes: data.notes ?? [], status: "pending" }; refunds.push(r); return [200, r];
  }],
  ["GET", /^\/v1\/payments\/(\w+)\/refunds$/, (id) => { const items = refunds.filter((r) => r.payment_id === id); return [200, { entity: "collection", count: items.length, items }]; }],
];
http.createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    const send = ([code, data]) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(data)); };
    const data = body ? JSON.parse(body) : {}, url = req.url.split("?")[0];
    if (tests[url]) return send(tests[url](data));
    if (down) return send([503, { error: { code: "SERVER_ERROR", description: "Down for the test" } }]);
    if (req.headers.authorization !== "Basic " + Buffer.from("rzp_test_fake:fake_secret").toString("base64")) return send([401, { error: { code: "BAD_REQUEST_ERROR", description: "Authentication failed" } }]);
    for (const [method, path, answer] of real) { const m = req.method === method && url.match(path); if (m) return send(answer(m[1], data)); }
    send([404, { error: { description: `No such address: ${url}` } }]);
  });
}).listen(Number(process.argv[2] || 4191), "localhost");
