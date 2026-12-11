import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const run = (path, args) =>
  spawn(process.execPath, [path, ...args], { cwd: root, stdio: "inherit" });
const api = run("node_modules/wrangler/bin/wrangler.js", [
  "dev",
  "--config",
  "wrangler.jsonc",
  "--ip",
  "127.0.0.1",
  "--port",
  "8787",
  "--inspector-port",
  "0",
]);
const ui = run("node_modules/vite/bin/vite.js", [
  "--host",
  "0.0.0.0",
  ...process.argv.slice(2),
]);
let exiting = false;
function stop(code = 0) {
  if (exiting) return;
  exiting = true;
  api.kill("SIGTERM");
  ui.kill("SIGTERM");
  process.exitCode = code;
}
api.on("exit", (code) => stop(code || 0));
ui.on("exit", (code) => stop(code || 0));
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
