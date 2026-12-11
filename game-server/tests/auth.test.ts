import { test } from "node:test";
import assert from "node:assert/strict";
import { database } from "./sqlite-adapter.ts";
import worker from "../worker/index.ts";
import { identity } from "../worker/auth.ts";
const db = database(),
  env = {
    WEBSITE_GATE: "disabled",
    DB: db,
    ORGANISER_KEY: "test-organiser-key-32-characters-only",
    ASSETS: { fetch: async () => new Response("asset") },
  };
const base = "https://test.example";
let room = "",
  cookie = "",
  visitor = "";
async function auth(a: any, c = "") {
  return worker.fetch(
    new Request(base + "/api/auth", {
      method: "POST",
      headers: { origin: base, "Content-Type": "application/json", cookie: c },
      body: JSON.stringify(a),
    }),
    env,
  );
}
async function game(method = "GET", body: any = undefined, c = cookie) {
  return worker.fetch(
    new Request(base + "/api/game", {
      method,
      headers: { origin: base, cookie: c, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    }),
    env,
  );
}
const password = "cabinet-password-for-test";
await test("identity headers cannot bypass cookie authentication", async () => {
  const r = await worker.fetch(
    new Request(base + "/api/game", {
      headers: { "x-openai-user-id": "owner", "x-user-id": "owner" },
    }),
    env,
  );
  assert.equal(r.status, 401);
});
await test("creation requires server-held organiser key", async () => {
  assert.equal(
    (
      await auth({
        mode: "create",
        country: "IN",
        password,
        organiserKey: "wrong",
      })
    ).status,
    403,
  );
});
await test("organiser creates an event with secure session cookie", async () => {
  const r = await auth({
    mode: "create",
    country: "IN",
    password,
    organiserKey: env.ORGANISER_KEY,
  });
  assert.equal(r.status, 200);
  const b: any = await r.json();
  room = b.room;
  cookie = r.headers.get("set-cookie")!.split(";")[0];
  assert.match(r.headers.get("set-cookie")!, /HttpOnly; SameSite=Strict/);
  assert.match(r.headers.get("set-cookie")!, /Secure/);
  assert.ok(await identity(new Request(base, { headers: { cookie } }), db));
  const g: any = await (await game()).json();
  assert.equal(g.room, room);
  assert.equal(g.admin, true);
});
await test("new cabinet claims country and cannot claim it twice", async () => {
  const r = await auth({ mode: "claim", room, country: "US", password });
  assert.equal(r.status, 200);
  visitor = r.headers.get("set-cookie")!.split(";")[0];
  assert.equal(
    (await auth({ mode: "claim", room, country: "US", password })).status,
    400,
  );
});
await test("participant refresh without room cannot create organiser access", async () => {
  const r: any = await (await game("GET", undefined, visitor)).json();
  assert.equal(r.room, room);
  assert.equal(r.admin, false);
  assert.equal(r.country, "US");
  assert.equal(r.state.countries.IN.treasury, undefined);
});
await test("legacy unauthenticated cabinet allocation paths are blocked", async () => {
  assert.equal((await game("POST", { type: "create" }, visitor)).status, 400);
  assert.equal(
    (await game("POST", { type: "join", room, country: "GB" }, visitor)).status,
    400,
  );
});
await test("cross origin mutation is refused", async () => {
  const r = await worker.fetch(
    new Request(base + "/api/auth", {
      method: "POST",
      headers: { origin: "https://evil.example" },
      body: JSON.stringify({ mode: "logout" }),
    }),
    env,
  );
  assert.equal(r.status, 403);
});
await test("incorrect password rejected and new login revokes prior session", async () => {
  assert.equal(
    (
      await auth({
        mode: "login",
        room,
        country: "US",
        password: "wrong-password-123",
      })
    ).status,
    403,
  );
  const r = await auth({ mode: "login", room, country: "US", password });
  assert.equal(r.status, 200);
  assert.equal((await game("GET", undefined, visitor)).status, 401);
  visitor = r.headers.get("set-cookie")!.split(";")[0];
  assert.equal((await game("GET", undefined, visitor)).status, 200);
});
await test("allocation race guard rejects late membership at database level", async () => {
  await db
    .prepare("UPDATE rooms SET state=json_set(state,'$.tick',1) WHERE id=?")
    .bind(room)
    .run();
  await assert.rejects(
    db
      .prepare(
        "INSERT INTO memberships(room_id,user_id,country) VALUES (?,?,?)",
      )
      .bind(room, "late-user", "GB")
      .run(),
  );
  assert.equal(
    (await auth({ mode: "claim", room, country: "GB", password })).status,
    400,
  );
});
await test("logout revokes the active session", async () => {
  assert.equal((await auth({ mode: "logout" }, visitor)).status, 200);
  assert.equal((await game("GET", undefined, visitor)).status, 401);
});
