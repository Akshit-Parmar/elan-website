import {view} from './redaction.ts';
export {view} from './redaction.ts';
import {syncRoomClock,syncRoomRoster} from './worldClock.ts';
import { initial, command, countries, countryCatalogue, ensureCountries } from "./engine.ts";
const json = (v: any, status = 200) =>
  Response.json(v, { status, headers: { "Cache-Control": "no-store" } });
async function member(db: any, room: string, uid: string) {
  return await db
    .prepare("SELECT country FROM memberships WHERE room_id=? AND user_id=?")
    .bind(room, uid)
    .first();
}
export async function handleGET(
  r: Request,
  db: any,
  uid: string | null,
  dev = false,
  access?:{room:string;country:string;admin:boolean;observer?:boolean;seat?:string;humans:string[]},
) {
  try {
    if (!uid) return json({ error: "Sign in to open your command room." }, 401);
    let room = new URL(r.url).searchParams.get("room");
    let row;
    if (room)
      row = await db
        .prepare("SELECT * FROM rooms WHERE id=?")
        .bind(room)
        .first();
    else
      row = await db
        .prepare(
          "SELECT * FROM rooms WHERE owner=? ORDER BY updated_at DESC LIMIT 1",
        )
        .bind(uid)
        .first();
    if (!row) {
      if (room) return json({ error: "Room not found." }, 404);
      const id = crypto.randomUUID().slice(0, 8).toUpperCase(),
        s = initial();
      await db.batch([
        db
          .prepare(
            "INSERT INTO rooms (id,owner,version,state,updated_at) VALUES (?,?,0,?,?)",
          )
          .bind(id, uid, JSON.stringify(s), Date.now()),
        db
          .prepare(
            "INSERT INTO memberships(room_id,user_id,country) VALUES (?,?,?)",
          )
          .bind(id, uid, "IN"),
      ]);
      row = { id, owner: uid, state: JSON.stringify(s), version: 0 };
    }
    const m = access&&access.room===row.id?{country:access.country}:await member(db,row.id,uid);
    if (!m)
      return json(
        {
          error: "Join this room with an available cabinet.",
          join: true,
          room: row.id,
        },
        403,
      );
    const people = access ? {results: []} : await db
      .prepare("SELECT country FROM memberships WHERE room_id=?")
      .bind(row.id)
      .all();
    if(access)row = await syncRoomRoster(db,row,access.humans);
    row = await syncRoomClock(db,row);
    const state = ensureCountries(JSON.parse(row.state), [...new Set([...(access?.humans||people.results.map((p:any)=>p.country)),m.country])]);
    const beats = state.broadcasts.length ? await db
      .prepare(
        "SELECT country,heartbeat FROM broadcast_heartbeats WHERE room_id=?",
      )
      .bind(row.id)
      .all() : {results: []};
    for (const b of state.broadcasts) {
      const beat = beats.results.find((x: any) => x.country === b.country);
      b.end = Math.min(b.end, (beat?.heartbeat || b.start) + 30000);
    }
    const isAdmin=access?access.admin:row.owner===uid;
    // Validate access and settle due time before conditional responses. Active
    // broadcasts need fresh heartbeat data even when the world version is unchanged.
    const tag='"'+[row.id,state.version,m.country,isAdmin?'manager':access?.seat||'cabinet',access?.observer?'observer':'player',...(access?.humans||people.results.map((p:any)=>p.country))].join(':')+'"';
    const unchanged=(r.headers.get('if-none-match')||'').split(',').some(value=>value.trim().replace(/^W\//,'')===tag);
    if(!state.broadcasts.length&&unchanged)return new Response(null,{status:304,headers:{'Cache-Control':'private, no-store','ETag':tag}});
    const response=json({
      room: row.id,
      admin: isAdmin,
      country: m.country,
      access:access?{manager:access.admin,observer:!!access.observer,seat:access.seat}:undefined,
      humans: access?access.humans:people.results.map((x:any)=>x.country),
      state: view(state, m.country, isAdmin),
    });
    response.headers.set('ETag',tag);return response;
  } catch (e: any) {
    return json(
      {
        error: dev
          ? e.message
          : "The command room could not be loaded. Please retry.",
      },
      500,
    );
  }
}
// Per-isolate admission queue reduces contention; D1 compare-and-swap remains
// authoritative across isolates. Never use this queue as an authorization boundary.
const queues = new WeakMap<object, Map<string, {tail: Promise<void>; size: number}>>();
export async function handlePOST(r: Request, db: any, uid: string | null, access?:{room:string;country:string;admin:boolean;observer?:boolean;seat?:string;humans:string[]}) {
  const raw=await r.clone().text();
  if(raw.length>16000)return json({error:"Request too large."},413);
  let body:any;try{body=JSON.parse(raw)}catch{return json({error:"Invalid request."},400)}
  if(!uid || ['signals','signal','heartbeat'].includes(body.type))return executePOST(r,db,uid,access);
  let rooms=queues.get(db);if(!rooms){rooms=new Map();queues.set(db,rooms)}
  const key=access?.room||String(body.room||uid);
  let queue=rooms.get(key);if(!queue){queue={tail:Promise.resolve(),size:0};rooms.set(key,queue)}
  if(queue.size>=200)return json({error:"The room is busy. Your decision was not submitted; please retry."},429);
  queue.size++;
  const before=queue.tail;let release!:()=>void;
  queue.tail=new Promise<void>(resolve=>{release=resolve});
  try{
    await before;
    const result=await executePOST(r,db,uid,access);
    // Reuse the authenticated, redacted read path. A committed decision remains
    // successful even if its optional representation cannot be produced.
    if(result.ok && body.room && r.headers.get('prefer')?.split(',').some(v=>v.trim()==='return=representation')){
      try{
        const url=new URL(r.url);url.searchParams.set('room',access?.room||body.room);
        const snapshot=await handleGET(new Request(url),db,uid,false,access);
        if(snapshot.ok)return json({...(await result.clone().json() as Record<string,unknown>),snapshot:await snapshot.json(),stateTag:snapshot.headers.get('etag')||''});
      }catch{ /* Client falls back to a normal authenticated read. */ }
    }
    return result;
  }
  finally{release();if(--queue.size===0)rooms.delete(key)}
}

// These commands express an intention that the engine can validate on the latest
// state (including balances, duplicate projects, deadlines and per-tick limits).
// Plan revision and contribution scopes protect reviewed content; advancing time
// still requires a fresh world view.
const revalidatable = new Set(['statement','message','directive','motion','project','loan','trade','accept','reject','aid','requestAid','sendAid','cancelAid','buildStructure','evacuateWorldCrisis','pressQuestion','tax','budget','cabinetCreate','cabinetContribute','cabinetApprove','cabinetRevise','cabinetReopen','cabinetCancel','cabinetExecute','pressSchedule','pressPublish','pressCancel','pressCorrect']);
async function executePOST(r: Request, db: any, uid: string | null, access?:{room:string;country:string;admin:boolean;observer?:boolean;seat?:string;humans:string[]}, attempt=0): Promise<Response> {
  try {
    if (!uid) return json({ error: "Sign in is required." }, 401);
    if (
      r.headers.get("origin") &&
      r.headers.get("origin") !== new URL(r.url).origin
    )
      return json({ error: "Origin rejected." }, 403);
    const raw = await r.text();
    if (raw.length > 16000) return json({ error: "Request too large." }, 413);
    const a = JSON.parse(raw);
    const retryRequest = new Request(r.url,{method:"POST",headers:r.headers,body:raw});
    if (a.type === "create") {
      const count = await db
        .prepare("SELECT COUNT(*) AS n FROM rooms WHERE owner=?")
        .bind(uid)
        .first();
      if (count.n >= 20)
        return json(
          {
            error: "This pilot allows twenty practice sessions per organiser.",
          },
          400,
        );
      const id = crypto.randomUUID().slice(0, 8).toUpperCase(),
        s = initial();
      await db.batch([
        db
          .prepare(
            "INSERT INTO rooms(id,owner,version,state,updated_at) VALUES (?,?,0,?,?)",
          )
          .bind(id, uid, JSON.stringify(s), Date.now()),
        db
          .prepare(
            "INSERT INTO memberships(room_id,user_id,country) VALUES (?,?,?)",
          )
          .bind(id, uid, "IN"),
      ]);
      return json({ room: id });
    }
    let row = await db
      .prepare("SELECT * FROM rooms WHERE id=?")
      .bind(String(a.room || ""))
      .first();
    if (!row) return json({ error: "Room not found." }, 404);
    if (a.type === "join") {
      if (JSON.parse(row.state).tick > 0)
        return json(
          {
            error:
              "Cabinet allocation closed at the first tick. Join a new practice session.",
          },
          409,
        );
      if (!countryCatalogue.some((c) => c.id === a.country))
        return json({ error: "Choose a country." }, 400);
      if (await member(db, row.id, uid))
        return json({ error: "You already have a cabinet in this room." }, 409);
      await db
        .prepare(
          "INSERT INTO memberships(room_id,user_id,country) VALUES (?,?,?)",
        )
        .bind(row.id, uid, a.country)
        .run();
      return json({ ok: true });
    }
    const m = access&&access.room===row.id?{country:access.country}:await member(db,row.id,uid);
    if (!m) return json({ error: "Cabinet access required." }, 403);
    if(access)row = await syncRoomRoster(db,row,access.humans);
    row = await syncRoomClock(db,row);
    const state = ensureCountries(JSON.parse(row.state), [...new Set([...(access?.humans||[]),m.country])]);
    const beats = await db
      .prepare(
        "SELECT country,heartbeat FROM broadcast_heartbeats WHERE room_id=?",
      )
      .bind(row.id)
      .all();
    for (const b of state.broadcasts) {
      const beat = beats.results.find((x: any) => x.country === b.country);
      if (
        b.end > Date.now() &&
        (beat?.heartbeat || b.start) + 30000 < Date.now()
      ) {
        b.end = Date.now();
        b.endTick = state.tick;
      }
    }
    if (a.type === "heartbeat") {
      if (
        !state.broadcasts.some(
          (b: any) => b.country === m.country && b.end > Date.now(),
        )
      )
        return json({ error: "Address has ended." }, 409);
      await db
        .prepare(
          "INSERT INTO broadcast_heartbeats(room_id,country,heartbeat) VALUES (?,?,?) ON CONFLICT(room_id,country) DO UPDATE SET heartbeat=excluded.heartbeat",
        )
        .bind(row.id, m.country, Date.now())
        .run();
      return json({ ok: true });
    }
    if (a.type === "signals") {
      const after = Number(a.after) || 0;
      const signals = await db
        .prepare(
          "SELECT id,sender,payload FROM signals WHERE room_id=? AND recipient=? AND id>? ORDER BY id LIMIT 100",
        )
        .bind(row.id, m.country, after)
        .all();
      return json({ signals: signals.results });
    }
    if (a.type === "signal") {
      if (
        !Object.hasOwn(state.countries,a.to) ||
        !a.payload ||
        JSON.stringify(a.payload).length > 12000
      )
        return json({ error: "Invalid media signal." }, 400);
      const live = state.broadcasts.filter((b: any) => b.end > Date.now());
      const senderLive = live.some((b: any) => b.country === m.country),
        receiverLive = live.some((b: any) => b.country === a.to);
      if (
        (a.payload.watch && !receiverLive) ||
        (a.payload.offer && !senderLive) ||
        (a.payload.answer && !receiverLive) ||
        (!senderLive && !receiverLive)
      )
        return json(
          { error: "No authorised live address for this signal." },
          403,
        );
      await db.batch([
        db
          .prepare(
            "INSERT INTO signals(room_id,sender,recipient,payload,created_at) VALUES (?,?,?,?,?)",
          )
          .bind(row.id, m.country, a.to, JSON.stringify(a.payload), Date.now()),
        db
          .prepare("DELETE FROM signals WHERE created_at<?")
          .bind(Date.now() - 600000),
      ]);
      return json({ ok: true });
    }
    const prior = await db
      .prepare(
        "SELECT actor,payload FROM command_receipts WHERE room_id=? AND request_id=?",
      )
      .bind(row.id, String(a.requestId || ""))
      .first();
    if (prior) {
      if (prior.actor !== uid || prior.payload !== JSON.stringify(a))
        return json(
          { error: "Request ID already used for another action." },
          409,
        );
      return json({ ok: true, duplicate: true });
    }
    if(!Number.isSafeInteger(a.version)||a.version<0||a.version>row.version)
      return json({error:"Invalid world version. Refresh the room."},409);
    const revisions = (state as any).decisionRevisions || {epoch:row.version,barrier:row.version,fields:{}};
    const planKey=m.country+':plan:'+a.plan;
    const field=['tax','budget'].includes(a.type)?m.country+':'+a.type:
      a.type==='cabinetContribute'?planKey+':'+((access?access.admin:row.owner===uid)?a.role:access?.seat):
      ['cabinetApprove','cabinetRevise','cabinetCancel','cabinetReopen'].includes(a.type)?planKey:
      a.type==='pressCorrect'?m.country+':briefing:'+a.briefing:null;
    const changedSinceReview = a.version < revisions.epoch || a.version < revisions.barrier || (revisions.tick!==undefined && revisions.tick!==state.tick) ||
      (field && a.version < (revisions.fields[field] || 0));
    if(a.version!==row.version && (!revalidatable.has(a.type)||changedSinceReview))
      return json({error:"This decision's context changed. Review the updated state and try again."},409);
    const people = access ? {results:[]} : await db
      .prepare("SELECT country FROM memberships WHERE room_id=?")
      .bind(row.id)
      .all();
    const s = command(
      state,
      m.country,
      a,
      (access?access.admin:row.owner === uid),
      (access?access.humans:people.results.map((p:any)=>p.country)) as string[],
      {seat:access?.seat,uid},
    );
    (s as any).decisionRevisions={...revisions,tick:state.tick,fields:{...revisions.fields,...(field?{[field]:s.version}:{}),...(a.type==='cabinetContribute'?{[planKey]:s.version}:{})},
      barrier:revalidatable.has(a.type)?revisions.barrier:s.version};
    const writes = [
      db
        .prepare(
          "UPDATE rooms SET state=?,version=?,updated_at=? WHERE id=? AND version=?",
        )
        .bind(JSON.stringify(s), s.version, Date.now(), row.id, row.version),
      db
        .prepare(
          "INSERT INTO command_receipts(room_id,request_id,actor,payload) SELECT ?,?,?,? WHERE EXISTS (SELECT 1 FROM rooms WHERE id=? AND version=? AND state=?) ON CONFLICT(room_id,request_id) DO NOTHING",
        )
        .bind(
          row.id,
          a.requestId,
          uid,
          JSON.stringify(a),
          row.id,
          s.version,
          JSON.stringify(s),
        ),
    ];
    if (a.type === "broadcast")
      writes.push(
        db
          .prepare(
            "INSERT INTO broadcast_heartbeats(room_id,country,heartbeat) SELECT ?,?,? WHERE EXISTS (SELECT 1 FROM rooms WHERE id=? AND version=? AND state=?) ON CONFLICT(room_id,country) DO UPDATE SET heartbeat=excluded.heartbeat",
          )
          .bind(
            row.id,
            m.country,
            Date.now(),
            row.id,
            s.version,
            JSON.stringify(s),
          ),
      );
    const result = await db.batch(writes);
    if (!result[0].meta.changes) {
      if(attempt<24){
        await new Promise(resolve=>setTimeout(resolve,10+Math.random()*Math.min(200,20*(attempt+1))));
        return executePOST(retryRequest,db,uid,access,attempt+1);
      }
      return json({error:"The room is busy. Refresh and retry this decision."},409);
    }
    return json({ ok: true });
  } catch (e: any) {
    return json(
      {
        error: /UNIQUE/.test(e.message)
          ? "That cabinet is already occupied."
          : e.message || "Action failed.",
      },
      400,
    );
  }
}
