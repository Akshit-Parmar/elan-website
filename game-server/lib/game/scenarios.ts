import boundaries from '../../data/world-boundaries.json' with {type:'json'};
import {containsPoint} from '../geography.ts';
import {createRegional,hazardDamage,type RegionalCrisis} from './regional.ts';
import type {World} from './engine.ts';
export type ScenarioDraft={country:string;name:string;hazard:string;lat:number;lon:number;start:number;duration:number;exposed:number;severity:number};
export function scenarioError(w:World,d:ScenarioDraft):string{
 if(w.status==='Closed')return 'The session is closed.';
 if(!d||typeof d!=='object')return 'Scenario details are required.';
 if(!Object.hasOwn(w.countries,d.country))return 'Select a playable country.';
 if(typeof d.name!=='string'||d.name.trim().length<3||d.name.trim().length>80)return 'Use a location name between 3 and 80 characters.';
 if(!Object.hasOwn(hazardDamage,d.hazard))return 'Choose a supported hazard.';
 if(!Number.isFinite(d.lat)||!Number.isFinite(d.lon)||Math.abs(d.lat)>85||Math.abs(d.lon)>180)return 'Enter valid latitude and longitude.';
 const boundary=boundaries.features.find(f=>f.properties.code===d.country);
 if(!boundary||!containsPoint(boundary.geometry,d.lon,d.lat))return 'The point must lie within the selected country’s bundled land boundary. Coastal or disputed points may require an inland reference.';
 if(!Number.isInteger(d.start)||d.start<w.tick+2||!Number.isInteger(d.duration)||d.duration<1||d.duration>4||d.start+d.duration>23)return 'Allow two warning ticks, 1–4 impact ticks, and at least one recovery tick before tick 24.';
 if(!Number.isInteger(d.exposed)||d.exposed<1000||d.exposed>10000000)return 'Scenario exposure must be 1,000–10,000,000 whole residents.';
 if(![.5,1,1.5].includes(d.severity))return 'Choose low, standard or high intensity.';
 if((w.regional||[]).length>=Math.max(30,Object.keys(w.countries).length*3))return 'This room has reached its scenario history limit (three per active country, minimum 30).';
 if((w.regional||[]).filter(c=>c.country===d.country&&c.phase!=='Resolved').length>=3)return 'A country may have at most three unresolved incidents.';
 return '';
}
export function scenarioProjection(d:ScenarioDraft){
 const damage=hazardDamage[d.hazard];if(!damage||!Number.isFinite(d.severity)||!Number.isFinite(d.duration))return null;
 return Object.fromEntries(Object.entries(damage).map(([k,n])=>[k,Math.max(0,100-Math.round(n*d.severity)*d.duration)]));
}
export function publishScenario(w:World,d:ScenarioDraft){
 const error=scenarioError(w,d);if(error)throw Error(error);
 w.regional??=createRegional(w.tick);
 const c:RegionalCrisis={id:'custom-'+crypto.randomUUID(),origin:'organiser',country:d.country,name:d.name.trim(),hazard:d.hazard,lat:d.lat,lon:d.lon,start:d.start,end:d.start+d.duration,severity:d.severity,phase:'Forecast',exposed:d.exposed,displaced:0,services:{roads:100,power:100,water:100,health:100},protection:0,deployments:[],log:[{tick:w.tick,text:`Organiser published an exercise: ${d.hazard}, intensity ${d.severity}×, impact ticks ${d.start}–${d.start+d.duration-1}. Exposure is simulated.`}]};
 w.regional.push(c);w.news.unshift({id:c.id,title:`Exercise warning: ${c.name}`,body:`${c.hazard} scenario published. Impact forecast for tick ${c.start}. ${c.exposed.toLocaleString('en')} simulated exposed residents.`,country:c.country,kind:'Regional',tick:w.tick,at:Date.now()});w.news=w.news.slice(0,100);
}
export function withdrawScenario(w:World,id:string){
 const c=w.regional?.find(c=>c.id===id);if(!c||c.origin!=='organiser')throw Error('Only custom incidents can be withdrawn.');
 if(c.phase!=='Forecast'||c.deployments.some(d=>!d.cancelled))throw Error('Withdrawal requires a forecast with no committed responses.');
 c.phase='Resolved';c.withdrawn=true;c.log.push({tick:w.tick,text:'Organiser withdrew this forecast before responses were committed. No impact applied.'});
 w.news.unshift({id:c.id+'-withdrawn',title:`Exercise withdrawn: ${c.name}`,body:'The organiser withdrew this forecast. Its history is retained.',country:c.country,kind:'Regional',tick:w.tick,at:Date.now()});w.news=w.news.slice(0,100);
}

export function updateScenario(w:World,id:string,note:string,patch?:{start:number;severity:number;exposed:number}){
 if(w.status==='Closed')throw Error('The session is closed.');
 const c=w.regional?.find(c=>c.id===id);if(!c||c.withdrawn)throw Error('Select an existing incident.');
 if(typeof note!=='string'||note.trim().length<8||note.length>500)throw Error('Explain the update in 8–500 characters.');
 let change='Situation update';
 if(patch){
  if(c.phase!=='Forecast'||c.deployments.some(d=>!d.cancelled))throw Error('Impact parameters can change only before impact, without committed responses. Publish a situation update instead.');
  const draft={country:c.country,name:c.name,hazard:c.hazard,lat:c.lat,lon:c.lon,duration:c.end-c.start,...patch};
  const error=scenarioError({...w,regional:(w.regional||[]).filter(r=>r.id!==id)},draft);if(error)throw Error(error);
  change=`Forecast revised: impact tick ${c.start} → ${draft.start}; intensity ${c.severity} → ${draft.severity}; exposure ${c.exposed} → ${draft.exposed}`;
  c.start=draft.start;c.end=draft.start+draft.duration;c.severity=draft.severity;c.exposed=draft.exposed;
 }
 c.log.push({tick:w.tick,text:`Organiser: ${change}. ${note.trim()}`});
 w.news.unshift({id:crypto.randomUUID(),title:`Exercise update: ${c.name}`,body:`${change}. ${note.trim()}`,country:c.country,kind:'Regional',tick:w.tick,at:Date.now()});w.news=w.news.slice(0,100);
}
