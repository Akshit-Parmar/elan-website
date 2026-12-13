import type {World} from '../lib/game/engine';
import type {Seat} from '../lib/game/roleLessons';
export type TrainingSession={world:World;seat:Seat;onAction:(a:any)=>Promise<boolean>;onNavigate:(tab:string)=>boolean;onExit:()=>void;onHelp?:(open:boolean)=>void;tabs:string[]};
