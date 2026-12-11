import {test} from 'node:test';import assert from 'node:assert/strict';
import {initial,command,type World} from '../lib/game/engine.ts';
import {publishScenario,scenarioError,scenarioProjection,type ScenarioDraft} from '../lib/game/scenarios.ts';
import {settleRegional} from '../lib/game/regional.ts';
import {parseSave} from '../lib/game/save.ts';
const draft:ScenarioDraft={country:'IN',name:'Pune flood exercise',hazard:'Flood',lat:18.52,lon:73.857,start:3,duration:2,exposed:50000,severity:1};
let seq=0;const act=(w:World,a:any,id='IN',admin=true)=>command(w,id,{...a,requestId:'scenario-test-'+seq++},admin,['IN','US','GB','JP','CN','AE','SA','BR','ZA','AU']);
test('organiser can publish a geographic scenario; participant cannot; publication is idempotent',()=>{
 const w=initial();assert.throws(()=>act(w,{type:'publishScenario',scenario:draft},'IN',false),/organiser/);
 const a={type:'publishScenario',scenario:draft,requestId:'publish-once'};const next=command(w,'IN',a,true,['IN']);assert.equal(next.regional!.length,11);assert.equal(w.regional!.length,10);assert.equal(next.news[0].title,'Exercise warning: Pune flood exercise');assert.equal(command(next,'IN',a,true,['IN']).regional!.length,11);assert.deepEqual(parseSave(JSON.stringify(next)),next);
});
test('authoring rejects bad coordinates, country mismatches, unsafe timing, intensity and exposure',()=>{
 for(const patch of [{lat:NaN},{lon:200},{country:'US'},{hazard:'__proto__'},{start:1},{duration:5},{start:22,duration:2},{exposed:-1},{exposed:1000.5},{severity:100},{name:'x'}]){const w=initial();assert.notEqual(scenarioError(w,{...draft,...patch}), '');assert.throws(()=>act(w,{type:'publishScenario',scenario:{...draft,...patch}}));assert.equal(w.regional!.length,10)}
});
test('preview matches unprepared custom incident outcomes and phase transitions',()=>{
 const w=initial();publishScenario(w,draft);const c=w.regional!.at(-1)!;for(let t=1;t<=4;t++){w.tick=t;settleRegional(w,Object.keys(w.countries))}assert.equal(c.phase,'Impact');assert.deepEqual(c.services,scenarioProjection(draft));w.tick=5;settleRegional(w,Object.keys(w.countries));assert.equal(c.phase,'Recovery');
});
test('three unresolved incident limit and four national transit slots apply across incidents',()=>{
 let w=act(initial(),{type:'publishScenario',scenario:draft});w=act(w,{type:'publishScenario',scenario:{...draft,name:'Second Pune exercise'}});assert.throws(()=>act(w,{type:'publishScenario',scenario:{...draft,name:'Fourth incident'}}),/three unresolved/);
 const ids=w.regional!.filter(c=>c.country==='IN').map(c=>c.id);for(const incident of ids.slice(0,2))for(const action of ['warning','shelter'])w=act(w,{type:'regionalResponse',incident,action});assert.throws(()=>act(w,{type:'regionalResponse',incident:ids[2],action:'warning'}),/four national/);
});
test('unstarted cancellation refunds once, frees capacity and preserves a cancelled ledger entry',()=>{
 let w=act(initial(),{type:'regionalResponse',incident:'regional-IN',action:'shelter'});assert.equal(w.countries.IN.treasury,148);const a={type:'regionalRecall',incident:'regional-IN',deployment:0,requestId:'recall-once'};w=command(w,'IN',a,false,['IN']);assert.equal(w.countries.IN.treasury,160);assert.equal(w.countries.IN.food,65);assert.equal(w.countries.IN.fuel,45);assert.equal(w.regional![0].deployments[0].cancelled,true);assert.equal(command(w,'IN',a,false,['IN']).countries.IN.treasury,160);assert.throws(()=>act(w,{...a,requestId:'different'}),/unstarted/);w=act(w,{type:'regionalResponse',incident:'regional-IN',action:'shelter'});assert.deepEqual(parseSave(JSON.stringify(w)),w);w.tick=1;settleRegional(w,Object.keys(w.countries));assert.equal(w.regional![0].deployments[0].done,false);assert.equal(w.regional![0].deployments[1].done,true);
});
test('foreign cabinets and post-departure requests cannot recall resources',()=>{
 let w=act(initial(),{type:'regionalResponse',incident:'regional-IN',action:'warning'});assert.throws(()=>act(w,{type:'regionalRecall',incident:'regional-IN',deployment:0},'US',false),/owning/);w.tick=1;assert.throws(()=>act(w,{type:'regionalRecall',incident:'regional-IN',deployment:0}),/unstarted/);
});
test('withdrawal keeps history and prevents impact; committed responses block withdrawal',()=>{
 let w=act(initial(),{type:'publishScenario',scenario:draft});const id=w.regional!.at(-1)!.id;w=act(w,{type:'regionalResponse',incident:id,action:'warning'});assert.throws(()=>act(w,{type:'withdrawScenario',incident:id}),/committed/);w=act(w,{type:'regionalRecall',incident:id,deployment:0});w=act(w,{type:'withdrawScenario',incident:id});assert.equal(w.regional!.at(-1)!.withdrawn,true);w.tick=4;settleRegional(w,Object.keys(w.countries));assert.equal(w.regional!.at(-1)!.services.water,100);assert.equal(w.regional!.at(-1)!.displaced,0);assert.deepEqual(parseSave(JSON.stringify(w)),w);
});
test('targeted repairs restore the chosen service; invalid priorities never charge resources',()=>{
 let w=initial();const c=w.regional![0];c.phase='Recovery';c.services={roads:0,power:0,water:0,health:0};w.tick=12;assert.throws(()=>act(w,{type:'regionalResponse',incident:c.id,action:'repair',target:'treasury'}),/priority/);assert.equal(w.countries.IN.treasury,160);w=act(w,{type:'regionalResponse',incident:c.id,action:'repair',target:'water'});w.tick=15;settleRegional(w,Object.keys(w.countries));assert.equal(w.regional![0].services.water,44);assert.equal(w.regional![0].services.power,4);assert.deepEqual(parseSave(JSON.stringify(w)),w);
});
test('overlapping incidents cannot deduct more than six regional welfare points per tick',()=>{
 const w=initial();publishScenario(w,draft);publishScenario(w,{...draft,name:'Second area'});for(const c of w.regional!.filter(c=>c.country==='IN')){c.phase='Recovery';c.services={roads:0,power:0,water:0,health:0}}w.tick=12;const before=w.countries.IN.welfare;settleRegional(w,Object.keys(w.countries));assert.equal(before-w.countries.IN.welfare,6);assert.match(w.regional!.at(-1)!.log.at(-1)!.text,/capped/);
});
test('closed sessions reject publishing, withdrawal and resource cancellation',()=>{
 const w=initial();w.status='Closed';for(const a of [{type:'publishScenario',scenario:draft},{type:'withdrawScenario',incident:'regional-IN'},{type:'regionalRecall',incident:'regional-IN',deployment:0}])assert.throws(()=>act(w,a),/closed/);
});
test('custom saves reject invalid intensity, missing baseline incidents and malformed targets',()=>{
 const w=initial();publishScenario(w,draft);for(const modify of [(v:any)=>v.regional.at(-1).severity=100,(v:any)=>v.regional.shift(),(v:any)=>v.regional.at(-1).deployments=[{action:'repair',done:false,ordered:0,due:2,target:'bad'}]]){const copy=structuredClone(w);modify(copy);assert.throws(()=>parseSave(JSON.stringify(copy)),/regional/)}
});
test('fully restored repair targets cannot consume treasury or materials',()=>{
 const w=initial();w.regional![0].phase='Recovery';w.regional![0].services.water=50;
 assert.throws(()=>act(w,{type:'regionalResponse',incident:'regional-IN',action:'repair',target:'power'}),/fully restored/);assert.equal(w.countries.IN.treasury,160);assert.equal(w.countries.IN.materials,45);
 assert.doesNotThrow(()=>act(w,{type:'regionalResponse',incident:'regional-IN',action:'repair',target:'water'}));
});
test('save imports reject extra service keys before they can corrupt settlement',()=>{const w=initial();(w.regional![0].services as any).unexpected='bad';assert.throws(()=>parseSave(JSON.stringify(w)),/regional service/)});
