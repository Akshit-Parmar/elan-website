export type Access={uid:string;observer?:boolean;seat?:string;humans?:string[];admin:boolean;manager:boolean;room:string|null;country:string|null;paid:boolean;opened:boolean};
export function allowed(a:Access){return !!a.uid&&(a.manager||a.observer||a.paid&&a.opened&&!!a.country)&&!!a.room}
export function denial(a:Access){return a.manager?'The event room is not configured.':!a.paid?'Registration and captured payment are required.':!a.opened?'The event has not been opened by staff.':!a.country?'Staff have not assigned your cabinet yet.':'The event room is not configured.'}

export function mayCommand(a:Access,type:string){
 if(a.manager)return true;
 if(a.observer)return ['heartbeat','signals'].includes(type);
 const common=['heartbeat','signals','signal','review','motion','vote'];
 const roles:Record<string,string[]>={
 head:['cabinetCreate','cabinetRevise','cabinetApprove','cabinetReopen','cabinetCancel','cabinetExecute','pressQuestion','pressSchedule','pressPublish','pressCorrect','pressCancel','evacuateWorldCrisis','directive','respond','broadcast','stopBroadcast','statement','message'],
 finance:['cabinetContribute','cabinetExecute','buildStructure','cancelStructure','tax','budget','project','cancel','loan','trade','accept','reject','aid'],
 foreign:['cabinetContribute','cabinetExecute','trade','accept','reject','aid','message','requestAid','sendAid','cancelAid'],
 science:['cabinetCreate','cabinetRevise','cabinetContribute','cabinetExecute','evacuateWorldCrisis','buildStructure','cancelStructure','regionalResponse','regionalRecall','respond','project','cancel'],
 media:['pressQuestion','pressSchedule','pressPublish','pressCorrect','pressCancel','statement','broadcast','stopBroadcast','message']};
 return common.includes(type)||(roles[a.seat||'']||[]).includes(type);
}
