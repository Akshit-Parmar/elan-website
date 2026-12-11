import {gamePath} from './gamePath';
import {useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import {coastalCountry} from './regionCountries';
import {createReliefLayer} from './ReliefLayer';
import type {StreetMapProps} from './StreetMap';
import {leafletLayer} from 'protomaps-leaflet';
import {pickableRulesFor as rulesFor,labelPlaces} from './mapPicking';
import boundaries from '../data/world-boundaries.json';
import {placeKinds,type MapPlace} from '../lib/localPlaces';
import {containsPoint} from '../lib/geography';
import 'leaflet/dist/leaflet.css';
export default function FlatMap({incidents=[],onCrisis,lat,lon,zoom,reset=0,layers,profile,focusCountry,onInspect,onView,onLocalPick,regionFeature,areaFocus,relief=false}:StreetMapProps & {relief?:boolean}){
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
  let disposed=false;const controller=new AbortController();let timer=window.setTimeout(()=>controller.abort(),20000);
  setStatus('Loading map…');
  fetch(gamePath('/map/planet'),{signal:controller.signal}).then(async response=>{
   if(!response.ok)throw Error('Map service unavailable');
   const config=await response.json() as {tiles?:unknown[]};const url=config.tiles?.[0];
   if(typeof url!=='string'||!url.startsWith(window.location.origin+gamePath('/map/vector/')))throw Error('Invalid map source');
   if(disposed)return;
   const layer=leafletLayer({url,maxDataZoom:14,...rulesFor(layerOptions.current),backgroundColor:'#f0eee4',attribution:'<a href="https://openfreemap.org/">OpenFreeMap</a> · © <a href="https://openmaptiles.org/">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'});
   layer.on('tileload',()=>{if(!disposed)setStatus('')});
   layer.on('tileerror',()=>{if(!disposed)setStatus('Map data could not load. Check your internet connection and retry.')});
   layer.addTo(m);vector.current=layer;
  }).catch(()=>{if(!disposed)setStatus('Map data could not load. Check your internet connection and retry.')}).finally(()=>clearTimeout(timer));
  L.control.scale({imperial:false,position:'bottomleft'}).addTo(m);
  m.on('click',(e:L.LeafletMouseEvent)=>{const hit=boundaries.features.find(f=>containsPoint(f.geometry,e.latlng.lng,e.latlng.lat));if(hit)inspect.current(hit.properties.code);
   const places:MapPlace[]=[];const vectorLayer=vector.current;
   if(vectorLayer){const z=m.getZoom(),pixel=m.project(e.latlng,z),index=vectorLayer.labelers?.getIndex(z);const labels=index?.searchBbox({minX:pixel.x-4,minY:pixel.y-4,maxX:pixel.x+4,maxY:pixel.y+4},Infinity)||[];for(const label of labels){const info=labelPlaces.get(label.draw);if(!info)continue;const ll=m.unproject(L.point(label.anchor.x,label.anchor.y),z);const owner=boundaries.features.find(f=>containsPoint(f.geometry,ll.lng,ll.lat));places.push({...info,lat:ll.lat,lon:ll.lng,country:owner?.properties.code||hit?.properties.code||coastalCountry(ll.lng,ll.lat),source:'Map tiles'})}places.sort((a,b)=>m.latLngToContainerPoint([a.lat,a.lon]).distanceTo(e.containerPoint)-m.latLngToContainerPoint([b.lat,b.lon]).distanceTo(e.containerPoint))}

   if(!places.length&&m.getZoom()>=15&&vectorLayer){
    const hits=vectorLayer.queryTileFeaturesDebug?.(e.latlng.lng,e.latlng.lat,2);
    for(const features of hits?.values()||[])for(const item of features){if(item.layerName!=='building')continue;const p=item.feature.props;places.push({name:String(p['name:en']||p.name||'Mapped building'),kind:String(p.class||'building'),facility:true,lat:e.latlng.lat,lon:e.latlng.lng,country:hit?.properties.code||coastalCountry(e.latlng.lng,e.latlng.lat),source:'Map tiles'});break}
   }
   localCallback.current?.({lat:e.latlng.lat,lon:e.latlng.lng,zoom:m.getZoom(),country:hit?.properties.code||'',places});marker.current?.remove();marker.current=L.circleMarker(e.latlng,{radius:7,color:'#a25029',fillColor:'#edac76',fillOpacity:1,weight:3}).addTo(m);setLocation(`${e.latlng.lat.toFixed(5)}°, ${e.latlng.lng.toFixed(5)}°`)});
  const resize=new ResizeObserver(()=>m.invalidateSize());resize.observe(element.current);
  return()=>{disposed=true;controller.abort();clearTimeout(timer);resize.disconnect();m.remove();map.current=null;marker.current=null;vector.current=null;selection.current=null;reliefLayer.current=null};
 },[retry]);
 useEffect(()=>{map.current?.setView([lat,lon],zoom);marker.current?.remove();marker.current=null;setLocation('');if(zoom>=12&&map.current)marker.current=L.circleMarker([lat,lon],{radius:7,color:'#a25029',fillColor:'#edac76',fillOpacity:1}).addTo(map.current)},[lat,lon,zoom,reset,retry]);
 useEffect(()=>{if(vector.current){const rules=rulesFor(layers);vector.current.paintRules=rules.paintRules;vector.current.labelRules=rules.labelRules;vector.current.clearLayout();vector.current.redraw()}},[layers]);
 useEffect(()=>{const m=map.current;if(!m)return;selection.current?.remove();const f=boundaries.features.find(f=>f.properties.code===profile);if(f)selection.current=L.geoJSON(f as any,{interactive:false,style:{color:'#ba7441',weight:1.8,fillColor:'#d89b60',fillOpacity:.04}}).addTo(m);const visibility=()=>selection.current?.setStyle({opacity:m.getZoom()<9?1:0,fillOpacity:m.getZoom()<9?.04:0});visibility();m.on('zoomend',visibility);return()=>{m.off('zoomend',visibility)}},[profile,retry]);
 useEffect(()=>{const m=map.current;const f=boundaries.features.find(f=>f.properties.code===focusCountry);if(m&&f){marker.current?.remove();marker.current=null;setLocation('');const bounds=L.geoJSON(f as any).getBounds();m.fitBounds(bounds,{padding:[30,30],maxZoom:8})}},[focusCountry]);
 useEffect(()=>{const m=map.current;if(!m)return;reliefLayer.current?.remove();reliefLayer.current=null;setTerrainError('');if(relief&&layers.terrain){const layer=createReliefLayer(()=>setTerrainError('Some elevation tiles could not load. The street map remains available.'),()=>{});reliefLayer.current=layer;layer.addTo(m)}return()=>{reliefLayer.current?.remove();reliefLayer.current=null}},[relief,layers.terrain,retry]);
 useEffect(()=>{const m=map.current;if(!m||!regionFeature)return;const selected=L.geoJSON(regionFeature as any,{interactive:false,style:{color:'#1e777b',weight:2,fillColor:'#4bb5a5',fillOpacity:.09}}).addTo(m);return()=>{selected.remove()}},[regionFeature,retry]);
 useEffect(()=>{const m=map.current;if(m&&areaFocus){m.fitBounds(L.geoJSON(areaFocus.feature as any).getBounds(),{padding:[35,35],maxZoom:9})}},[areaFocus,retry]);
 useEffect(()=>{const m=map.current;if(!m)return;const group=L.layerGroup().addTo(m);for(const cr of incidents.filter(c=>c.phase!=='Resolved')){const dot=L.marker([cr.lat,cr.lon],{icon:L.divIcon({className:'regional-map-marker',html:'!',iconSize:[28,28],iconAnchor:[14,14]}),keyboard:true,title:`${cr.name} · ${cr.phase} — open Crisis centre`,alt:`${cr.name} regional incident`,bubblingMouseEvents:false});const label=document.createElement('span');label.textContent=`${cr.name} · ${cr.hazard} · ${cr.phase} — open Crisis centre`;dot.bindTooltip(label).on('click',()=>crisisCallback.current?.(cr)).addTo(group);dot.getElement()?.setAttribute('aria-label',`${cr.name} · ${cr.phase} — open Crisis centre`)}return()=>{group.remove()}},[incidentSignature,retry]);
 return <>{terrainError&&<div className="terrain-notice" role="status">{terrainError}</div>}<div ref={element} className="street-map" aria-label="Interactive street map"/>{status&&<div className="map-status" role="status">{status}{status.includes('retry')&&<button onClick={()=>setRetry(n=>n+1)}>Retry map</button>}</div>}{location&&<div className="map-picked"><strong>INSPECTION POINT</strong>{location}<small>Geographic position only · No simulated crisis assigned</small></div>}</>
}
