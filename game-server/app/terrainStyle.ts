import {vectorTileURL} from './mapSource.ts';
import {gamePath} from './gamePath.ts';
import type {StyleSpecification} from 'maplibre-gl';
import {DEM_URL,TERRAIN_CREDIT} from '../lib/terrain.ts';
export function terrainStyle(origin=typeof location==='undefined'?'https://elansummit.com':location.origin):StyleSpecification{return {version:8,glyphs:new URL(gamePath('/map/fonts/{fontstack}/{range}.pbf'),origin).href.replaceAll('%7B','{').replaceAll('%7D','}'),sources:{
 world:{type:'vector',tiles:[vectorTileURL(origin)],minzoom:0,maxzoom:14,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://openfreemap.org">OpenFreeMap</a>'},
 elevation:{type:'raster-dem',tiles:[new URL(gamePath('/map/elevation/{z}/{x}/{y}.png'),origin).href.replaceAll('%7B','{').replaceAll('%7D','}')],tileSize:256,encoding:'terrarium',maxzoom:12,attribution:TERRAIN_CREDIT},
 'local-region':{type:'geojson',data:{type:'FeatureCollection',features:[]}},
 selection:{type:'geojson',data:{type:'FeatureCollection',features:[]}},
},layers:[
 {id:'background',type:'background',paint:{'background-color':'#e8e4cf'}},
 {id:'landcover',type:'fill',source:'world','source-layer':'landcover',paint:{'fill-color':['match',['get','class'],'wood','#aebc95','grass','#c8caaa','ice','#f0f4ed','sand','#d9c8a1','#d4d7b9'],'fill-opacity':.8}},
 {id:'parks',type:'fill',source:'world','source-layer':'park',paint:{'fill-color':'#acbd95','fill-opacity':.3}},
 {id:'relief',type:'hillshade',source:'elevation',paint:{'hillshade-shadow-color':'#394e45','hillshade-highlight-color':'#fff8dc','hillshade-accent-color':'#6c7055','hillshade-exaggeration':.6}},
 {id:'water',type:'fill',source:'world','source-layer':'water',paint:{'fill-color':'#8bbbc5'}},
 {id:'rivers',type:'line',source:'world','source-layer':'waterway',paint:{'line-color':'#6babbf','line-width':['interpolate',['linear'],['zoom'],4,.6,13,2]}},
 {id:'roads',type:'line',source:'world','source-layer':'transportation',minzoom:7,filter:['in',['get','class'],['literal',['motorway','trunk','primary','secondary','tertiary','minor','service']]],paint:{'line-color':'#fff3d1','line-width':['interpolate',['linear'],['zoom'],7,.5,12,1.2,17,5]}},
 {id:'paths',type:'line',source:'world','source-layer':'transportation',minzoom:13,filter:['in',['get','class'],['literal',['path','track']]],paint:{'line-color':'#9c8565','line-width':1.2,'line-dasharray':[2,2]}},
 {id:'road-names',type:'symbol',source:'world','source-layer':'transportation_name',minzoom:14,layout:{'symbol-placement':'line','text-field':['coalesce',['get','name:en'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':11},paint:{'text-color':'#46504a','text-halo-color':'#fff9e9','text-halo-width':1.5}},
 {id:'water-names',type:'symbol',source:'world','source-layer':'water_name',minzoom:7,layout:{'text-field':['coalesce',['get','name:en'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':11},paint:{'text-color':'#246b8e','text-halo-color':'#ebf7ff','text-halo-width':1}},
 {id:'river-names',type:'symbol',source:'world','source-layer':'waterway',minzoom:11,layout:{'symbol-placement':'line','text-field':['coalesce',['get','name:en'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':11},paint:{'text-color':'#246b8e','text-halo-color':'#ebf7ff','text-halo-width':1}},
 {id:'facility-names',type:'symbol',source:'world','source-layer':'poi',minzoom:14,layout:{'text-field':['coalesce',['get','name:en'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':11,'text-padding':8},paint:{'text-color':'#374f46','text-halo-color':'#fff9e9','text-halo-width':1.5}},
 {id:'rail',type:'line',source:'world','source-layer':'transportation',minzoom:11,filter:['==',['get','class'],'rail'],paint:{'line-color':'#667c76','line-width':1,'line-dasharray':[3,3]}},
 {id:'borders',type:'line',source:'world','source-layer':'boundary',filter:['<=',['get','admin_level'],4],paint:{'line-color':'#62776e','line-width':1,'line-dasharray':[3,3]}},
 {id:'local-region-outline',type:'line',source:'local-region',paint:{'line-color':'#1e777b','line-width':2}},
 {id:'selection',type:'line',source:'selection',maxzoom:9,paint:{'line-color':'#ba7441','line-width':2}},
 {id:'building-footprints',type:'fill',source:'world','source-layer':'building',minzoom:13,paint:{'fill-color':'#c8bdae','fill-outline-color':'#a99b89'}},
 {id:'buildings',type:'fill-extrusion',source:'world','source-layer':'building',minzoom:15,paint:{'fill-extrusion-color':'#d3cabb','fill-extrusion-height':['coalesce',['get','render_height'],4],'fill-extrusion-base':['coalesce',['get','render_min_height'],0],'fill-extrusion-opacity':.85}},
 {id:'places',type:'symbol',source:'world','source-layer':'place',filter:['in',['get','class'],['literal',['country','state','city','town','village','hamlet','suburb','neighbourhood']]],layout:{'text-field':['coalesce',['get','name:en'],['get','name:latin'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':['interpolate',['linear'],['zoom'],3,11,10,13],'text-padding':14},paint:{'text-color':'#263e3c','text-halo-color':'#f4f1de','text-halo-width':1.4}},
 {id:'peak-names',type:'symbol',source:'world','source-layer':'mountain_peak',minzoom:9,layout:{'text-field':['concat',['coalesce',['get','name:en'],['get','name']],'\n',['to-string',['get','ele']],' m'],'text-font':['Noto Sans Regular'],'text-size':11,'text-padding':16},paint:{'text-color':'#374f46','text-halo-color':'#f7f2db','text-halo-width':1.5}},
]}}
