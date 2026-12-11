import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=name=>JSON.parse(fs.readFileSync(new URL('../data/'+name,import.meta.url)));
const catalog=read('indicator-catalog.json'),data=read('world-profiles.json'),peace=read('peace-index.json');
test('national indicators retain series, units, vintage and finite observations',()=>{
 assert.equal(new Set(catalog.map(x=>x.key)).size,catalog.length);
 for(const f of catalog){assert(f.unit&&f.indicator&&f.group);const rows=Object.values(data.profiles).flatMap(c=>c.indicators[f.key]?[c.indicators[f.key]]:[]);assert(rows.length>0,f.key+' has no data');for(const o of rows){assert.equal(o.indicator,f.indicator);assert.equal(o.scope,'national');assert(o.retrieved);assert(Number.isFinite(o.value));assert(/^\d{4}$/.test(o.year));}}
});
test('birth and death rates use per-population denominators; GPI stays national',()=>{
 for(const k of ['birthRate','deathRate'])assert.equal(catalog.find(x=>x.key===k).unit,'per 1,000 people');
 assert.equal(peace.scope,'national');assert.equal(Object.keys(peace.countries).length,10);
 for(const o of Object.values(peace.countries)){assert(o.score>=1&&o.score<=5);assert(o.rank>=1&&o.rank<=163);}
});
