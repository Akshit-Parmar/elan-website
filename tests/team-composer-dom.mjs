import {JSDOM} from 'jsdom';import assert from 'node:assert/strict';
const dom=new JSDOM('<div id="host"></div>');globalThis.document=dom.window.document;globalThis.FormData=dom.window.FormData;
const {composer}=await import('../src/team-panel.js');
const host=document.querySelector('#host');let fail=false,posts=0;
composer(host,{admin:true,sb:{from:()=>({insert:async()=>{posts++;return fail?{error:Error('Temporary failure')}:{data:{}}}})},after:async()=>{}});
const form=host.querySelector('form');
function fill(){for(const [k,v] of Object.entries({dept:'Social Media',title:'Test briefing',body:'Fixture only'}))form.elements[k].value=v;}
fill();await form.onsubmit({preventDefault(){}});assert.equal(posts,1);assert.equal(form.inert,false);assert.equal(host.querySelector('[role=status]').textContent,'Published.');
fail=true;fill();await form.onsubmit({preventDefault(){}});assert.equal(form.inert,false);assert.equal(form.elements.title.value,'Test briefing');assert.match(host.textContent,/Temporary failure/);
dom.window.close();console.log('PASS composer unlocks after success and failure; failed draft retained');
