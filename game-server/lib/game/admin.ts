import type {World} from './engine.ts';
export const consequenceFields=['treasury','food','medicine','fuel','materials','welfare','trust','employment','power'] as const;
export type AdminEvent={id:string;actor:string;country:string;tick:number;type:string;reason:string;field:string;before:number;after:number};
export function adminCommand(w:World,actor:string,a:any,admin:boolean){
 if(!admin)throw Error('Organiser access required.');
 if(!Object.hasOwn(w.countries,a.country))throw Error('Select a valid country.');
 const reason=typeof a.reason==='string'?a.reason.trim():'';if(reason.length<8||reason.length>500)throw Error('Give a reason of 8–500 characters.');
 w.adminEvents??=[];if(w.adminEvents.length>=500)throw Error('The 500-entry admin history limit has been reached.');
 let field='',before=0,after=0;
 if(a.type==='adminConsequence'){
  if(w.status==='Closed')throw Error('The simulation is closed.');
  if(!consequenceFields.includes(a.field))throw Error('Invalid consequence field.');
  if(typeof a.delta!=='number'||!Number.isFinite(a.delta)||a.delta===0||Math.abs(a.delta)>100)throw Error('Use a non-zero change between -100 and 100.');
  const c=w.countries[a.country] as any;field=a.field;before=c[field];after=Math.round((before+a.delta)*100)/100;
  if(after<0||(['welfare','trust','employment','power'].includes(field)&&after>100))throw Error('Result must remain non-negative; indices must stay within 0–100.');
  c[field]=after;
 }else if(a.type==='adminBroadcast'){
  if(typeof a.enabled!=='boolean')throw Error('Choose whether broadcasts are enabled.');
  w.broadcastBlocks??={};field='broadcast access';before=w.broadcastBlocks[a.country]?0:1;after=a.enabled?1:0;w.broadcastBlocks[a.country]=!a.enabled;
  if(!a.enabled)for(const b of w.broadcasts.filter(b=>b.country===a.country&&b.end>Date.now())){b.end=Date.now();b.endTick=w.tick}
 }else throw Error('Unknown admin action.');
 const event:AdminEvent={id:crypto.randomUUID(),actor,country:a.country,tick:w.tick,type:a.type,reason,field,before,after};w.adminEvents.push(event);
 w.news.unshift({id:event.id,title:`Organiser ruling · ${a.country}`,body:`${field}: ${before} → ${after}. ${reason}`,country:a.country,kind:'Organiser ruling',tick:w.tick,at:Date.now()});w.news=w.news.slice(0,100);
}
export function validateAdmin(w:World){
 if(!Array.isArray(w.adminEvents)||w.adminEvents.length>500)throw Error('Invalid admin history.');
 for(const e of w.adminEvents)if(!e||typeof e.id!=='string'||!Object.hasOwn(w.countries,e.country)||!Object.hasOwn(w.countries,e.actor)||!Number.isInteger(e.tick)||e.tick<0||e.tick>(w.worldClock?100000:24)||!['adminConsequence','adminBroadcast'].includes(e.type)||typeof e.reason!=='string'||e.reason.length<8||e.reason.length>500||typeof e.field!=='string'||!Number.isFinite(e.before)||!Number.isFinite(e.after))throw Error('Invalid admin event.');
 if(!w.broadcastBlocks||typeof w.broadcastBlocks!=='object'||Array.isArray(w.broadcastBlocks))throw Error('Invalid broadcast settings.');
 for(const [id,value] of Object.entries(w.broadcastBlocks))if(!Object.hasOwn(w.countries,id)||typeof value!=='boolean')throw Error('Invalid broadcast settings.');
}
