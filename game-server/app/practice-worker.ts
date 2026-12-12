import {roleWorld,roleAction} from '../lib/game/roleRehearsal';
import {rehearsalWorld,rehearsalAction} from '../lib/game/rehearsal';
let state=rehearsalWorld();
self.onmessage=(e:MessageEvent)=>{try{if(e.data.type==='roleReset')state=roleWorld();else if(e.data.type==='roleAction')state=roleAction(state,e.data.seat,e.data.action);else if(e.data.type==='roleAdvance'){for(let i=0;i<9;i++)state=rehearsalAction(state,{type:'tick'});}else if(e.data.type==='reset')state=rehearsalWorld();else if(e.data.type==='action')state=rehearsalAction(state,e.data.action,e.data.country||'IN');else throw Error('Unknown practice action.');self.postMessage({state,action:e.data.action?.type,tag:e.data.tag})}catch(error:any){self.postMessage({state,error:error.message,tag:e.data.tag})}};
