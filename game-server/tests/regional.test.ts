import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,command,settle,total} from '../lib/game/engine.ts';
import {deployRegional,responseError,settleRegional} from '../lib/game/regional.ts';
import {parseSave} from '../lib/game/save.ts';
let seq=0;const humans=['IN','US','GB','JP','CN','AE','SA','BR','ZA','AU'];
const act=(w:any,action:string,id='IN',incident='regional-IN')=>command(w,id,{type:'regionalResponse',incident,action,requestId:`regional-${seq++}`},false,humans);
test('regional orders debit each resource exactly once and do not mutate input',()=>{
 const input=initial();const payload={type:'regionalResponse',incident:'regional-IN',action:'shelter',requestId:'retry'};
 const w=command(input,'IN',payload,false,humans);assert.equal(input.countries.IN.treasury,160);assert.equal(w.countries.IN.treasury,148);assert.equal(w.countries.IN.food,60);assert.equal(w.countries.IN.fuel,42);
 assert.deepEqual(command(w,'IN',payload,false,humans),w);assert.equal(w.regional![0].deployments[0].done,false);
});
test('country ownership, unknown action, insufficient stock and slots are enforced atomically',()=>{
 const w=initial();assert.throws(()=>act(w,'shelter','US'),/Only this country/);assert.throws(()=>act(w,'__proto__'),/Unknown/);assert.throws(()=>act(w,'constructor'),/Unknown/);
 w.regional![0].phase='Impact';w.countries.IN.medicine=0;assert.throws(()=>act(w,'medical'),/Insufficient medicine/);assert.equal(w.countries.IN.treasury,160);
 let v=act(initial(),'warning');v=act(v,'shelter');v.regional![0].phase='Impact';assert.throws(()=>act(v,'logistics'),/Two deployments/);assert.throws(()=>act(w,'repair'),/recovery/);
});
test('warning and shelter reduce damage and displacement only after arrival',()=>{
 const raw=initial(),prepared=act(act(initial(),'warning'),'shelter');assert.equal(prepared.regional![0].protection,0);
 for(let i=0;i<8;i++){settle(raw,humans);settle(prepared,humans)}
 assert.equal(prepared.regional![0].phase,'Impact');assert.equal(prepared.regional![0].services.water,83);assert.equal(raw.regional![0].services.water,78);
 assert.ok(prepared.regional![0].displaced<raw.regional![0].displaced);assert.ok(prepared.countries.IN.welfare>raw.countries.IN.welfare);
 assert.equal(prepared.countries.IN.scoreHistory.at(-1),total(prepared.countries.IN));
});
test('recovery restores services and resolves only after displaced residents return',()=>{
 const w=initial();for(let i=0;i<24;i++)settle(w,humans);const cr=w.regional![0];assert.equal(cr.phase,'Resolved');assert.equal(cr.displaced,0);assert.ok(Math.min(...Object.values(cr.services))>=90);
 assert.throws(()=>act(w,'repair'),/closed/);assert.equal(w.countries.IN.scoreHistory.length,24);
});
test('damaged roads delay medical arrivals; late orders and repeat one-time actions fail',()=>{
 let w=initial();w.regional![0].phase='Impact';w.regional![0].services.roads=30;w=act(w,'medical');assert.equal(w.regional![0].deployments[0].due,2);
 w.tick=2;settleRegional(w,humans);assert.equal(w.regional![0].deployments[0].done,true);assert.throws(()=>act(w,'medical'),/already/);
 w.tick=23;assert.throws(()=>act(w,'shelter'),/before the session ends/);assert.equal(w.countries.IN.treasury,145);
});
test('old saves migrate without resetting national progress and new saves round-trip',()=>{
 const w=initial();w.tick=12;w.countries.IN.treasury=42;delete w.regional;const restored=parseSave(JSON.stringify(w));assert.equal(restored.countries.IN.treasury,42);assert.equal(restored.regional![0].start,15);
 const saved=act(initial(),'warning');assert.deepEqual(parseSave(JSON.stringify(saved)),saved);
});
test('regional save validation rejects corrupt service, location and deployment fields',()=>{
 for(const change of [(w:any)=>w.regional[0].services.water=-1,(w:any)=>w.regional[0].country='US',(w:any)=>w.regional[0].deployments=[{action:'freeMoney',due:1,ordered:0,done:false}],(w:any)=>w.regional.push(w.regional[0])]){const w=initial();change(w);assert.throws(()=>parseSave(JSON.stringify(w)),/regional/)}
});
test('bot cabinets use the same resources and cannot dispatch on behalf of human countries',()=>{
 const w=initial();w.tick=1;const before=w.countries.US.treasury;settleRegional(w,['IN']);assert.equal(w.countries.US.treasury,before-6);assert.equal(w.regional![0].deployments.length,0);assert.equal(w.regional![1].deployments[0].action,'warning');
});
test('preparedness cannot arrive after impact; repairs require recovery and reserve costs',()=>{
 const w=initial();w.tick=8;assert.match(responseError(w,'IN',w.regional![0],'warning'),/before impact/);
 w.regional![0].phase='Recovery';w.regional![0].services.water=50;deployRegional(w,'IN','regional-IN','repair');assert.equal(w.countries.IN.materials,37);assert.equal(w.regional![0].deployments[0].due,10);
});
