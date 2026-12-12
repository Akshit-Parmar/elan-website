import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,ensureCountries,countryCatalogue,activeCountries,command} from '../lib/game/engine.ts';
import {parseSave} from '../lib/game/save.ts';
import {view} from '../lib/game/server.ts';
import {publishScenario} from '../lib/game/scenarios.ts';
test('country cabinets expand beyond ten without resetting existing resources or loading all countries',()=>{
 const w=initial();w.countries.IN.treasury=123;w.tick=4;
 ensureCountries(w,['CA','FR','DE','IT','NZ','CA']);
 assert.equal(Object.keys(w.countries).length,15);assert.equal(w.countries.IN.treasury,123);assert.equal(w.tick,4);assert.equal(w.countries.CA.treasury,160);
 assert.equal(activeCountries(w).length,15);assert.equal(countryCatalogue.length,236);
 assert.throws(()=>ensureCountries(w,['XX']));assert.throws(()=>ensureCountries(w,['__proto__']));
 assert.equal(parseSave(JSON.stringify(w)).countries.NZ.id,'NZ');
});
test('every catalogued country can be materialised, saved and advanced',()=>{
 const w=ensureCountries(initial(),countryCatalogue.map(c=>c.id));
 assert.equal(Object.keys(w.countries).length,236);
 const restored=parseSave(JSON.stringify(w));assert.equal(Object.keys(restored.countries).length,236);
 const next=command(restored,'IN',{type:'tick',requestId:'expanded-tick'},true,[]);
 assert.equal(next.tick,1);for(const c of Object.values(next.countries))assert.ok(Number.isFinite(c.treasury));
});
test('new country scenarios survive save import and country-specific access remains enforced',()=>{
 const w=ensureCountries(initial(),['CA','FR']);publishScenario(w,{country:'CA',name:'Toronto exercise',hazard:'Flood',lat:43.65,lon:-79.38,start:4,duration:2,exposed:10000,severity:1});
 const saved=parseSave(JSON.stringify(w));const delegate=view(saved,'CA',false);
 assert.equal(delegate.countries.CA.treasury,160);assert.equal(delegate.countries.FR.treasury,undefined);
 assert.ok(delegate.regional.every((c:any)=>c.country==='CA'));assert.ok(view(saved,'IN',true).countries.FR.treasury);
});
test('legacy ten-country saves still load; malformed added countries fail',()=>{
 assert.equal(Object.keys(parseSave(JSON.stringify(initial())).countries).length,10);
 const w=ensureCountries(initial(),['CA']);w.countries.CA.budget=[-1,1,1,1];assert.throws(()=>parseSave(JSON.stringify(w)));
});
