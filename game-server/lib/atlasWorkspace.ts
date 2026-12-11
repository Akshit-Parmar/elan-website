import type {MapPlace} from './localPlaces.ts';
export function safeBookmarks(value:unknown):MapPlace[]{
 if(!Array.isArray(value))return [];
 return value.filter((p:any)=>p&&typeof p.name==='string'&&p.name.length<=200&&typeof p.country==='string'&&/^[A-Z]{2,3}$/.test(p.country)&&typeof p.kind==='string'&&Number.isFinite(p.lat)&&Math.abs(p.lat)<=85&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=180).slice(0,30).map(p=>({name:p.name,facility:p.facility===true,kind:p.kind.slice(0,80),country:p.country,lat:p.lat,lon:p.lon,source:'Map point'}));
}
export function observationYearLabel(year:string,now=new Date().getFullYear()){
 const age=now-Number(year);return Number.isFinite(age)&&age>=5?`${age} years old`:age<0?'Future reference year':null;
}
export type SeriesPoint={year:number;value:number};
export function parseSeries(payload:any,code:string,indicator:string):SeriesPoint[]{
 if(!Array.isArray(payload)||!Array.isArray(payload[1]))throw Error('Invalid indicator response.');
 const rows=payload[1].filter((r:any)=>r.country?.id===code&&r.indicator?.id===indicator&&typeof r.value==='number'&&Number.isFinite(r.value)&&/^\d{4}$/.test(r.date)).map((r:any)=>({year:Number(r.date),value:r.value}));
 return [...new Map<number,SeriesPoint>(rows.map((r:SeriesPoint)=>[r.year,r])).values()].sort((a,b)=>a.year-b.year);
}
export function commonYears(a:SeriesPoint[],b:SeriesPoint[]){return a.flatMap(p=>{const q=b.find(q=>q.year===p.year);return q?[{year:p.year,a:p.value,b:q.value}]:[]})}
