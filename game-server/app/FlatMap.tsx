import {structureMarker} from './structureMarker';
import {structures as structureTypes} from '../lib/game/worldModels';
import {vectorTileURL} from './mapSource.ts';
import {useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import {coastalCountry} from './regionCountries';
import {createReliefLayer} from './ReliefLayer';
import type {StreetMapProps} from './StreetMap';
import {leafletLayer} from 'protomaps-leaflet';
import {pickableRulesFor as rulesFor,labelPlaces} from './mapPicking';
import {mapBoundaries as boundaries,useMapBoundaries} from './mapBoundaries';
import {placeKinds,type MapPlace} from '../lib/localPlaces';
import {containsPoint} from '../lib/geography';
import 'leaflet/dist/leaflet.css';
export default function FlatMap({worldIncidents=[],structures=[],simulationTick=0,simulationEpoch,simulationRunning=false,incidents=[],onCrisis,lat,lon,zoom,reset=0,layers,profile,focusCountry,onInspect,onView,onLocalPick,regionFeature,areaFocus,relief=false}:StreetMapProps & {relief?:boolean}){
 const boundariesReady=useMapBoundaries();
 const siteSignature=JSON.stringify(structures);
 const worldSignature=JSON.stringify(worldIncidents);

 const crisisCallback=useRef(onCrisis);crisisCallback.current=onCrisis;
 const incidentSignature=JSON.stringify(incidents.map(c=>[c.id,c.lat,c.lon,c.phase]));
 const element=useRef<HTMLDivElement>(null),map=useRef<L.Map|null>(null),marker=useRef<L.CircleMarker|null>(null);
 const vector=useRef<any>(null),selection=useRef<L.GeoJSON|null>(null),inspect=useRef(onInspect),layerOptions=useRef(layers),viewCallback=useRef(onView);viewCallback.current=onView;inspect.current=onInspect;layerOptions.current=layers;
 const localCallback=useRef(onLocalPick);localCallback.current=onLocalPick;
 const reliefLayer=useRef<L.GridLayer|null>(null);
 const [terrainError,setTerrainError]=useState('');
 const [status,setStatus]=useState('Loading map…'),[location,setLocation]=useState(''),[retry,setRetry]=useState(0);
 useEffect(()=>{
  if(!element.current)return;
  (window as any).L=L;
  const m=L.map(element.current,{scrollWheelZoom:true,worldCopyJump:true,minZoom:2,maxZoom:19}).setView([lat,lon],zoom);map.current=m;
  m.createPane('terrainRelief');m.getPane('terrainRelief')!.style.zIndex='350';m.getPane('terrainRelief')!.style.pointerEvents='none';
  const reportView=()=>{const c=m.getCenter();viewCallback.current([c.lat,c.lng,m.getZoom()])};m.on('moveend',reportView);reportView();
  let disposed=false;
  setStatus('Loading map…');
  const url=vectorTileURL();
   const layer=leafletLayer({url,maxDataZoom:14,keepBuffer:1,updateWhenIdle:true,...rulesFor(layerOptions.current),backgroundColor:'#f0eee4',attribution:'<a href="https://openfreemap.org/">OpenFreeMap</a> · © <a href="https://openmaptiles.org/">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'});
   layer.on('tileload',()=>{if(!disposed)setStatus('')});
   layer.on('tileerror',()=>{if(!disposed)setStatus('Map data could not load. Check your internet connection and retry.')});
   layer.addTo(m);vector.current=layer;
  const timer=window.setTimeout(()=>{if(!disposed)setStatus(current=>current?'Map tiles are taking longer than expected. You can retry.':'')},12000);
  L.control.scale({imperial:false,position:'bottomleft'}).addTo(m);
  m.on('click',(e:L.LeafletMouseEvent)=>{const hit=boundaries.features.find(f=>containsPoint(f.geometry,e.latlng.lng,e.latlng.lat));if(hit)inspect.current(hit.properties.code);
   const places:MapPlace[]=[];const vectorLayer=vector.current;
   if(vectorLayer){const z=m.getZoom(),pixel=m.project(e.latlng,z),index=vectorLayer.labelers?.getIndex(z);const labels=index?.searchBbox({minX:pixel.x-4,minY:pixel.y-4,maxX:pixel.x+4,maxY:pixel.y+4},Infinity)||[];for(const label of labels){const info=labelPlaces.get(label.draw);if(!info)continue;const ll=m.unproject(L.point(label.anchor.x,label.anchor.y),z);const owner=boundaries.features.find(f=>containsPoint(f.geometry,ll.lng,ll.lat));places.push({...info,lat:ll.lat,lon:ll.lng,country:owner?.properties.code||hit?.properties.code||coastalCountry(ll.lng,ll.lat),source:'Map tiles'})}places.sort((a,b)=>m.latLngToContainerPoint([a.lat,a.lon]).distanceTo(e.containerPoint)-m.latLngToContainerPoint([b.lat,b.lon]).distanceTo(e.containerPoint))}

   if(!places.length&&m.getZoom()>=14&&vectorLayer){
    const hits=vectorLayer.queryTileFeaturesDebug?.(e.latlng.lng,e.latlng.lat,2);
    for(const features of hits?.values()||[])for(const item of features){if(item.layerName!=='building')continue;const p=item.feature.props;places.push({name:String(p['name:en']||p.name||'Mapped building'),kind:String(p.class||'building'),facility:true,lat:e.latlng.lat,lon:e.latlng.lng,country:hit?.properties.code||coastalCountry(e.latlng.lng,e.latlng.lat),source:'Map tiles'});break}
   }
   localCallback.current?.({lat:e.latlng.lat,lon:e.latlng.lng,zoom:m.getZoom(),country:hit?.properties.code||'',places});marker.current?.remove();marker.current=L.circleMarker(e.latlng,{radius:7,color:'#a25029',fillColor:'#edac76',fillOpacity:1,weight:3}).addTo(m);setLocation(`${e.latlng.lat.toFixed(5)}°, ${e.latlng.lng.toFixed(5)}°`)});
  const resize=new ResizeObserver(()=>m.invalidateSize());resize.observe(element.current);
  return()=>{disposed=true;clearTimeout(timer);resize.disconnect();m.remove();map.current=null;marker.current=null;vector.current=null;selection.current=null;reliefLayer.current=null};
 },[retry]);
 useEffect(()=>{const m=map.current;if(!m)return;const group=L.layerGroup().addTo(m);for(const e of worldIncidents.filter(e=>e.lat!==undefined&&e.phase!=='Ended')){const label=document.createElement('div');label.textContent=e.title+' · '+e.phase+' — '+e.announcement;L.marker([e.lat!,e.lon!],{icon:L.divIcon({className:'regional-map-marker',html:'!',iconSize:[28,28]}),bubblingMouseEvents:false}).bindPopup(label).addTo(group)}return()=>{group.remove()}},[worldSignature,retry]);
 useEffect(()=>{const m=map.current;if(!m)return;const group=L.layerGroup().addTo(m);for(const s of structures.filter(s=>s.status!=='Cancelled')){if(s.status==='Complete'&&['barrier','levee'].includes(s.kind))L.polyline([[s.lat-.004,s.lon-.004],[s.lat+.004,s.lon+.004]],{color:'#c7b698',weight:7}).bindTooltip('Schematic flood defence · protection applies within its stated radius').addTo(group);const el=structureMarker(s,simulationTick,simulationEpoch,simulationRunning);const marker=L.marker([s.lat,s.lon],{icon:L.divIcon({html:el,className:'site-map-container',iconSize:[150,76],iconAnchor:[75,38]}),bubblingMouseEvents:false}).addTo(group);const tooltip=document.createElement('span');tooltip.textContent=el.title;marker.bindTooltip(tooltip);let ring:L.Circle|undefined;marker.on('click',()=>{if(ring){group.removeLayer(ring);ring=undefined}else{ring=L.circle([s.lat,s.lon],{radius:structureTypes[s.kind].radius*1000,color:'#c49b65',fillOpacity:.12}).addTo(group)}})}return()=>{group.remove()}},[siteSignature,simulationTick,simulationRunning,retry]);
 useEffect(()=>{map.current?.setView([lat,lon],zoom);marker.current?.remove();marker.current=null;setLocation('');if(zoom>=12&&map.current)marker.current=L.circleMarker([lat,lon],{radius:7,color:'#a25029',fillColor:'#edac76',fillOpacity:1}).addTo(map.current)},[lat,lon,zoom,reset,retry]);
 useEffect(()=>{if(vector.current){const rules=rulesFor(layers);vector.current.paintRules=rules.paintRules;vector.current.labelRules=rules.labelRules;vector.current.clearLayout();vector.current.redraw()}},[layers]);
 useEffect(()=>{const m=map.current;if(!m)return;selection.current?.remove();const f=boundaries.features.find(f=>f.properties.code===profile);if(f)selection.current=L.geoJSON(f as any,{interactive:false,style:{color:'#ba7441',weight:1.8,fillColor:'#d89b60',fillOpacity:.04}}).addTo(m);const visibility=()=>selection.current?.setStyle({opacity:m.getZoom()<9?1:0,fillOpacity:m.getZoom()<9?.04:0});visibility();m.on('zoomend',visibility);return()=>{m.off('zoomend',visibility)}},[profile,retry,boundariesReady]);
 useEffect(()=>{const m=map.current;const f=boundaries.features.find(f=>f.properties.code===focusCountry);if(m&&f){marker.current?.remove();marker.current=null;setLocation('');const bounds=L.geoJSON(f as any).getBounds();m.fitBounds(bounds,{padding:[30,30],maxZoom:8})}},[focusCountry,boundariesReady]);
 useEffect(()=>{const m=map.current;if(!m)return;reliefLayer.current?.remove();reliefLayer.current=null;setTerrainError('');if(relief&&layers.terrain){const layer=createReliefLayer(()=>setTerrainError('Some elevation tiles could not load. The street map remains available.'),()=>{});reliefLayer.current=layer;layer.addTo(m)}return()=>{reliefLayer.current?.remove();reliefLayer.current=null}},[relief,layers.terrain,retry]);
 useEffect(()=>{const m=map.current;if(!m||!regionFeature)return;const selected=L.geoJSON(regionFeature as any,{interactive:false,style:{color:'#1e777b',weight:2,fillColor:'#4bb5a5',fillOpacity:.09}}).addTo(m);return()=>{selected.remove()}},[regionFeature,retry]);
 useEffect(()=>{const m=map.current;if(m&&areaFocus){m.fitBounds(L.geoJSON(areaFocus.feature as any).getBounds(),{padding:[35,35],maxZoom:9})}},[areaFocus,retry]);
 useEffect(()=>{const m=map.current;if(!m)return;const group=L.layerGroup().addTo(m);for(const cr of incidents.filter(c=>c.phase!=='Resolved')){const dot=L.marker([cr.lat,cr.lon],{icon:L.divIcon({className:'regional-map-marker',html:'!',iconSize:[28,28],iconAnchor:[14,14]}),keyboard:true,title:`${cr.name} · ${cr.phase} — open Crisis centre`,alt:`${cr.name} regional incident`,bubblingMouseEvents:false});const label=document.createElement('span');label.textContent=`${cr.name} · ${cr.hazard} · ${cr.phase} — open Crisis centre`;dot.bindTooltip(label).on('click',()=>crisisCallback.current?.(cr)).addTo(group);dot.getElement()?.setAttribute('aria-label',`${cr.name} · ${cr.phase} — open Crisis centre`)}return()=>{group.remove()}},[incidentSignature,retry]);
 return <>{terrainError&&<div className="terrain-notice" role="status">{terrainError}</div>}<div ref={element} className="street-map" aria-label="Interactive street map"/>{status&&<div className="map-status" role="status">{status}{status.includes('retry')&&<button onClick={()=>setRetry(n=>n+1)}>Retry map</button>}</div>}{location&&<div className="map-picked"><strong>INSPECTION POINT</strong>{location}<small>Geographic position only · No simulated crisis assigned</small></div>}</>
}
