import {useState} from 'react';
import MiraCharacter from './MiraCharacter';
import {roleLessons,validSeat} from '../lib/game/roleLessons';
import './academy.css';
const names:Record<string,string>={records:'National record',economy:'Economy',crisis:'Crisis centre',council:'World council',news:'Newsroom',cabinet:'Cabinet decisions',press:'Press office',diplomacy:'Diplomacy',debrief:'Session debrief'};
export default function MiraHelp({tab,seat,onPractice}:{tab:string;seat?:string;onPractice:()=>void}){
 const [open,setOpen]=useState(false);
 const relevant=validSeat(seat)?roleLessons[seat].filter(l=>l.screen===names[tab]):[];
 return <div className="mira-live-help">{!open?<button className="mira-summon" onClick={()=>setOpen(true)}>Ask Mira</button>:<aside className="academy-coach" aria-label="Mira cabinet assistance"><div className="coach-scene"><MiraCharacter/></div><div className="coach-speech"><div className="coach-signature"><strong>Mira</strong><button aria-label="Close Mira" onClick={()=>setOpen(false)}>Close</button></div><h3>{names[tab]||'Your command room'}</h3><p className="coach-dialogue">{relevant[0]?.instruction||'Review available resources and deadlines, agree priorities with your cabinet, and assign each action to the responsible minister.'}</p>{relevant.length>1&&<details><summary>More help for this screen</summary>{relevant.slice(1).map(l=><p key={l.kind} className="coach-detail">{l.instruction}</p>)}</details>}<button className="academy-primary" onClick={()=>{setOpen(false);onPractice()}}>Practise my role</button><small>Live session · Simulation time continues.</small></div></aside>}</div>
}
