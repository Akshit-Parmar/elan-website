import type {Structure,GlobalIncident} from '../lib/game/worldOperations';
import type {RegionalCrisis} from '../lib/game/regional';
import {useRef,useState,lazy,Suspense} from 'react';
import FlatMap from './FlatMap';
const Terrain3D=lazy(()=>import('./Terrain3D'));
import type {MapPick,RegionFeature} from '../lib/localPlaces';
import type {MapLayers} from './mapStyle';
export type StreetMapProps={worldIncidents?:GlobalIncident[];structures?:Structure[];simulationTick?:number;simulationEpoch?:number;simulationRunning?:boolean;incidents?:RegionalCrisis[];onCrisis?:(cr:RegionalCrisis)=>void;onLocalPick?:(pick:MapPick)=>void;regionFeature?:RegionFeature;areaFocus?:{id:number;feature:RegionFeature};lat:number;lon:number;zoom:number;reset?:number;layers:MapLayers;profile:string;focusCountry:string;onInspect:(code:string)=>void;onView:(view:[number,number,number])=>void};
export default function StreetMap(props:StreetMapProps){
 const [mode,setMode]=useState<'3d'|'relief'|'street'>('street'),[unavailable,setUnavailable]=useState(false);
 const [override,setOverride]=useState<{key:string;view:[number,number,number]}|null>(null);
 const anchorKey=[props.lat,props.lon,props.zoom,props.reset,props.focusCountry,props.areaFocus?.id].join('/');
 const active=override?.key===anchorKey?{...props,lat:override.view[0],lon:override.view[1],zoom:override.view[2],focusCountry:'',areaFocus:undefined}:props;
 const lastView=useRef<[number,number,number]>([props.lat,props.lon,props.zoom]);
 const onView=(v:[number,number,number])=>{lastView.current=v;props.onView(v)};
 // Only the active renderer is mounted: no competing tile fetches or render loops.
 return <>{mode==='3d'?<Suspense fallback={<p role="status">Loading 3D renderer…</p>}><Terrain3D {...active} onView={onView} onUnavailable={()=>{setOverride({key:anchorKey,view:lastView.current});setUnavailable(true);setMode('relief')}}/></Suspense>:<FlatMap {...active} onView={onView} relief={mode==='relief'}/>}<div className="terrain-mode" aria-label="Map rendering mode">{(['3d','relief','street'] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>{setOverride({key:anchorKey,view:lastView.current});setUnavailable(false);setMode(m)}}>{m==='3d'?'3D terrain':m==='relief'?'Shaded relief':'Street map'}</button>)}</div>{unavailable&&<div className="terrain-compatibility">3D is unavailable in this browser. Showing elevation-based shaded relief.</div>}<div className="terrain-help">{mode==='3d'?'Right-drag to rotate / tilt · Scroll to zoom':mode==='relief'?'Elevation-based shading · Scroll to zoom':'Drag to pan · Scroll to zoom'}</div></>
}
