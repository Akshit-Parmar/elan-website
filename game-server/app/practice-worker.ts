import {rehearsalWorld,rehearsalAction} from '../lib/game/rehearsal';
let state=rehearsalWorld();
self.onmessage=(e:MessageEvent)=>{try{if(e.data.type==='reset')state=rehearsalWorld();else if(e.data.type==='action')state=rehearsalAction(state,e.data.action,e.data.country||'IN');else throw Error('Unknown practice action.');self.postMessage({state})}catch(error:any){self.postMessage({state,error:error.message})}};
