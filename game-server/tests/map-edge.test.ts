import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-ignore Root Worker intentionally uses platform-native JavaScript.
import site from '../../worker/site.mjs';
test('public tiles reuse the site edge cache; private routes and errors never do',async()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'caches');const saved=new Map<string,Response>();let reads=0,writes=0,upstream=0;const pending:Promise<unknown>[]=[];
 Object.defineProperty(globalThis,'caches',{configurable:true,value:{default:{match:async(r:Request)=>{reads++;return saved.get(r.url)?.clone()},put:async(r:Request,v:Response)=>{writes++;saved.set(r.url,v)}}}});
 const env={GAME:{fetch:async(r:Request)=>{upstream++;return new Response('data',{status:r.url.includes('fail')?502:200,headers:{'Cache-Control':r.url.includes('/map/')?'public, max-age=86400':'private, no-store'}})}},ASSETS:{fetch:async()=>new Response('site')}};
 const ctx={waitUntil:(p:Promise<unknown>)=>pending.push(p)};
 try{
 const tile='https://elansummit.com/crisis-command/map/vector/planet/version/3/5/2.pbf';
 await site.fetch(new Request(tile),env,ctx);await Promise.all(pending);await site.fetch(new Request(tile+'?unused=1'),env,ctx);assert.equal(upstream,1);assert.equal(writes,1);
 const previous=reads;for(const p of ['/api/game','/api/teams','/atlas-data/local-IN-0.json','/access','/assets/app.js'])await site.fetch(new Request('https://elansummit.com/crisis-command'+p),env,ctx);assert.equal(reads,previous);assert.equal(writes,1);
 await site.fetch(new Request(tile.replace('/version/','/fail/')),env,ctx);await Promise.all(pending);assert.equal(writes,1);
 }finally{if(original)Object.defineProperty(globalThis,'caches',original);else delete (globalThis as any).caches;}
});
