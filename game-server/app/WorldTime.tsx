import {useEffect,useState} from 'react';
import type {World} from '../lib/game/engine';
const HOUR=3600000;const displayTime=(ms:number)=>new Date(ms).toISOString().slice(0,16).replace('T',' ')+' UTC';
export default function WorldTime({world}:{world:World}){const [now,setNow]=useState(Date.now());useEffect(()=>{const i=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(i)},[]);const c=world.worldClock;if(!c)return null;const fraction=c.fraction+(world.status==='Running'?Math.max(0,now-c.lastReal)/(c.minutesPerHour*60000):0);return <div className="world-time" role="timer"><strong>{displayTime((c.epoch+world.tick*HOUR)+Math.min(fraction,120)*HOUR)}</strong><span>Simulation time · {world.status} · 1 real minute = {60/c.minutesPerHour} simulation minutes</span>{fraction>=2&&<small>Waiting for server settlement. Decisions use the latest confirmed state.</small>}</div>}

export function gameDate(world:World,hour:number){return world.worldClock?displayTime(world.worldClock.epoch+hour*HOUR):`round ${hour}`}
