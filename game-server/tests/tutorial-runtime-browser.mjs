import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {launchBrowser} from './browser-engine.mjs';
const origin='http://127.0.0.1:4199';
const proc=spawn(process.execPath,['node_modules/wrangler/bin/wrangler.js','dev','--local','--port','4199','--ip','127.0.0.1','--inspector-port','0','--var',`WEBSITE_ORIGIN:${origin}`],{stdio:['ignore','pipe','pipe']});
let log='';proc.stdout.on('data',b=>log+=b);proc.stderr.on('data',b=>log+=b);
let browser;
try{
 for(let i=0;i<60;i++){try{const r=await fetch(origin+'/crisis-command/tutorial',{redirect:'manual'});if(r.status===200)break;if(i===59)throw Error(`Unexpected HTTP ${r.status}`)}catch(e){if(i===59)throw e}await new Promise(r=>setTimeout(r,500))}
 for(const route of ['/tutorial','/tutorial/'])for(const method of ['GET','HEAD']){const r=await fetch(origin+'/crisis-command'+route,{method,redirect:'manual'});assert.equal(r.status,200);assert.equal(r.headers.get('location'),null);assert.match(r.headers.get('content-type'),/text\/html/)}
 assert.equal((await fetch(origin+'/crisis-command/api/game')).status,401);
 const id=crypto.randomUUID(),secret='c'.repeat(64);const post=async(path,data)=>fetch(origin+'/crisis-command/tutorial-responses/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({id,secret,...data})});
 assert.equal((await post('start',{role:'head',notice:'tutorial-review-v1'})).status,200);
 const event={sequence:1,lesson:1,answer:{type:'directive',title:'Runtime test',body:'Protect residents and preserve reserves.'}};
 assert.equal((await post('event',event)).status,200);assert.equal((await post('event',event)).status,200);
 assert.equal((await fetch(origin+'/crisis-command/tutorial-records')).status,403);
 console.log('PASS real D1 schema initialisation, response write, idempotent retry and anonymous read denial');
 browser=await launchBrowser();const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/assets/tutorial-identity.js*',r=>r.fulfill({contentType:'text/javascript',body:'export async function getTutorialToken(){return ""}'}));
 await page.goto(origin+'/crisis-command/tutorial');await page.getByLabel('Training role').waitFor();assert.equal(new URL(page.url()).pathname,'/crisis-command/tutorial');
 await page.getByRole('button',{name:'Enter practice command room',exact:false}).click();await page.locator('.training-stage .nav[aria-label="National record"]').click();await page.getByRole('heading',{name:'Action recorded.',exact:true}).waitFor();await page.getByText('Submitted tutorial responses saved for Akshit’s review.',{exact:true}).waitFor();assert.deepEqual(errors,[]);
 console.log('PASS real Workers Assets runtime: GET/HEAD tutorial routes stay 200, built JS loads, practice action completes, live API remains 401');
}catch(e){console.error(log.slice(-3000));throw e}finally{await browser?.close();proc.kill('SIGTERM')}
