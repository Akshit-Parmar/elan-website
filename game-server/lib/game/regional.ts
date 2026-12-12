import {localProtection} from './worldOperations.ts';
import {geographicCountries} from './countryCatalogue.ts';
import type { World } from './engine.ts';
export type RegionalCrisis = {
 foodAidUntil?:number;
 origin?:'organiser';severity?:number;withdrawn?:boolean;
 id:string; country:string; name:string; hazard:string; lat:number; lon:number;
 start:number; end:number; phase:'Forecast'|'Impact'|'Recovery'|'Resolved';
 exposed:number; displaced:number; services:{roads:number;power:number;water:number;health:number};
 protection:number; deployments:{action:string;ordered:number;due:number;done:boolean;cancelled?:boolean;target?:'all'|'roads'|'power'|'water'|'health'}[];
 log:{tick:number;text:string}[];
};
export const responses = {
 warning:{name:'Early warning',cost:{treasury:6},delay:1,description:'Prepare residents. Reduces subsequent service damage by 25%.'},
 shelter:{name:'Open emergency shelters',cost:{treasury:12,food:5,fuel:3},delay:1,description:'Shelter up to half of exposed residents; reduce the welfare penalty by up to 25%. Sheltered residents remain displaced.'},
 medical:{name:'Deploy medical teams',cost:{treasury:15,medicine:5,fuel:2},delay:1,description:'Restore 25 health points. Road disruption delays arrival.'},
 logistics:{name:'Restore access routes',cost:{treasury:18,materials:4,fuel:5},delay:2,description:'Restore 30 road points and improve relief access.'},
 repair:{name:'Repair essential services',cost:{treasury:20,materials:8,fuel:4},delay:2,description:'Restore 25 points to power and water; 10 to roads and health.'},
} as const;
export type ResponseKey=keyof typeof responses;
const locations:[string,string,string,number,number][]=[
 ['IN','Mumbai coastal district','Flood',19.076,72.878],['US','Eastern seaboard exercise zone','Storm',39,-76],
 ['GB','Southern England exercise zone','Flood',51.5,-.12],['JP','Kanto exercise zone','Earthquake',35.68,139.76],
 ['CN','Eastern coast exercise zone','Storm',31.23,121.47],['AE','Dubai exercise zone','Heatwave',25.2,55.27],
 ['SA','Central province exercise zone','Heatwave',24.71,46.67],['BR','Southeast exercise zone','Flood',-23.55,-46.63],
 ['ZA','Gauteng exercise zone','Power emergency',-26.2,28.04],['AU','Eastern states exercise zone','Wildfire',-33.86,151.2],
];
export function createRegional(tick=0):RegionalCrisis[]{return locations.map(([country,name,hazard,lat,lon],i)=>({
 id:`regional-${country}`,country,name,hazard,lat,lon,start:Math.max(8+i%3,tick+3),end:Math.max(8+i%3,tick+3)+3,
 phase:'Forecast',exposed:100000+i*15000,displaced:0,services:{roads:100,power:100,water:100,health:100},protection:0,deployments:[],
 log:[{tick,text:'Exercise forecast issued. Exposure and service levels are simulated, not real emergency data.'}]
}));}
export const hazardDamage:Record<string,{roads:number;power:number;water:number;health:number}>={Flood:{roads:18,power:14,water:22,health:12},Storm:{roads:16,power:24,water:14,health:10},Earthquake:{roads:26,power:24,water:22,health:26},Heatwave:{roads:4,power:20,water:12,health:18},'Power emergency':{roads:6,power:30,water:18,health:14},Wildfire:{roads:22,power:18,water:14,health:20}};
export const responseDelay=(cr:RegionalCrisis,key:ResponseKey)=>responses[key].delay+(key!=='logistics'&&cr.services.roads<50?1:0);
const clamp=(n:number)=>Math.max(0,Math.min(100,n));
export function responseError(w:World,id:string,cr:RegionalCrisis,key:ResponseKey,target:string="all"):string{
 const action=Object.hasOwn(responses,key)?responses[key]:null;if(!action)return 'Unknown response.';
 if(!['all','roads','power','water','health'].includes(target)||(key!=='repair'&&target!=='all'))return 'Invalid repair priority.';
 if(w.status==='Closed')return 'The simulation is closed.';
 if(cr.country!==id)return 'Only this country’s cabinet can deploy its resources.';
 if(cr.deployments.length>=100)return 'This incident has reached its 100-order history limit.';
 if(cr.phase==='Resolved')return 'This incident has been resolved.';
 if(!w.worldClock&&w.tick+responseDelay(cr,key)>24)return 'The response cannot arrive before the session ends.';
 if(key==='warning'&&(cr.phase!=='Forecast'||w.tick+responseDelay(cr,key)>cr.start))return 'Early warning must arrive before impact.';
 if(['medical','logistics'].includes(key)&&cr.phase==='Forecast')return 'Available after impact, when services need restoration.';
 if(key==='repair'&&cr.phase!=='Recovery')return 'Repairs become available during recovery.';
 if(key==='repair'&&(target==='all'?Object.values(cr.services).every(n=>n===100):cr.services[target as keyof typeof cr.services]===100))return 'The selected services are already fully restored.';
 if(cr.deployments.filter(d=>!d.done&&!d.cancelled).length>=2)return 'Two deployments are already in transit.';
 if((w.regional||[]).filter(c=>c.country===id).flatMap(c=>c.deployments).filter(d=>!d.done&&!d.cancelled).length>=4)return 'All four national deployment slots are in use.';
 if(cr.deployments.some(d=>!d.cancelled&&d.action===key&&(key!=='repair'||!d.done||d.ordered===w.tick)))return 'This response has already been ordered.';
 for(const [resource,cost]of Object.entries(action.cost))if((w.countries[id] as any)[resource]<cost)return `Insufficient ${resource}.`;
 return '';
}
export function deployRegional(w:World,id:string,incident:string,key:ResponseKey,target:string="all"){
 w.regional??=createRegional(w.tick);const cr=w.regional.find(c=>c.id===incident);if(!cr)throw Error('Regional incident not found.');
 if(!['all','roads','power','water','health'].includes(target)||(key!=='repair'&&target!=='all'))throw Error('Invalid repair priority.');
 const error=responseError(w,id,cr,key,target);if(error)throw Error(error);
 const action=responses[key];
 const delay=responseDelay(cr,key);
 if(!w.worldClock&&w.tick+delay>24)throw Error('Road disruption prevents arrival before the session ends.');
 for(const [r,cost]of Object.entries(action.cost))(w.countries[id] as any)[r]-=cost;
 cr.deployments.push({action:key,ordered:w.tick,due:w.tick+delay,done:false,...(key==='repair'?{target:target as 'all'|'roads'|'power'|'water'|'health'}:{})});
 cr.log.push({tick:w.tick,text:`${action.name} ordered; resources committed. Arrival tick ${w.tick+delay}.${key==='repair'?` Priority: ${target}.`:''}`});cr.log=cr.log.slice(-200);
}
export function recallRegional(w:World,id:string,incident:string,index:number){
 const c=w.regional?.find(c=>c.id===incident);if(!c||c.country!==id)throw Error('Only the owning cabinet can cancel this deployment.');
 const d=Number.isInteger(index)?c.deployments[index]:undefined;
 if(!d||d.done||d.cancelled||d.ordered!==w.tick)throw Error('Only an unstarted deployment ordered this tick can be cancelled.');
 for(const [r,n] of Object.entries(responses[d.action as ResponseKey].cost))(w.countries[id] as any)[r]+=n;
 d.cancelled=true;c.log.push({tick:w.tick,text:`${responses[d.action as ResponseKey].name} cancelled before departure. All committed resources returned.`});c.log=c.log.slice(-200);
}
export function settleRegional(w:World,humans:string[]){
 const losses:Record<string,number>={};
 w.regional??=createRegional(w.tick);
 for(const cr of w.regional){
  const announce=(text:string)=>{cr.log.push({tick:w.tick,text});w.news.unshift({id:`${cr.id}-${w.tick}-${cr.log.length}`,title:`${cr.name}: ${text}`,body:'Regional exercise update · simulated impacts.',country:cr.country,kind:'Regional',tick:w.tick,at:Date.now()})};
  for(const d of cr.deployments.filter(d=>!d.done&&!d.cancelled&&d.due<=w.tick)){
   d.done=true;
   if(d.action==='warning')cr.protection=.25;
   if(d.action==='logistics')cr.services.roads=clamp(cr.services.roads+30);
   if(d.action==='medical')cr.services.health=clamp(cr.services.health+25);
   if(d.action==='repair')for(const k of Object.keys(cr.services) as (keyof typeof cr.services)[])cr.services[k]=clamp(cr.services[k]+(!d.target||d.target==='all'?(['power','water'].includes(k)?25:10):d.target===k?40:0));
   announce(`${responses[d.action as ResponseKey].name} operational`);
  }
  if(cr.phase==='Forecast'&&w.tick>=cr.start){cr.phase='Impact';announce('Impact phase begins')}
  if(cr.phase==='Impact'&&w.tick>=cr.end){cr.phase='Recovery';announce('Hazard subsided; recovery begins')}
  if(cr.phase==='Impact'){
   const damage=hazardDamage[cr.hazard];
   for(const k of Object.keys(cr.services) as (keyof typeof cr.services)[])cr.services[k]=clamp(cr.services[k]-Math.round(damage[k]*(cr.severity??1)*(1-Math.min(.8,cr.protection+localProtection(w,cr.country,cr.hazard,cr))))); 
   cr.displaced=Math.min(cr.exposed,cr.displaced+Math.round(cr.exposed*.08*(cr.severity??1)*(1-Math.min(.8,cr.protection+localProtection(w,cr.country,cr.hazard,cr)))));
  }
  if(cr.phase==='Recovery')for(const k of Object.keys(cr.services) as (keyof typeof cr.services)[])cr.services[k]=clamp(cr.services[k]+4);
  if(cr.phase==='Impact'||cr.phase==='Recovery'){
   const shelterCoverage=cr.deployments.some(d=>d.action==='shelter'&&d.done)&&cr.displaced>0?Math.min(1,cr.exposed*.5/cr.displaced):0;
   if(cr.phase==='Recovery')cr.displaced=Math.max(0,cr.displaced-Math.round(cr.exposed*.04));
   // Water and power outages restrict effective medical capacity; no invented casualties.
   const capacity=Math.min(cr.services.health,(cr.services.water+cr.services.power)/2);
   const requestedLoss=Math.round((100-capacity)/25*(1-.25*shelterCoverage)*(cr.foodAidUntil!==undefined&&w.tick<=cr.foodAidUntil ? .75 : 1)*100)/100;
   const loss=Math.min(requestedLoss,Math.max(0,6-(losses[cr.country]||0)));losses[cr.country]=(losses[cr.country]||0)+loss;
   const c=w.countries[cr.country];c.welfare=clamp(c.welfare-loss);
   cr.log.push({tick:w.tick,text:`Service disruption: national welfare −${loss.toFixed(2)}; ${cr.displaced.toLocaleString('en')} residents displaced in the scenario.${loss<requestedLoss?' Combined regional welfare loss capped at 6 points this tick.':''}`});
   if(cr.phase==='Recovery'&&Math.min(...Object.values(cr.services))>=90&&cr.displaced===0){cr.phase='Resolved';announce('Essential services restored')}
  }
  cr.log=cr.log.slice(-200);
  if(!humans.includes(cr.country)&&cr.phase!=='Resolved'){
   const options:ResponseKey[]=cr.phase==='Forecast'?['warning','shelter']:cr.phase==='Recovery'?['repair','medical','logistics']:['shelter','logistics','medical'];
   const key=options.find(k=>!responseError(w,cr.country,cr,k));if(key)deployRegional(w,cr.country,cr.id,key)
  }
 }
 w.news=w.news.slice(0,100);
}
export function validateRegional(value:any,extended=false){
 if(!Array.isArray(value)||value.length<locations.length||value.length>geographicCountries.length*3)throw Error('Invalid regional save.');
 const ids=new Set();for(const c of value){if(!c||typeof c!=='object')throw Error('Invalid regional location.');const model=createRegional().find(m=>m.id===c.id);
 if(!c||ids.has(c.id))throw Error('Invalid regional location.');
 if(model){if(c.origin!==undefined||c.country!==model.country||c.name!==model.name||c.hazard!==model.hazard||c.lat!==model.lat||c.lon!==model.lon||c.exposed!==model.exposed||c.end!==c.start+3||c.severity!==undefined)throw Error('Invalid regional location.');}
 else if(c.origin!=='organiser'||!/^custom-[a-f0-9-]{36}$/.test(c.id)||!geographicCountries.some(l=>l.id===c.country)||typeof c.name!=='string'||c.name.length<3||c.name.length>80||!Object.hasOwn(hazardDamage,c.hazard)||!Number.isFinite(c.lat)||Math.abs(c.lat)>85||!Number.isFinite(c.lon)||Math.abs(c.lon)>180||![.5,1,1.5].includes(c.severity)||!Number.isInteger(c.exposed)||c.exposed<1000||c.exposed>10000000||!Number.isInteger(c.end)||c.end-c.start<1||c.end-c.start>4||c.end>23)throw Error('Invalid regional custom scenario.');
 if(c.withdrawn!==undefined&&(typeof c.withdrawn!=='boolean'||c.origin!=='organiser'||c.phase!=='Resolved'))throw Error('Invalid regional withdrawal.');
 ids.add(c.id);
 if(!['Forecast','Impact','Recovery','Resolved'].includes(c.phase)||!Number.isInteger(c.start)||c.start<0||c.start>27||!Number.isInteger(c.displaced)||c.displaced<0||c.displaced>c.exposed||![0,.25].includes(c.protection))throw Error('Invalid regional state.');
 if(c.foodAidUntil!==undefined&&(!Number.isInteger(c.foodAidUntil)||c.foodAidUntil<0||c.foodAidUntil>25))throw Error('Invalid regional aid duration.');
 if(!c.services||Object.keys(c.services).length!==4)throw Error('Invalid regional service keys.');
 for(const k of ['roads','power','water','health'])if(!Number.isFinite(c.services?.[k])||c.services[k]<0||c.services[k]>100)throw Error('Invalid regional services.');
 if(!Array.isArray(c.deployments)||c.deployments.length>100||!Array.isArray(c.log)||c.log.length>200)throw Error('Invalid regional history.');
 for(const d of c.deployments)if(!Object.hasOwn(responses,d.action)||!Number.isInteger(d.ordered)||d.ordered<0||!Number.isInteger(d.due)||d.due<=d.ordered||d.due>(extended?100000:24)||typeof d.done!=='boolean'||(d.cancelled!==undefined&&typeof d.cancelled!=='boolean')||(d.cancelled&&d.done)||(d.target!==undefined&&(d.action!=='repair'||!['all','roads','power','water','health'].includes(d.target))))throw Error('Invalid regional deployment.');
 for(const l of c.log)if(!Number.isInteger(l.tick)||l.tick<0||l.tick>(extended?100000:24)||typeof l.text!=='string'||l.text.length>1000)throw Error('Invalid regional log.');
 }
 for(const m of createRegional())if(!ids.has(m.id))throw Error('Missing regional baseline incident.');
}
