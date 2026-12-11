import {useEffect,useState} from 'react';
import {gamePath} from './gamePath';
const cache=new Map<string,unknown>();
export function useAtlasData<T>(name:string){
 const [state,setState]=useState<{name:string;data?:T;error:string;loading:boolean}>({name:'',error:'',loading:true});const [attempt,setAttempt]=useState(0);
 useEffect(()=>{if(!name){setState({name,error:'',loading:false});return}if(!/^[A-Za-z0-9-]+$/.test(name)){setState({name,error:'Invalid dataset.',loading:false});return}if(cache.has(name)){setState({name,data:cache.get(name) as T,error:'',loading:false});return}let active=true;const c=new AbortController();const timer=setTimeout(()=>c.abort(),15000);setState({name,error:'',loading:true});fetch(gamePath(`/atlas-data/${name}.json`),{signal:c.signal}).then(async r=>{if(!r.ok)throw Error('Dataset unavailable');return r.json()}).then(d=>{if(active){cache.set(name,d);if(cache.size>15)cache.delete(cache.keys().next().value!);setState({name,data:d as T,error:'',loading:false})}}).catch(()=>{if(active)setState({name,error:'This dataset could not load. Check your connection and retry.',loading:false})}).finally(()=>clearTimeout(timer));return()=>{active=false;c.abort();clearTimeout(timer)}},[name,attempt]);
 return {...(state.name===name?state:{loading:true,error:'',data:undefined}),retry:()=>setAttempt(n=>n+1)};
}
