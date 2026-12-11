import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {containsPoint} from '../lib/geography.ts';
const world=JSON.parse(readFileSync(new URL('../data/world-boundaries.json',import.meta.url),'utf8'));
const data=JSON.parse(readFileSync(new URL('../data/world-profiles.json',import.meta.url),'utf8'));
test('Map clicks resolve public countries beyond the ten playable cabinets',()=>{for(const [code,lon,lat] of [['IN',77.209,28.614],['FR',2.35,48.86],['RU',37.62,55.75],['US',-77.04,38.91],['NP',85.32,27.72],['AU',149.13,-35.28]] as const){const hits=world.features.filter((f:any)=>containsPoint(f.geometry,lon,lat));assert(hits.some((f:any)=>f.properties.code===code),code)}});
test('Hit testing respects water holes and wrapped longitudes',()=>{const g={type:'Polygon',coordinates:[[[0,0],[10,0],[10,10],[0,10],[0,0]],[[4,4],[6,4],[6,6],[4,6],[4,4]]]};assert(containsPoint(g,362,2));assert(!containsPoint(g,5,5));assert(!containsPoint(g,15,5))});
test('Every map territory has a profile and numeric observations carry source and year',()=>{for(const f of world.features){const p=data.profiles[f.properties.code];assert(p,f.properties.name);for(const o of Object.values(p.indicators) as any[]){assert(Number.isFinite(o.value));assert.match(o.year,/^\d{4}$/);assert(o.indicator)}}assert.equal(Object.keys(data.profiles).length,242)});

test('Country identifiers are unique and Australia retains its own profile',()=>{assert.equal(new Set(world.features.map((f:any)=>f.properties.code)).size,world.features.length);assert.equal(data.profiles.AU.name,'Australia')});
test('Every public statistic matches the retained World Bank observation',()=>{const cache:Record<string,any[]>={};for(const p of Object.values(data.profiles) as any[]){for(const o of Object.values(p.indicators) as any[]){cache[o.indicator]??=JSON.parse(readFileSync(new URL(`../data/world-raw/${o.indicator}.json`,import.meta.url),'utf8'))[1];const row=cache[o.indicator].find(r=>r.country.id===p.code&&r.date===o.year);assert(row,`${p.code} ${o.indicator}`);assert.equal(row.value,o.value)}}});
