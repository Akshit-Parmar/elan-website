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
