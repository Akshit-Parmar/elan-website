import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const data = JSON.parse(readFileSync("data/country-baselines.json", "utf8"));
test("all ten countries have fifteen traceable baseline entries", () => {
  assert.equal(Object.keys(data).length, 10);
  for (const [country, rows] of Object.entries(data) as any) {
    assert.equal(Object.keys(rows).length, 15);
    for (const row of Object.values(rows) as any[]) {
      assert.equal(row.source, "World Bank WDI");
      assert.ok(row.sourceUrl.endsWith("locations=" + country));
      assert.ok(row.indicator);
      assert.ok(row.value === null || Number.isFinite(row.value));
      if (row.value !== null) assert.match(row.year, /^20\d\d$/);
    }
  }
});
test("every baseline observation matches the saved raw source response", () => {
  for (const [country, rows] of Object.entries(data) as any) {
    for (const row of Object.values(rows) as any[]) {
      const raw = JSON.parse(
        readFileSync("data/raw/" + row.indicator + ".json", "utf8"),
      );
      const observation = raw[1].find((r: any) => r.country.id === country);
      assert.equal(row.value, observation.value);
      assert.equal(row.year, observation.date);
    }
  }
});
test("downloadable baseline is exactly the published application data", () =>
  assert.deepEqual(
    data,
    JSON.parse(readFileSync("public/country-baselines.json", "utf8")),
  ));
