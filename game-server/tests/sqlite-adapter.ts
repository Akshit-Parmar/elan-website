import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
export function database() {
  const sql = new DatabaseSync(":memory:");
  for (const file of readdirSync("drizzle")
    .filter((x) => x.endsWith(".sql"))
    .sort())
    sql.exec(
      readFileSync("drizzle/" + file, "utf8").replaceAll(
        "--> statement-breakpoint",
        "",
      ),
    );
  function prepare(query: string, args: any[] = []): any {
    return {
      bind: (...a: any[]) => prepare(query, a),
      first: async () => sql.prepare(query).get(...args) || null,
      all: async () => ({ results: sql.prepare(query).all(...args) }),
      runSync: () => ({
        meta: { changes: Number(sql.prepare(query).run(...args).changes) },
      }),
      run: async () => ({
        meta: { changes: Number(sql.prepare(query).run(...args).changes) },
      }),
    };
  }
  return {
    prepare,
    batch: async (statements: any[]) => {
      sql.exec("BEGIN");
      try {
        const r = [];
        for (const s of statements) r.push(s.runSync());
        sql.exec("COMMIT");
        return r;
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
