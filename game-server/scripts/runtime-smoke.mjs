// Optional local integration check. Requires npm run build and npm run db:local.
// Uses only the local D1 database and a synthetic disposable room.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const vars = readFileSync(".dev.vars", "utf8");
const organiserKey = vars.match(/^ORGANISER_KEY\s*=\s*"([^"]+)"/m)?.[1];
if (!organiserKey) throw Error("Set ORGANISER_KEY in .dev.vars first.");
const port = 8791,
  base = `http://127.0.0.1:${port}`;
const child = spawn(
  process.execPath,
  [
    "node_modules/wrangler/bin/wrangler.js",
    "dev",
    "--config",
    "wrangler.jsonc",
    "--ip",
    "127.0.0.1",
    "--port",
    String(port),
    "--inspector-port",
    "0",
  ],
  {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, WRANGLER_SEND_METRICS: "false" },
  },
);
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(Error("Local Worker startup timeout")),
      45000,
    );
    child.stdout.on("data", (data) => {
      if (String(data).includes("Ready on")) {
        clearTimeout(timeout);
        resolve();
      }
    });
    child.on("exit", (code) => {
      clearTimeout(timeout);
      reject(Error("Local Worker exited: " + code));
    });
    child.stderr.on("data", () => {});
  });
  const password = crypto.randomUUID() + "-qa";
  let cookie = "",
    room = "";
  async function request(path, a, token = cookie) {
    const r = await fetch(base + path, {
      method: a ? "POST" : "GET",
      headers: {
        Origin: base,
        "Content-Type": "application/json",
        Cookie: token,
      },
      body: a ? JSON.stringify(a) : undefined,
    });
    return { r, b: await r.json() };
  }
  let res = await request("/api/auth", {
    mode: "create",
    country: "IN",
    password,
    organiserKey,
  });
  assert.equal(res.r.status, 200, JSON.stringify(res.b));
  cookie = res.r.headers.get("set-cookie").split(";")[0];
  room = res.b.room;
  res = await request("/api/game");
  assert.equal(res.b.country, "IN");
  assert.equal(res.b.admin, true);
  let version = res.b.state.version;
  res = await request("/api/auth", {
    mode: "claim",
    country: "US",
    room,
    password,
  });
  assert.equal(res.r.status, 200);
  const participant = res.r.headers.get("set-cookie").split(";")[0];
  res = await request("/api/game", null, participant);
  assert.equal(res.b.admin, false);
  assert.equal(res.b.state.countries.IN.treasury, undefined);
  res = await request("/api/game");
  version = res.b.state.version;
  const denied = await request('/api/game', {type:'adminConsequence',country:'IN',field:'welfare',delta:-5,reason:'Participant privilege test',room,version,requestId:crypto.randomUUID()},participant);
  assert.notEqual(denied.r.status,200);
  for (const action of [
    {type:'adminConsequence',country:'US',field:'welfare',delta:-5,reason:'Integration consequence test'},
    {type:'adminBroadcast',country:'US',enabled:false,reason:'Integration moderation test'},
    { type: "project", project: "clinic" },
    {type:"regionalResponse",incident:"regional-IN",action:"warning"},
    {type:"publishScenario",scenario:{country:"IN",name:"Pune runtime exercise",hazard:"Flood",lat:18.52,lon:73.857,start:3,duration:2,exposed:50000,severity:1}},
    {
      type: "statement",
      title: "Integration check",
      body: "Local synthetic statement.",
    },
    { type: "tick" },
  ]) {
    const x = { ...action, room, version, requestId: crypto.randomUUID() };
    res = await request("/api/game", x);
    assert.equal(res.r.status, 200, JSON.stringify(res.b));
    res = await request("/api/game");
    version = res.b.state.version;
  }
  assert.equal(res.b.state.adminEvents.length,2);
  assert.equal(res.b.state.broadcastBlocks.US,true);
  assert.equal(res.b.state.tick, 1);
  assert.equal(res.b.state.regional.length,11);
  assert.equal(res.b.state.regional.at(-1).origin,"organiser");
  assert.equal(res.b.state.regional[0].protection,.25);
  assert.equal(res.b.state.regional[0].deployments[0].done,true);
  assert.equal(
    res.b.state.news.some((n) => n.title === "Integration check"),
    true,
  );
  res = await request("/api/auth", {
    mode: "claim",
    country: "GB",
    room,
    password,
  });
  assert.equal(res.r.status, 400);
  const html = await fetch(base + "/");
  assert.equal(html.status, 200);
  assert.match(await html.text(), /Élan/);
  const source = await fetch(base + "/country-baselines.json");
  assert.equal(Object.keys(await source.json()).length, 10);
  console.log(
    "Runtime smoke passed: Worker assets, D1, creation, cabinet claim, scoped access, project, custom scenario publication, regional deployment and arrival, statement, settlement, allocation closure and data download.",
  );
} finally {
  child.kill("SIGTERM");
}
