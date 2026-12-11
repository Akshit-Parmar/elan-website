import {persistWithCheckpoint,checkpoints,saveKey} from '../lib/game/checkpoints';
import {parseSave} from '../lib/game/save';
import {initial,command} from '../lib/game/engine';
import world from '../public/world.json';
import baselines from '../data/country-baselines.json';
(window as any).__ELAN_OFFLINE__=true;
document.addEventListener('click',e=>{const a=(e.target as Element)?.closest?.('a');if(a?.getAttribute('href')==='/'){e.preventDefault();location.reload()}});
const key=saveKey;let state=initial();try{const saved=localStorage.getItem(key);if(saved){state=parseSave(saved)}}catch{document.getElementById('save-note')!.textContent='Stored save could not load. A fresh game is open; your stored file has not been overwritten.'}
const nativeFetch=window.fetch.bind(window);
window.fetch=async(input:any,options:any={})=>{const path=typeof input==='string'?input:input.url;
 if(path==='/world.json')return Response.json(world);
 if(path==='/country-baselines.json')return Response.json(baselines);
 if(path==='/api/auth')return Response.json({room:'LOCAL',country:'IN'});
 if(path.startsWith('/api/game')){if(!options.method||options.method==='GET')return Response.json({room:'LOCAL',country:'IN',admin:true,humans:['IN'],state});
 try{const a=JSON.parse(options.body||'{}');if(a.type==='signals')return Response.json({signals:[]});if(['broadcast','signal','heartbeat'].includes(a.type))return Response.json({error:'Live broadcasts need the multiplayer server. Written statements work in this local edition.'},{status:400});if(a.type==='stopBroadcast')return Response.json({ok:true});if(a.version!==state.version)return Response.json({error:'The world changed. Please try again.'},{status:409});state=command(state,'IN',a,true,['IN']);try{persistWithCheckpoint(localStorage,state)}catch{document.getElementById('save-note')!.textContent='Browser storage unavailable — export your save before closing.'}return Response.json({ok:true})}catch(e:any){return Response.json({error:e.message},{status:400})}}
 return nativeFetch(input,options);
};
(window as any).elanSave=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='elan-local-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
(window as any).elanReset=()=>{if(confirm('Start a fresh local world? Export your save first if you want to keep it.')){state=initial();try{localStorage.removeItem(key)}catch{}location.reload()}};
(window as any).elanLoad=(file:File)=>{if(!file)return;file.text().then(text=>{const v=parseSave(text);if(!confirm('Replace the current local game with this save? Export your current game first if needed.'))return;persistWithCheckpoint(localStorage,v);location.reload()}).catch(e=>alert(e.message))};
(window as any).elanRecover=()=>{const available=checkpoints(localStorage);if(!available.length){alert('No valid checkpoints are available yet. A checkpoint is kept before each saved decision.');return}const choice=prompt('Choose a checkpoint to restore:\n'+available.map((s,i)=>`${i+1}. Tick ${s.tick} · state version ${s.version}`).join('\n')+'\nYour current valid save will also be retained.','1');if(choice===null)return;const i=Number(choice)-1;if(!Number.isInteger(i)||!available[i]){alert('Choose one of the listed checkpoint numbers.');return}if(confirm('Restore this checkpoint? Later decisions will be rolled back.')){try{persistWithCheckpoint(localStorage,available[i]);location.reload()}catch{alert('Storage unavailable. Export your current save before closing.')}}};
import './main';
