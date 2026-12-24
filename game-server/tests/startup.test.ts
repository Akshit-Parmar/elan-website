import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {takeInitialRoomResponse} from '../app/initial-room.ts';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=html.match(/<script id="elan-room-bootstrap">([\s\S]*?)<\/script>/)![1];
test('bootstrap starts one same-origin authenticated read only on live game entry',async()=>{
 for(const pathname of ['/crisis-command/','/crisis-command','/crisis-command/tutorial','/crisis-command/tutorial/','/offline.html']){
  let calls=0;const host:any={};
  runInNewContext(script,{window:host,location:{pathname},Date,AbortSignal,fetch:(url:string,init:any)=>{calls++;assert.equal(url,'/crisis-command/api/game');assert.equal(init.credentials,'same-origin');return Promise.resolve(Response.json({ok:true}))}});
  const live=['/crisis-command/','/crisis-command'].includes(pathname);assert.equal(calls,live?1:0);
  const first=await takeInitialRoomResponse(host);assert.equal(Boolean(first),live);assert.equal(await takeInitialRoomResponse(host),null);
 }
});
test('expired or failed bootstrap falls back; denied responses stay denied',async()=>{
 const denied=new Response('denied',{status:403});assert.equal((await takeInitialRoomResponse({__elanRoomLoad:{started:100,response:Promise.resolve(denied)}},101))?.status,403);
 assert.equal(await takeInitialRoomResponse({__elanRoomLoad:{started:0,response:Promise.resolve(new Response('old'))}},16000),null);
 assert.equal(await takeInitialRoomResponse({__elanRoomLoad:{started:100,response:Promise.reject(Error('offline'))}},101),null);
});
test('game CSS has no remote stylesheet or font connection dependency',()=>{
 const css=readFileSync(new URL('../app/globals.css',import.meta.url),'utf8');assert.doesNotMatch(css,/@import\s+.*https?:/);assert.doesNotMatch(css,/fonts\.googleapis|fonts\.gstatic/);assert.match(css,/font-display:swap/);
});
