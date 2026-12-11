import { readFileSync, writeFileSync } from "node:fs";
const id = process.env.D1_DATABASE_ID;
if (
  !id ||
  !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
  id === "00000000-0000-4000-8000-000000000000"
)
  throw Error("Set D1_DATABASE_ID to the real Cloudflare D1 database UUID.");
const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
config.d1_databases[0].database_id = id;
writeFileSync("wrangler.ci.json", JSON.stringify(config, null, 2) + "\n");
