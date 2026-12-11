import {useEffect,useState} from 'react';
import {safeBookmarks} from '../lib/atlasWorkspace';
import type {MapPlace} from '../lib/localPlaces';
export default function AtlasBookmarks({scope,place,onSelect}:{scope:string;place:MapPlace|null;onSelect:(p:MapPlace)=>void}){
 const key='elan-atlas-v1:'+scope;const [saved,setSaved]=useState<MapPlace[]>([]),[notice,setNotice]=useState('');
 useEffect(()=>{try{setSaved(safeBookmarks(JSON.parse(localStorage.getItem(key)||'[]')))}catch{setSaved([])}setNotice('')},[key]);
 function update(next:MapPlace[]){try{localStorage.setItem(key,JSON.stringify(next));setSaved(next);setNotice('Saved on this browser.')}catch{setNotice('Browser storage is unavailable. This location was not saved.')}}
 return <details className="atlas-saved"><summary>Saved locations ({saved.length})</summary><p>Saved on this browser for this cabinet and room. No private notes are stored.</p><button disabled={!place||saved.length>=30} onClick={()=>{if(place)update(safeBookmarks([...saved.filter(p=>p.lat!==place.lat||p.lon!==place.lon),place]))}}>Save selected location</button>{saved.map((p,i)=><div key={`${p.lat}/${p.lon}`}><button onClick={()=>onSelect(p)}>{p.name} · {p.country}</button><button aria-label={`Remove ${p.name}`} onClick={()=>update(saved.filter((_,j)=>j!==i))}>Remove</button></div>)}<p role="status">{notice}</p></details>;
}
