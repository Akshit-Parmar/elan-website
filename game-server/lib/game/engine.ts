import {cabinetCommand,pressCommand,prepareCommit,recordCommit,type CabinetPlan,type PressQuestion,type PressBriefing,type TrustedActor} from './cabinet.ts';
import {taxRevenue} from './cashFlow.ts';
import {opsCommand,settleOperations,settleConstruction,type WorldClock,type GlobalIncident,type Structure} from './worldOperations.ts';
import {geographicCountries} from './countryCatalogue.ts';
import {adminCommand,type AdminEvent} from './admin.ts';
import {requestAid,sendAid,cancelAid,settleAid,type AidRequest} from './mutualAid.ts';
import {publishScenario,withdrawScenario,updateScenario} from './scenarios.ts';
import {createRegional,deployRegional,recallRegional,settleRegional,type RegionalCrisis} from './regional.ts';
export const countries = [
  {
    id: "IN",
    name: "India",
    full: "Republic of India",
    flag: "🇮🇳",
    x: 775,
    y: 192,
    capital: "New Delhi",
    regions: ["Northern plains", "Western corridor", "Southern coast"],
  },
  {
    id: "US",
    name: "United States",
    full: "United States of America",
    flag: "🇺🇸",
    x: 245,
    y: 142,
    capital: "Washington, D.C.",
    regions: ["Eastern seaboard", "Central heartland", "Pacific coast"],
  },
  {
    id: "GB",
    name: "United Kingdom",
    full: "United Kingdom",
    flag: "🇬🇧",
    x: 533,
    y: 92,
    capital: "London",
    regions: ["England", "Scotland", "Wales & Northern Ireland"],
  },
  {
    id: "JP",
    name: "Japan",
    full: "Japan",
    flag: "🇯🇵",
    x: 951,
    y: 147,
    capital: "Tokyo",
    regions: ["Kanto", "Kansai", "Northern prefectures"],
  },
  {
    id: "CN",
    name: "China",
    full: "People’s Republic of China",
    flag: "🇨🇳",
    x: 857,
    y: 157,
    capital: "Beijing",
    regions: ["Eastern coast", "Central provinces", "Western provinces"],
  },
  {
    id: "AE",
    name: "United Arab Emirates",
    full: "United Arab Emirates",
    flag: "🇦🇪",
    x: 702,
    y: 184,
    capital: "Abu Dhabi",
    regions: ["Abu Dhabi", "Dubai", "Northern emirates"],
  },
  {
    id: "SA",
    name: "Saudi Arabia",
    full: "Kingdom of Saudi Arabia",
    flag: "🇸🇦",
    x: 675,
    y: 190,
    capital: "Riyadh",
    regions: ["Central region", "Western region", "Eastern region"],
  },
  {
    id: "BR",
    name: "Brazil",
    full: "Federative Republic of Brazil",
    flag: "🇧🇷",
    x: 385,
    y: 300,
    capital: "Brasília",
    regions: ["Southeast", "Northeast", "Amazon basin"],
  },
  {
    id: "ZA",
    name: "South Africa",
    full: "Republic of South Africa",
    flag: "🇿🇦",
    x: 614,
    y: 341,
    capital: "Pretoria",
    regions: ["Gauteng", "Western Cape", "Eastern coast"],
  },
  {
    id: "AU",
    name: "Australia",
    full: "Commonwealth of Australia",
    flag: "🇦🇺",
    x: 942,
    y: 330,
    capital: "Canberra",
    regions: ["Eastern states", "Southern states", "Western Australia"],
  },
];
export const countryCatalogue=geographicCountries.map(c=>({...c,...countries.find(d=>d.id===c.id)}));
export function activeCountries(w:{countries:Record<string,unknown>}){return countryCatalogue.filter(c=>Object.hasOwn(w.countries,c.id));}
// Materialise only assigned countries, preserving all existing game progress.
export function ensureCountries(w:World,ids:string[]){
 for(const id of ids){
  if(Object.hasOwn(w.countries,id))continue;
  const meta=countryCatalogue.find(c=>c.id===id);
  if(!meta)throw Error('Unsupported country assignment.');
  w.countries[id]={id,treasury:160,food:65,medicine:28,fuel:45,materials:45,welfare:72,trust:68,employment:74,power:85,tax:20,budget:[12,10,12,8],projects:[],loans:[],regions:meta.regions.map((name,i)=>({name,population:[40,35,25][i],welfare:72,food:100})),scoreHistory:[],fulfilled:0,due:0,aid:0};
 }
 return w;
}
export const catalogue = [
  {
    id: "logistics",
    name: "Emergency logistics",
    category: "Infrastructure",
    cost: 40,
    materials: 10,
    duration: 2,
    upkeep: 2,
    description: "Reduce new shipment travel by one tick. Minimum one tick.",
    prereq: null,
  },
  {
    id: "clinic",
    name: "Regional clinic network",
    category: "Health",
    cost: 30,
    materials: 8,
    duration: 3,
    upkeep: 2,
    description: "Support welfare recovery by 2 points per tick when funded.",
    prereq: null,
  },
  {
    id: "solar",
    name: "Solar microgrid",
    category: "Energy",
    cost: 45,
    materials: 12,
    duration: 3,
    upkeep: 2,
    description: "Add 15 points of electricity fulfilment when funded.",
    prereq: null,
  },
  {
    id: "irrigation",
    name: "Resilient agriculture",
    category: "Food",
    cost: 35,
    materials: 8,
    duration: 2,
    upkeep: 2,
    description: "Produce 8 additional food RU per tick when funded.",
    prereq: null,
  },
  {
    id: "research",
    name: "National research programme",
    category: "Research",
    cost: 20,
    materials: 0,
    duration: 4,
    upkeep: 3,
    description: "Four funded intervals unlock advanced resilience.",
    prereq: null,
  },
  {
    id: "resilience",
    name: "Early warning network",
    category: "Research",
    cost: 50,
    materials: 10,
    duration: 3,
    upkeep: 3,
    description: "Reduce the pilot crisis welfare penalty by 25% when funded.",
    prereq: "research",
  },
];
export type Country = {
  id: string;
  treasury: number;
  food: number;
  medicine: number;
  fuel: number;
  materials: number;
  welfare: number;
  trust: number;
  employment: number;
  power: number;
  tax: number;
  budget: number[];
  projects: any[];
  loans: any[];
  regions: any[];
  scoreHistory: number[];
  fulfilled: number;
  due: number;
  aid: number;
};
export type World = {
  cabinetPlans?:CabinetPlan[]; pressQuestions?:PressQuestion[]; pressBriefings?:PressBriefing[];
  worldClock?:WorldClock; globalIncidents?:GlobalIncident[]; structures?:Structure[];
  adminEvents?:AdminEvent[];
  broadcastBlocks?:Record<string,boolean>;
  aid?: AidRequest[];
  regional?: RegionalCrisis[];
  tick: number;
  version: number;
  status: string;
  nextTick: number;
  countries: Record<string, Country>;
  news: any[];
  treaties: any[];
  crises: any[];
  directives: any[];
  messages: any[];
  votes: any[];
  receipts: any[];
  history: any[];
  broadcasts: any[];
  goals: any[];
  seed: number;
};
const clamp = (n: number) => Math.min(100, Math.max(0, n));
export const money = (n: number) => Math.round(n * 100) / 100;
export function score(c: Country) {
  return {
    welfare: c.welfare,
    prosperity: clamp(
      c.employment * 0.6 +
        40 -
        Math.min(
          40,
          c.loans.reduce((a, l) => a + l.principal + l.arrears, 0) / 3,
        ),
    ),
    crisis: clamp(
      ((Math.min(c.food / 40, 1) +
        Math.min(c.medicine / 12, 1) +
        Math.min(c.fuel / 20, 1)) *
        100) /
        6 +
        (c.budget[2] / 12) * 50,
    ),
    influence: clamp(
      (50 * c.fulfilled) / Math.max(c.due, 40) + (50 * c.aid) / 40,
    ),
  };
}
export function total(c: Country) {
  let s = score(c);
  return money(
    s.welfare * 0.3 + s.prosperity * 0.25 + s.crisis * 0.25 + s.influence * 0.2,
  );
}
export function addNews(
  w: World,
  title: string,
  body: string,
  country = "WORLD",
  kind = "Update",
) {
  w.news.unshift({
    id: crypto.randomUUID(),
    title,
    body,
    country,
    kind,
    tick: w.tick,
    at: Date.now(),
  });
  w.news = w.news.slice(0, 100);
}
export function initial(): World {
  const w: World = {
    adminEvents:[],broadcastBlocks:{},
    tick: 0,
    version: 0,
    status: "Paused",
    nextTick: 0,
    countries: {},
    news: [],
    treaties: [],
    crises: [],
    directives: [],
    messages: [],
    votes: [],
    receipts: [],
    history: [],
    broadcasts: [],
    goals: [
      { id: "relief", name: "Global relief reserve", target: 40, delivered: 0 },
    ],
    seed: 7,
    regional: createRegional(),
    aid: [],
  };
  countries.forEach((m, i) => {
    w.countries[m.id] = {
      id: m.id,
      treasury: 160 + i * 5,
      food: 65 + i * 3,
      medicine: 28,
      fuel: 45,
      materials: 45,
      welfare: 72,
      trust: 68,
      employment: 74,
      power: 85,
      tax: 20,
      budget: [12, 10, 12, 8],
      projects: [],
      loans: [],
      regions: m.regions.map((name, j) => ({
        name,
        population: [40, 35, 25][j],
        welfare: 72,
        food: 100,
      })),
      scoreHistory: [],
      fulfilled: 0,
      due: 0,
      aid: 0,
    };
  });
  addNews(
    w,
    "A world at a turning point",
    "Cabinets assemble as pressure grows on global food and energy supplies. Your first decisions will shape the response.",
    "WORLD",
    "Briefing",
  );
  addNews(
    w,
    "Japan opens emergency supply talks",
    "The Japanese cabinet is ready to consider food and medicine agreements.",
    "JP",
    "Diplomacy",
  );
  w.crises.push({
    id: "monsoon",
    country: "IN",
    title: "Monsoon warning",
    description:
      "Heavy rainfall threatens the southern coast. At tick 3, food production falls for three ticks. Build reserves or secure a delivery.",
    severity: "Watch",
    start: 3,
    end: 6,
    resolved: false,
  });
  return w;
}
function need(ok: any, msg: string): asserts ok {
  if (!ok) throw Error(msg);
}
function number(v: any, min: number, max: number) {
  need(
    typeof v === "number" &&
      Number.isFinite(v) &&
      v >= min &&
      v <= max &&
      Math.abs(Math.round(v * 100) - v * 100) < 1e-7,
    "Enter a valid amount within the limits.",
  );
  return v;
}
function spend(c: Country, n: number) {
  need(c.treasury >= n, "Insufficient available treasury.");
  c.treasury = money(c.treasury - n);
}
function clean(v: any, max = 1200) {
  need(
    typeof v === "string" && v.trim().length > 0 && v.length <= max,
    "Enter text within the displayed limit.",
  );
  return v.trim();
}
export function command(
  input: World,
  id: string,
  a: any,
  admin = false,
  humans: string[] = [],
  actor: TrustedActor = {},
): World {
  const w = structuredClone(input),
    c = w.countries[id];
  need(c, "Country not found.");
  need(
    typeof a.requestId === "string" && a.requestId.length < 100,
    "Missing request receipt.",
  );
  const old = w.receipts.find((r) => r.id === a.requestId);
  if (old) {
    need(
      old.payload === JSON.stringify(a),
      "Request ID already used for another action.",
    );
    return input;
  }
  const requestedAction=a;
  const commitment=a.type==='cabinetExecute'?prepareCommit(w,id,a,admin,actor):undefined;
  if(commitment)a={...commitment.action,requestId:a.requestId};
  const economic = [
    "tax",
    "budget",
    "project",
    "cancel",
    "loan",
    "trade",
    "accept",
    "reject",
    "aid",
    "vote",
    "motion",
    "respond",
    "regionalResponse",
    "requestAid",
    "sendAid",
    "cancelAid",
    "regionalRecall",
    "publishScenario",
    "withdrawScenario",
    "updateScenario",
    "review",
  ];
  if (economic.includes(a.type))
    need(w.status !== "Closed", "The simulation is closed.");
  // Paused practice allows planning; all effects still resolve at explicit settlement.
  switch (a.type) {
    case "cabinetCreate": case "cabinetRevise": case "cabinetContribute": case "cabinetApprove": case "cabinetReopen": case "cabinetCancel": cabinetCommand(w,id,a,admin,actor);break;
    case "pressQuestion": case "pressSchedule": case "pressPublish": case "pressCorrect": case "pressCancel": pressCommand(w,id,a,admin,actor);break;
    case "configureWorldClock": case "scheduleWorldCrisis": case "updateWorldCrisis": case "buildStructure": case "cancelStructure": case "evacuateWorldCrisis": opsCommand(w,id,a,admin);break;
    case "adminConsequence":
    case "adminBroadcast": adminCommand(w,id,a,admin);break;
    case "requestAid": requestAid(w,id,a.incident,a.kind);break;
    case "sendAid": sendAid(w,id,a.aid);break;
    case "cancelAid": cancelAid(w,id,a.aid);break;
    case "publishScenario":
      need(admin,"Only the organiser can publish scenarios.");
      publishScenario(w,a.scenario);break;
    case "updateScenario":
      need(admin,"Only the organiser can update scenarios.");
      updateScenario(w,a.incident,a.note,a.patch);break;
    case "withdrawScenario":
      need(admin,"Only the organiser can withdraw scenarios.");
      withdrawScenario(w,a.incident);break;
    case "regionalRecall":
      recallRegional(w,id,a.incident,a.deployment);break;
    case "regionalResponse":
      deployRegional(w,id,a.incident,a.action,a.target??"all");
      break;
    case "clock":
      need(admin, "Only the organiser controls time.");
      need(w.status !== "Closed", "Session closed.");
      if(w.worldClock){const cl=w.worldClock;if(w.status==='Running')cl.fraction=Math.min(.999999,cl.fraction+Math.max(0,Date.now()-cl.lastReal)/(cl.minutesPerHour*60000));cl.lastReal=Date.now();cl.humanCountries=humans;}
      w.status = w.status === "Running" ? "Paused" : "Running";
      w.nextTick = Date.now() + (w.worldClock?(1-w.worldClock.fraction)*w.worldClock.minutesPerHour*60000:300000);
      break;
    case "tick":
      need(admin, "Only the organiser advances the world.");
      need(w.status !== "Closed", "Session closed.");
      settle(w, humans);
      if(w.worldClock){w.worldClock.fraction=0;w.worldClock.lastReal=Date.now()}
      break;
    case "tax":
      number(a.value, 15, 25);
      need([15, 20, 25].includes(a.value), "Choose a published tax setting.");
      need(
        !(c as any).taxLock || w.tick >= (c as any).taxLock,
        "Tax policy is locked for three ticks.",
      );
      (c as any).pendingTax = a.value;
      break;
    case "budget":
      need(
        Array.isArray(a.values) && a.values.length === 4,
        "Four budgets required.",
      );
      a.values.forEach((v: number) => number(v, 0, 30));
      (c as any).pendingBudget = a.values;
      break;
    case "project": {
      const p = catalogue.find((p) => p.id === a.project);
      need(p, "Unknown project.");
      need(
        !c.projects.some(
          (x) => x.id === p.id && !["Cancelled"].includes(x.status),
        ),
        "This project already exists.",
      );
      need(
        !p.prereq ||
          c.projects.some((x) => x.id === p.prereq && x.status === "Completed"),
        "Complete prerequisite research first.",
      );
      need(
        c.projects.filter((x) =>
          ["Scheduled", "In progress", "Paused"].includes(x.status),
        ).length < 2,
        "Both construction slots are occupied.",
      );
      need(c.materials >= p.materials, "Insufficient materials.");
      spend(c, p.cost);
      c.materials -= p.materials;
      c.projects.push({
        ...p,
        status: "Scheduled",
        work: 0,
        start: w.tick + 1,
      });
      break;
    }
    case "cancel": {
      const p = c.projects.find((p) => p.id === a.project);
      need(
        p && !["Completed", "Cancelled"].includes(p.status),
        "Project cannot be cancelled.",
      );
      if (p.status === "Scheduled") {
        c.treasury += p.cost;
        c.materials += p.materials;
      }
      p.status = "Cancelled";
      break;
    }
    case "loan":
      number(a.amount, 10, 150);
      need(
        c.loans.reduce((s, l) => s + l.principal, 0) + a.amount <= 150 &&
          !c.loans.some((l) => l.arrears > 0),
        "Borrowing cap or arrears prevents this loan.",
      );
      need(
        (w as any).lender === undefined || (w as any).lender >= a.amount,
        "Lender reserve exhausted.",
      );
      (w as any).lender = ((w as any).lender ?? 1000) - a.amount;
      c.loans.push({
        id: crypto.randomUUID(),
        principal: a.amount,
        arrears: 0,
        start: w.tick + 1,
        due: w.tick + 7,
      });
      (c as any).pendingLoan = ((c as any).pendingLoan || 0) + a.amount;
      break;
    case "trade": {
      need(
        w.treaties.filter((t) => t.from === id && t.status === "Proposed")
          .length < 10,
        "Resolve existing proposals before sending more.",
      );
      need(w.countries[a.to] && a.to !== id, "Select another country.");
      need(
        ["food", "medicine", "fuel", "materials", "peace"].includes(a.resource),
        "Invalid treaty.",
      );
      let q = a.resource === "peace" ? 0 : number(a.quantity, 1, 50),
        price = a.resource === "peace" ? 0 : number(a.price, 0.8, 1.2);
      w.treaties.unshift({
        id: crypto.randomUUID(),
        from: id,
        to: a.to,
        resource: a.resource,
        quantity: q,
        price,
        status: "Proposed",
        created: w.tick,
        expires: w.tick + 3,
        due: w.tick + 3,
      });
      break;
    }
    case "accept":
    case "reject": {
      const t = w.treaties.find((t) => t.id === a.treaty);
      need(
        t && t.to === id && t.status === "Proposed" && w.tick < t.expires,
        "This offer is no longer available.",
      );
      if (a.type === "reject") {
        t.status = "Declined";
        break;
      }
      accept(w, t);
      break;
    }
    case "aid": {
      let q = number(a.quantity, 1, 40);
      need(c.food >= q, "Insufficient food.");
      need(
        w.goals[0].delivered + q <= 40,
        "The relief goal has no remaining demand for that quantity.",
      );
      c.food -= q;
      c.aid += q;
      w.goals[0].delivered += q;
      addNews(
        w,
        `${countries.find((x) => x.id === id)?.name} contributes to global relief`,
        `${q} food RU have been delivered to the finite relief reserve.`,
        id,
        "Cooperation",
      );
      break;
    }
    case "statement": {
      need(
        w.news.filter(
          (n) =>
            n.country === id && n.kind === "Statement" && n.tick === w.tick,
        ).length < 3,
        "Maximum three statements per tick.",
      );
      let title = clean(a.title, 100),
        body = clean(a.body);
      addNews(w, title, body, id, "Statement");
      break;
    }
    case "message":
      need(
        w.messages.filter((m) => m.from === id && m.tick === w.tick).length <
          20,
        "Maximum twenty messages per tick.",
      );
      need(w.countries[a.to] && a.to !== id, "Choose a recipient.");
      w.messages.push({
        id: crypto.randomUUID(),
        from: id,
        to: a.to,
        text: clean(a.text, 1000),
        tick: w.tick,
      });
      w.messages = w.messages.slice(-200);
      break;
    case "directive":
      need(
        !w.directives.some((d) => d.country === id && d.status === "Pending"),
        "One directive may be under review.",
      );
      w.directives.unshift({
        id: crypto.randomUUID(),
        country: id,
        title: clean(a.title, 100),
        body: clean(a.body),
        status: "Pending",
        tick: w.tick,
      });
      break;
    case "review": {
      need(admin, "Organiser access required.");
      const d = w.directives.find((d) => d.id === a.directive);
      need(d && d.status === "Pending", "Directive no longer pending.");
      need(
        ["Accepted for discussion", "Needs clarification", "Declined"].includes(
          a.decision,
        ),
        "Invalid decision.",
      );
      d.status = a.decision;
      d.note = clean(a.note, 500);
      break;
    }
    case "motion":
      need(
        !w.votes.some((v) => v.from === id && v.status === "Open"),
        "Only one open motion per country.",
      );
      w.votes.unshift({
        id: crypto.randomUUID(),
        from: id,
        title: clean(a.title, 150),
        body: clean(a.body),
        votes: {},
        end: w.tick + 2,
        status: "Open",
      });
      break;
    case "vote": {
      const v = w.votes.find((v) => v.id === a.motion);
      need(v && v.status === "Open", "Voting has closed.");
      need(["Yes", "No", "Abstain"].includes(a.choice), "Invalid vote.");
      v.votes[id] = a.choice;
      break;
    }
    case "respond": {
      const cr = w.crises.find(
        (x) => x.id === a.crisis && x.country === id && !x.resolved,
      );
      need(cr, "Crisis not active.");
      need(!cr.response, "Response already commissioned.");
      spend(c, 20);
      need(c.medicine >= 5, "Response needs 5 medicine RU.");
      c.medicine -= 5;
      cr.response = true;
      addNews(
        w,
        "Emergency response authorised",
        "Relief teams are preparing shelters and medical support.",
        id,
        "Crisis",
      );
      break;
    }
    case "broadcast": {
      need(w.status!=="Closed","The simulation is closed.");
      need(!w.broadcastBlocks?.[id],"The organiser has paused broadcasts for this cabinet.");
      need(
        !w.broadcasts.some((b) => b.country === id && b.end > Date.now()),
        "A broadcast is already active.",
      );
      need(
        !w.broadcasts.some((b) => b.country === id && w.tick < b.endTick + 2),
        "Broadcast cooldown: wait two ticks.",
      );
      const broadcastStarted=Date.now();
      w.broadcasts.push({
        id: crypto.randomUUID(),
        country: id,
        title: clean(a.title, 100),
        start: broadcastStarted,
        end: broadcastStarted + 240000,
        endTick: w.tick,
      });
      break;
    }
    case "stopBroadcast":
      w.broadcasts
        .filter((b) => b.country === id && b.end > Date.now())
        .forEach((b) => {
          b.end = Date.now();
          b.endTick = w.tick;
        });
      break;
    default:
      throw Error("Unknown action.");
  }
  if(commitment)recordCommit(w,commitment,input,actor,admin);
  a=requestedAction;
  w.version++;
  w.receipts.push({
    id: a.requestId,
    payload: JSON.stringify(a),
    country: id,
    type: a.type,
    tick: w.tick,
    at: Date.now(),
  });
  w.receipts = w.receipts.slice(-500);
  return w;
}
function accept(w: World, t: any) {
  if (t.resource === "peace") {
    t.status = "Active";
    addNews(
      w,
      "A new peace agreement takes effect",
      `${t.from} and ${t.to} commit to peaceful cooperation.`,
      "WORLD",
      "Diplomacy",
    );
    return;
  }
  const buyer = w.countries[t.from],
    seller = w.countries[t.to];
  need(
    (seller as any)[t.resource] >= t.quantity,
    "Supplier has insufficient available stock.",
  );
  spend(buyer, money(t.quantity * t.price));
  (seller as any)[t.resource] -= t.quantity;
  t.status = "Scheduled";
  t.dispatch = w.tick + 1;
  t.due = w.tick + 3;
  t.escrow = money(t.quantity * t.price);
}
export function settle(w: World, humans: string[]) {
  w.tick++;
  w.nextTick = Date.now() + (w.worldClock?(1-w.worldClock.fraction)*w.worldClock.minutesPerHour*60000:300000);
  settleConstruction(w);
  for (const c of Object.values(w.countries)) {
    if ((c as any).pendingTax !== undefined) {
      c.tax = (c as any).pendingTax;
      delete (c as any).pendingTax;
      (c as any).taxLock = w.tick + 3;
    }
    if ((c as any).pendingBudget) {
      c.budget = (c as any).pendingBudget;
      delete (c as any).pendingBudget;
    }
    c.treasury +=
      taxRevenue(c) +
      ((c as any).pendingLoan || 0);
    delete (c as any).pendingLoan;
    // Above addition must not depend on undefined pending credit.
    for (const l of c.loans) {
      if (w.tick > l.start) {
        let interest = money(l.principal * 0.01) + l.arrears;
        let paid = Math.min(c.treasury, interest);
        c.treasury -= paid;
        l.arrears = money(interest - paid);
      }
      if (w.tick >= l.due) {
        let p = Math.min(c.treasury, l.principal);
        c.treasury -= p;
        l.principal = money(l.principal - p);
      }
    }
    const ratios = c.budget.map((b, i) => {
      let paid = Math.min(c.treasury, b);
      c.treasury -= paid;
      return Math.min(1, paid / [12, 10, 12, 8][i]);
    });
    let foodBonus = 0,
      powerBonus = 0,
      healthBonus = 0;
    for (const p of c.projects) {
      if (p.status === "Cancelled") continue;
      if (p.work >= p.duration) p.status = "Completed";
      if (p.status === "Completed") {
        if (c.treasury >= p.upkeep) {
          c.treasury -= p.upkeep;
          p.funded = true;
          if (p.id === "irrigation") foodBonus += 8;
          if (p.id === "solar") powerBonus += 15;
          if (p.id === "clinic") healthBonus += 2;
        } else p.funded = false;
      } else if (c.treasury >= p.upkeep) {
        c.treasury -= p.upkeep;
        p.status = "In progress";
        p.work++;
      } else p.status = "Paused";
    }
    let shock = w.crises.some(
      (x) => x.country === c.id && w.tick >= x.start && w.tick < x.end,
    );
    let protectedC = w.crises.some((x) => x.country === c.id && x.response);
    c.power = clamp(75 + ratios[3] * 10 + powerBonus);
    let generation = Math.min(c.fuel, 8) / 8;
    c.fuel = Math.max(0, c.fuel - 8);
    c.food = money(c.food + (18 + foodBonus) * generation * (shock ? 0.5 : 1));
    c.medicine = money(c.medicine + 5 * ratios[0]);
    c.fuel += 9;
    c.materials += 4 * ratios[3];
    let fulfil = Math.min(1, c.food / 20);
    c.food = money(Math.max(0, c.food - 20));
    let med = Math.min(1, c.medicine / 6);
    c.medicine = money(Math.max(0, c.medicine - 6));
    c.welfare = clamp(
      c.welfare +
        (fulfil === 1 && med === 1 ? 1 : -6 * (2 - fulfil - med)) +
        (shock && !protectedC
          ? -3 *
            (c.projects.some(
              (p) =>
                p.id === "resilience" && p.status === "Completed" && p.funded,
            )
              ? 0.75
              : 1)
          : 0) +
        healthBonus,
    );
    c.employment = clamp(
      c.employment + (ratios[1] - 0.8) * 2 - (c.tax === 25 ? 1 : 0),
    );
    c.trust = clamp(c.trust + (fulfil === 1 ? 1 : -3) - (c.tax === 25 ? 1 : 0));
    c.regions.forEach((r, i) => {
      r.food = Math.round(fulfil * 100);
      r.welfare = clamp(c.welfare - (shock && i === 2 ? 10 : 0));
    });
    for (const k of [
      "treasury",
      "food",
      "medicine",
      "fuel",
      "materials",
    ] as const)
      c[k] = money(c[k]);
  }
  for (const t of w.treaties) {
    if (t.status === "Proposed" && w.tick >= t.expires) t.status = "Expired";
    if (t.status === "Scheduled" && w.tick >= t.dispatch) {
      t.status = "In transit";
      t.due =
        w.tick +
        (w.countries[t.from].projects.some(
          (p: any) =>
            p.id === "logistics" && p.status === "Completed" && p.funded,
        )
          ? 1
          : 2);
    }
    if (t.status === "In transit" && w.tick >= t.due) {
      const b = w.countries[t.from],
        s = w.countries[t.to];
      (b as any)[t.resource] += t.quantity;
      s.treasury += t.escrow;
      t.escrow = 0;
      t.status = "Delivered";
      b.due += t.quantity;
      b.fulfilled += t.quantity;
      s.due += t.quantity;
      s.fulfilled += t.quantity;
      addNews(
        w,
        "Supply agreement fulfilled",
        `${t.quantity} ${t.resource} RU delivered from ${t.to} to ${t.from}.`,
        t.from,
        "Trade",
      );
    }
  }
  for (const cr of w.crises) {
    if (w.tick === cr.start) {
      cr.severity = "Critical";
      addNews(
        w,
        cr.title.replace("warning", "disruption"),
        "Food production is affected. Emergency reserves and relief decisions now matter.",
        cr.country,
        "Crisis",
      );
    }
    if (w.tick >= cr.end && !cr.resolved) {
      cr.resolved = true;
      cr.severity = "Resolved";
      addNews(
        w,
        "Recovery begins",
        "Production is returning to normal. The consequences remain in the national record.",
        cr.country,
        "Recovery",
      );
    }
  }
  for (const v of w.votes) {
    for (const c of activeCountries(w))
      if (!humans.includes(c.id) && v.status === "Open") v.votes[c.id] = "Yes";
    if (w.tick >= v.end && v.status === "Open") {
      let vals = Object.values(v.votes);
      v.status =
        vals.length >= Math.ceil(Object.keys(w.countries).length * 2 / 3) &&
        vals.filter((x) => x === "Yes").length >
          vals.filter((x) => x === "No").length
          ? "Passed"
          : "Failed";
      addNews(
        w,
        `Council motion ${v.status.toLowerCase()}`,
        v.title,
        "WORLD",
        "Council",
      );
    }
  }
  for (const t of w.treaties.filter(
    (t) => t.status === "Proposed" && !humans.includes(t.to),
  )) {
    try {
      const seller = w.countries[t.to];
      if (
        t.resource === "peace" ||
        (seller as any)[t.resource] - t.quantity >
          ({ food: 40, medicine: 12, fuel: 20, materials: 10 } as any)[
            t.resource
          ]
      )
        accept(w, t);
    } catch {}
  }
  for (const c of Object.values(w.countries)) {
    if (
      !humans.includes(c.id) &&
      w.tick % 3 === 0 &&
      c.treasury > 100 &&
      !c.projects.some((p) => p.id === "irrigation")
    ) {
      const p = catalogue.find((p) => p.id === "irrigation")!;
      if (c.materials >= p.materials) {
        c.treasury -= p.cost;
        c.materials -= p.materials;
        c.projects.push({
          ...p,
          status: "Scheduled",
          work: 0,
          start: w.tick + 1,
        });
      }
    }

  }
  settleOperations(w);
  settleAid(w, humans);
  settleRegional(w, humans);
  for(const c of Object.values(w.countries))c.scoreHistory.push(total(c));
  w.history.push({
    tick: w.tick,
    countries: Object.fromEntries(
      Object.values(w.countries).map((c) => [
        c.id,
        { welfare: c.welfare, treasury: c.treasury, score: total(c) },
      ]),
    ),
  });
  if (w.tick >= 24 && !w.worldClock) {
    w.status = "Closed";
    addNews(
      w,
      "The simulation has concluded",
      "Review your national record and provisional results.",
      "WORLD",
      "Results",
    );
  }
}
