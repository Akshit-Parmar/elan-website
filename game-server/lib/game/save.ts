import {validateCabinet} from './cabinet.ts';
import {validateOperations} from './worldOperations.ts';
import {validateAdmin} from './admin.ts';
import {validateAid} from './mutualAid.ts';
import {createRegional,validateRegional} from './regional.ts';
import {initial, countries, countryCatalogue, catalogue, type World} from './engine.ts';
// Local saves are untrusted files. Validate before replacing a playable world.
export function parseSave(text:string):World {
 if(text.length>8_000_000)throw Error('Save is too large (maximum 8 MB).');
 const value=JSON.parse(text), base=initial();
 const fail=()=>{throw Error('Invalid or incomplete game save. Your current game has not been changed.')};
 const obj=(v:any)=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const num=(v:any)=>typeof v==='number'&&Number.isFinite(v);
 function shape(v:any,t:any){
  if(typeof t==='number'){if(!num(v))fail()}
  else if(typeof t==='string'){if(typeof v!=='string')fail()}
  else if(typeof t==='boolean'){if(typeof v!=='boolean')fail()}
  else if(Array.isArray(t)){if(!Array.isArray(v))fail();if(t.length)for(const row of v)shape(row,t[0])}
  else if(obj(t)){if(!obj(v))fail();for(const k of Object.keys(t))shape(v[k],t[k])}
 }
 if(value && value.regional===undefined)value.regional=createRegional(Number.isInteger(value.tick)?value.tick:0);
 validateRegional(value?.regional,!!value?.worldClock);
 if(value&&value.aid===undefined)value.aid=[];
 if(value&&value.adminEvents===undefined)value.adminEvents=[];
 if(value&&value.broadcastBlocks===undefined)value.broadcastBlocks={};
 shape(value,base);
 if(value.regional.some((c:any)=>!Object.hasOwn(value.countries,c.country)))fail();
 validateAdmin(value);
 validateOperations(value);
 validateCabinet(value);
 validateAid(value);
 if(!Number.isInteger(value.version)||value.version<0||!Number.isInteger(value.tick)||value.tick<0||value.tick>(value.worldClock?100000:24)||!['Paused','Running','Closed'].includes(value.status))fail();
 const rows=(name:string,template:any)=>{for(const row of value[name])shape(row,template)};
 rows('treaties',{id:'',from:'',to:'',resource:'',quantity:0,price:0,status:'',expires:0,due:0});
 rows('messages',{id:'',from:'',to:'',text:'',tick:0});
 rows('directives',{id:'',country:'',title:'',body:'',status:'',tick:0});
 rows('votes',{id:'',from:'',title:'',body:'',end:0,status:'',votes:{}});
 rows('receipts',{id:'',country:'',type:'',tick:0});
 rows('broadcasts',{id:'',country:'',title:'',start:0,end:0,endTick:0});
 if(value.goals.length!==1||value.goals[0].id!=='relief'||value.goals[0].delivered<0||value.goals[0].delivered>40)fail();
 for(const h of value.history){shape(h,{tick:0,countries:{}});for(const c of countries)shape(h.countries[c.id],{welfare:0,treasury:0,score:0});for(const [id,row] of Object.entries(h.countries)){if(!Object.hasOwn(value.countries,id))fail();shape(row,{welfare:0,treasury:0,score:0})}}
 for(const [id,vv] of Object.entries(value.countries)){const c=countryCatalogue.find(c=>c.id===id);if(!c)fail();const v=vv as any;shape(v, {...base.countries.IN,id});if(v.id!==id||v.budget.length!==4||v.regions.length!==3)fail();
  for(const k of ['treasury','food','medicine','fuel','materials'])if(v[k]<0)fail();
  for(const b of v.budget)if(b<0||b>30)fail();
  if(v.pendingBudget!==undefined){shape(v.pendingBudget,[0]);if(v.pendingBudget.length!==4||v.pendingBudget.some((n:number)=>n<0||n>30))fail()}
  for(const n of v.scoreHistory)if(!num(n))fail();
  for(const p of v.projects){const model=catalogue.find(x=>x.id===p?.id);if(!model)fail();shape(p,{id:'',name:'',description:'',category:'',cost:0,materials:0,duration:0,upkeep:0,status:'',work:0,start:0})}
  for(const l of v.loans)shape(l,{id:'',principal:0,arrears:0,start:0,due:0});
 }
 // Reject non-primitive text payloads in optional fields too.
 function safe(v:any,depth=0){if(depth>30)fail();if(obj(v)){for(const [k,x] of Object.entries(v)){if(['__proto__','constructor','prototype'].includes(k))fail();if(['title','body','text','note','name','status'].includes(k)&&typeof x!=='string')fail();safe(x,depth+1)}}else if(Array.isArray(v)){for(const x of v)safe(x,depth+1)}}
 safe(value);return value;
}
