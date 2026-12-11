import {useState,useRef,useEffect} from 'react';
import {Pause,Play,Radio,ChevronRight} from 'lucide-react';
export default function NewsTicker({news,onOpen}:{news:{id?:string;title:string;body?:string}[];onOpen:()=>void}){
 const [paused,setPaused]=useState(false);
 const items=news.slice(0,8);const headlines=items.length?items:[{title:'Cabinets standing by. Awaiting the next world update.'}];
 const loopHeadlines=Array.from({length:Math.max(1,Math.ceil(240/headlines.reduce((n,h)=>n+h.title.length,0)))},()=>headlines).flat();
 const track=useRef<HTMLDivElement>(null);
 const [seconds,setSeconds]=useState(16);
 useEffect(()=>{const el=track.current;if(!el)return;const measure=()=>setSeconds(Math.max(1,el.scrollWidth/2/75));measure();const observer=new ResizeObserver(measure);observer.observe(el);return()=>observer.disconnect()},[news]);
 return <section className={'broadcast-ticker'+(paused?' is-paused':'')} aria-label="Worldwire news headlines"><div className="broadcast-brand"><Radio size={17}/><span>WORLDWIRE<small>ÉLAN NEWS NETWORK</small></span></div><span className="broadcast-latest">LATEST</span><div className="broadcast-window" tabIndex={0} aria-label="Scrolling headlines. Focus or hover to pause."><div ref={track} className="broadcast-track" style={{animationDuration:seconds+'s'}}>{[0,1].map(copy=><div className="broadcast-copy" key={copy} aria-hidden={copy===1?true:undefined}>{loopHeadlines.map((h,i)=><span className="broadcast-item" key={i}><i/>{h.title}</span>)}</div>)}</div></div><button className="broadcast-pause" onClick={()=>setPaused(!paused)} aria-label={paused?'Resume news ticker':'Pause news ticker'} aria-pressed={paused}>{paused?<Play size={15}/>:<Pause size={15}/>}</button><button className="broadcast-open" onClick={onOpen}>Newsroom <ChevronRight size={15}/></button></section>
}
