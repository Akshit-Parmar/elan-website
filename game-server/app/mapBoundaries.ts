import {useEffect,useState} from 'react';
import {gamePath} from './gamePath';
import type source from '../data/world-boundaries.json';
// Country outlines must not block the basemap renderer or tile requests.
export const mapBoundaries:{features:typeof source.features}={features:[]};
let pending:Promise<void>|undefined;
export function useMapBoundaries(){const [ready,setReady]=useState(mapBoundaries.features.length>0);useEffect(()=>{let active=true;pending??=fetch(gamePath('/atlas-data/world-boundaries.json'),{signal:AbortSignal.timeout(15000)}).then(async r=>{if(!r.ok)throw Error('Country outlines unavailable');const data=await r.json() as typeof source;mapBoundaries.features=data.features}).catch(e=>{pending=undefined;throw e});pending.then(()=>{if(active)setReady(true)}).catch(()=>{});return()=>{active=false}},[]);return ready}
