import NationalIndicators from './NationalIndicators';
import {Globe2} from 'lucide-react';
import directory from '../data/country-directory.json';
export type Observation={value:number;year:string;indicator:string;footnote?:string};
export type PublicCountry={code:string;name:string;region:string;iso3:string};
export const publicCountries=directory as Record<string,PublicCountry>;
const nuclear=new Set(['US','RU','GB','FR','CN','IN','PK','KP','IL']);
export default function CountryProfile({code}:{code:string}){
 const c=publicCountries[code];if(!c)return <aside className="country-dossier">Public profile unavailable for this territory.</aside>;
 return <aside className="country-dossier" aria-label={`${c.name} public country profile`}><div className="dossier-top"><span><Globe2 size={13}/> PUBLIC COUNTRY PROFILE</span><span className="dossier-code">{c.code}</span></div><h2>{c.name}</h2><p className="dossier-region">{c.region} · Public national indicators</p><div className="dossier-scroll"><NationalIndicators key={code} code={code}/><details className="dossier-note"><summary>Nuclear possession · January 2025</summary><p>{nuclear.has(code)?'Nuclear-armed state':'Not listed as nuclear-armed by SIPRI'}. {code==='IL'?'SIPRI assessment; Israel does not publicly acknowledge its arsenal.':''} Hosting and alliance protection do not imply independent launch control.</p><a href="https://www.sipri.org/yearbook/2025/06" target="_blank" rel="noreferrer">SIPRI Yearbook 2025 ↗</a></details><p className="dossier-note">Public statistics are separate from simulated resources. Missing data is not zero. Equipment inventories and operational readiness are not verified here.</p></div></aside>;
}
