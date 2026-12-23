// Local-only HTTP rehearsal. Never accepts a remote target or uses production credentials.
import {createServer} from 'node:http';
import {spawn,spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const base='http://127.0.0.1:8794',dir=mkdtempSync(join(tmpdir(),'elan-load-'));
const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
config.vars={WEBSITE_GATE:'enabled',WEBSITE_ORIGIN:base,CRISIS_ACCESS_URL:'http://127.0.0.1:8795',SUPABASE_PUBLISHABLE_KEY:'local-fixture',WEBSITE_BASE_PATH:''};
config.name='elan-local-load';config.triggers={};
const cfg='.load-test.json';writeFileSync(cfg,JSON.stringify(config));
let room=null;
const countries=['IN','US','GB','JP','CN','AE','SA','BR','ZA','AU','CA','DE','FR','IT','ES','RU','KR','ID','MX','NG'];
const seats=['head','finance','foreign','science','media'];
const auth=createServer((req,res)=>{let body='';req.on('data',b=>body+=b);req.on('end',()=>{const token=(req.headers.authorization||'').slice(7),i=Number(token.split('.')[1]||0),manager=token==='manager';res.setHeader('Content-Type','application/json');res.end(JSON.stringify({uid:token,manager,admin:manager,room,country:countries[Math.floor(i/5)%20],paid:true,opened:true,seat:seats[i%5],humans:countries}));});}).listen(8795,'127.0.0.1');
const env={...process.env,WRANGLER_SEND_METRICS:'false',CI:'true'};
let child;
try {
 console.log('Preparing local database');
 const migration=spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js','d1','migrations','apply','DB','--local','--config',cfg,'--persist-to',dir],{env,encoding:'utf8',timeout:45000});
 if(migration.status!==0)throw Error(migration.stderr||migration.stdout);
 console.log('Starting local Worker');
 child=spawn(process.execPath,['node_modules/wrangler/bin/wrangler.js','dev','--local','--config',cfg,'--persist-to',dir,'--port','8794','--ip','127.0.0.1','--inspector-port','0'],{env,stdio:['ignore','pipe','pipe']});
 await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Startup timeout')),30000);child.stdout.on('data',b=>{if(String(b).includes('Ready on')){clearTimeout(t);resolve();}});child.on('exit',c=>{clearTimeout(t);reject(Error('Worker exited '+c));});child.stderr.on('data',b=>process.stderr.write(b));});
 async function request(path,token,body){const start=performance.now();const r=await fetch(base+path,{method:body?'POST':'GET',headers:{Origin:base,'Content-Type':'application/json',Authorization:'Bearer '+token,Cookie:'elan_website='+token},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(15000)});const data=await r.json();return {status:r.status,ms:performance.now()-start,data};}
 console.log('Worker ready; running 100-player checks');
 const created=await request('/access/create-room','manager',{});if(created.status!==200)throw Error(JSON.stringify(created));room=created.data.room;
 const warm=await request('/api/game','manager');if(warm.status!==200)throw Error(JSON.stringify(warm));
 function stats(rows){const ms=rows.map(x=>x.ms).sort((a,b)=>a-b),counts={};for(const r of rows)counts[r.status]=(counts[r.status]||0)+1;return {requests:rows.length,statuses:counts,p50_ms:Math.round(ms[Math.floor(ms.length*.5)]),p95_ms:Math.round(ms[Math.min(ms.length-1,Math.floor(ms.length*.95))]),max_ms:Math.round(ms.at(-1))};}
 const results={environment:'Local workerd + persistent SQLite Durable Object, D1 import, simulated access service; excludes production network and Supabase latency',readStages:[]};
 for(const count of [1,10,25,50,100]){const rows=await Promise.all(Array.from({length:count},(_,i)=>request('/api/game','player.'+i)));for(let i=0;i<rows.length;i++){if(rows[i].status!==200||rows[i].data.country!==countries[Math.floor(i/5)%20])throw Error('Read/identity failure');const other=countries[(Math.floor(i/5)+1)%20];if(rows[i].data.state.countries[other].treasury!==undefined)throw Error('Privacy failure');}results.readStages.push(stats(rows));}
 const state=(await request('/api/game','manager')).data.state;
 const commands=Array.from({length:100},(_,i)=>({room,version:state.version,requestId:crypto.randomUUID(),...[
  {type:'directive',title:'Local response '+i,body:'Protect residents and coordinate cabinet response.'},
  {type:'tax',value:20},
  {type:'message',to:countries[(Math.floor(i/5)+1)%20],text:'Local diplomatic test.'},
  {type:'project',project:'clinic'},
  {type:'statement',title:'Local statement '+i,body:'Local disposable concurrency test.'}
 ][i%5]}));
 const writes=await Promise.all(commands.map((body,i)=>request('/api/game','player.'+i,body)));
 results.simultaneousDecisions=stats(writes);console.log('Decisions',JSON.stringify(results.simultaneousDecisions));
 if(writes.some(r=>r.status!==200))throw Error('Decision failures: '+JSON.stringify(writes.filter(r=>r.status!==200).map(r=>r.data)));
 const duplicates=await Promise.all(commands.map((body,i)=>request('/api/game','player.'+i,body)));
 if(duplicates.some(r=>r.status!==200||!r.data.duplicate))throw Error('Duplicate receipt failure');
 results.duplicateDecisions=stats(duplicates);
 const after=(await request('/api/game','manager')).data.state;
 for(const id of countries){if(after.countries[id].projects.filter(p=>p.id==='clinic').length!==1||after.countries[id].pendingTax!==20)throw Error('Persisted decision missing');}
 if(after.version!==state.version+100)throw Error('Lost or duplicated version');
 const forbidden=await request('/api/game','player.4',{type:'tax',value:25,room,version:after.version,requestId:crypto.randomUUID()});
 if(forbidden.status!==403)throw Error('Role bypass');results.forbiddenRoleStatus=forbidden.status;
 results.versionAfterFirstRound=(await request('/api/game','manager')).data.state.version;
 const sustained=[],secondWrites=[];
 const secondVersion=after.version;
 await Promise.all(Array.from({length:100},async(_,i)=>{
  await new Promise(r=>setTimeout(r,i*40));
  for(let turn=0;turn<15;turn++){
   const started=performance.now();sustained.push(await request('/api/game','player.'+i));
   if(turn===5){const body={...commands[i],version:secondVersion,requestId:crypto.randomUUID()};if(i%5===0){body.type='message';body.to=countries[(Math.floor(i/5)+1)%20];body.text='Second-round cabinet coordination.';}if(i%5===1)body.value=25;if(i%5===3)body.project='solar';secondWrites.push(await request('/api/game','player.'+i,body));}
   if(turn<14)await new Promise(r=>setTimeout(r,Math.max(0,4000-(performance.now()-started))));
  }
 }));
 results.sustained100Players=stats(sustained);results.decisionsDuringPolling=stats(secondWrites);
 if(sustained.some(r=>r.status!==200)||secondWrites.some(r=>r.status!==200)){console.log(JSON.stringify({results,errors:secondWrites.filter(r=>r.status!==200)},null,2));throw Error('Sustained read/write failure');}
 const final=(await request('/api/game','manager')).data.state;if(final.version!==after.version+100)throw Error('Lost second-round decision');
 results.versionAfter200Decisions=final.version;results.persisted200Decisions=true;
 for(const id of countries)if(final.countries[id].projects.filter(p=>p.id==='solar').length!==1||final.countries[id].pendingTax!==25)throw Error('Second-round state mismatch');
 const fresh=await request('/api/game','player.4');
 results.refreshedDecision=await request('/api/game','player.4',{type:'statement',room,version:fresh.data.state.version,requestId:crypto.randomUUID(),title:'Refreshed retry',body:'Local retry after refreshing the world.'});
 if(results.refreshedDecision.status!==200)throw Error('Refreshed decision failed');
 delete results.refreshedDecision.data;
 writeFileSync('/tmp/elan-load-updated-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
} finally {child?.kill('SIGTERM');auth.close();rmSync(cfg,{force:true});}
