import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, command, total } from "../lib/game/engine.ts";
let seq = 0;
const act = (w: any, a: any, id = "IN", admin = true) =>
  command(w, id, { ...a, requestId: "test-" + seq++ }, admin, ["IN"]);
test("a full session retains finite, nonnegative balances", () => {
  let w = initial();
  for (let i = 0; i < 24; i++) {
    w = act(w, { type: "tick" });
    for (const c of Object.values(w.countries)) {
      for (const k of ["treasury", "food", "medicine", "fuel", "materials"])
        assert.ok(Number.isFinite((c as any)[k]) && (c as any)[k] >= 0);
      assert.ok(total(c) >= 0 && total(c) <= 100);
    }
  }
  assert.equal(w.status, "Closed");
  assert.throws(() => act(w, { type: "tick" }), /closed/i);
});
test("duplicate command does not charge twice and changed payload is rejected", () => {
  const a = { type: "project", project: "clinic", requestId: "fixed" };
  const w = command(initial(), "IN", a, true, ["IN"]);
  assert.equal(command(w, "IN", a, true, ["IN"]).countries.IN.treasury, 130);
  assert.throws(
    () => command(w, "IN", { ...a, project: "solar" }, true, ["IN"]),
    /already used/,
  );
});
test("unaffordable action has no effects", () => {
  const w = initial();
  w.countries.IN.treasury = 10;
  assert.throws(
    () => act(w, { type: "project", project: "clinic" }),
    /Insufficient/,
  );
  assert.equal(w.countries.IN.treasury, 10);
  assert.equal(w.countries.IN.projects.length, 0);
});
test("two slots and unique projects are enforced", () => {
  let w = act(initial(), { type: "project", project: "clinic" });
  assert.throws(
    () => act(w, { type: "project", project: "clinic" }),
    /already exists/,
  );
  w = act(w, { type: "project", project: "solar" });
  assert.throws(
    () => act(w, { type: "project", project: "irrigation" }),
    /slots/,
  );
});
test("cancellation before start refunds exactly once", () => {
  let w = act(initial(), { type: "project", project: "clinic" });
  w = act(w, { type: "cancel", project: "clinic" });
  assert.equal(w.countries.IN.treasury, 160);
  assert.equal(w.countries.IN.materials, 45);
  assert.throws(
    () => act(w, { type: "cancel", project: "clinic" }),
    /cannot be cancelled/,
  );
});
test("completed project requires all funded construction intervals", () => {
  let w = act(initial(), { type: "project", project: "clinic" });
  for (let i = 0; i < 3; i++) w = act(w, { type: "tick" });
  assert.notEqual(w.countries.IN.projects[0].status, "Completed");
  w = act(w, { type: "tick" });
  assert.equal(w.countries.IN.projects[0].status, "Completed");
});
test("cancel after starting does not refund sunk cost", () => {
  let w = act(initial(), { type: "project", project: "clinic" });
  w = act(w, { type: "tick" });
  const cash = w.countries.IN.treasury;
  w = act(w, { type: "cancel", project: "clinic" });
  assert.equal(w.countries.IN.treasury, cash);
});
test("research prerequisite is enforced", () =>
  assert.throws(
    () => act(initial(), { type: "project", project: "resilience" }),
    /prerequisite/,
  ));
test("loan arrives once next tick; cap includes pending commitments", () => {
  let w = act(initial(), { type: "loan", amount: 100 });
  assert.equal(w.countries.IN.treasury, 160);
  assert.throws(() => act(w, { type: "loan", amount: 100 }), /cap/);
  let base = act(initial(), { type: "tick" });
  w = act(w, { type: "tick" });
  assert.equal(
    Math.round(w.countries.IN.treasury - base.countries.IN.treasury),
    100,
  );
  w = act(w, { type: "tick" });
  assert.equal(w.countries.IN.loans[0].principal, 100);
});
test("bot accepted trade escrows both sides and delivers once", () => {
  let w = act(initial(), {
    type: "trade",
    to: "JP",
    resource: "food",
    quantity: 10,
    price: 1,
  });
  w = act(w, { type: "tick" });
  let t = w.treaties[0];
  assert.equal(t.status, "Scheduled");
  assert.equal(t.escrow, 10);
  for (let i = 0; i < 3; i++) w = act(w, { type: "tick" });
  assert.equal(w.treaties[0].status, "Delivered");
  assert.equal(w.treaties[0].escrow, 0);
  assert.equal(w.countries.IN.fulfilled, 10);
});
test("cabinet cannot accept another cabinet offer", () => {
  let w = act(initial(), {
    type: "trade",
    to: "JP",
    resource: "food",
    quantity: 10,
    price: 1,
  });
  assert.throws(
    () => act(w, { type: "accept", treaty: w.treaties[0].id }),
    /no longer available/,
  );
});
test("tax changes only on tick and lock applies", () => {
  let w = act(initial(), { type: "tax", value: 25 });
  assert.equal(w.countries.IN.tax, 20);
  w = act(w, { type: "tick" });
  assert.equal(w.countries.IN.tax, 25);
  assert.throws(() => act(w, { type: "tax", value: 15 }), /locked/);
});
test("finite relief demand cannot be overfilled", () => {
  let w = act(initial(), { type: "aid", quantity: 40 });
  assert.equal(w.goals[0].delivered, 40);
  assert.throws(() => act(w, { type: "aid", quantity: 1 }), /remaining demand/);
});
test("invalid numerical inputs rejected", () => {
  for (const amount of [-1, NaN, Infinity, 151])
    assert.throws(() => act(initial(), { type: "loan", amount }));
  assert.throws(() => act(initial(), { type: "budget", values: [1, 2] }));
});
test("only organisers may advance time or review directives", () =>
  assert.throws(
    () => act(initial(), { type: "tick" }, "IN", false),
    /organiser/,
  ));
test("broadcast has duration limit and cooldown", () => {
  let w = act(initial(), { type: "broadcast", title: "Address" });
  assert.equal(w.broadcasts[0].end - w.broadcasts[0].start, 240000);
  assert.throws(
    () => act(w, { type: "broadcast", title: "Another" }),
    /already active/,
  );
  w = act(w, { type: "stopBroadcast" });
  assert.throws(
    () => act(w, { type: "broadcast", title: "Again" }),
    /cooldown/,
  );
});
test("peace acceptance creates no money or goods", () => {
  let w = act(initial(), { type: "trade", to: "JP", resource: "peace" });
  let cash = w.countries.JP.treasury;
  w = act(w, { type: "accept", treaty: w.treaties[0].id }, "JP");
  assert.equal(w.countries.JP.treasury, cash);
  assert.equal(w.treaties[0].status, "Active");
});
test("valid decimal prices do not fail floating point precision checks", () => {
  assert.equal(
    act(initial(), {
      type: "trade",
      to: "JP",
      resource: "food",
      quantity: 10,
      price: 1.1,
    }).treaties[0].price,
    1.1,
  );
});
