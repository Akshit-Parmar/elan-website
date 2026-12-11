import peace from '../data/peace-index.json';
import {useState} from 'react';
import catalog from '../data/indicator-catalog.json';
import {useAtlasData} from './useAtlasData';
import {observationYearLabel} from '../lib/atlasWorkspace';
import IndicatorTrends from './IndicatorTrends';

type Observation={value:number;year:string;indicator:string;footnote?:string;retrieved?:string};

export default function NationalIndicators({code}:{code:string}){
 const [trend,setTrend]=useState('');
 const {data:country,error,loading,retry}=useAtlasData<{name:string;retrieved:string;indicators:Record<string,Observation>}>(code);
 const [group,setGroup]=useState('People'),[query,setQuery]=useState('');
 const peaceEntry=(peace.countries as Record<string,{rank:number;score:number}>)[code];
 if(!country)return <section className="national-indicators"><p role="status">{loading?'Loading country statistics…':error}</p>{error&&<button onClick={retry}>Retry statistics</button>}</section>;
 const rows=catalog.filter(f=>(query?`${f.label} ${f.group}`.toLowerCase().includes(query.toLowerCase()):f.group===group));
 return <section className="national-indicators" aria-label="National statistics explorer"><h3>National statistics</h3><p>{country.name} · Country-level figures. These do not describe an individual town or village.</p><label>Find an indicator<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Birth rate, water, health…"/></label><label>Category<select value={group} onChange={e=>{setGroup(e.target.value);setQuery('')}}>{[...new Set(catalog.map(f=>f.group))].map(g=><option key={g}>{g}</option>)}</select></label><div className="indicator-results" aria-live="polite">{!rows.length&&<p>No matching indicator in this dataset.</p>}{rows.map(f=>{const o=country.indicators[f.key];return <article key={f.key}><h4>{f.label}</h4><strong>{o?new Intl.NumberFormat('en',{maximumFractionDigits:2}).format(o.value):'Not available'}</strong><span>{f.unit}</span><small>{o?`Reference year ${o.year} · National`:'No observation in this snapshot; not zero.'}</small>{o&&<small>Retrieved {o.retrieved||country.retrieved}</small>}{o&&observationYearLabel(o.year)&&<small className="data-age">{observationYearLabel(o.year)} · review vintage before comparing</small>}{o?.footnote&&<p>{o.footnote}</p>}<a href={`https://data.worldbank.org/indicator/${f.indicator}?locations=${code}`} target="_blank" rel="noreferrer">World Bank · source and definition ↗</a><button onClick={()=>setTrend(trend===f.key?'':f.key)}>{trend===f.key?'Close history':'History & comparison'}</button>{trend===f.key&&<IndicatorTrends code={code} indicator={f.indicator} label={f.label} unit={f.unit}/>}</article>})}</div><p>{Object.keys(country.indicators).length} of {catalog.length} indicators reported in this snapshot.</p><p className="indicator-caveat">Reporting years vary. Estimates and revisions follow the source. Government operational records and confidential data are not included.</p><details open={group==='Security'}><summary>Global Peace Index · {peace.year}</summary>{peaceEntry?<p><strong>{peaceEntry.score.toFixed(3)} / 5</strong> · Rank {peaceEntry.rank} of 163. Lower scores indicate greater peacefulness.</p>:<p>No verified score included for this territory.</p>}<p>National assessment, not a local peace score or a game value. Source: {peace.source}. Retrieved {peace.retrieved}.</p><a href={peace.url} target="_blank" rel="noreferrer">Official report and methodology ↗</a></details></section>;
}
