/* Runs every part of store-check.js, two at a time. Usage: node tests/run.js [address] */
const { spawn } = require("child_process");
const path = require("path");
const parts = ["layout", "list", "product", "home", "states"];
const base = process.argv[2] || "http://localhost:3000";
let failed = false;
const next = () => new Promise((done) => {
  const part = parts.shift();
  if (!part) return done();
  const p = spawn(process.execPath, ["--no-warnings", path.join(__dirname, "store-check.js"), base, part], { stdio: "inherit" });
  p.on("exit", (code) => { failed ||= code !== 0; next().then(done); });
});
Promise.all([next(), next()]).then(() => process.exit(failed ? 1 : 0));
