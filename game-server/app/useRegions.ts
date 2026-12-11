import {useEffect,useState} from 'react';
import snapshots from '../data/admin1.json';
import {publicCountries} from './CountryProfile';
import type {RegionData} from '../lib/localPlaces';
const bundled=snapshots as unknown as Record<string,RegionData>;
const cache=new Map<string,RegionData>();
export function useRegions(country:string){
 const [remote,setRemote]=useState<{country:string;data?:RegionData;error:string;loading:boolean}>({country:'',error:'',loading:false});
 useEffect(()=>{if(bundled[country]||cache.has(country))return;const iso=publicCountries[country]?.iso3;if(!/^[A-Z]{3}$/.test(iso||'')){setRemote({country,error:'No administrative boundary snapshot is available here. Place labels and search still work.',loading:false});return}let active=true;const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),30000);setRemote({country,loading:true,error:''});
 const prefix=`https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/${iso}/ADM1/geoBoundaries-${iso}-ADM1`;
 async function load(){try{const [mr,gr]=await Promise.all([fetch(prefix+'-metaData.json',{signal:controller.signal}),fetch(prefix+'_simplified.geojson',{signal:controller.signal})]);if(!mr.ok||!gr.ok)throw Error('No boundary data');const [meta,geo]:any[]=await Promise.all([mr.json(),gr.json()]);if(!Array.isArray(geo.features)||geo.features.length>10000)throw Error('Invalid boundary data');const data:RegionData={type:'FeatureCollection',metadata:{year:String(meta.boundaryYear||'Not supplied'),source:String(meta.boundarySource||'geoBoundaries'),license:String(meta.boundaryLicense||'See source'),buildDate:String(meta.buildDate||''),url:prefix+'_simplified.geojson',citation:'Runfola et al. (2020), geoBoundaries'},features:geo.features.filter((f:any)=>['Polygon','MultiPolygon'].includes(f.geometry?.type)).map((f:any,i:number)=>({type:'Feature',geometry:f.geometry,properties:{id:String(f.properties?.shapeID||i),name:String(f.properties?.shapeName||'Unnamed region'),country}}))};if(!active)return;cache.set(country,data);if(cache.size>5)cache.delete(cache.keys().next().value!);setRemote({country,data,error:'',loading:false})}catch{if(active)setRemote({country,error:'Administrative boundaries could not load for this country. You can still click settlement labels or search for places.',loading:false})}finally{clearTimeout(timer)}}void load();return()=>{active=false;controller.abort();clearTimeout(timer)};
 },[country]);
 return {regions:bundled[country]||cache.get(country)||(remote.country===country?remote.data:undefined),loading:!bundled[country]&&!cache.has(country)&&(remote.country!==country||remote.loading),error:remote.country===country?remote.error:''};
}
