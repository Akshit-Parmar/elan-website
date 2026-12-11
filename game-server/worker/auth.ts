import { initial, countries } from "../lib/game/engine.ts";
const encode = (a: ArrayBuffer) =>
  Array.from(new Uint8Array(a), (x) => x.toString(16).padStart(2, "0")).join(
    "",
  );
export const digest = async (s: string) =>
  encode(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
export async function passwordHash(pass: string, salt: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pass),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return encode(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: new TextEncoder().encode(salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      key,
      256,
    ),
  );
}
export function equal(a: string, b: string) {
  if (a.length !== b.length) return false;
  let n = 0;
  for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return n === 0;
}
export async function identity(r: Request, db: any) {
  const token = r.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)elan_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) return null;
  const s = await db
    .prepare("SELECT user_id FROM sessions WHERE token_hash=? AND expires>?")
    .bind(await digest(token), Date.now())
    .first();
  return s?.user_id || null;
}
const json = (v: any, status = 200, headers: any = {}) =>
  Response.json(v, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
export async function authenticate(r: Request, env: any) {
  try {
    if (r.method !== "POST") return json({ error: "Method not allowed" }, 405);
    if (r.headers.get("origin") !== new URL(r.url).origin)
      return json({ error: "Origin rejected" }, 403);
    const raw = await r.text();
    if (raw.length > 4096) return json({ error: "Request too large" }, 413);
    const a = JSON.parse(raw),
      db = env.DB;
    const secure = new URL(r.url).protocol === "https:" ? "; Secure" : "";
    if (a.mode === "logout") {
      const t = r.headers
        .get("cookie")
        ?.match(/elan_session=([a-f0-9]{64})/)?.[1];
      if (t)
        await db
          .prepare("DELETE FROM sessions WHERE token_hash=?")
          .bind(await digest(t))
          .run();
      return json({ ok: true }, 200, {
        "Set-Cookie": `elan_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`,
      });
    }
    const ip = r.headers.get("CF-Connecting-IP") || "local";
    const key = await digest(ip);
    await db
      .prepare(
        "INSERT INTO auth_attempts(key,attempts,window_start) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN window_start<? THEN 1 ELSE attempts+1 END, window_start=CASE WHEN window_start<? THEN excluded.window_start ELSE window_start END",
      )
      .bind(key, Date.now(), Date.now() - 60000, Date.now() - 60000)
      .run();
    const attempts = await db
      .prepare("SELECT attempts FROM auth_attempts WHERE key=?")
      .bind(key)
      .first();
    if (attempts.attempts > 15)
      return json({ error: "Too many attempts. Wait one minute." }, 429);
    if (
      typeof a.password !== "string" ||
      a.password.length < 12 ||
      a.password.length > 200
    )
      return json(
        { error: "Use a cabinet password of 12–200 characters." },
        400,
      );
    let uid = "",
      room = String(a.room || "")
        .trim()
        .toUpperCase(),
      country = String(a.country || "IN");
    if (!countries.some((c) => c.id === country))
      return json({ error: "Unknown cabinet" }, 400);
    if (a.mode === "create") {
      if (
        !env.ORGANISER_KEY ||
        typeof a.organiserKey !== "string" ||
        !equal(await digest(a.organiserKey), await digest(env.ORGANISER_KEY))
      )
        return json({ error: "Invalid organiser key." }, 403);
      room = crypto.randomUUID().slice(0, 8).toUpperCase();
      uid = crypto.randomUUID();
      const salt = crypto.randomUUID(),
        hash = await passwordHash(a.password, salt);
      await db.batch([
        db
          .prepare(
            "INSERT INTO rooms(id,owner,version,state,updated_at) VALUES (?,?,0,?,?)",
          )
          .bind(room, uid, JSON.stringify(initial()), Date.now()),
        db
          .prepare(
            "INSERT INTO memberships(room_id,user_id,country) VALUES (?,?,?)",
          )
          .bind(room, uid, country),
        db
          .prepare(
            "INSERT INTO cabinet_credentials(room_id,country,user_id,password_hash,salt) VALUES (?,?,?,?,?)",
          )
          .bind(room, country, uid, hash, salt),
      ]);
    } else if (a.mode === "claim") {
      const row = await db
        .prepare("SELECT state FROM rooms WHERE id=?")
        .bind(room)
        .first();
      if (!row || JSON.parse(row.state).tick > 0)
        return json(
          { error: "Room unavailable or cabinet allocation closed." },
          400,
        );
      const salt = crypto.randomUUID();
      uid = crypto.randomUUID();
      const hash = await passwordHash(a.password, salt);
      await db.batch([
        db
          .prepare(
            "UPDATE rooms SET version=version+1,state=json_set(state,'$.version',version+1) WHERE id=? AND json_extract(state,'$.tick')=0",
          )
          .bind(room),
        db
          .prepare(
            "INSERT INTO memberships(room_id,user_id,country) VALUES (?,?,?)",
          )
          .bind(room, uid, country),
        db
          .prepare(
            "INSERT INTO cabinet_credentials(room_id,country,user_id,password_hash,salt) VALUES (?,?,?,?,?)",
          )
          .bind(room, country, uid, hash, salt),
      ]);
    } else if (a.mode === "login") {
      const c = await db
        .prepare(
          "SELECT * FROM cabinet_credentials WHERE room_id=? AND country=?",
        )
        .bind(room, country)
        .first();
      if (!c || !equal(await passwordHash(a.password, c.salt), c.password_hash))
        return json({ error: "Room, cabinet or password is incorrect." }, 403);
      uid = c.user_id;
    } else return json({ error: "Unknown access mode" }, 400);
    const token = encode(crypto.getRandomValues(new Uint8Array(32)).buffer);
    await db.batch([
      db
        .prepare("DELETE FROM sessions WHERE user_id=? OR expires<?")
        .bind(uid, Date.now()),
      db
        .prepare(
          "INSERT INTO sessions(token_hash,user_id,expires) VALUES (?,?,?)",
        )
        .bind(await digest(token), uid, Date.now() + 43200000),
    ]);
    return json({ room, country }, 200, {
      "Set-Cookie": `elan_session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200${secure}`,
    });
  } catch {
    return json(
      {
        error:
          "That cabinet may already be claimed, or the request could not be completed.",
      },
      400,
    );
  }
}
