import type {World} from './engine.ts';
import boundaries from '../../data/world-boundaries.json' with {type:'json'};
import {containsPoint} from '../geography.ts';
export * from './worldModels.ts';
import {HOUR,simTime,displayTime,crisisTemplates,structures,type WorldClock,type GlobalIncident,type Structure} from './worldModels.ts';
const need=(v:unknown,s:string)=>{if(!v)throw Error(s)};
const finite=(n:any,min:number,max:number)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
export function validatePoint(country:string,lat:number,lon:number){const f=boundaries.features.find(f=>f.properties.code===country);return finite(lat,-85,85)&&finite(lon,-180,180)&&!!f&&containsPoint(f.geometry,lon,lat)}
export function distanceKm(a:{lat:number;lon:number},b:{lat:number;lon:number}){const r=Math.PI/180,dlat=(b.lat-a.lat)*r,dlon=(b.lon-a.lon)*r;return 6371*2*Math.asin(Math.min(1,Math.sqrt(Math.sin(dlat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dlon/2)**2)))}
export function localProtection(w:World,country:string,kind:string,point?:{lat:number;lon:number}){if(!point)return 0;return Math.min(.65,(w.structures||[]).filter(s=>s.country===country&&s.status==='Complete').reduce((n,s)=>{const t=structures[s.kind];return n+(t&&t.kinds.includes(kind)&&distanceKm(point,s)<=t.radius?t.protection:0)},0))}
export function exposure(w:World,e:Pick<GlobalIncident,'targets'|'kind'>,id:string){if(e.targets.includes(id))return {factor:1,reason:'Directly affected'};const t=crisisTemplates[e.kind],c=w.countries[id];const linked=w.treaties.some(a=>['Active','Scheduled','Delivered'].includes(a.status)&&(a.from===id&&e.targets.includes(a.to)||a.to===id&&e.targets.includes(a.from))&&(a.resource===t.resource||['embargo','bank','diplomacy'].includes(e.kind)));
 const low=['fuel','food','medicine'].includes(t.resource)&&(c as any)[t.resource]<20;const debt=e.kind==='bank'&&c.loans.some(l=>l.principal>0);
 return {factor:linked?.3:low||debt?.15:0,reason:linked?'Exposure through an existing game agreement':low?'Low simulated reserves':debt?'Existing simulated debt':'No direct modelled loss; diplomatic and aid decisions remain open'};
}
function news(w:World,e:GlobalIncident,text:string){w.news.unshift({id:crypto.randomUUID(),title:e.title,body:text,country:'WORLD',kind:'World crisis',tick:w.tick,at:Date.now()});w.news=w.news.slice(0,100)}
export function opsCommand(w:World,id:string,a:any,admin:boolean){
 need(w.status!=='Closed','This session is closed.');
 if(a.type==='evacuateWorldCrisis'){
 const e=(w.globalIncidents||[]).find(e=>e.id===a.incident),country=admin?(a.country||id):id;
 need(e&&e.kind==='flood'&&e.targets.includes(country)&&e.phase!=='Ended','Choose an announced flood affecting your country.');
 need(admin||e!.audience!=='surprise'||e!.phase==='Active','This incident has not been announced.');
 need(!e!.evacuations?.[country],'Evacuation is already organised.');const c=w.countries[country];
 need(c&&c.treasury>=14&&c.fuel>=6&&c.food>=5,'Evacuation requires 14 budget, 6 fuel and 5 food.');
 c.treasury-=14;c.fuel-=6;c.food-=5;e!.evacuations??={};e!.evacuations[country]={ordered:w.tick,ready:w.tick+2,cost:14};return;
 }
 if(a.type==='configureWorldClock'){
  need(admin,'Only organisers can configure time.');need(w.status==='Paused','Pause the world before changing its clock.');need([1,2,5,10].includes(a.minutesPerHour),'Choose 1, 2, 5 or 10 real minutes per simulated hour.');
  if(!w.worldClock){need(finite(a.epoch,Date.UTC(2000,0,1),Date.UTC(2100,0,1)),'Choose a valid simulation date.');w.worldClock={epoch:Math.floor(a.epoch/HOUR)*HOUR-w.tick*HOUR,minutesPerHour:a.minutesPerHour,lastReal:Date.now(),fraction:0,humanCountries:[]}}
  else{w.worldClock.minutesPerHour=a.minutesPerHour;w.worldClock.lastReal=Date.now()}
  return;
 }
 need(w.worldClock,'Enable the world clock in organiser controls first.');
 w.globalIncidents??=[];w.structures??=[];
 if(a.type==='scheduleWorldCrisis'){
  need(admin,'Only organisers can schedule crises.');const t=crisisTemplates[a.kind];need(Object.hasOwn(crisisTemplates,a.kind),'Choose a crisis template.');need(typeof a.title==='string'&&a.title.trim().length>=3&&a.title.length<=100,'Use a title of 3–100 characters.');need(typeof a.announcement==='string'&&a.announcement.trim().length>=8&&a.announcement.length<=1500,'Write an announcement of 8–1500 characters.');
  need(Array.isArray(a.targets)&&a.targets.length>0&&a.targets.length<=236&&a.targets.every((c:any)=>typeof c==='string'&&Object.hasOwn(w.countries,c)),'Choose active countries.');need(['public','targeted','surprise'].includes(a.audience),'Choose who knows.');need([.5,1,1.5].includes(a.severity),'Choose severity.');
  need(Number.isInteger(a.start)&&a.start>=w.tick+1&&a.start<=w.tick+720,'Start at least one simulated hour ahead, within 30 simulation days.');need(Number.isInteger(a.duration)&&a.duration>=1&&a.duration<=168,'Duration must be 1–168 simulated hours.');need(w.globalIncidents.length<200,'This room has reached its 200-crisis history limit.');
  const located=a.lat!==undefined||a.lon!==undefined;need(!located||(a.targets.length===1&&validatePoint(a.targets[0],a.lat,a.lon)),'Choose a map location inside the selected country.');
  need(a.windowHours===undefined||[0,1,2,4].includes(a.windowHours),'Choose a forecast window of 0, 1, 2 or 4 hours.');const windowHours=a.windowHours||0;const eventId=crypto.randomUUID();const offset=windowHours?crypto.getRandomValues(new Uint32Array(1))[0]%(windowHours+1):0;
  const e:GlobalIncident={id:eventId,title:a.title.trim(),announcement:a.announcement.trim(),kind:a.kind,targets:[...new Set(a.targets)] as string[],audience:a.audience,start:a.start+offset,end:a.start+offset+a.duration,windowStart:a.start,windowEnd:a.start+windowHours,severity:a.severity,phase:'Scheduled',history:['Scheduled by organiser'],briefings:{},...(located?{lat:a.lat,lon:a.lon}:{})};w.globalIncidents.push(e);
  if(e.audience==='public')news(w,e,e.announcement+` Expected impact: ${displayTime(w.worldClock!.epoch+e.windowStart!*HOUR)}${windowHours?' to '+displayTime(w.worldClock!.epoch+e.windowEnd!*HOUR):''}.`);return;
 }
 if(a.type==='updateWorldCrisis'){
  need(admin,'Only organisers can change crises.');const e=w.globalIncidents.find(e=>e.id===a.incident);need(e&&e.phase!=='Ended','Choose a scheduled or active crisis.');need(typeof a.note==='string'&&a.note.trim().length>=8&&a.note.length<=500,'Explain the update in 8–500 characters.');
  const wasActive=e!.phase==='Active';if(a.operation==='end')e!.phase='Ended';else if(a.operation==='severity'){need([.5,1,1.5].includes(a.severity),'Choose severity.');e!.severity=a.severity}else if(a.operation==='extend'){need(Number.isInteger(a.hours)&&a.hours>=1&&a.hours<=72,'Extend by 1–72 simulated hours.');e!.end+=a.hours}else need(a.operation==='bulletin','Choose an update type.');
  e!.history.push(displayTime(simTime(w))+': '+a.note.trim());e!.history=e!.history.slice(-100);if(e!.audience==='public'||wasActive)news(w,e!,a.note.trim());return;
 }
 if(a.type==='buildStructure'){
  const country=admin?a.country:id;need(Object.hasOwn(w.countries,country),'Choose an active country.');need(admin||country===id,'Only your cabinet may build here.');const t=structures[a.kind];need(Object.hasOwn(structures,a.kind),'Choose a construction project.');need(validatePoint(country,a.lat,a.lon),'Choose a map location inside your country.');need(typeof a.name==='string'&&a.name.trim().length>=3&&a.name.length<=100,'Name the site (3–100 characters).');need(w.structures.filter(s=>s.country===country&&s.status!=='Cancelled').length<30,'Maximum 30 sites per country.');const c=w.countries[country];need(c.treasury>=t.cost&&c.materials>=t.materials,'Insufficient treasury or materials.');c.treasury-=t.cost;c.materials-=t.materials;
  w.structures.push({id:crypto.randomUUID(),country,kind:a.kind,name:a.name.trim(),lat:a.lat,lon:a.lon,ordered:w.tick,work:0,duration:t.duration,status:'Building',delay:''});return;
 }
 if(a.type==='cancelStructure'){const s=w.structures.find(s=>s.id===a.site);need(s&&(admin||s.country===id)&&s.status==='Building','Choose your unfinished construction site.');s!.status='Cancelled';s!.delay='Cancelled; committed resources are not refunded.';return}
 throw Error('Unknown world operation.');
}
export function settleConstruction(w:World){
 for(const s of w.structures||[]){if(s.status!=='Building')continue;const c=w.countries[s.country];s.delay=c.power<25?'Construction delayed by low national power.':'';if(!s.delay)s.work=Math.min(s.duration,s.work+1);if(s.work>=s.duration)s.status='Complete'}
}
export function settleOperations(w:World){
 for(const e of w.globalIncidents||[]){if(e.phase==='Ended'||w.tick<e.start)continue;if(w.tick>=e.end){e.phase='Ended';news(w,e,'The immediate crisis has ended. Existing losses remain; recovery requires cabinet action.');continue}if(e.phase==='Scheduled'){e.phase='Active';e.history.push('Impact began');news(w,e,e.announcement)}
 const t=crisisTemplates[e.kind];for(const id of Object.keys(w.countries)){const c=w.countries[id],x=exposure(w,e,id),protection=1-(1-localProtection(w,id,e.kind,e.lat!==undefined?{lat:e.lat,lon:e.lon!}:undefined))*(e.evacuations?.[id]&&w.tick>=e.evacuations[id].ready?.5:1);const requested=Math.round(t.loss*e.severity*x.factor*(1-protection)*100)/100;const before=(c as any)[t.resource];const after=Math.max(0,before-requested);(c as any)[t.resource]=Math.round(after*100)/100;e.impactLedger??={};const ledger=e.impactLedger[id]??={resource:t.resource,loss:0,avoided:0,hours:0};ledger.loss=Math.round((ledger.loss+before-after)*100)/100;ledger.avoided=Math.round((ledger.avoided+Math.max(0,Math.min(before,t.loss*e.severity*x.factor)-(before-after)))*100)/100;ledger.hours++;e.briefings[id]=`${x.reason}. ${t.resource}: ${before.toFixed(1)} → ${after.toFixed(1)} this hour.${protection?` Local protection reduced this incident's loss by ${Math.round(protection*100)}%.`:''}`}
 }
}
export function validateOperations(w:World){
 const fail=()=>{throw Error('Invalid world clock, crisis or construction data.')};const clock=w.worldClock;if(clock&&(!finite(clock.epoch,Date.UTC(1990,0,1),Date.UTC(2100,0,1))||![1,2,5,10].includes(clock.minutesPerHour)||!finite(clock.lastReal,0,1e15)||!finite(clock.fraction,0,.999999999)||!Array.isArray(clock.humanCountries)||clock.humanCountries.some(c=>!Object.hasOwn(w.countries,c))))fail();
 if(w.globalIncidents!==undefined){if(!Array.isArray(w.globalIncidents)||w.globalIncidents.length>200)fail();for(const e of w.globalIncidents){if(!e||!Object.hasOwn(crisisTemplates,e.kind)||typeof e.id!=='string'||typeof e.title!=='string'||typeof e.announcement!=='string'||!Array.isArray(e.targets)||!e.targets.length||e.targets.some(c=>!Object.hasOwn(w.countries,c))||!['public','targeted','surprise'].includes(e.audience)||!['Scheduled','Active','Ended'].includes(e.phase)||![.5,1,1.5].includes(e.severity)||!Number.isInteger(e.start)||e.start<0||!Number.isInteger(e.end)||e.end<=e.start||(e.windowStart!==undefined&&(!Number.isInteger(e.windowStart)||!Number.isInteger(e.windowEnd)||e.windowStart>e.start||e.windowEnd!<e.start||e.windowEnd!-e.windowStart>4))||!Array.isArray(e.history)||e.history.some(h=>typeof h!=='string'||h.length>1000)||!e.briefings||typeof e.briefings!=='object'||Array.isArray(e.briefings)||Object.entries(e.briefings).some(([id,text])=>!Object.hasOwn(w.countries,id)||typeof text!=='string'||text.length>2000)||(e.lat!==undefined&&!validatePoint(e.targets[0],e.lat,e.lon!)))fail()}}
 for(const e of w.globalIncidents||[])if(e.evacuations){if(typeof e.evacuations!=='object'||Array.isArray(e.evacuations))fail();for(const [id,v] of Object.entries(e.evacuations))if(e.kind!=='flood'||!e.targets.includes(id)||!v||!Number.isInteger(v.ordered)||v.ordered<0||v.ready!==v.ordered+2||v.cost!==14)fail()}
 for(const e of w.globalIncidents||[])if(e.impactLedger){if(typeof e.impactLedger!=='object'||Array.isArray(e.impactLedger))fail();for(const [id,v] of Object.entries(e.impactLedger))if(!Object.hasOwn(w.countries,id)||!v||v.resource!==crisisTemplates[e.kind].resource||!finite(v.loss,0,1e12)||!finite(v.avoided,0,1e12)||!Number.isInteger(v.hours)||v.hours<0)fail()}
 if(w.structures!==undefined){if(!Array.isArray(w.structures)||w.structures.length>7080)fail();for(const s of w.structures){if(!s||!Object.hasOwn(structures,s.kind)||!Object.hasOwn(w.countries,s.country)||typeof s.id!=='string'||typeof s.name!=='string'||typeof s.delay!=='string'||!validatePoint(s.country,s.lat,s.lon)||!Number.isInteger(s.work)||s.work<0||s.work>s.duration||s.duration!==structures[s.kind].duration||!Number.isInteger(s.ordered)||s.ordered<0||!['Building','Complete','Cancelled'].includes(s.status))fail()}}
}
