import {test} from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';
import {RoomCoordinator,localDatabase} from '../worker/room-coordinator.ts';import {database} from './sqlite-adapter.ts';import {handleGET,handlePOST} from '../lib/game/server.ts';
function storage(){const db=new DatabaseSync(':memory:');let alarm:number|null=null;return {sql:{exec(q:string,...a:any[]){if(q.trim().startsWith('CREATE TABLE')){db.exec(q);return {toArray:()=>[]}}const s=db.prepare(q);const rows=s.columns().length?s.all(...a):(s.run(...a),[]);return {toArray:()=>rows,one:()=>rows[0]}}},transactionSync(fn:any){db.exec('BEGIN');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}},setAlarm:async(n:number)=>{alarm=n},getAlarm:async()=>alarm,deleteAlarm:async()=>{alarm=null}}}
async function fixture(){const db=database();const initial:any=await(await handleGET(new Request('https://test/api/game'),db,'owner',true)).json();const st=storage();let imports=0;const env={DB:{...db,batch:async(ss:any[])=>{imports++;return Promise.all(ss.map(s=>s.all()))}}};const ctx={storage:st};const object=new RoomCoordinator(ctx,env);const context={room:initial.room,country:'IN',admin:true,seat:'head',humans:['IN','JP']};const call=(obj:any,body?:any,extra:any={})=>obj.fetch(new Request('https://internal',{method:'POST',body:JSON.stringify({room:initial.room,uid:'owner',context,url:'https://test/api/game?room='+initial.room,method:body?'POST':'GET',body:body?JSON.stringify({room:initial.room,...body}):undefined,...extra})}));return {db,initial,ctx,env,object,call,imports:()=>imports}}
test('imports once, persists decisions and receipts across object reconstruction',async()=>{const f=await fixture();const a={type:'project',project:'clinic',version:0,requestId:crypto.randomUUID()};
 // Legacy receipt must migrate, preventing a retry from spending twice.
 assert.equal((await handlePOST(new Request('https://test/api/game',{method:'POST',body:JSON.stringify({room:f.initial.room,...a})}),f.db,'owner',{room:f.initial.room,country:'IN',admin:true,humans:['IN','JP']})).status,200);
 const first=await f.call(f.object,a);assert.equal(first.status,200);assert.equal((await first.json()).duplicate,true);
 const state:any=await(await f.call(f.object)).json();const action={type:'tax',value:20,version:state.state.version,requestId:crypto.randomUUID()};assert.equal((await f.call(f.object,action)).status,200);
 const revived=new RoomCoordinator(f.ctx,f.env);assert.equal((await(await f.call(revived,action)).json()).duplicate,true);const final:any=await(await f.call(revived)).json();assert.equal(final.state.countries.IN.pendingTax,20);assert.equal(final.state.countries.IN.projects.filter((p:any)=>p.id==='clinic').length,1);assert.equal(f.imports(),1);
});
test('internal context cannot cross rooms and conditional responses survive routing',async()=>{const f=await fixture();const r=await f.call(f.object);assert.equal(r.status,200);const tag=r.headers.get('etag');assert.equal((await f.call(f.object,undefined,{headers:{'if-none-match':tag}})).status,304);assert.equal((await f.call(f.object,undefined,{context:{room:'WRONG123'}})).status,403)});
test('local batches roll back atomically',async()=>{const s=storage();s.sql.exec('CREATE TABLE x(id TEXT PRIMARY KEY)');const db=localDatabase(s);await assert.rejects(db.batch([db.prepare('INSERT INTO x VALUES (?)').bind('same'),db.prepare('INSERT INTO x VALUES (?)').bind('same')]));assert.equal((await db.prepare('SELECT * FROM x').all()).results.length,0)});

test('room clock and alarms settle once and preserve their deadline during polls',async()=>{const f=await fixture();const state=f.initial.state;state.status='Running';state.worldClock={epoch:Date.UTC(2027,5,1),minutesPerHour:1,lastReal:Date.now()-125000,fraction:0,humanCountries:['IN','JP']};await f.db.prepare('UPDATE rooms SET state=? WHERE id=?').bind(JSON.stringify(state),f.initial.room).run();const first:any=await(await f.call(f.object)).json();assert.equal(first.state.tick,2);const deadline=await f.ctx.storage.getAlarm();assert.ok(deadline);await f.call(f.object);assert.equal(await f.ctx.storage.getAlarm(),deadline);await f.object.alarm();const next:any=await(await f.call(f.object)).json();assert.equal(next.state.tick,2);});

test('100 concurrent decisions return scoped snapshots and replay exactly once through the coordinator',async()=>{
 const f=await fixture();
 const humans=['IN','JP','US','GB','BR','ZA','CN','AU','SA','AE','FR','DE','CA','IT','ES','MX','ID','KR','TR','AR'];
 const baseline:any=await(await f.call(f.object,undefined,{context:{room:f.initial.room,country:'IN',admin:true,humans}})).json();
 const commands=Array.from({length:100},(_,i)=>({type:'message',to:humans[(i%20+1)%20],text:'Concurrent decision '+i,version:baseline.state.version,requestId:crypto.randomUUID()}));
 const call=(i:number)=>f.call(f.object,commands[i],{uid:'player-'+i,headers:{prefer:'return=representation'},context:{room:f.initial.room,country:humans[i%20],admin:false,seat:'foreign',humans}});
 const results=await Promise.all(commands.map((_,i)=>call(i)));
 for(let i=0;i<100;i++){
  assert.equal(results[i].status,200);const v:any=await results[i].json();assert.ok(v.ok);assert.equal(v.snapshot.country,humans[i%20]);
  assert.equal(typeof v.snapshot.state.countries[humans[i%20]].treasury,'number');assert.equal(v.snapshot.state.countries[humans[(i%20+1)%20]].treasury,undefined);
 }
 const final:any=await(await f.call(f.object)).json();assert.equal(final.state.messages.length,100);assert.equal(final.state.version,baseline.state.version+100);
 const replays=await Promise.all(commands.map((_,i)=>call(i)));
 for(const response of replays){assert.equal(response.status,200);assert.equal((await response.json()).duplicate,true);}
 const after:any=await(await f.call(f.object)).json();assert.deepEqual(after.state,final.state);
});

test('website-to-room transport forwards representation preference',async()=>{
 const {roomRequest}=await import('../worker/room-coordinator.ts');let payload:any;
 const env={ROOMS:{idFromName:(s:string)=>s,get:()=>({fetch:async(_:string,options:any)=>{payload=JSON.parse(options.body);return Response.json({ok:true})}})}};
 await roomRequest(new Request('https://test/api/game',{method:'POST',headers:{Prefer:'return=representation'},body:'{}'}),env,'owner',{room:'TESTROOM'});
 assert.equal(payload.headers.prefer,'return=representation');
});

test('unchanged views use a version check, but writes and role changes invalidate cached delivery',async()=>{
 const f=await fixture();const first:any=await(await f.call(f.object)).json();
 const original=f.object.db.prepare;const queries:string[]=[];f.object.db.prepare=(q:string)=>{queries.push(q);return original(q)};
 const cached:any=await(await f.call(f.object)).json();assert.deepEqual(cached,first);
 assert.equal(queries.filter(q=>q==='SELECT version FROM rooms WHERE id=?').length,1);
 assert.equal(queries.filter(q=>q==='SELECT state FROM rooms LIMIT 1').length,0);
 await f.call(f.object,{type:'tax',value:20,version:first.state.version,requestId:crypto.randomUUID()});
 const next:any=await(await f.call(f.object)).json();assert.equal(next.state.countries.IN.pendingTax,20);
 const restricted:any=await(await f.call(f.object,undefined,{context:{room:f.initial.room,country:'JP',admin:false,seat:'finance',humans:['IN','JP']}})).json();assert.equal(restricted.country,'JP');assert.equal(restricted.state.countries.IN.treasury,undefined);
});
test('cached running-world snapshot expires at settlement deadline',async()=>{
 const f=await fixture();const state=f.initial.state;const now=Date.now();state.status='Running';state.worldClock={epoch:Date.UTC(2027,5,1),minutesPerHour:1,lastReal:now,fraction:0,humanCountries:['IN','JP']};
 await f.db.prepare('UPDATE rooms SET state=? WHERE id=?').bind(JSON.stringify(state),f.initial.room).run();
 const first:any=await(await f.call(f.object)).json();assert.equal(first.state.tick,0);
 const original=Date.now;Date.now=()=>now+61000;
 try{const next:any=await(await f.call(f.object)).json();assert.equal(next.state.tick,1);}finally{Date.now=original;}
});

test('20 cabinets with five seats save 100 mixed decisions and replay without duplicate spending',async()=>{
 const f=await fixture();const humans=['IN','JP','US','GB','BR','ZA','CN','AU','SA','AE','FR','DE','CA','IT','ES','MX','ID','KR','TR','AR'];
 const initial:any=await(await f.call(f.object,undefined,{context:{room:f.initial.room,country:'IN',admin:true,humans}})).json();
 const seats=['head','finance','foreign','science','media'];
 const commands=Array.from({length:100},(_,i)=>{
  const country=humans[Math.floor(i/5)],seat=seats[i%5];
  const action:any=[{type:'directive',title:'Cabinet plan',body:'Protect residents and coordinate resources.'},{type:'tax',value:20},{type:'message',to:humans[(Math.floor(i/5)+1)%20],text:'Request cabinet coordination.'},{type:'project',project:'clinic'},{type:'statement',title:'Public update',body:'Our cabinet is reviewing local requirements.'}][i%5];
  return {country,seat,action:{...action,version:initial.state.version,requestId:crypto.randomUUID()}};
 });
 const call=(c:any,i:number)=>f.call(f.object,c.action,{uid:'mixed-player-'+i,headers:{prefer:'return=representation'},context:{room:f.initial.room,country:c.country,admin:false,seat:c.seat,humans}});
 const results=await Promise.all(commands.map(call));
 for(let i=0;i<100;i++){assert.equal(results[i].status,200,await results[i].clone().text());const v:any=await results[i].json();assert.equal(v.snapshot.country,commands[i].country);}
 const saved:any=await(await f.call(f.object)).json();
 for(const c of commands)assert.ok(saved.state.receipts.some((r:any)=>r.id===c.action.requestId&&r.country===c.country));
 for(const r of await Promise.all(commands.map(call))){assert.equal(r.status,200);assert.equal((await r.json()).duplicate,true)}
 const after:any=await(await f.call(f.object)).json();assert.deepEqual(after.state,saved.state);
});
