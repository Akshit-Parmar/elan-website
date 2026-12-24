import {recover} from './recovery.ts';
import {handleGET,handlePOST} from '../lib/game/server.ts';
import {syncRoomClock} from '../lib/game/worldClock.ts';
// This binding is internal: websiteFetch verifies fresh session and role first.
export function localDatabase(storage:any){
 const prepare=(query:string,args:any[]=[]):any=>{
  const execute=()=>{const results=storage.sql.exec(query,...args).toArray();const changes=/^\s*SELECT\b/i.test(query)?0:storage.sql.exec('SELECT changes() AS n').one().n;return {results,meta:{changes}}};
  return {bind:(...a:any[])=>prepare(query,a),first:async()=>execute().results[0]||null,all:async()=>execute(),run:async()=>execute(),execute};
 };
 return {prepare,batch:async(statements:any[])=>storage.transactionSync(()=>statements.map(s=>s.execute()))};
}
const schema=`
CREATE TABLE IF NOT EXISTS rooms(id TEXT PRIMARY KEY,owner TEXT NOT NULL,version INTEGER NOT NULL DEFAULT 0,state TEXT NOT NULL,updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS memberships(room_id TEXT NOT NULL,user_id TEXT NOT NULL,country TEXT NOT NULL,PRIMARY KEY(room_id,user_id),UNIQUE(room_id,country));
CREATE TABLE IF NOT EXISTS signals(id INTEGER PRIMARY KEY AUTOINCREMENT,room_id TEXT NOT NULL,sender TEXT NOT NULL,recipient TEXT NOT NULL,payload TEXT NOT NULL,created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS command_receipts(room_id TEXT NOT NULL,request_id TEXT NOT NULL,actor TEXT NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(room_id,request_id));
CREATE TABLE IF NOT EXISTS broadcast_heartbeats(room_id TEXT NOT NULL,country TEXT NOT NULL,heartbeat INTEGER NOT NULL,PRIMARY KEY(room_id,country));
`;
export class RoomCoordinator {
 ctx:any;env:any;db:any;tail:Promise<any>=Promise.resolve();
 reads=new Map<string,{version:number;body:string;tag:string;due:number}>();
 constructor(ctx:any,env:any){this.ctx=ctx;this.env=env;ctx.storage.sql.exec(schema);this.db=localDatabase(ctx.storage)}
 exclusive<T>(fn:()=>Promise<T>):Promise<T>{const job=this.tail.then(fn);this.tail=job.catch(()=>{});return job}
 async initialise(room:string){
  const existing=await this.db.prepare('SELECT id FROM rooms LIMIT 1').first();
  if(existing){if(existing.id!==room)throw Error('Room identity mismatch');return true}
  const tables=['rooms','memberships','signals','command_receipts','broadcast_heartbeats'];
  const snapshots=await this.env.DB.batch(tables.map(t=>this.env.DB.prepare(`SELECT * FROM ${t} WHERE ${t==='rooms'?'id':'room_id'}=?`).bind(room)));
  if(!snapshots[0].results.length)return false;
  this.ctx.storage.transactionSync(()=>{
   for(let i=0;i<tables.length;i++)for(const row of snapshots[i].results){const keys=Object.keys(row);this.ctx.storage.sql.exec(`INSERT INTO ${tables[i]} (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')})`,...keys.map(k=>row[k]));}
  });return true;
 }
 async schedule(){const row=await this.db.prepare('SELECT state FROM rooms LIMIT 1').first();const state=row&&JSON.parse(row.state);if(state?.status==='Running'&&state.worldClock){if(await this.ctx.storage.getAlarm()===null)await this.ctx.storage.setAlarm(Date.now()+30000)}else await this.ctx.storage.deleteAlarm()}
 async fetch(request:Request){return this.exclusive(async()=>{
  const p:any=await request.json();
  if(!/^[A-Z0-9]{8}$/.test(p.room||''))return Response.json({error:'Invalid room'},{status:400});
  if(!await this.initialise(p.room))return Response.json({error:'Room not found'},{status:404});
  let response:Response;
  if(!p.clock&&(!p.uid||p.context?.room!==p.room))return Response.json({error:'Room access required'},{status:403});
  const key=JSON.stringify([p.room,p.context?.country,p.context?.admin,p.context?.observer,p.context?.seat,p.context?.humans]);
  if(p.method==='GET'&&!p.clock){
   const cached=this.reads.get(key);
   if(cached&&Date.now()<cached.due){
    const row=await this.db.prepare('SELECT version FROM rooms WHERE id=?').bind(p.room).first();
    if(row?.version===cached.version){
     const unchanged=String(p.headers?.['if-none-match']||'').split(',').some(v=>v.trim().replace(/^W\//,'')===cached.tag);
     return new Response(unchanged?null:cached.body,{status:unchanged?304:200,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store',ETag:cached.tag}});
    }
    this.reads.clear();
   }
  }else this.reads.clear();
  if(p.clock){const row=await this.db.prepare('SELECT * FROM rooms WHERE id=?').bind(p.room).first();await syncRoomClock(this.db,row);response=Response.json({ok:true})}
  else {
   if(!p.uid||p.context?.room!==p.room)return Response.json({error:'Room access required'},{status:403});
   const r=new Request(p.url,{method:p.method,headers:p.headers,body:p.method==='POST'?p.body:undefined});
   response=p.method==='GET'?await handleGET(r,this.db,p.uid,false,p.context):p.method==='POST'?await handlePOST(r,this.db,p.uid,p.context):new Response(null,{status:405});
  }
  await this.schedule();
  if(p.method==='GET'&&response.status===200){
   const body=await response.clone().text();const data=JSON.parse(body);const w=data.state;
   if(w&&!w.broadcasts?.length){
    const due=w.status==='Running'&&w.worldClock?w.worldClock.lastReal+(1-w.worldClock.fraction)*w.worldClock.minutesPerHour*60000:Infinity;
    if(this.reads.size>=128)this.reads.clear();this.reads.set(key,{body,tag:response.headers.get('etag')||'',version:w.version,due});
   }
  }
  return response;
 })}
 async alarm(){return this.exclusive(async()=>{this.reads.clear();const row=await this.db.prepare('SELECT * FROM rooms LIMIT 1').first();if(row)await syncRoomClock(this.db,row);await this.schedule()})}
}
export async function roomRequest(r:Request,env:any,uid:string,context:any){
 if(!env.ROOMS)return r.method==='GET'?handleGET(r,env.DB,uid,false,context):handlePOST(r,env.DB,uid,context);
 const body=r.method==='POST'?await r.text():undefined;
 let replaySafe=r.method==='GET';
 if(body){try{const a=JSON.parse(body);replaySafe=typeof a.requestId==='string'&&a.requestId.length>0&&!['create','join','signals','signal','heartbeat'].includes(a.type)}catch{}}
 const payload=JSON.stringify({room:context.room,uid,context,url:r.url,method:r.method,headers:{'if-none-match':r.headers.get('if-none-match')||'',prefer:r.headers.get('prefer')||''},body});
 return recover(()=>env.ROOMS.get(env.ROOMS.idFromName(context.room)).fetch('https://room.internal/game',{method:'POST',body:payload}),replaySafe?2:1);
}
// Discovers existing rooms on first deployment. DO storage becomes authoritative.
export async function scheduledRooms(env:any){let cursor='';for(let page=0;page<100;page++){
 const rows=await env.DB.prepare('SELECT id FROM rooms WHERE id>? ORDER BY id LIMIT 50').bind(cursor).all();
 await Promise.all(rows.results.map(async(row:any)=>{try{const r=await env.ROOMS.get(env.ROOMS.idFromName(row.id)).fetch('https://room.internal/clock',{method:'POST',body:JSON.stringify({room:row.id,clock:true})});if(!r.ok)console.error('Room clock failed',row.id,r.status)}catch{console.error('Room clock unavailable',row.id)}}));
 if(rows.results.length<50)break;cursor=rows.results.at(-1).id;
}}
