import {test} from 'node:test';import assert from 'node:assert/strict';
import {database} from './sqlite-adapter.ts';import {handleGET,handlePOST} from '../lib/game/server.ts';
async function fixture(){const db=database(),r=await handleGET(new Request('https://test/api/game'),db,'owner',true),initial:any=await r.json();return {db,room:initial.room};}
function post(db:any,room:string,body:any,uid='owner',country='IN') {return handlePOST(new Request('https://test/api/game',{method:'POST',body:JSON.stringify({room,...body})}),db,uid,{room,country,admin:uid==='owner',humans:['IN','JP'],seat:'finance'});}
async function state(db:any,room:string){return JSON.parse((await db.prepare('SELECT state FROM rooms WHERE id=?').bind(room).first()).state)}
test('separate isolate queues converge through D1 CAS without losing 100 independent messages',async()=>{
 const {db,room}=await fixture();
 const initial=await state(db,room);
 // Each wrapper has its own admission queue, so this exercises actual CAS retry.
 const responses=await Promise.all(Array.from({length:100},(_,i)=>post({...db},room,{type:'message',to:i%2?'IN':'JP',text:'Test '+i,version:initial.version,requestId:crypto.randomUUID()},'actor'+i,i%2?'JP':'IN')));
 // Per-country message limit is enforced even under concurrent rebasing.
 assert.equal(responses.filter(r=>r.status===200).length,40);
 assert.equal(responses.filter(r=>r.status===400).length,60);
 const s=await state(db,room);assert.equal(s.messages.length,40);assert.equal(s.version,initial.version+40);
});
test('parallel duplicate IDs debit once; another actor cannot reuse the receipt',async()=>{
 const {db,room}=await fixture();const a={type:'project',project:'clinic',version:0,requestId:crypto.randomUUID()};
 const rs=await Promise.all(Array.from({length:20},()=>post({...db},room,a)));
 assert.ok(rs.every(r=>r.status===200));const s=await state(db,room);assert.equal(s.countries.IN.projects.length,1);assert.equal(s.version,1);
 assert.equal((await post(db,room,a,'different')).status,409);
});
test('parallel purchases cannot overspend shared treasury',async()=>{
 const {db,room}=await fixture(),s=await state(db,room);s.countries.IN.treasury=50;
 await db.prepare('UPDATE rooms SET state=? WHERE id=?').bind(JSON.stringify(s),room).run();
 const rs=await Promise.all(['clinic','solar'].map(project=>post({...db},room,{type:'project',project,version:0,requestId:crypto.randomUUID()})));
 assert.deepEqual(rs.map(r=>r.status).sort(),[200,400]);const final=await state(db,room);assert.equal(final.countries.IN.projects.length,1);assert.ok(final.countries.IN.treasury>=0);
});
test('unrelated statements do not block tax, but stale tax cannot overwrite newer tax',async()=>{
 const {db,room}=await fixture();assert.equal((await post(db,room,{type:'statement',title:'Update',body:'Test',version:0,requestId:crypto.randomUUID()})).status,200);
 assert.equal((await post(db,room,{type:'tax',value:20,version:0,requestId:crypto.randomUUID()})).status,200);
 assert.equal((await post(db,room,{type:'tax',value:25,version:0,requestId:crypto.randomUUID()})).status,409);
 const s=await state(db,room);assert.equal(s.countries.IN.pendingTax,20);
 const view:any=await (await handleGET(new Request('https://test/api/game?room='+room),db,'owner',true)).json();assert.equal(view.state.decisionRevisions,undefined);
});
test('cabinet contributions from different seats merge; approval must review both',async()=>{
 const {db,room}=await fixture();
 assert.equal((await post(db,room,{type:'cabinetCreate',title:'Flood preparation',reason:'Protect the community during the next flood.',owner:'science',action:{type:'project',project:'clinic'},version:0,requestId:crypto.randomUUID()})).status,200);
 const s=await state(db,room),plan=s.cabinetPlans[0].id;
 const rows=await Promise.all(['science','finance'].map(role=>post({...db},room,{type:'cabinetContribute',role,plan,revision:1,note:'Resources reviewed for this plan.',version:s.version,requestId:crypto.randomUUID()})));
 assert.ok(rows.every(r=>r.status===200));
 assert.equal((await post(db,room,{type:'cabinetApprove',plan,revision:1,publicFacts:'The clinic plan is funded and ready.',version:s.version,requestId:crypto.randomUUID()})).status,409);
 const updated=await state(db,room);assert.ok(updated.cabinetPlans[0].contributions.science);assert.ok(updated.cabinetPlans[0].contributions.finance);
 assert.equal((await post(db,room,{type:'cabinetApprove',plan,revision:1,publicFacts:'The clinic plan is funded and ready.',version:updated.version,requestId:crypto.randomUUID()})).status,200);
});
