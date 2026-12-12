import {coastalCountry} from './regionCountries';
import {useEffect,useRef,useState} from 'react';
import maplibregl,{type GeoJSONSource,type Map as GLMap} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {terrainStyle} from './terrainStyle';
import type {StreetMapProps} from './StreetMap';
import {mapBoundaries as boundaries,useMapBoundaries} from './mapBoundaries';
import {placeKinds,type MapPlace} from '../lib/localPlaces';
import {containsPoint} from '../lib/geography';
import L from 'leaflet';
maplibregl.setWorkerCount(2);maplibregl.setMaxParallelImageRequests(8);
export default function Terrain3D(props:StreetMapProps & {onUnavailable:()=>void}){
 const boundariesReady=useMapBoundaries();
 const element=useRef<HTMLDivElement>(null),map=useRef<GLMap|null>(null),current=useRef(props);current.current=props;
 const incidentSignature=JSON.stringify((props.incidents||[]).map(c=>[c.id,c.lat,c.lon,c.phase]));
 const [retry,setRetry]=useState(0);
 const [ready,setReady]=useState(false),[error,setError]=useState(''),[tilt,setTilt]=useState(55);
 useEffect(()=>{
  if(!element.current)return;setReady(false);setError('');let m:GLMap;let disposed=false;
  try{m=new maplibregl.Map({container:element.current,style:terrainStyle(),center:[props.lon,props.lat],zoom:props.zoom-1,minZoom:1,maxZoom:18,pitch:55,maxPitch:70,bearing:0,pixelRatio:Math.min(window.devicePixelRatio||1,1.5),maxTileCacheSize:80,renderWorldCopies:false,canvasContextAttributes:{antialias:false,preserveDrawingBuffer:false},attributionControl:{compact:true}})}catch(error){console.warn('Élan terrain initialization failed:',error);props.onUnavailable();return}
  map.current=m;m.addControl(new maplibregl.NavigationControl({visualizePitch:true}),'top-left');m.addControl(new maplibregl.ScaleControl({unit:'metric'}),'bottom-left');
  const report=()=>{const c=m.getCenter();current.current.onView([c.lat,c.lng,Math.round(m.getZoom()+1)]);setTilt(Math.round(m.getPitch()))};m.on('moveend',report);
  m.on('load',()=>{if(disposed)return;setReady(true);report();});
  m.on('error',e=>{if(disposed)return;const message=e.error?.message||'';if(/webgl|context|gpu/i.test(message)){current.current.onUnavailable()}else setError('Some map or elevation tiles could not load. Retry 3D or switch to Street map.')});
  m.on('webglcontextlost',()=>{if(!disposed)current.current.onUnavailable()});
  m.on('click',e=>{const hit=boundaries.features.find(f=>containsPoint(f.geometry,e.lngLat.lng,e.lngLat.lat));if(hit)current.current.onInspect(hit.properties.code);const features=m.queryRenderedFeatures([[e.point.x-22,e.point.y-22],[e.point.x+22,e.point.y+22]],{layers:['places','facility-names','buildings','building-footprints']});const places:MapPlace[]=features.flatMap(f=>{const p=f.properties;if(['buildings','building-footprints'].includes(f.layer.id))return [{name:String(p['name:en']||p.name||'Mapped building'),kind:'building',facility:true,lat:e.lngLat.lat,lon:e.lngLat.lng,country:hit?.properties.code||coastalCountry(e.lngLat.lng,e.lngLat.lat),source:'Map tiles' as const}];if(f.geometry.type!=='Point'||(f.layer.id!=='facility-names'&&!placeKinds.has(String(p.class))))return [];const name=p['name:en']||p['name:latin']||p.name;if(typeof name!=='string')return [];return [{name,kind:String(p.subclass||p.class),facility:f.layer.id==='facility-names',lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1],country:boundaries.features.find(b=>containsPoint(b.geometry,f.geometry.type==='Point'?f.geometry.coordinates[0]:0,f.geometry.type==='Point'?f.geometry.coordinates[1]:0))?.properties.code||hit?.properties.code||coastalCountry(f.geometry.type==='Point'?f.geometry.coordinates[0]:0,f.geometry.type==='Point'?f.geometry.coordinates[1]:0),source:'Map tiles' as const}]});current.current.onLocalPick?.({lat:e.lngLat.lat,lon:e.lngLat.lng,zoom:m.getZoom()+1,country:hit?.properties.code||'',places})});
  const resize=new ResizeObserver(()=>m.resize());resize.observe(element.current);
  const timer=setTimeout(()=>{if(!disposed&&(!m.isSourceLoaded('world')||!m.isSourceLoaded('elevation')))setError('Map tiles are taking longer to load. Retry 3D or switch to Street map.')},20000);
  return()=>{disposed=true;clearTimeout(timer);resize.disconnect();m.remove();map.current=null};
 },[retry]);
 useEffect(()=>{map.current?.easeTo({center:[props.lon,props.lat],zoom:props.zoom-1,duration:500})},[props.lat,props.lon,props.zoom,props.reset]);
 useEffect(()=>{const m=map.current;if(!ready||!m)return;const f=boundaries.features.find(f=>f.properties.code===props.profile);(m.getSource('selection') as GeoJSONSource)?.setData((f||{type:'FeatureCollection',features:[]}) as any)},[ready,props.profile,boundariesReady]);
 useEffect(()=>{const m=map.current;if(!ready||!m)return;for(const [key,ids] of Object.entries({borders:['borders'],water:['rivers','water-names','river-names'],roads:['roads','rail','paths','road-names'],terrain:['landcover','parks','relief','peak-names']})){for(const id of ids)m.setLayoutProperty(id,'visibility',props.layers[key as keyof typeof props.layers]?'visible':'none')}m.setTerrain(props.layers.terrain?{source:'elevation',exaggeration:1}:null)},[props.layers,ready]);
 useEffect(()=>{const m=map.current;if(!m||!props.focusCountry)return;const f=boundaries.features.find(f=>f.properties.code===props.focusCountry);if(f){const b=L.geoJSON(f as any).getBounds();m.fitBounds([[b.getWest(),b.getSouth()],[b.getEast(),b.getNorth()]],{padding:35,maxZoom:7,duration:700})}},[props.focusCountry,boundariesReady]);
 useEffect(()=>{const m=map.current;if(!ready||!m)return;(m.getSource('local-region') as GeoJSONSource)?.setData((props.regionFeature||{type:'FeatureCollection',features:[]}) as any)},[props.regionFeature,ready]);
 useEffect(()=>{const m=map.current;if(m&&props.areaFocus){const b=L.geoJSON(props.areaFocus.feature as any).getBounds();m.fitBounds([[b.getWest(),b.getSouth()],[b.getEast(),b.getNorth()]],{padding:35,maxZoom:8,duration:500})}},[props.areaFocus]);
 useEffect(()=>{const m=map.current;if(!m||!ready)return;const markers=(props.incidents||[]).filter(c=>c.phase!=='Resolved').map(cr=>{const button=document.createElement('button');button.className='regional-map-marker';button.textContent='!';button.title=`${cr.name} · ${cr.hazard} · ${cr.phase}`;button.setAttribute('aria-label',button.title+' — open Crisis centre');button.onclick=e=>{e.stopPropagation();current.current.onCrisis?.(cr)};return new maplibregl.Marker({element:button}).setLngLat([cr.lon,cr.lat]).addTo(m)});return()=>markers.forEach(m=>m.remove())},[ready,incidentSignature]);
 return <><div ref={element} className="street-map terrain-3d" aria-label="Interactive 3D elevation terrain map"/>{!ready&&!error&&<div className="map-status" role="status">Loading elevation terrain…</div>}{error&&<div className="terrain-notice" role="status">{error}<button onClick={()=>setRetry(n=>n+1)}>Retry 3D</button></div>}<div className="terrain-camera"><button onClick={()=>map.current?.easeTo({pitch:tilt>10?0:55,duration:500})}>{tilt>10?'Top-down':'Tilt terrain'}</button><button onClick={()=>map.current?.easeTo({bearing:0,duration:500})}>North ↑</button><span>{tilt}° tilt · true elevation (1×)</span></div></>
}
