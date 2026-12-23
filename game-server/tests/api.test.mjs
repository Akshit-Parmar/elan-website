import { test } from "node:test";
import assert from "node:assert/strict";
import { handleGET, handlePOST } from "../lib/game/server.ts";
import { database } from "./sqlite-adapter.ts";
const db = database();
const base = "https://test.example/api/game";
const owner = "qa-owner-" + crypto.randomUUID(),
  visitor = "qa-visitor-" + crypto.randomUUID(),
  outsider = "qa-outsider-" + crypto.randomUUID();
let room, version;
async function get(user, roomId) {
  const r = await handleGET(
    new Request(base + (roomId ? "?room=" + roomId : "")),
    db,
    user,
    true,
  );
  return { status: r.status, body: await r.json() };
}
async function post(user, a) {
  const r = await handlePOST(
    new Request(base, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room, ...a }),
    }),
    db,
    user,
  );
  return { status: r.status, body: await r.json() };
}
await test("server creates isolated persisted owner room", async () => {
  const r = await get(owner);
  assert.equal(r.status, 200);
  room = r.body.room;
  version = r.body.state.version;
  assert.equal(r.body.admin, true);
  assert.equal((await get(owner)).body.room, room);
});
await test("outsider cannot read another room", async () =>
  assert.equal((await get(outsider, room)).status, 403));
await test("participant joins a unique cabinet", async () => {
  assert.equal(
    (await post(visitor, { type: "join", country: "US" })).status,
    200,
  );
  assert.equal(
    (await post(outsider, { type: "join", country: "US" })).status,
    400,
  );
});
await test("participant response excludes foreign private balances", async () => {
  const r = await get(visitor, room);
  assert.equal(r.status, 200);
  assert.equal(r.body.admin, false);
  assert.equal(r.body.country, "US");
  assert.equal(r.body.state.countries.IN.treasury, undefined);
  assert.equal(typeof r.body.state.countries.US.treasury, "number");
});
await test("participant cannot advance world", async () => {
  const r = await post(visitor, {
    type: "tick",
    version,
    requestId: crypto.randomUUID(),
  });
  assert.equal(r.status, 400);
  assert.match(r.body.error, /organiser/);
});
await test("independent purchases revalidate balances and both commit", async () => {
  const a = {
      type: "project",
      project: "clinic",
      version,
      requestId: crypto.randomUUID(),
    },
    b = {
      type: "project",
      project: "solar",
      version,
      requestId: crypto.randomUUID(),
    };
  const r = await Promise.all([post(owner, a), post(owner, b)]);
  assert.deepEqual(r.map((x) => x.status).sort(), [200, 200]);
  const s = (await get(owner, room)).body.state;
  assert.equal(s.countries.IN.projects.length, 2);
  version = s.version;
});
await test("duplicate receipt returns original result without repeat charge", async () => {
  const a = {
    type: "loan",
    amount: 20,
    version,
    requestId: crypto.randomUUID(),
  };
  assert.equal((await post(owner, a)).status, 200);
  assert.equal((await post(owner, a)).status, 200);
  const s = (await get(owner, room)).body.state;
  assert.equal(s.countries.IN.loans.length, 1);
  version = s.version;
});
await test("stale budget cannot overwrite a newer budget", async () => {
 const fresh=(await get(owner,room)).body.state.version;
 assert.equal((await post(owner,{type:'budget',values:[12,10,12,8],version:fresh,requestId:crypto.randomUUID()})).status,200);
 assert.equal((await post(owner,{type:'budget',values:[10,10,10,10],version:fresh,requestId:crypto.randomUUID()})).status,409);
 version=(await get(owner,room)).body.state.version;
});
await test("camera preview cannot be requested by another cabinet", async () =>
  assert.equal(
    (
      await post(visitor, {
        type: "signal",
        to: "IN",
        payload: { watch: true },
      })
    ).status,
    403,
  ));
await test("server preserves literal untrusted statement as text", async () => {
  assert.equal(
    (
      await post(owner, {
        type: "statement",
        title: "<script>example</script>",
        body: "QA literal text. Not an executable directive.",
        version,
        requestId: crypto.randomUUID(),
      })
    ).status,
    200,
  );
  assert.equal(
    (await get(visitor, room)).body.state.news[0].title,
    "<script>example</script>",
  );
});
await test("durable receipt survives removal from compact UI history", async () => {
  let row = await db
    .prepare("SELECT * FROM rooms WHERE id=?")
    .bind(room)
    .first();
  let s = JSON.parse(row.state);
  const prior = await db
    .prepare("SELECT payload FROM command_receipts WHERE room_id=? LIMIT 1")
    .bind(room)
    .first();
  s.receipts = [];
  await db
    .prepare("UPDATE rooms SET state=? WHERE id=?")
    .bind(JSON.stringify(s), room)
    .run();
  const result = await post(owner, JSON.parse(prior.payload));
  assert.equal(result.status, 200);
  assert.equal(result.body.duplicate, true);
});
await test("cabinet allocation closes at the first committed tick", async () => {
  const s = (await get(owner, room)).body.state;
  assert.equal(
    (
      await post(owner, {
        type: "tick",
        version: s.version,
        requestId: crypto.randomUUID(),
      })
    ).status,
    200,
  );
  assert.equal(
    (await post(outsider, { type: "join", country: "GB" })).status,
    409,
  );
});
await test("new practice room preserves the existing session", async () => {
  const previous = room;
  const r = await post(owner, { type: "create" });
  assert.equal(r.status, 200);
  assert.notEqual(r.body.room, previous);
  assert.equal((await get(owner, r.body.room)).body.state.tick, 0);
  assert.ok((await get(owner, previous)).body.state.tick > 0);
});
