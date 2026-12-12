import {initial,command,type World} from './engine.ts';
// Fresh sample state only. No API, room identifiers, real participants or persistence.
export function rehearsalWorld(){let w=initial();w.crises=[];w.regional=(w.regional||[]).map(r=>({...r,phase:'Resolved'}));w=command(w,'IN',{type:'configureWorldClock',epoch:Date.UTC(2027,5,1,8),minutesPerHour:5,requestId:crypto.randomUUID()},true,['IN','JP','CN']);return w}
export function rehearsalAction(w:World,a:any,id='IN'){return command(w,id,{...a,requestId:crypto.randomUUID()},true,['IN','JP','CN'])}
export {practiceTasks} from './practiceTasks.ts';
