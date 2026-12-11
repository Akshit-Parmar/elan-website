import type {World} from './engine.ts';
export type BriefItem={id:string;priority:number;title:string;detail:string;destination:'crisis'|'economy'|'diplomacy';deadline?:number};
export function cabinetBriefing(w:World,country:string):BriefItem[]{
 const c=w.countries[country];if(!c)return [];const items:BriefItem[]=[];
 for(const incident of w.regional||[]){if(incident.country!==country||incident.phase==='Resolved')continue;
 const weakest=Object.entries(incident.services).sort((a,b)=>a[1]-b[1])[0];
 if(incident.phase==='Forecast')items.push({id:'incident-'+incident.id,priority:2,title:incident.name,detail:`${incident.hazard} forecast. Impact begins at tick ${incident.start}; prepare before then.`,deadline:incident.start,destination:'crisis'});
 else items.push({id:'incident-'+incident.id,priority:weakest[1]<50?0:1,title:incident.name,detail:`${incident.phase} · ${weakest[0]} is the weakest service at ${Math.round(weakest[1])}/100. ${incident.displaced.toLocaleString()} residents displaced (simulation).`,destination:'crisis'});
 }
 for(const resource of ['food','medicine','fuel'] as const)if(c[resource]<10)items.push({id:'stock-'+resource,priority:c[resource]<=0?0:1,title:`Low ${resource} reserve`,detail:`${c[resource].toFixed(1)} RU available. Review production, budgets and trade; this is a stock alert, not an estimate of days remaining.`,destination:'economy'});
 if(c.treasury<10)items.push({id:'treasury',priority:c.treasury<=0?0:1,title:'Treasury under pressure',detail:`${c.treasury.toFixed(1)} BU available. Check operating costs before committing new resources.`,destination:'economy'});
 for(const t of w.treaties)if(t.to===country&&t.status==='Proposed'&&t.expires>w.tick)items.push({id:'treaty-'+t.id,priority:t.expires-w.tick<=1?0:2,title:`Proposal from ${t.from}`,detail:`${t.resource==='peace'?'Peace proposal':`${t.quantity} ${t.resource} offered`}. Accept or reject before tick ${t.expires}.`,deadline:t.expires,destination:'diplomacy'});
 for(const r of w.aid||[])if(r.country===country&&['Open','In transit'].includes(r.status))items.push({id:'aid-'+r.id,priority:r.status==='Open'?2:3,title:r.status==='Open'?'Aid request awaiting a donor':'Relief supplies on the way',detail:r.status==='Open'?`${r.kind} package requested; closes at tick ${r.expires}. No donor is committed yet.`:`${r.kind} package from ${r.donor}; expected at tick ${r.due}.`,deadline:r.status==='Open'?r.expires:r.due,destination:'crisis'});
 for(const l of c.loans)if(l.principal>0||l.arrears>0)items.push({id:'loan-'+l.id,priority:l.arrears>0||l.due<=w.tick+1?0:2,title:l.arrears>0?'Loan in arrears':'Loan repayment approaching',detail:`${l.principal.toFixed(1)} BU principal · due tick ${l.due}${l.arrears>0?` · ${l.arrears.toFixed(1)} BU arrears`:''}. Review the economy ledger.`,deadline:l.due,destination:'economy'});
 return items.sort((a,b)=>a.priority-b.priority||(a.deadline??Infinity)-(b.deadline??Infinity)||a.id.localeCompare(b.id));
}
