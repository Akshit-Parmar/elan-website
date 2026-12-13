import {roleLessons,type Lesson,type Seat} from './roleLessons.ts';
export type TrainingLesson=Lesson&{independent?:boolean};
export const roleChallenges:Record<Seat,TrainingLesson>={
 head:{title:'Your turn: lead the response',screen:'Crisis centre',kind:'directive',independent:true,instruction:'A fresh flood warning gives your cabinet five simulation hours. You have 90 BU. Submit a directive that names a priority, assigns responsibilities and states what must be checked before acting. Do not claim that an order has already been carried out.'},
 finance:{title:'Your turn: fund the response',screen:'Economy',kind:'tax',independent:true,instruction:'A fresh cabinet has 90 BU and a flood due in five simulation hours. Choose and confirm a tax policy. Balance future income against employment and public trust. There is no single rate that is best in every situation.'},
 foreign:{title:'Your turn: secure supplies',screen:'Diplomacy',kind:'trade',independent:true,instruction:'Your cabinet has 90 BU and needs 10 units of fuel for its flood response. Arrange an import from Japan at 1 BU per unit. An accepted agreement is not the same as a delivered shipment.'},
 science:{title:'Your turn: protect residents',screen:'Crisis centre',kind:'response',independent:true,instruction:'A fresh flood is forecast in five simulation hours. You have 90 BU, 15 fuel and 12 materials. Choose and confirm evacuation or a barrier near Pune. Consider readiness time and which losses your choice can reduce.'},
 media:{title:'Your turn: inform the public',screen:'Newsroom',kind:'statement',independent:true,instruction:'A fresh flood warning forecasts impact in five simulation hours. Your cabinet is assessing its options; no response has been ordered yet. Publish an update that separates confirmed information from plans and uncertainty.'}
};
export function trainingLessons(seat:Seat):TrainingLesson[]{const base=roleLessons[seat];return [...base.slice(0,-1),roleChallenges[seat],base.at(-1)!]}
export function recordedLesson(seat:Seat,step:number){const n=roleLessons[seat].length;return step===n-1||step>n?n:step===n?n-1:step}
