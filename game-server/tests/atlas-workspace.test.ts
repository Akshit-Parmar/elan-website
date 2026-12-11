import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {safeBookmarks,parseSeries,commonYears,observationYearLabel} from '../lib/atlasWorkspace.ts';
test('bookmarks reject malformed locations and discard untrusted URLs and notes',()=>{
 const r=safeBookmarks([{name:'Pune',country:'IN',kind:'city',lat:18.5,lon:73.8,osmUrl:'javascript:alert(1)',notes:'private'}, {name:'Bad',country:'IN',kind:'town',lat:NaN,lon:8}]);assert.equal(r.length,1);assert(!('osmUrl' in r[0]));assert(!('notes' in r[0]));assert.deepEqual(safeBookmarks({}),[]);
});
test('history keeps genuine zero values and compares only common reporting years',()=>{
 const row=(date:string,value:any,id='IN')=>({date,value,country:{id},indicator:{id:'SP.POP.TOTL'}});
 const a=parseSeries([{},[row('2020',0),row('2021',null),row('2022',8),row('2023',5,'US')]],'IN','SP.POP.TOTL');assert.deepEqual(a,[{year:2020,value:0},{year:2022,value:8}]);assert.deepEqual(commonYears(a,[{year:2021,value:7},{year:2022,value:9}]),[{year:2022,a:8,b:9}]);assert.equal(observationYearLabel('2011',2026),'15 years old');
});
test('local source records are unique and never combine incompatible geographic levels',()=>{
 for(const f of ['us-local.json','india-regions.json']){const data=JSON.parse(fs.readFileSync(new URL('../data/'+f,import.meta.url),'utf8'));assert(data.sourceSha256&&data.url.startsWith('https://'));assert.equal(new Set(data.records.map((r:any)=>r.id)).size,data.records.length);for(const r of data.records){assert(Number.isInteger(r.population)&&r.population>=0);assert(r.level&&r.state);if(r.series){assert.equal(r.series.length,6);assert.equal(r.series.at(-1).value,r.population)}}}
});
