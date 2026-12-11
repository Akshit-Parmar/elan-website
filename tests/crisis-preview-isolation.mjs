import {JSDOM} from 'jsdom';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const script=fs.readFileSync('crisis-integration/assets/crisis-preview.js','utf8').replace(/^import .*\n/,'').replace('export async function','async function').replace(/if\(document.querySelector\("main.crisis-preview"\)\).*$/m,'');
for(const adminSurface of [false,true])for(const signedIn of [false,true]){
 const html=fs.readFileSync(adminSurface?'crisis-integration/assets/crisis-controls.txt':'crisis-integration/crisis-preview.html','utf8');
 const dom=new JSDOM(html,{url:'https://elansummit.com/',runScripts:'outside-only'}),w=dom.window,actions=[];
 w.createClient=()=>({auth:{getSession:async()=>({data:{session:signedIn?{access_token:'test-only'}:null}})}});
 w.fetch=async(url,opts)=>({ok:true,json:async()=>{
  if(url.includes('public-config'))return {supabaseUrl:'https://example.test',publishableKey:'public'};
  if(url.includes('crisis-config'))return {gameOrigin:'https://game.example.test'};
  const a=JSON.parse(opts.body).action;actions.push(a);return a==='access'?{manager:true,admin:true,room:null}:{event:{opened:false},registrations:[],assignments:[],managers:[]};
 }});
 await w.eval(script+'\nstartCrisis(document.body)');
 if(!adminSurface){assert.equal(w.document.querySelectorAll('#staff,#admin,#event-form,#assign-form,#grant-form').length,0);assert.deepEqual(actions,[]);}else{assert.equal(w.document.querySelector('#staff').hidden,!signedIn);assert.deepEqual(actions,signedIn?['access','list']:[]);}
 dom.window.close();
}
console.log('PASS: anonymous and admin sessions on public preview and admin surface; public page has no management forms and makes no staff-data requests.');
