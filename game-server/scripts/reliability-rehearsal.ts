import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import {database} from '../tests/sqlite-adapter.ts';
import {handleGET} from '../lib/game/server.ts';
import {RoomCoordinator} from '../worker/room-coordinator.ts';
import {websiteFetch} from '../worker/website.ts';
function storage(){const db=new DatabaseSync(':memory:');let alarm:number|null=null;return {sql:{exec(q:string,...a:any[]){if(q.trim().startsWith('CREATE TABLE')){db.exec(q);return {toArray:()=>[]}}const s=db.prepare(q);const rows=s.columns().length?s.all(...a):(s.run(...a),[]);return {toArray:()=>rows,one:()=>rows[0]}}},transactionSync(fn:any){db.exec('BEGIN');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}},setAlarm:async(n:number)=>{alarm=n},getAlarm:async()=>alarm,deleteAlarm:async()=>{alarm=null}}}
const db=database();const seed:any=await(await handleGET(new Request('https://seed/api/game'),db,'manager',true)).json();
const humans=['IN','JP','US','GB','BR','ZA','CN','AU','SA','AE','FR','DE','CA','IT','ES','MX','ID','KR','TR','AR'];
const roles=['head','finance','foreign','science','media'];
const players=Array.from({length:100},(_,i)=>({uid:'player-'+i,country:humans[Math.floor(i/5)],seat:roles[i%5],manager:false,admin:false,paid:true,opened:true,room:seed.room,humans}));
const manager={...players[0],uid:'manager',manager:true,admin:true};
const object=new RoomCoordinator({storage:storage()},{DB:{...db,batch:async(ss:any[])=>Promise.all(ss.map(s=>s.all()))}});
const realFetch=globalThis.fetch;let authorityCalls=0,authFaults=0,readFaults=0,writeFaults=0,roomReads=0;const failedWrites=new Set();
globalThis.fetch=async(input:any,options:any)=>{
 if(String(input)!=='https://authority.test/access')return realFetch(input,options);
 const call=++authorityCalls;const token=new Headers(options.headers).get('authorization')!.replace('Bearer ','');
 await new Promise(r=>setTimeout(r,120));
 if([50,150,250,350].includes(call)){authFaults++;throw new TypeError('Injected authority connection reset');}
 const p=token==='manager'?manager:players.find(p=>p.uid===token);return p?Response.json(p):new Response(null,{status:401});
};
const env:any={CRISIS_ACCESS_RPC_URL:'https://authority.test/access',CRISIS_ACCESS_URL:'https://authority.test/access',SUPABASE_PUBLISHABLE_KEY:'test',ROOMS:{idFromName:(x:string)=>x,get:()=>({fetch:async(url:string,options:any)=>{
 const p=JSON.parse(options.body);
 if(p.method==='GET'&&[110,210,310,410].includes(++roomReads)){readFaults++;throw Object.assign(Error('Injected room connection reset'),{retryable:true});}
 const response=await object.fetch(new Request(url,options));
 if(p.method==='POST'){const a=JSON.parse(p.body);if(a.type==='project'&&!failedWrites.has(a.requestId)&&writeFaults<4&&response.status===200){failedWrites.add(a.requestId);writeFaults++;throw Object.assign(Error('Injected lost acknowledgement after commit'),{retryable:true});}}
 return response;
}})}};
let origin='';const server=createServer(async(req,res)=>{try{const chunks=[];for await(const chunk of req)chunks.push(chunk);const body=Buffer.concat(chunks);const r=await websiteFetch(new Request(origin+req.url,{method:req.method,headers:req.headers as any,...(body.length?{body}: {})}),env);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));}catch(e){res.statusCode=500;res.end(String(e))}});
await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+(server.address() as any).port;env.WEBSITE_ORIGIN=origin;
const measure=(rows:any[])=>{const t=rows.map(x=>x.ms).sort((a,b)=>a-b);return {count:rows.length,statuses:rows.reduce((a,x)=>(a[x.status]=(a[x.status]||0)+1,a),{}),p50_ms:t[Math.ceil(t.length*.5)-1],p95_ms:t[Math.ceil(t.length*.95)-1],max_ms:t.at(-1)}};
async function request(p:any,body?:any,tag?:string){const start=performance.now();const response=await fetch(origin+'/api/game',{method:body?'POST':'GET',headers:{Cookie:'elan_website='+p.uid,Origin:origin,...(body?{'Content-Type':'application/json',Prefer:'return=representation'}:{}),...(tag?{'If-None-Match':tag}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:response.status,ms:Math.round(performance.now()-start),tag:response.headers.get('etag'),data:response.status===304?null:await response.json() as any}}
try{
 const baseline=await request(manager);assert.equal(baseline.status,200);const version=baseline.data.state.version;
 const warm=await Promise.all(players.map(p=>request(p)));assert.ok(warm.every(x=>x.status===200));
 const actions=players.map((p,i)=>({room:seed.room,version,requestId:crypto.randomUUID(),...({head:{type:'directive',title:'Rehearsal directive '+i,body:'Coordinate this rehearsal cabinet response.'},finance:{type:'tax',value:20},foreign:{type:'message',to:humans[(Math.floor(i/5)+1)%20],text:'Rehearsal message '+i},science:{type:'project',project:'clinic'},media:{type:'statement',title:'Rehearsal statement '+i,body:'This is a synthetic rehearsal statement.'}} as any)[p.seat]}));
 const reads:any[]=[];const tags=warm.map(x=>x.tag);const poll=async()=>{for(let wave=0;wave<10;wave++){const batch=await Promise.all(players.map((p,i)=>request(p,undefined,tags[i]||undefined)));batch.forEach((x,i)=>{if(x.tag)tags[i]=x.tag;});reads.push(...batch);await new Promise(r=>setTimeout(r,100));}};
 const [writes]=await Promise.all([Promise.all(players.map((p,i)=>request(p,actions[i]))),poll()]);assert.ok(writes.every(x=>x.status===200));assert.ok(reads.every(x=>[200,304].includes(x.status)));
 for(let i=0;i<100;i++){const snap=writes[i].data.snapshot;assert.equal(snap.country,players[i].country);for(const [id,c] of Object.entries(snap.state.countries))if(id!==players[i].country)assert.equal((c as any).treasury,undefined);}
 const saved=(await request(manager)).data.state;assert.equal(saved.version,version+100);
 for(const country of humans){const c=saved.countries[country];assert.equal(c.pendingTax,20);assert.equal(c.projects.filter((p:any)=>p.id==='clinic').length,1);const project=c.projects.find((p:any)=>p.id==='clinic');assert.equal(c.treasury,baseline.data.state.countries[country].treasury-project.cost);assert.equal(c.materials,baseline.data.state.countries[country].materials-project.materials);}
 const replay=await Promise.all(players.map((p,i)=>request(p,actions[i])));assert.ok(replay.every(x=>x.status===200&&x.data.duplicate));assert.deepEqual((await request(manager)).data.state,saved);
 // Isolate repeated-read processing from network and authority latency.
 const internal=()=>new Request('https://room.internal/game',{method:'POST',body:JSON.stringify({room:seed.room,uid:'manager',context:{room:seed.room,country:'IN',admin:true,seat:'head',humans},url:'https://game.test/api/game?room='+seed.room,method:'GET'})});
 const bench=async(clear:boolean)=>{const start=performance.now();for(let i=0;i<200;i++){if(clear)object.reads.clear();const r=await object.fetch(internal());assert.equal(r.status,200);await r.arrayBuffer();}return Math.round(performance.now()-start)};
 const uncachedMs=await bench(true),cachedMs=await bench(false);
 const result={repeated_read_processing:{requests:200,uncached_ms:uncachedMs,cached_ms:cachedMs},environment:'Local HTTP gateway and SQLite room coordinator; simulated 120ms fresh authority checks',players:100,decisions:measure(writes),reads:measure(reads),duplicate_replays:measure(replay),injected_failures:{authority:authFaults,room_reads:readFaults,lost_write_acknowledgements:writeFaults},authorityCalls,all_saved_once:true,private_country_checks:100};
 assert.equal(authFaults,4);assert.equal(readFaults,4);assert.equal(writeFaults,4);console.log(JSON.stringify(result,null,2));
}finally{globalThis.fetch=realFetch;server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()));}
