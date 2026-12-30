/* Runs every part of store-check.js, two at a time. Usage: node tests/run.js [address]
   Set TEST_DATABASE_URL to the running store's own test database to test buying as well (shop-check.js). */
const { spawn } = require("child_process");
const path = require("path");
const shop = process.env.TEST_DATABASE_URL ? ["bag", "cod", "pay"] : [];
const parts = ["layout", "layout2", ...shop, "list", "product", "play", "play2", "home", "states"];
const base = process.argv[2] || "http://localhost:3000";
let failed = false;
const next = () => new Promise((done) => {
  const part = parts.shift();
  if (!part) return done();
  const p = spawn(process.execPath, ["--no-warnings", path.join(__dirname, shop.includes(part) ? "shop-check.js" : "store-check.js"), base, part], { stdio: "inherit" });
  p.on("exit", (code) => { failed ||= code !== 0; next().then(done); });
});
Promise.all([next(), next()]).then(() => process.exit(failed ? 1 : 0));
