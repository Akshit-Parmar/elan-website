// Pure state projection shared by authenticated delivery and isolated practice.
export function view(state: any, country: string, admin: boolean) {
  const s = structuredClone(state);
  delete s.decisionRevisions;
  if (!admin) {
    s.cabinetPlans=(s.cabinetPlans||[]).filter((p:any)=>p.country===country).map((p:any)=>({...p,audit:p.audit.map(({uid,...a}:any)=>a)}));
    s.pressQuestions=(s.pressQuestions||[]).filter((q:any)=>q.country===country);
    s.pressBriefings=(s.pressBriefings||[]).filter((b:any)=>b.country===country||b.published!==undefined).map(({uid,...b}:any)=>b.country===country?b:({id:b.id,country:b.country,title:b.title,body:b.body,published:b.published,correctionOf:b.correctionOf,correctionReason:b.correctionReason}));
    s.structures=(s.structures||[]).filter((x:any)=>x.country===country);
    s.globalIncidents=(s.globalIncidents||[]).filter((e:any)=>e.audience==='public'||e.phase==='Active'||e.phase==='Ended'&&e.history.some((h:string)=>h==='Impact began')||e.audience==='targeted'&&e.targets.includes(country)).map((e:any)=>({...e,...(e.phase==='Scheduled'&&e.windowStart!==undefined?{start:e.windowStart,end:e.windowEnd}:{}),evacuations:e.evacuations?.[country]?{[country]:e.evacuations[country]}:{},impactLedger:e.impactLedger?.[country]?{[country]:e.impactLedger[country]}:{},briefings:{[country]:e.briefings[country]||'No impact recorded yet.'},history:e.history}));
    s.aid=(s.aid||[]).map((a:any)=>{const incident=(s.regional||[]).find((c:any)=>c.id===a.incident);return {...a,incidentName:incident?.name,incidentResolved:!incident||incident.phase==='Resolved',transportDelay:incident&&incident.services.roads<50?1:0}});
    s.regional=(s.regional||[]).filter((c:any)=>c.country===country);
    s.adminEvents=(s.adminEvents||[]).filter((e:any)=>e.country===country);
    for (const id of Object.keys(s.countries))
      if (id !== country) {
        const c = s.countries[id];
        s.countries[id] = {
          id,
          welfare: c.welfare,
          trust: c.trust,
          employment: c.employment,
          power: c.power,
          public: true,
        };
      }
    s.treaties = s.treaties.filter(
      (t: any) =>
        t.from === country || t.to === country || t.resource === "peace",
    );
    s.messages = s.messages.filter(
      (m: any) => m.from === country || m.to === country,
    );
    s.directives = s.directives.filter((d: any) => d.country === country);
    s.receipts = s.receipts
      .filter((r: any) => r.country === country)
      .map(({ payload, ...r }: any) => r);
    s.history = s.history.map((h: any) => ({
      ...h,
      countries: { [country]: h.countries[country] },
    }));
  }
  return s;
}
