import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,command} from '../lib/game/engine.ts';
import {view} from '../lib/game/server.ts';
import {updateScenario} from '../lib/game/scenarios.ts';
import {createRegional} from '../lib/game/regional.ts';
test('foreign operational dossiers are removed server-side, own and admin remain',()=>{const w=initial();w.regional=createRegional();const p=view(w,'IN',false),a=view(w,'IN',true);assert(p.regional.length>0);assert(p.regional.every((c:any)=>c.country==='IN'));assert.equal(p.countries.US.treasury,undefined);assert.equal(a.regional.length,w.regional.length);assert.equal(a.countries.US.treasury,w.countries.US.treasury)});
test('crisis updates require organiser role and preserve an audit trail',()=>{const w=initial();w.regional=createRegional();const cr=w.regional[0];const action={requestId:'test-update-1',type:'updateScenario',incident:cr.id,note:'Situation bulletin for the exercise.'};assert.throws(()=>command(w,'IN',action,false),/organiser/);updateScenario(w,cr.id,action.note);assert.match(cr.log.at(-1)!.text,/Situation bulletin/);assert.match(w.news[0].body,/Situation bulletin/)});
test('forecast edits validate before modifying and cannot rewrite an active incident',()=>{const w=initial();w.regional=createRegional();const cr=w.regional[0],old=cr.exposed;assert.throws(()=>updateScenario(w,cr.id,'Invalid parameter revision',{start:0,severity:1,exposed:10000}));assert.equal(cr.exposed,old);updateScenario(w,cr.id,'Forecast revised after new information',{start:w.tick+3,severity:.5,exposed:20000});assert.equal(cr.exposed,20000);cr.phase='Impact';assert.throws(()=>updateScenario(w,cr.id,'Cannot change an active impact',{start:5,severity:1,exposed:10000}),/before impact/)});

test('foreign relief requests remain actionable without disclosing operational dossiers',async()=>{
 const {shipmentError,requestAid}=await import('../lib/game/mutualAid.ts');const w=initial();w.regional=createRegional();const cr=w.regional.find(c=>c.country==='US')!;cr.phase='Impact';requestAid(w,'US',cr.id,'food');const a=w.aid![0],p=view(w,'IN',false);assert.equal(p.regional.some((c:any)=>c.country==='US'),false);assert.equal(shipmentError(p,'IN',p.aid[0]),shipmentError(w,'IN',a));assert.equal(p.aid[0].incidentName,cr.name);
});
