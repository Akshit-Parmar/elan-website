import type {World} from './engine.ts';
export const HOUR=3600000;
export type WorldClock={epoch:number;minutesPerHour:number;lastReal:number;fraction:number;humanCountries:string[]};
export type GlobalIncident={id:string;title:string;announcement:string;kind:string;targets:string[];audience:'public'|'targeted'|'surprise';start:number;end:number;windowStart?:number;windowEnd?:number;severity:number;phase:'Scheduled'|'Active'|'Ended';history:string[];briefings:Record<string,string>;evacuations?:Record<string,{ordered:number;ready:number;cost:number}>;impactLedger?:Record<string,{resource:string;loss:number;avoided:number;hours:number}>;lat?:number;lon?:number};
export type Structure={id:string;country:string;kind:string;name:string;lat:number;lon:number;ordered:number;work:number;duration:number;status:'Building'|'Complete'|'Cancelled';delay:string};
export const crisisTemplates:Record<string,{label:string;resource:string;loss:number;duration:number;description:string}>={
 oil:{label:'Oil supply disruption',resource:'fuel',loss:8,duration:6,description:'Fuel loss in directly affected countries; pressure spreads through active fuel agreements and low reserves.'},
 food:{label:'Food supply disruption',resource:'food',loss:8,duration:6,description:'Food shortages spread through active food agreements and low reserves.'},
 bank:{label:'Banking crisis',resource:'treasury',loss:9,duration:8,description:'Direct fiscal losses; indebted or commercially connected countries face smaller financing pressure.'},
 embargo:{label:'Trade embargo',resource:'materials',loss:7,duration:8,description:'Material shortages; active trading partners face smaller supply losses.'},
 cyber:{label:'Cyberattack',resource:'power',loss:6,duration:4,description:'Power disruption in targeted countries. Others receive public developments without invented damage.'},
 epidemic:{label:'Epidemic',resource:'medicine',loss:6,duration:10,description:'Medical supply pressure in targeted countries and smaller demand pressure where medical reserves are low.'},
 diplomacy:{label:'Diplomatic breakdown',resource:'trust',loss:4,duration:6,description:'Direct public-trust pressure; countries with active agreements face smaller uncertainty.'},
 flood:{label:'Flood',resource:'welfare',loss:4,duration:4,description:'Local welfare impact; completed nearby flood barriers and shelters reduce loss.'},
 storm:{label:'Storm',resource:'power',loss:6,duration:4,description:'Power disruption; nearby shelters and emergency generators reduce impact.'},
 earthquake:{label:'Earthquake',resource:'welfare',loss:5,duration:3,description:'Local welfare damage; nearby shelters and field hospitals provide limited protection.'},
 heat:{label:'Heatwave',resource:'power',loss:5,duration:6,description:'Power pressure; nearby emergency generators provide limited protection.'},
 wildfire:{label:'Wildfire',resource:'welfare',loss:5,duration:4,description:'Local welfare damage; nearby shelters provide limited protection.'}
};
export const structures:Record<string,{label:string;cost:number;materials:number;duration:number;radius:number;kinds:string[];protection:number}>={
 barrier:{label:'Temporary flood barrier',cost:18,materials:12,duration:3,radius:5,kinds:['flood','Flood'],protection:.35},
 levee:{label:'Permanent flood defence',cost:55,materials:35,duration:72,radius:15,kinds:['flood','Flood'],protection:.55},
 shelter:{label:'Emergency shelter',cost:16,materials:10,duration:4,radius:10,kinds:['flood','storm','earthquake','wildfire','Flood','Storm','Earthquake','Wildfire'],protection:.15},
 hospital:{label:'Field hospital',cost:28,materials:15,duration:8,radius:15,kinds:['epidemic','earthquake','Earthquake'],protection:.25},
 generator:{label:'Emergency power station',cost:24,materials:18,duration:6,radius:8,kinds:['cyber','storm','heat','Storm','Heatwave','Power emergency'],protection:.25}
};
export function simTime(w:World){return (w.worldClock?.epoch||Date.UTC(2027,5,1))+w.tick*HOUR}
export function displayTime(ms:number){return new Date(ms).toISOString().slice(0,16).replace('T',' ')+' UTC'}
