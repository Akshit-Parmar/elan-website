import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {tutorialResponses} from '../worker/tutorial-responses.ts';
import {roleLessons} from '../lib/game/roleLessons.ts';
function database(){const raw=new DatabaseSync(':memory:');const db:any={prepare(sql:string){const stmt=()=>raw.prepare(sql);let args:any[]=[];const q={bind(...a:any[]){args=a;return q},async first(){return stmt().get(...args)||null},async all(){return {results:stmt().all(...args)}},async run(){return stmt().run(...args)}};return q},async batch(q:any[]){raw.exec('BEGIN');try{const result=[];for(const s of q)result.push(await s.run());raw.exec('COMMIT');return result}catch(e){raw.exec('ROLLBACK');throw e}}};return db}
test('tutorial persistence, exact answers, owner isolation and safe retries',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async(input:any,init:any)=>{const token=init.headers.Authorization?.slice(7);if(String(input).includes('/auth/v1/user'))return Response.json({id:token,email:token==='owner'||token==='demoted'?'parmarakshit90@gmail.com':'someone@example.com',email_confirmed_at:'2026-01-01'});return Response.json({uid:token,admin:token!=='demoted'})};
 try{const env={DB:database(),CRISIS_ACCESS_URL:'https://example.supabase.co/functions/v1/elan-crisis-access',SUPABASE_PUBLISHABLE_KEY:'test'};
 const id=crypto.randomUUID(),secret='a'.repeat(64);const call=async(path:string,b?:any,token?:string,origin='https://example.com')=>tutorialResponses(new Request('https://example.com/crisis-command'+path,{method:b?'POST':'GET',headers:{Origin:origin,...(token?{Authorization:'Bearer '+token}:{})},...(b?{body:JSON.stringify({id,secret,...b})}:{})}),env,path.split('?')[0]);
 assert.equal((await call('/tutorial-responses/start',{role:'head',notice:'tutorial-review-v1'},undefined,'https://evil.test')).status,403);
 assert.equal((await call('/tutorial-responses/start',{role:'head',notice:'tutorial-review-v1'})).status,200);
 const text='Evacuate residents <script>alert(1)</script> — preserve reserves.';
 const event={sequence:1,lesson:1,answer:{type:'directive',title:'Flood plan',body:text,access_token:'never store this'}};
 assert.equal((await call('/tutorial-responses/event',event)).status,200);
 assert.equal((await call('/tutorial-responses/event',event)).status,200);
 assert.equal((await call('/tutorial-responses/event',{...event,answer:{...event.answer,body:'changed'}})).status,409);
 assert.equal((await call('/tutorial-responses/event',{...event,secret:'b'.repeat(64)})).status,403);
 assert.equal((await call('/tutorial-responses/event',{...event,sequence:2,answer:{type:'complete'}})).status,400);
 for(const token of [undefined,'other','demoted'])assert.equal((await call('/tutorial-records',undefined,token)).status,403);
 const list:any=await (await call('/tutorial-records',undefined,'owner')).json();assert.equal(list.attempts.length,1);assert.equal(list.attempts[0].response_count,1);assert.equal(list.attempts[0].account_email,null);assert.equal(list.attempts[0].secret_hash,undefined);
 const detail:any=await (await call('/tutorial-records?id='+id,undefined,'owner')).json();assert.equal(detail.responses[0].answer.body,text);assert.equal(detail.responses[0].answer.access_token,undefined);assert.match(detail.responses[0].prompt,/Two or three sentences/);
 assert.equal((await call('/tutorial-responses/event',{sequence:2,lesson:roleLessons.head.length,answer:{type:'challenge',action:'directive',body:'Prioritise evacuation routes.',assisted:false}})).status,200);
 assert.equal((await call('/tutorial-responses/event',{sequence:3,lesson:roleLessons.head.length,answer:{type:'reflection',body:'I prioritised residents over property.',assisted:false}})).status,200);
 assert.equal((await call('/tutorial-responses/event',{sequence:4,lesson:roleLessons.head.length,answer:{type:'challenge',action:'tax',value:25}})).status,400);
 assert.equal((await call('/tutorial-responses/event',{sequence:4,lesson:roleLessons.head.length,answer:{type:'complete',choice:'Coordinate'}})).status,200);
 const done:any=await (await call('/tutorial-records?id='+id,undefined,'owner')).json();assert.equal(done.attempt.completed,1);
 }finally{globalThis.fetch=original}
});

test('independent tasks preserve the stored indices of earlier guided lessons',async()=>{
 const {trainingLessons,recordedLesson}=await import('../lib/game/roleChallenges.ts');
 for(const seat of Object.keys(roleLessons) as (keyof typeof roleLessons)[]){const base=roleLessons[seat],all=trainingLessons(seat);assert.equal(all.length,base.length+1);assert.equal(all[base.length-1].independent,true);assert.equal(recordedLesson(seat,base.length-1),base.length);assert.equal(recordedLesson(seat,base.length),base.length-1);assert.equal(recordedLesson(seat,all.length),base.length);for(let i=0;i<base.length-1;i++)assert.equal(recordedLesson(seat,i),i)}
});
