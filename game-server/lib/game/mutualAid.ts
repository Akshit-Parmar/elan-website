import type {World} from './engine.ts';
export const aidPackages={medical:{name:'Medical supplies',resource:'medicine',quantity:5,effect:'Restore 20 regional health points on arrival.'},food:{name:'Emergency food',resource:'food',quantity:10,effect:'Reduce regional welfare disruption by 25% for two settlements from arrival.'},repair:{name:'Repair materials',resource:'materials',quantity:8,effect:'Restore 15 points each to roads, water and power on arrival.'}} as const;
export type AidKind=keyof typeof aidPackages;
export type AidRequest={incidentName?:string;incidentResolved?:boolean;transportDelay?:number;id:string;incident:string;country:string;kind:AidKind;requested:number;expires:number;status:'Open'|'In transit'|'Delivered'|'Cancelled'|'Expired';donor?:string;due?:number;accepted?:number;delivered?:number};
function requireThat(v:unknown,message:string):asserts v{if(!v)throw Error(message)}
export function requestAid(w:World,country:string,incident:string,kind:AidKind){
 const c=w.regional?.find(c=>c.id===incident);requireThat(w.status!=='Closed','The simulation is closed.');requireThat(c&&c.country===country,'Only the affected cabinet can request aid.');requireThat(['Impact','Recovery'].includes(c.phase),'Aid can be requested during impact or recovery.');requireThat(Object.hasOwn(aidPackages,kind),'Choose a supported aid package.');requireThat((!!w.worldClock||w.tick<=21),'There is not enough time for a new aid request.');
 w.aid??=[];requireThat(w.aid.length<60,'The session limit of 60 aid requests has been reached.');requireThat(!w.aid.some(r=>r.incident===incident&&['Open','In transit'].includes(r.status)),'This incident already has an open request or incoming delivery.');
 const r:AidRequest={id:crypto.randomUUID(),country,incident,kind,requested:w.tick,expires:w.worldClock?w.tick+3:Math.min(23,w.tick+3),status:'Open'};w.aid.push(r);log(w,r,`Requested ${aidPackages[kind].name.toLowerCase()}; offer closes at tick ${r.expires}.`);
}
export function shipmentError(w:World,donor:string,r:AidRequest){
 if(w.status==='Closed')return 'The simulation is closed.';
 if(r.status!=='Open'||w.tick>=r.expires)return 'This request is no longer open.';
 if(donor===r.country)return 'Your cabinet cannot donate to itself.';
 const c=w.regional?.find(c=>c.id===r.incident);if(c?c.phase==='Resolved':r.incidentResolved!==false)return 'This incident has ended.';
 const due=w.tick+2+(c?(c.services.roads<50?1:0):(r.transportDelay||0));if(!w.worldClock&&due>24)return 'This shipment would arrive after the session ends.';
 if((w.aid||[]).filter(a=>a.donor===donor&&a.status==='In transit').length>=2)return 'Both international shipment slots are in use.';
 const country=w.countries[donor],pack=aidPackages[r.kind];if(!country)return 'Country not found.';
 if(country.treasury<3||country.fuel<2||country[pack.resource]<pack.quantity)return `Requires 3 BU, 2 fuel and ${pack.quantity} ${pack.resource}.`;
 return '';
}
export function sendAid(w:World,donor:string,id:string){
 const r=w.aid?.find(r=>r.id===id);requireThat(r,'Aid request not found.');const error=shipmentError(w,donor,r);requireThat(!error,error);
 const pack=aidPackages[r.kind],c=w.countries[donor],incident=w.regional!.find(c=>c.id===r.incident)!;
 c.treasury-=3;c.fuel-=2;c[pack.resource]-=pack.quantity;r.status='In transit';r.donor=donor;r.accepted=w.tick;r.due=w.tick+2+(incident.services.roads<50?1:0);
 log(w,r,`${donor} dispatched ${pack.quantity} ${pack.resource}. Arrival tick ${r.due}; transport costs paid.`);
}
export function cancelAid(w:World,country:string,id:string){const r=w.aid?.find(r=>r.id===id);requireThat(w.status!=='Closed','The simulation is closed.');requireThat(r&&r.country===country,'Only the requesting cabinet can cancel.');requireThat(r.status==='Open','A dispatched shipment cannot be cancelled.');r.status='Cancelled';log(w,r,'Request cancelled before a donor committed resources.');}
function log(w:World,r:AidRequest,text:string){const c=w.regional!.find(c=>c.id===r.incident)!;c.log.push({tick:w.tick,text});c.log=c.log.slice(-200);w.news.unshift({id:crypto.randomUUID(),title:`Regional aid: ${c.name}`,body:text,country:r.country,kind:'Regional aid',tick:w.tick,at:Date.now()});w.news=w.news.slice(0,100)}
export function settleAid(w:World,humans:string[]){
 w.aid??=[];
 for(const r of w.aid){const c=w.regional!.find(c=>c.id===r.incident)!;
  if(r.status==='In transit'&&r.due!<=w.tick){const pack=aidPackages[r.kind];r.status='Delivered';r.delivered=w.tick;
   if(c.phase==='Resolved'){w.countries[r.country][pack.resource]+=pack.quantity;log(w,r,`${pack.name} arrived after this incident ended; transferred to national reserves.`)}
   else{if(r.kind==='medical')c.services.health=Math.min(100,c.services.health+20);if(r.kind==='repair')for(const key of ['roads','power','water'] as const)c.services[key]=Math.min(100,c.services[key]+15);if(r.kind==='food')c.foodAidUntil=w.tick+1;log(w,r,`${pack.name} delivered to this region. ${pack.effect}`)}
  }
  if(r.status==='Open'&&(w.tick>=r.expires||c.phase==='Resolved')){r.status='Expired';log(w,r,'Unfilled aid request closed; no resources were charged.');}
 }
 // Bots may request essential supplies when local disruption exceeds their current budget.
 for(const country of Object.keys(w.countries).filter(c=>!humans.includes(c))){const c=w.regional?.find(c=>c.country===country&&['Impact','Recovery'].includes(c.phase)&&(c.services.health<60||c.services.water<60||c.services.roads<60));if(c&&(!!w.worldClock||w.tick<=21)&&w.countries[country].treasury<30&&w.aid.length<60&&!w.aid.some(r=>r.incident===c.id&&(['Open','In transit'].includes(r.status)||w.tick-r.requested<4)))requestAid(w,country,c.id,c.services.health<60?'medical':'repair')}
 // Bots volunteer only surplus resources. Human cabinets never donate automatically.
 for(const donor of Object.keys(w.countries).filter(c=>!humans.includes(c))){const c=w.countries[donor];const r=w.aid.find(r=>{const p=aidPackages[r.kind];return !shipmentError(w,donor,r)&&c.treasury>=23&&c.fuel>=12&&c[p.resource]>=p.quantity+20});if(r)sendAid(w,donor,r.id)}
}
export function validateAid(w:World){
 requireThat(Array.isArray(w.aid)&&w.aid.length<=60,'Invalid aid history.');const ids=new Set();
 for(const r of w.aid){requireThat(r&&typeof r.id==='string'&&r.id.length<=100&&!ids.has(r.id),'Invalid aid identifier.');ids.add(r.id);const c=w.regional?.find(c=>c.id===r.incident);requireThat(c&&c.country===r.country&&Object.hasOwn(aidPackages,r.kind),'Invalid aid destination.');requireThat(Number.isInteger(r.requested)&&r.requested>=0&&(!!w.worldClock||r.requested<=21)&&r.expires===(w.worldClock?r.requested+3:Math.min(23,r.requested+3))&&['Open','In transit','Delivered','Cancelled','Expired'].includes(r.status),'Invalid aid request.');
  if(['In transit','Delivered'].includes(r.status))requireThat(typeof r.donor==='string'&&Object.hasOwn(w.countries,r.donor)&&r.donor!==r.country&&Number.isInteger(r.accepted)&&r.accepted!>=r.requested&&r.accepted!<r.expires&&Number.isInteger(r.due)&&r.due!>=r.accepted!+2&&r.due!<=r.accepted!+3&&(!!w.worldClock||r.due!<=24),'Invalid aid shipment.');
  else requireThat(r.donor===undefined&&r.due===undefined&&r.accepted===undefined&&r.delivered===undefined,'Invalid uncommitted aid record.');
  if(r.status==='In transit')requireThat(r.delivered===undefined,'Invalid premature aid receipt.');
  if(r.status==='Delivered')requireThat(Number.isInteger(r.delivered)&&r.delivered!>=r.due!&&(!!w.worldClock||r.delivered!<=24),'Invalid aid delivery.');
 }
}
