import {test} from 'node:test';
import assert from 'node:assert/strict';
import {database} from './sqlite-adapter.ts';
import {handleGET} from '../lib/game/server.ts';

test('100 concurrent authenticated reads preserve cabinet views without redundant membership or heartbeat queries',async()=>{
 const db=database();
 const created=await handleGET(new Request('https://test.example/api/game'),db,'owner',true);
 const seed:any=await created.json();assert.equal(created.status,200);
 const queries:string[]=[];
 const measured={...db,prepare:(sql:string)=>{queries.push(sql);return db.prepare(sql)}};
 const responses=await Promise.all(Array.from({length:100},(_,i)=>{
  const country=i%2?'JP':'IN';
  return handleGET(new Request('https://test.example/api/game?room='+seed.room),measured,'participant-'+i,true,{room:seed.room,country,admin:false,seat:'finance',humans:['IN','JP']});
 }));
 for(let i=0;i<responses.length;i++){
  assert.equal(responses[i].status,200);const result:any=await responses[i].json();
  assert.equal(result.country,i%2?'JP':'IN');assert.equal(result.admin,false);
  assert.equal(result.access.seat,'finance');
  const other=result.country==='IN'?'JP':'IN';
  assert.equal(result.state.countries[other].public,true);
  assert.equal(result.state.countries[other].treasury,undefined);
  assert.equal(typeof result.state.countries[result.country].treasury,'number');
 }
 assert.equal(queries.filter(q=>q.includes('FROM memberships')).length,0);
 assert.equal(queries.filter(q=>q.includes('FROM broadcast_heartbeats')).length,0);
});

test('unchanged polls avoid payloads; changed state and changed roles are delivered',async()=>{
 const db=database(),seed:any=await(await handleGET(new Request('https://test/api/game'),db,'owner',true)).json();
 const context={room:seed.room,country:'IN',admin:false,seat:'finance',humans:['IN']};
 const req=(tag='')=>new Request('https://test/api/game?room='+seed.room,{headers:tag?{'If-None-Match':tag}:{}});
 const first=await handleGET(req(),db,'player',true,context),tag=first.headers.get('etag')!;assert.ok(tag);
 assert.equal((await handleGET(req('W/'+tag),db,'player',true,context)).status,304);
 assert.equal((await handleGET(req('"unrelated", W/'+tag),db,'player',true,context)).status,304);
 assert.equal((await handleGET(req('"unrelated"'),db,'player',true,context)).status,200);
 const next=await handleGET(req(tag),db,'player',true,context);assert.equal(next.status,304);assert.equal(await next.text(),'');
 assert.equal((await handleGET(req(tag),db,'player',true,{...context,seat:'science'})).status,200);
 assert.equal((await handleGET(req(tag),db,null,true,context)).status,401);
 await db.prepare("UPDATE rooms SET version=version+1,state=json_set(state,'$.version',version+1) WHERE id=?").bind(seed.room).run();
 assert.equal((await handleGET(req(tag),db,'player',true,context)).status,200);
});

import {handlePOST} from '../lib/game/server.ts';
import {acceptsSnapshot} from '../app/snapshot-order.ts';
test('decision response carries only the authorised snapshot, supports replay and old clients',async()=>{
 const db=database(),seed:any=await(await handleGET(new Request('https://test/api/game'),db,'owner',true)).json();
 const access={room:seed.room,country:'IN',admin:false,seat:'finance',humans:['IN','JP']};
 const action={room:seed.room,type:'tax',value:20,version:seed.state.version,requestId:crypto.randomUUID()};
 const post=(body:any,prefer=true,context=access)=>handlePOST(new Request('https://test/api/game',{method:'POST',headers:prefer?{Prefer:'return=representation'}:{},body:JSON.stringify(body)}),db,'player',context);
 const response=await post(action);assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
 const first:any=await response.json();assert.equal(first.snapshot.state.countries.IN.pendingTax,20);assert.equal(first.snapshot.state.countries.JP.treasury,undefined);assert.equal(first.snapshot.access.seat,'finance');assert.ok(first.stateTag);
 const duplicate:any=await(await post(action)).json();assert.equal(duplicate.duplicate,true);assert.deepEqual(duplicate.snapshot,first.snapshot);
 assert.equal((await handleGET(new Request('https://test/api/game?room='+seed.room,{headers:{'If-None-Match':first.stateTag}}),db,'player',false,access)).status,304);
 const legacy:any=await(await post(action,false)).json();assert.equal(legacy.snapshot,undefined);assert.equal(legacy.duplicate,true);
 const rejected=await post({...action,requestId:crypto.randomUUID(),version:99999});assert.equal(rejected.status,409);assert.equal((await rejected.json() as any).snapshot,undefined);
 const denied=await handlePOST(new Request('https://test/api/game',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(action)}),db,null,access);assert.equal(denied.status,401);assert.equal((await denied.json() as any).snapshot,undefined);
 const manager:any=await(await post(action,true,{...access,admin:true})).json();assert.equal(typeof manager.snapshot.state.countries.JP.treasury,'number');
});
test('older in-flight poll cannot undo a decision snapshot; role changes still apply',()=>{
 const current={room:'ROOM',country:'IN',admin:false,access:{seat:'finance'},state:{version:3}};
 assert.equal(acceptsSnapshot(current,{...current,state:{version:2}}),false);
 assert.equal(acceptsSnapshot(current,{...current,state:{version:3}}),true);
 assert.equal(acceptsSnapshot(current,{...current,state:{version:4}}),true);
 assert.equal(acceptsSnapshot(current,{...current,access:{seat:'media'},state:{version:2}}),true);
 assert.equal(acceptsSnapshot(current,{...current,room:'OTHER',state:{version:0}}),true);
});
test('snapshot failure never reports an already committed decision as failed',async()=>{
 const db=database(),seed:any=await(await handleGET(new Request('https://test/api/game'),db,'owner',true)).json();
 let reads=0;
 const faulty={...db,prepare:(q:string)=>{if(q==='SELECT * FROM rooms WHERE id=?' && ++reads===2)throw Error('Snapshot unavailable');return db.prepare(q)}};
 const access={room:seed.room,country:'IN',admin:true,humans:['IN','JP']};
 const action={room:seed.room,type:'tax',value:20,version:0,requestId:crypto.randomUUID()};
 const r=await handlePOST(new Request('https://test/api/game',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(action)}),faulty,'owner',access);
 assert.equal(r.status,200);const body:any=await r.json();assert.equal(body.ok,true);assert.equal(body.snapshot,undefined);
 const saved:any=await(await handleGET(new Request('https://test/api/game?room='+seed.room),db,'owner',false,access)).json();assert.equal(saved.state.countries.IN.pendingTax,20);
});
