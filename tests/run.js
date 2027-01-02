/* Runs every browser test, two at a time. Usage: node tests/run.js [address]
   Set TEST_DATABASE_URL to the running store's own test database to test buying, accounts and the office as well.
   Those need the two stand-ins: node tests/fake-razorpay.js 4191 and node tests/fake-email.js 4193. */
const { spawn } = require("child_process");
const path = require("path");
const base = process.argv[2] || "http://localhost:3000";
const withDb = process.env.TEST_DATABASE_URL ? [["shop-check.js", "bag"], ["shop-check.js", "cod"], ["shop-check.js", "pay"], ["account-check.js"], ["wishlist-check.js"], ["office-check.js", "orders"], ["office-check.js", "people"], ["office-check.js", "goods"], ["office-check.js", "money"], ["office-check.js", "phone"]] : [];
const parts = [["search-check.js"], ...["layout", "layout2", "layout3", "layout4"].map((x) => ["store-check.js", x]), ...withDb, ...["list", "dept", "product", "play", "play2", "home", "hero", "cards", "menu", "loader", "finds", "states", "review"].map((x) => ["store-check.js", x])];
let failed = false;
const next = () => new Promise((done) => {
  const part = parts.shift();
  if (!part) return done();
  const [file, name] = part;
  const p = spawn(process.execPath, ["--no-warnings", path.join(__dirname, file), base, ...(name ? [name] : [])], { stdio: "inherit" });
  p.on("exit", (code) => { failed ||= code !== 0; next().then(done); });
});
Promise.all([next(), next()]).then(() => {
  /* Alone and last: while it runs, real reviews take the place of the made-up ones that other tests look for. */
  if (withDb.length) { parts.push(["office-check.js", "team"]); return next(); }
}).then(() => {
  /* Also alone: without a graphics chip and with little time, the moving cloth rightly gives up and stands still. */
  parts.push(["store-check.js", "extras"]); return next();
}).then(() => process.exit(failed ? 1 : 0));
