import {takeInitialRoomResponse} from './initial-room';
import MiraHelp from './MiraHelp';
import {acceptsSnapshot} from './snapshot-order';
import type {TrainingSession} from './training-contract';
const CabinetDesk=lazy(()=>import('./CabinetDesk'));
const PressDesk=lazy(()=>import('./PressDesk'));
import CashFlow from './CashFlow';
const AttentionDesk=lazy(()=>import('./SessionExperience').then(m=>({default:m.AttentionDesk})));
const PracticeDesk=lazy(()=>import('./SessionExperience').then(m=>({default:m.PracticeDesk})));
const Debrief=lazy(()=>import('./SessionExperience').then(m=>({default:m.Debrief})));
const GuidedTour=lazy(()=>import('./SessionExperience').then(m=>({default:m.GuidedTour})));
const SpendingReview=lazy(()=>import('./SessionExperience').then(m=>({default:m.SpendingReview})));
import WorldTime,{gameDate} from './WorldTime';
const WorldOperations=lazy(()=>import('./WorldOperations'));
import {gamePath} from "./gamePath";
import {mayCommand} from "../worker/access-policy";
const TeamManager=lazy(()=>import("./TeamManager"));
const AdminConsole = lazy(() => import("./AdminConsole"));
"use client";
import CabinetBriefing from "./CabinetBriefing";
import { lazy, Suspense, useState, useEffect, useRef } from "react";
import {
  Globe2,
  Landmark,
  Handshake,
  Radio,
  ShieldAlert,
  ChartNoAxesCombined,
  BookOpen,
  Settings2,
  ChevronDown,
  Plus,
  Minus,
  Maximize,
  Play,
  Pause,
  Search,
  Bell,
  X,
  Check,
  ArrowUpRight,
  Leaf,
  Flame,
  HeartPulse,
  Boxes,
  Coins,
  Building2,
  Send,
  Video,
  Mic,
  Square,
  Users,
  Clock,
  CheckCircle2,
  FileText,
  Flag,
  ChevronRight,
  Activity,
  Download,
  RefreshCw,
  Volume2,
} from "lucide-react";
import MutualAid from "./MutualAid";
const ScenarioEditor = lazy(() => import("./ScenarioEditor"));
const RegionalCommand = lazy(() => import("./RegionalCommand"));
import type {RegionalCrisis} from "../lib/game/regional";
import Auth from "./Auth";
import NewsTicker from "./NewsTicker";
import Atlas from "./Atlas";
const Intelligence = lazy(() => import("./Intelligence"));
import { BaselineStrip, DataPanel, MiniBaseline } from "./DataPanel";
import {
  countryCatalogue, activeCountries,
  catalogue,
  total,
  score,
  initial,
} from "../lib/game/engine";
const meta = (id: string) =>
  countryCatalogue.find((c) => c.id === id) || {
    id: "WORLD",
    name: "World desk",
    full: "World desk",
    flag: "◉",
    x: 0,
    y: 0,
    capital: "",
  };
const n = (v: any) =>
  typeof v === "number"
    ? v.toLocaleString("en", { maximumFractionDigits: 1 })
    : "—";
const tabs = [
  ["attention", "Your desk", Bell],
  ["cabinet", "Cabinet decisions", Users],
  ["press", "Press office", Radio],
  ["practice", "Practice & tutorial", BookOpen],
  ["debrief", "Session debrief", FileText],
  ["world", "World overview", Globe2],
  ["country", "My country", Landmark],
  ["economy", "Economy", Coins],
  ["development", "Development", Building2],
  ["diplomacy", "Diplomacy", Handshake],
  ["crisis", "Crisis centre", ShieldAlert],
  ["news", "Newsroom", Radio],
  ["council", "World council", Users],
  ["records", "National record", BookOpen],
] as const;
export default function Game({training}:{training?:TrainingSession}={}) {
  const [tourOpen,setTourOpen]=useState(false),[tourSuggested,setTourSuggested]=useState(false),[pendingReview,setPendingReview]=useState<any>(null);
  const pendingReviewRef=useRef<any>(null);
  useEffect(()=>()=>{pendingReviewRef.current?.resolve(false)},[]);
  const [regionalFocus,setRegionalFocus]=useState<RegionalCrisis|null>(null);
  const trainingData=training?{room:"ISOLATED-PRACTICE",country:"IN",humans:["IN","JP","CN"],admin:false,access:{manager:false,seat:training.seat},state:training.world}:null;
  const [data, setData] = useState<any>(trainingData),
    [error, setError] = useState(""),
    [tab, setTab] = useState(training?"attention":"world"),
    [selected, setSelected] = useState("IN"),
    [geo, setGeo] = useState<any[]>([]),
    [atlasMode, setAtlasMode] = useState(true),
    [layer, setLayer] = useState("Political"),
    [zoom, setZoom] = useState(1),
    [modal, setModal] = useState<any>(null),
    [busy, setBusy] = useState(false),
    [toast, setToast] = useState(""),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("All"),
    [now, setNow] = useState(Date.now()),
    [budget, setBudget] = useState([12, 10, 12, 8]),
    [stream, setStream] = useState<MediaStream | null>(null),
    [watching, setWatching] = useState<string | null>(null),
    [mediaError, setMediaError] = useState(""),
    [remote, setRemote] = useState<MediaStream | null>(null);
  useEffect(()=>{if(training||!data)return;try{setTourSuggested(!localStorage.getItem(`elan-tour-v1:${data.room}:${data.country}:${data.access?.seat||'admin'}`))}catch{setTourSuggested(true)}},[data?.room,data?.country,data?.access?.seat]);
  const previewRef = useRef(false);
  const roomRef = useRef(""),
    dataRef = useRef<any>(null),
    streamRef = useRef<MediaStream | null>(null),
    publishedRef = useRef(false),
    peers = useRef<Record<string, RTCPeerConnection>>({}),
    signalCursor = useRef(0),
    watchingRef = useRef<string | null>(null),
    localVideo = useRef<HTMLVideoElement>(null),
    remoteVideo = useRef<HTMLVideoElement>(null),
    tickLock = useRef(false);
  useEffect(() => { window.scrollTo({top:0,behavior:"instant"}); }, [tab]);
  useEffect(()=>{if(training){setData(trainingData);dataRef.current=trainingData}},[training?.world]);
  const loadFlight = useRef<Promise<void> | null>(null);
  const stateTag = useRef("");
  async function load(afterDecision = false):Promise<void> {
    if (loadFlight.current) {
      await loadFlight.current;
      if (afterDecision) return load(true);
      return;
    }
    const task = fetchState();
    loadFlight.current = task;
    try { await task; } finally { if (loadFlight.current === task) loadFlight.current = null; }
  }
  function applySnapshot(v:any,tag:string) {
    if(!acceptsSnapshot(dataRef.current,v))return;
    stateTag.current=tag;
    if(!dataRef.current && v.country)setSelected(v.country);
    setData(v);dataRef.current=v;roomRef.current=v.room;setError("");
  }
  async function fetchState() {
    if (training||previewRef.current) return;
    try {
      let r = await takeInitialRoomResponse() || await fetch(
        gamePath("/api/game") + (roomRef.current ? "?room=" + roomRef.current : ""),
        {signal: AbortSignal.timeout(15000),headers:stateTag.current?{"If-None-Match":stateTag.current}:{}},
      );
      if(r.status===304){setError("");return;}
      let v: any = await r.json();
      if ([401,403].includes(r.status)) {
        location.assign(gamePath("/access"));
        setData(null);
        dataRef.current = null;
        return;
      }
      if (!r.ok) throw Error(v.error);
      applySnapshot(v,r.headers.get("ETag")||"");
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => {
    if(training)return;
    roomRef.current = new URLSearchParams(location.search).get("room") || "";
    load();
    fetch(gamePath("/world.json"))
      .then((r) => r.json())
      .then((v: any) => setGeo(v));
    const refresh = () => { if (!document.hidden) void load(); };
    document.addEventListener("visibilitychange", refresh);
    const p = setInterval(refresh, 4000+Math.floor(Math.random()*1000)),
      t = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(p);
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(t);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      Object.values(peers.current).forEach((p) => p.close());
    };
  }, []);
  useEffect(() => {
    if (data) setBudget(data.state.countries[data.country].pendingBudget || data.state.countries[data.country].budget);
  }, [data?.country, JSON.stringify(data?.state.countries[data.country]?.pendingBudget || data?.state.countries[data.country]?.budget)]);
  useEffect(() => {
    if (!modal||pendingReview) return;
    const prior = document.activeElement as HTMLElement;
    const dialog = document.querySelector(".modal") as HTMLElement;
    if (!dialog) return;
    const nodes = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]),input,select,textarea,[tabindex="0"]',
        ),
      );
    nodes()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if(training)e.preventDefault();
        if (
          modal.type === "broadcast" &&
          !dataRef.current?.state.broadcasts.some(
            (b: any) =>
              b.country === dataRef.current.country && b.end > Date.now(),
          )
        ) {
          streamRef.current?.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          setStream(null);
        }
        setModal(null);
      }
      if (e.key === "Tab") {
        const a = nodes(),
          first = a[0],
          last = a[a.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = old;
      prior?.focus();
    };
  }, [modal?.type,pendingReview]);
  useEffect(() => {
    if (localVideo.current) localVideo.current.srcObject = stream;
  }, [stream, modal]);
  useEffect(() => {
    if (remoteVideo.current) remoteVideo.current.srcObject = remote;
  }, [remote, watching]);
  async function act(a: any, close = true, reviewed=false):Promise<boolean> {
    if(tourOpen){setToast("Finish or leave the tour before submitting a live decision. Practice has separate sample resources.");return false;}
    if (previewRef.current) {
      setToast("Interface preview: enter an event room to make decisions.");
      setTimeout(() => setToast(""), 3500);
      return false;
    }
    if(dataRef.current?.access&&!mayCommand(dataRef.current.access,a.type)){setToast("This action belongs to another cabinet seat. Coordinate with your team.");return false;}
    if (busy) return false;
    if(!reviewed&&['project','buildStructure','sendAid','accept','evacuateWorldCrisis','cabinetExecute'].includes(a.type)){
      const {spendingPreview}=await import('../lib/game/experience');
      if(spendingPreview(dataRef.current.state,dataRef.current.country,a,!!dataRef.current.admin)){
      if(pendingReviewRef.current)return false;
      return new Promise<boolean>(resolve=>{const review={a,close,version:dataRef.current.state.version,resolve};pendingReviewRef.current=review;setPendingReview(review)});
      }
    }
    setBusy(true);
    try {
      if(training){const ok=await training.onAction(a);if(ok)setModal(null);return ok;}
      const d = dataRef.current;
      const r = await fetch(gamePath("/api/game"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Prefer": "return=representation" },
        body: JSON.stringify({
          ...a,
          room: d.room,
          version: d.state.version,
          requestId: crypto.randomUUID(),
        }),
      });
      const v: any = await r.json();
      if (!r.ok) throw Error(v.error);
      if(v.snapshot?.room===d.room && v.snapshot?.state)applySnapshot(v.snapshot,v.stateTag||"");
      else await load(true);
      if (close) setModal(null);
      setToast(
        a.type === "tick" ? "World settlement complete." : "Decision recorded.",
      );
      setTimeout(() => setToast(""), 3500);
      return true;
    } catch (e: any) {
      setToast(e.message);
      await load(true);
      return false;
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (
      data?.admin &&
      !data.state.worldClock &&
      data.state.status === "Running" &&
      now >= data.state.nextTick &&
      !busy &&
      !tickLock.current
    ) {
      tickLock.current = true;
      act({ type: "tick" }, false).finally(() => {
        tickLock.current = false;
      });
    }
  }, [now]);
  function cancelReview(){const review=pendingReviewRef.current;pendingReviewRef.current=null;setPendingReview(null);review?.resolve(false)}
  async function confirmReview(){const review=pendingReviewRef.current;if(!review)return;if(review.version!==dataRef.current.state.version){const updated={...review,version:dataRef.current.state.version};pendingReviewRef.current=updated;setPendingReview(updated);return}pendingReviewRef.current=null;setPendingReview(null);review.resolve(await act(review.a,review.close,true))}
  async function signal(to: string, payload: any) {
    if (training||previewRef.current) return;
    await fetch(gamePath("/api/game"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "signal",
        room: roomRef.current,
        to,
        payload,
      }),
    });
  }
  function peer(id: string) {
    if (peers.current[id]) peers.current[id].close();
    const p = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    peers.current[id] = p;
    p.onicecandidate = (e) => {
      if (e.candidate) signal(id, { ice: e.candidate });
    };
    p.ontrack = (e) => setRemote(e.streams[0]);
    p.onconnectionstatechange = () => {
      if (p.connectionState === "failed")
        setMediaError(
          "This network could not connect the live feed. A relay service is needed for this connection.",
        );
    };
    return p;
  }
  useEffect(() => {
    if (training||!data || previewRef.current) return;
    let signalsPending = false;
    const timer = setInterval(async () => {
      // Only broadcasters and viewers need WebRTC signalling.
      if (signalsPending || (!publishedRef.current && !watchingRef.current)) return;
      signalsPending = true;
      try {
        const r = await fetch(gamePath("/api/game"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "signals",
            room: roomRef.current,
            after: signalCursor.current,
          }),
          signal: AbortSignal.timeout(10000),
        });
        const v: any = await r.json();
        for (const s of v.signals || []) {
          signalCursor.current = Math.max(signalCursor.current, s.id);
          const x = JSON.parse(s.payload);
          if (
            x.watch &&
            streamRef.current &&
            dataRef.current?.state.broadcasts.some(
              (b: any) =>
                b.country === dataRef.current.country && b.end > Date.now(),
            )
          ) {
            const p = peer(s.sender);
            streamRef.current
              .getTracks()
              .forEach((t) => p.addTrack(t, streamRef.current!));
            const offer = await p.createOffer();
            await p.setLocalDescription(offer);
            await signal(s.sender, { offer });
          } else if (x.offer && watchingRef.current === s.sender) {
            const p = peer(s.sender);
            await p.setRemoteDescription(x.offer);
            const answer = await p.createAnswer();
            await p.setLocalDescription(answer);
            await signal(s.sender, { answer });
          } else if (x.answer && peers.current[s.sender])
            await peers.current[s.sender].setRemoteDescription(x.answer);
          else if (x.ice && peers.current[s.sender]?.remoteDescription)
            await peers.current[s.sender].addIceCandidate(x.ice);
        }
      } catch {} finally { signalsPending = false; }
    }, 1500);
    return () => clearInterval(timer);
  }, [data?.room]);
  useEffect(() => {
    if(training)return;
    const interval = setInterval(() => {
      if (publishedRef.current && streamRef.current)
        fetch(gamePath("/api/game"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "heartbeat", room: roomRef.current }),
        }).catch(() => {});
    }, 8000);
    return () => clearInterval(interval);
  }, []);
  async function camera() {
    if(training){setMediaError("Practice broadcast: no camera or microphone is used.");return;}
    if((window as any).__ELAN_OFFLINE__){setMediaError("Live video needs the multiplayer server. Written statements work here.");return;}
    if (previewRef.current) {
      setMediaError("Enter an event room to broadcast.");
      return;
    }
    try {
      setMediaError("");
      const s = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: true,
      });
      setStream(s);
      streamRef.current = s;
    } catch {
      setMediaError(
        "Camera access was not granted. Check browser permissions, or publish a written statement.",
      );
    }
  }
  async function stopCamera() {
    publishedRef.current = false;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStream(null);
    Object.values(peers.current).forEach((p) => p.close());
    await act({ type: "stopBroadcast" }, false);
  }
  useEffect(() => {
    if (
      stream &&
      data &&
      publishedRef.current &&
      !data.state.broadcasts.some(
        (b: any) => b.country === data.country && b.end > now,
      )
    ) {
      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      publishedRef.current = false;
      setStream(null);
    }
  }, [now]);
  async function logout() {
    if(training){training.onExit();return;}
    if((window as any).__ELAN_OFFLINE__){location.reload();return;}
    await fetch(gamePath("/access/logout"),{method:'POST'});
    location.assign(gamePath("/access"));
    return;
    previewRef.current = false;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    Object.values(peers.current).forEach((p) => p.close());
    await fetch(gamePath("/api/auth"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "logout" }),
    });
    setData(null);
    dataRef.current = null;
    setModal(null);
    roomRef.current = "";
    history.replaceState(null, "", gamePath("/"));
  }
  if (!data && location.pathname.startsWith('/crisis-command/'))
    return <main className="auth-screen"><section className="auth-card"><h1>Élan Crisis Command</h1><p role="status">{error || 'Loading your command room…'}</p><p>Use your existing Élan website account. No separate game password is needed.</p>{error&&<button onClick={()=>load()}>Try again</button>}<p><a href="/admin?section=crisis_command">Return to admin portal</a></p><p><a href="/crisis-preview.html">Check participant access</a></p></section></main>;
  if (!data)
    return (
      <Auth
        onPreview={() => {
          previewRef.current = true;
          const v = {
            room: "PREVIEW",
            admin: true,
            country: "IN",
            humans: ["IN"],
            state: initial(),
          };
          setError("");
          setData(v);
          dataRef.current = v;
          setTab("world");
        }}
        onReady={(id) => {
          roomRef.current = id;
          signalCursor.current = 0;
          history.replaceState(null, "", gamePath("/") + "?room=" + id);
          setTab("world");
          load();
        }}
      />
    );
  const w = data.state,
    countries = activeCountries(w),
    c = w.countries[data.country],
    m = meta(data.country),
    focus = w.countries[selected] || c,
    activeCrises = w.crises.filter((x: any) => !x.resolved),
    incoming = w.treaties.filter(
      (t: any) => t.to === data.country && t.status === "Proposed",
    ),
    live = w.broadcasts.filter((b: any) => b.end > now),
    s = score(c),
    left = Math.max(0, Math.ceil((w.nextTick - now) / 1000)),
    scores = [
      ["Citizen welfare", s.welfare, "mint"],
      ["Prosperity", s.prosperity, "gold"],
      ["Crisis readiness", s.crisis, "blue"],
      ["Global influence", s.influence, "purple"],
    ];
  function openTrade(to = selected === data.country ? (data.country === "JP" ? "IN" : "JP") : selected, resource = "food") {
    if (to === data.country) to = countries.find(x => x.id !== data.country)!.id;
    setModal({ type: "trade", to, resource });
  }
  function heading(kicker: string, title: string, desc: string, button?: any) {
    return (
      <div className="page-heading">
        <div>
          <p className="eyebrow">{kicker}</p>
          <h1>{title}</h1>
          <p className="muted">{desc}</p>
        </div>
        {button}
      </div>
    );
  }
  function tag(text: string) {
    return (
      <span
        className={
          "tag " +
          (["Critical", "Declined", "Failed"].includes(text)
            ? "red"
            : [
                  "Delivered",
                  "Completed",
                  "Resolved",
                  "Passed",
                  "Active",
                ].includes(text)
              ? "mint"
              : "gold")
        }
      >
        {text}
      </span>
    );
  }
  return (
    <div className={"app-shell " + (tab === "world" ? "map-first" : "")}>
      <aside className="sidebar">
        <a className="brand" href={gamePath("/")} aria-label="Crisis Command home">
          <img
            className="brand-logo"
            src={gamePath("/elan-horse-logo-512.png")}
            alt="Élan horse logo"
          />
          <span>
            ÉLAN<span className="brand-sub">CRISIS COMMAND</span>
          </span>
        </a>
        <div className="scenario-label">
          <span className="status-dot" />
          THE WORLD IN BALANCE <small>REGIONAL EDITION · 0.8.0</small>
        </div>
        {data.access&&<p className="seat-label">{data.access.manager?'Event manager':data.access.observer?'Staff · Read only':({head:'Head of State',finance:'Finance Minister',foreign:'Foreign Affairs Minister',science:'Science and Policy Advisor',media:'Media and Public Relations Representative'} as Record<string,string>)[data.access.seat]}</p>}
        <nav>
          {tabs.filter(([id])=>!training||training.tabs.includes(id)).map(([id, label, Icon]) => (
            <button
              key={id}
              aria-label={label}
              title={label}
              className={tab === id ? "nav active" : "nav"}
              onClick={() => {
                if(training&&!training.onNavigate(id))return;
                setTab(id);
                setFilter("All");
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
              {id === "crisis" && <i>{activeCrises.length+(w.regional||[]).filter((cr:any)=>cr.country===data.country&&cr.phase!=="Resolved").length}</i>}
              {id === "diplomacy" && incoming.length > 0 && (
                <i>{incoming.length}</i>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom" hidden={!!training}>
          <button className="nav" aria-label="Start guided tour" title="Start guided tour" onClick={()=>{setModal(null);setTab('practice');setTourOpen(false);setTourSuggested(false)}}><BookOpen size={18}/><span>Guided tour</span></button>
          <button className="nav" aria-label="Field guide" title="Field guide" onClick={() => setModal({ type: "guide" })}>
            <BookOpen size={18} />
            Field guide
          </button>
          {data.admin && (
            <button
              aria-label="Admin control room" title="Admin control room"
              className={"nav " + (tab === "admin" ? "active" : "")}
              onClick={() => setTab("admin")}
            >
              <Settings2 size={18} />
              Admin control room
            </button>
          )}
          <div className="cabinet">
            <span className="flag">{m.flag}</span>
            <span>
              {m.name}
              <small>
                {data.admin ? "Cabinet + organiser" : "Cabinet control"}
              </small>
            </span>
            <button
              aria-label="Session information"
              onClick={() => setModal({ type: "session" })}
            >
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </aside>
      <div className="workspace">
        {previewRef.current && (
          <div className="preview-banner">
            <span>
              INTERFACE PREVIEW · Sample scenario · Decisions are disabled
            </span>
            <button
              onClick={() => {
                previewRef.current = false;
                setData(null);
                setModal(null);
                dataRef.current = null;
              }}
            >
              Back to event access
            </button>
          </div>
        )}
        <header className="topbar">
          <div className="breadcrumb">
            Command room <span>/</span>
            <strong>
              {tabs.find((t) => t[0] === tab)?.[1] || "Admin control room"}
            </strong>
          </div>
          <div className="top-actions">
            <span className="clock">
              <Clock size={14} /> {w.worldClock?"WORLD CLOCK":`ROUND ${Math.floor(w.tick/6)+1} · TICK ${w.tick.toString().padStart(2,"0")}`}
            </span>
            <span className={"state " + (w.status === "Running" ? "on" : "")}>
              {w.status}
            </span>
            {data.admin && (
              <button
                className="icon-button"
                aria-label={
                  w.status === "Running" ? "Pause simulation" : "Run simulation"
                }
                disabled={busy || w.status === "Closed"}
                onClick={() => act({ type: "clock" }, false)}
              >
                {w.status === "Running" ? (
                  <Pause size={16} />
                ) : (
                  <Play size={16} />
                )}
              </button>
            )}
            <button
              className="icon-button notification"
              aria-label="Open latest news"
              onClick={() => setTab("news")}
            >
              <Bell size={18} />
              <i />
            </button>
          </div>
        </header>
        {!training&&tab!=='practice'&&<div className="broadcast-shortcut"><button className="primary" onClick={()=>setModal({type:"broadcast"})}><Video size={16}/> Go Live</button><span>{(window as any).__ELAN_OFFLINE__?"Camera broadcasts require the shared server edition":"Address every cabinet from your national channel"}</span></div>}
        {!training&&tab!=='practice'&&<NewsTicker news={w.news} onOpen={()=>setTab("news")}/>}
        {error && (
          <div className="connection-error">
            {error} Your last confirmed state remains visible.{" "}
            <button onClick={() => load()}>Retry</button>
          </div>
        )}
        <main className="main-content">
          {tab!=='practice'&&<WorldTime world={w}/>}
          {!training&&tourSuggested&&!tourOpen&&<aside className="tutorial-invite"><div><strong>New to Crisis Command?</strong><p>Take the guided tour or practise with sample resources.</p></div><button onClick={()=>{setModal(null);setTab('practice');setTourOpen(false);setTourSuggested(false)}}>Show me around</button><button onClick={()=>{setTab('practice');setTourSuggested(false)}}>Open practice</button><button aria-label="Dismiss tutorial invitation" onClick={()=>{setTourSuggested(false);try{localStorage.setItem(`elan-tour-v1:${data.room}:${data.country}:${data.access?.seat||'admin'}`,'dismissed')}catch{}}}>Not now</button></aside>}
          {tab==='cabinet'&&<Suspense fallback={<p>Opening cabinet decisions…</p>}><CabinetDesk world={w} country={data.country} seat={data.access?.seat} admin={!!data.admin} busy={busy} onAction={act}/></Suspense>}
          {tab==='press'&&<Suspense fallback={<p>Opening press office…</p>}><PressDesk world={w} country={data.country} seat={data.access?.seat} admin={!!data.admin} busy={busy} onAction={act}/></Suspense>}
          {tab==='attention'&&<Suspense fallback={<p>Loading your desk…</p>}><AttentionDesk world={w} country={data.country} onNavigate={setTab}/></Suspense>}
          {tab==='practice'&&<Suspense fallback={<p>Preparing isolated practice…</p>}><PracticeDesk seat={data.access?.seat} manager={!!data.access?.manager} identity={`${data.room}:${data.country}`}/></Suspense>}
          {tab==='debrief'&&<Suspense fallback={<p>Loading session record…</p>}><Debrief world={w} country={data.country} admin={!!data.admin}/></Suspense>}
          {tab === "world" && (
            <>
              {heading(
                "ÉLAN SUMMIT / THE WORLD IN BALANCE",
                "Every decision changes the world.",
                `${m.name} at the helm. Diplomacy, development and the weight of leadership.`,
                <button
                  className="secondary"
                  onClick={() => setModal({ type: "briefing" })}
                >
                  <FileText size={16} /> Cabinet briefing
                </button>,
              )}
              <BaselineStrip country={data.country} />
              <div className="atlas-switch"><div><span className="eyebrow">OPERATIONS THEATRE</span><strong>{meta(selected).name}</strong></div><div className="segmented"><button className={atlasMode ? "selected" : ""} onClick={()=>setAtlasMode(true)}>Terrain & places</button><button className={!atlasMode ? "selected" : ""} onClick={()=>setAtlasMode(false)}>Strategy map</button></div></div>
              {atlasMode && <Suspense fallback={<p role="status">Loading this panel…</p>}><Atlas worldIncidents={w.globalIncidents||[]} structures={w.structures||[]} simulationTick={w.tick} simulationEpoch={w.worldClock?.epoch} simulationRunning={w.status==='Running'} activeCountryIds={Object.keys(w.countries)} manager={data.admin} workspaceScope={`${data.room}:${data.country}`} crisisFocus={regionalFocus} incidents={w.regional||[]} onCrisis={cr=>{setRegionalFocus(cr);setTab("crisis")}} country={selected} cabinetCountry={data.country} onCountry={setSelected}/></Suspense>}
              <div className={"world-grid " + (atlasMode ? "atlas-active" : "")}>
                <section className="map-card">
                  <div className="map-top">
                    <div>
                      <span className="live-dot" /> GLOBAL SITUATION{" "}
                      <small>
                        {countries.length} nations · {data.humans.length}{" "}
                        cabinet{data.humans.length !== 1 ? "s" : ""}
                      </small>
                    </div>
                    <div className="segmented">
                      {["Political", "Welfare", "Crises"].map((l) => (
                        <button
                          className={layer === l ? "selected" : ""}
                          key={l}
                          onClick={() => setLayer(l)}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="map-stage">
                    <div className="map-mission"><span>ÉLAN / GLOBAL COMMAND</span><h1>A world on the edge.</h1><p>{m.name} · Your cabinet has the floor.</p></div>
                    <button className="map-news-overlay" onClick={()=>setTab('news')}><span><Radio size={14}/> WORLDWIRE · LATEST DISPATCH</span><strong>{w.news[0]?.title}</strong><small>Open the newsroom <ArrowUpRight size={14}/></small></button>
                    <div className="map-vignette" />
                    <svg
                      viewBox="0 0 1080 470"
                      role="group"
                      aria-label="Interactive world map"
                    >
                      <defs>
                        <pattern
                          id="grid"
                          width="60"
                          height="60"
                          patternUnits="userSpaceOnUse"
                        >
                          <path
                            d="M60 0H0V60"
                            fill="none"
                            stroke="#7a94ad"
                            strokeWidth=".4"
                            opacity=".18"
                          />
                        </pattern>
                        <radialGradient id="ocean">
                          <stop stopColor="#182c3c" />
                          <stop offset="1" stopColor="#0c1725" />
                        </radialGradient>
                        <filter id="glow">
                          <feGaussianBlur stdDeviation="3" />
                        </filter>
                      </defs>
                      <rect width="1080" height="470" fill="url(#ocean)" />
                      <rect width="1080" height="470" fill="url(#grid)" />
                      <g
                        transform={`translate(${540 - 540 * zoom},${235 - 235 * zoom}) scale(${zoom})`}
                      >
                        {geo.map((g, i) => {
                          const match = countries.find(
                            (x) =>
                              g.name === x.name ||
                              (x.id === "US" &&
                                g.name === "United States of America"),
                          );
                          let color =
                            match?.id === selected
                              ? "#9a5130"
                              : match
                                ? "#344b5a"
                                : "#233443";
                          if (layer === "Welfare" && match)
                            color =
                              w.countries[match.id].welfare >= 70
                                ? "#31594e"
                                : "#855e3c";
                          if (
                            layer === "Crises" &&
                            match &&
                            activeCrises.some(
                              (x: any) => x.country === match.id,
                            )
                          )
                            color = "#854b43";
                          return (
                            <path
                              key={i}
                              d={g.path}
                              fill={color}
                              stroke={
                                match?.id === selected ? "#fba767" : "#577080"
                              }
                              strokeWidth={match?.id === selected ? 1.4 : 0.45}
                              className={match ? "map-country" : ""}
                              onClick={() => match && setSelected(match.id)}
                            >
                              <title>{g.name}</title>
                            </path>
                          );
                        })}
                        {w.treaties
                          .filter((t: any) =>
                            ["In transit", "Scheduled", "Active"].includes(
                              t.status,
                            ),
                          )
                          .map((t: any) => (
                            <path
                              key={t.id}
                              d={`M${meta(t.from).x},${meta(t.from).y} Q${(meta(t.from).x + meta(t.to).x) / 2},${Math.min(meta(t.from).y, meta(t.to).y) - 65} ${meta(t.to).x},${meta(t.to).y}`}
                              fill="none"
                              stroke="#e2c28a"
                              strokeWidth="1.4"
                              strokeDasharray="5 5"
                              className="trade-line"
                            />
                          ))}
                        {countries.map((x) => (
                          <g
                            key={x.id}
                            onClick={() => setSelected(x.id)}
                            className="map-pin"
                            role="button"
                            tabIndex={0}
                            aria-label={`Inspect ${x.name}`}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") setSelected(x.id);
                            }}
                          >
                            <circle
                              cx={x.x}
                              cy={x.y}
                              r={selected === x.id ? 12 : 7}
                              fill={selected === x.id ? "#f2d09a" : "#82a6b2"}
                              opacity=".16"
                            />
                            <circle
                              cx={x.x}
                              cy={x.y}
                              r="3"
                              fill={selected === x.id ? "#f2d09a" : "#8caebe"}
                            />
                            <text
                              x={x.id === "SA" ? x.x - 62 : x.x + 10}
                              y={
                                x.id === "AE"
                                  ? x.y - 18
                                  : x.id === "SA"
                                    ? x.y + 20
                                    : x.y - 9
                              }
                              fill={selected === x.id ? "#ffe1ac" : "#abc0cf"}
                              fontSize="11"
                              fontWeight="600"
                              letterSpacing="1"
                            >
                              {x.id === "AE"
                                ? "UAE"
                                : x.id === "SA"
                                  ? "SAUDI ARABIA"
                                  : x.name.toUpperCase()}
                            </text>
                          </g>
                        ))}
                        {live.map((b: any) => (
                          <g
                            className="map-pin"
                            key={b.id}
                            onClick={() => {
                              setWatching(b.country);
                              watchingRef.current = b.country;
                              signal(b.country, { watch: true });
                              setTab("news");
                            }}
                          >
                            <rect
                              x={meta(b.country).x - 25}
                              y={meta(b.country).y + 12}
                              width="55"
                              height="23"
                              rx="5"
                              fill="#bf5648"
                            />
                            <text
                              x={meta(b.country).x - 18}
                              y={meta(b.country).y + 28}
                              fill="white"
                              fontSize="11"
                            >
                              ▶ LIVE
                            </text>
                          </g>
                        ))}
                      </g>
                    </svg>
                    <div className="map-tools">
                      <button
                        aria-label="Zoom in"
                        onClick={() => setZoom(Math.min(2, zoom + 0.2))}
                      >
                        <Plus size={17} />
                      </button>
                      <button
                        aria-label="Zoom out"
                        onClick={() => setZoom(Math.max(1, zoom - 0.2))}
                      >
                        <Minus size={17} />
                      </button>
                      <button aria-label="Reset map" onClick={() => setZoom(1)}>
                        <Maximize size={16} />
                      </button>
                    </div>
                    <div className="map-coordinate">
                      WORLD VIEW <span>20° N / 78° E</span>
                    </div>
                    <div className="map-legend">
                      <span>
                        <i className="gold-bg" /> Your selection
                      </span>
                      <span>
                        <i className="blue-bg" /> Participating nation
                      </span>
                    </div>
                  </div>
                  <div className="map-bottom">
                    <span>
                      <span className="status-dot" />{" "}
                      {w.status === "Running"
                        ? `Next settlement in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`
                        : "World paused · decisions can be prepared"}
                    </span>
                    <button onClick={() => setModal({ type: "session" })}>
                      <Users size={14} /> Room {data.room}
                    </button>
                  </div>
                </section>
                <aside className="intel-column">
                  <section className="panel nation-panel">
                    <div className="panel-top">
                      <span className="eyebrow">COUNTRY INTELLIGENCE</span>
                      <span className="tag">
                        {data.humans.includes(selected)
                          ? "Cabinet"
                          : "Autonomous"}
                      </span>
                    </div>
                    <div className="nation-title">
                      <span>{meta(selected).flag}</span>
                      <div>
                        <h2>{meta(selected).name}</h2>
                        <p>{meta(selected).capital}</p>
                      </div>
                    </div>
                    <MiniBaseline country={selected} />
                    <div className="stat-pair">
                      <span>
                        Citizen welfare
                        <strong>
                          {n(focus.welfare)}
                          <small>/100</small>
                        </strong>
                      </span>
                      <span>
                        Public trust
                        <strong>
                          {n(focus.trust)}
                          <small>/100</small>
                        </strong>
                      </span>
                    </div>
                    <div className="relation">
                      <Handshake size={16} />
                      {selected === data.country
                        ? "Your national command"
                        : "Diplomatic channels open"}
                    </div>
                    <button
                      className="primary full"
                      onClick={() =>
                        selected === data.country
                          ? setTab("country")
                          : openTrade()
                      }
                    >
                      {selected === data.country
                        ? "Open national overview"
                        : "Open diplomatic channel"}
                    </button>
                  </section>
                  <section className="panel priority-panel">
                    <div className="panel-top">
                      <span className="eyebrow">ON YOUR RADAR</span>
                      <ShieldAlert size={17} />
                    </div>
                    {activeCrises.slice(0, 2).map((cr: any) => (
                      <button
                        className="radar-item"
                        key={cr.id}
                        onClick={() => setTab("crisis")}
                      >
                        <span className="alert-line" />
                        <div>
                          <small>
                            {cr.severity.toUpperCase()} ·{" "}
                            {meta(cr.country).name}
                          </small>
                          <h3>{cr.title}</h3>
                          <p>
                            {cr.response
                              ? "Response commissioned"
                              : `Impact begins at tick ${cr.start}`}
                          </p>
                        </div>
                        <ChevronRight size={16} />
                      </button>
                    ))}
                    {!activeCrises.length && (
                      <p className="muted">No active crisis alerts.</p>
                    )}
                    <button
                      className="text-button"
                      onClick={() => setTab("crisis")}
                    >
                      View crisis centre <ChevronRight size={14} />
                    </button>
                  </section>
                </aside>
              </div>
              <CabinetBriefing world={w} country={data.country} onNavigate={setTab}/>
              <Suspense fallback={<p role="status">Loading this panel…</p>}><Intelligence country={data.admin?selected:data.country}/></Suspense>
              <div className="simulation-label">
                <span>YOUR CABINET PERFORMANCE</span>
                <small>
                  Simulation scores · not published national statistics
                </small>
              </div>
              <div className="metrics">
                {scores.map(([label, val, color]) => (
                  <button
                    key={label as string}
                    className="metric"
                    onClick={() => setTab("records")}
                  >
                    <span>{label}</span>
                    <div>
                      <strong>{n(val)}</strong>
                      <small>/ 100</small>
                      <span className={"metric-trend " + color}>
                        {Number(val) >= 60 ? "Stable" : "Needs attention"}
                      </span>
                    </div>
                    <div className="metric-track">
                      <i
                        className={color as string}
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
              <div className="bottom-grid">
                <section className="panel">
                  <div className="section-title">
                    <h2>National reserves</h2>
                    <button onClick={() => setTab("economy")}>
                      Manage economy <ChevronRight size={14} />
                    </button>
                  </div>
                  <div className="reserves">
                    {[
                      ["Treasury", c.treasury, "BU", Coins],
                      ["Food", c.food, "RU", Leaf],
                      ["Medicine", c.medicine, "RU", HeartPulse],
                      ["Fuel", c.fuel, "RU", Flame],
                    ].map(([label, val, unit, Icon]: any) => (
                      <div key={label}>
                        <Icon size={20} />
                        <span>
                          {label}
                          <strong>
                            {n(val)} <small>{unit}</small>
                          </strong>
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="panel">
                  <div className="section-title">
                    <h2>Diplomatic desk</h2>
                    <button onClick={() => setTab("diplomacy")}>
                      View all <ChevronRight size={14} />
                    </button>
                  </div>
                  <div className="desk-item">
                    <div className="avatar-icon">
                      <Handshake size={20} />
                    </div>
                    <div>
                      <h3>
                        {incoming.length
                          ? `${incoming.length} proposal awaiting your cabinet`
                          : "Your next alliance starts here."}
                      </h3>
                      <p>
                        {incoming.length
                          ? "Review terms before accepting."
                          : "Open talks, secure supplies, build common ground."}
                      </p>
                    </div>
                    <button
                      className="small-button"
                      onClick={() => openTrade("JP")}
                    >
                      New proposal
                    </button>
                  </div>
                </section>
              </div>
            </>
          )}
          {tab === "country" && (
            <>
              <Suspense fallback={<p role="status">Loading this panel…</p>}><Intelligence country={data.country}/></Suspense><DataPanel country={data.country} />
              {heading(
                "NATIONAL AFFAIRS",
                `${m.name}, at a glance.`,
                "The numbers are national. Their consequences are local.",
              )}
              <div className="national-hero">
                <span className="huge-flag">{m.flag}</span>
                <div>
                  <p className="eyebrow">{m.full}</p>
                  <h2>A cabinet for {m.name}.</h2>
                  <p>
                    Capital: {m.capital} · Three administrative regions ·
                    Fictional scenario data
                  </p>
                </div>
                <div className="national-score">
                  <strong>{n(total(c))}</strong>
                  <span>Governance score</span>
                </div>
              </div>
              <div className="cards three">
                {c.regions.map((r: any, i: number) => (
                  <section className="panel region" key={r.name}>
                    <span className="region-index">REGION {i + 1}</span>
                    <h2>{r.name}</h2>
                    <p>{r.population}% of national population</p>
                    <div className="large-number">
                      {n(r.welfare)}
                      <small> welfare</small>
                    </div>
                    <div className="meter">
                      <i style={{ width: r.welfare + "%" }} />
                    </div>
                    <div className="detail-row">
                      <span>Essential food supplied</span>
                      <strong>{r.food}%</strong>
                    </div>
                    <p className="citizen-quote">
                      “
                      {r.food < 100
                        ? "Our community needs reliable food deliveries."
                        : r.welfare < 65
                          ? "Services need attention. We are looking to the cabinet for a response."
                          : "Supplies are reaching our community. Keep essential services funded."}
                      ”
                    </p>
                    <button
                      className="secondary full"
                      onClick={() => setTab("crisis")}
                    >
                      Review regional needs
                    </button>
                  </section>
                ))}
              </div>
              <section className="panel">
                <h2>Cabinet portfolios</h2>
                <div className="portfolio-grid">
                  {[
                    "Head of State",
                    "Finance Minister",
                    "Foreign Affairs Minister",
                    "Science & Policy Advisor",
                    "Media Representative",
                  ].map((p, i) => (
                    <button
                      key={p}
                      onClick={() =>
                        setTab(
                          [
                            "records",
                            "economy",
                            "diplomacy",
                            "development",
                            "news",
                          ][i],
                        )
                      }
                    >
                      <div className="avatar-icon">
                        {["HS", "FM", "FA", "SP", "MR"][i]}
                      </div>
                      <h3>{p}</h3>
                      <p>
                        {
                          [
                            "Coordinate strategy and speak for your country.",
                            "Keep spending and obligations sustainable.",
                            "Negotiate and honour international agreements.",
                            "Build capacity and prepare for crises.",
                            "Publish statements and host national addresses.",
                          ][i]
                        }
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
          {tab === "economy" && (
            <>
              <CashFlow world={data.state} country={data.country}/>
              <BaselineStrip country={data.country} />
              {heading(
                "FINANCE & RESOURCES",
                "Every decision has a cost.",
                "Plan operating budgets, manage reserves and protect your fiscal position.",
                <button
                  className="secondary"
                  onClick={() => setModal({ type: "loan" })}
                >
                  <Coins size={16} /> Emergency credit
                </button>,
              )}
              <div className="metrics">
                {[
                  ["Available treasury", c.treasury, "BU"],
                  [
                    "Outstanding debt",
                    c.loans.reduce(
                      (s: number, l: any) => s + l.principal + l.arrears,
                      0,
                    ),
                    "BU",
                  ],
                  ["Tax setting", c.tax, "%"],
                  [
                    "Planned services",
                    budget.reduce((a, b) => a + b, 0),
                    "BU / tick",
                  ],
                ].map(([l, v, u]) => (
                  <div className="metric" key={l}>
                    <span>{l}</span>
                    <div>
                      <strong>{n(v)}</strong>
                      <small>{u}</small>
                    </div>
                  </div>
                ))}
              </div>
              <div className="cards two">
                <section className="panel">
                  <div className="section-title">
                    <h2>Operating budget</h2>
                    <span className="tag">Next settlement</span>
                  </div>
                  {[
                    "Health services",
                    "Education & employment",
                    "Emergency readiness",
                    "Infrastructure",
                  ].map((label, i) => (
                    <div className="budget-row" key={label}>
                      <div>
                        <label htmlFor={"budget" + i}>{label}</label>
                        <strong>{budget[i]} BU</strong>
                      </div>
                      <input
                        id={"budget" + i}
                        type="range"
                        min="0"
                        max="30"
                        value={budget[i]}
                        onChange={(e) =>
                          setBudget(
                            budget.map((x, j) =>
                              j === i ? +e.target.value : x,
                            ),
                          )
                        }
                      />
                      <small>
                        Full service requirement: {[12, 10, 12, 8][i]} BU / tick
                      </small>
                    </div>
                  ))}
                  <button
                    className="primary full"
                    disabled={busy}
                    onClick={() => act({ type: "budget", values: budget })}
                  >
                    Save budget for next tick
                  </button>
                  <p className="footnote">
                    Paid in the displayed order after debt. Underfunded services
                    lose effectiveness.
                  </p>
                </section>
                <section className="panel">
                  <h2>Tax policy</h2>
                  <p className="muted">
                    Changes take effect at settlement and lock for three ticks.
                  </p>
                  <div className="tax-options">
                    {[15, 20, 25].map((v, i) => (
                      <button
                        key={v}
                        className={c.tax === v ? "tax selected" : "tax"}
                        disabled={busy}
                        onClick={() => setModal({ type: "tax", value: v })}
                      >
                        <strong>{v}%</strong>
                        <span>{["Low", "Standard", "High"][i]}</span>
                        <small>
                          {
                            [
                              "Lower revenue",
                              "Balanced policy",
                              "Employment & trust cost",
                            ][i]
                          }
                        </small>
                      </button>
                    ))}
                  </div>
                  <h2 className="mt">Strategic stockpiles</h2>
                  {[
                    ["food", c.food, 20],
                    ["medicine", c.medicine, 6],
                    ["fuel", c.fuel, 8],
                    ["materials", c.materials, 0],
                  ].map(([name, v, need]: any) => (
                    <div className="stock-row" key={name}>
                      <span className="capitalize">{name}</span>
                      <strong>{n(v)} RU</strong>
                      <span>
                        {need
                          ? `${n(v / need)} ticks of gross need`
                          : "Construction supply"}
                      </span>
                      <button
                        className="small-button"
                        aria-label={`Import ${name}`}
                        onClick={() => openTrade("JP",name)}
                      >
                        Import
                      </button>
                    </div>
                  ))}
                </section>
              </div>
              {c.loans.length > 0 && (
                <section className="panel">
                  <h2>Debt schedule</h2>
                  {c.loans.map((l: any) => (
                    <div className="list-row" key={l.id}>
                      <span>Emergency facility</span>
                      <strong>{n(l.principal)} BU</strong>
                      <span>1% simple interest / tick</span>
                      <span>Due tick {l.due}</span>
                      <span>Arrears {n(l.arrears)}</span>
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
          {tab === "development" && (
            <>
              {heading(
                "NATIONAL DEVELOPMENT",
                "Build a more resilient tomorrow.",
                "Fund long-term capacity. Every project needs time, materials and upkeep.",
              )}
              <div className="section-title">
                <div className="filter-tabs">
                  {[
                    "All",
                    "Infrastructure",
                    "Health",
                    "Energy",
                    "Food",
                    "Research",
                  ].map((t) => (
                    <button
                      className={filter === t ? "active" : ""}
                      onClick={() => setFilter(t)}
                      key={t}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <span className="muted">
                  {
                    c.projects.filter((p: any) =>
                      ["Scheduled", "In progress", "Paused"].includes(p.status),
                    ).length
                  }{" "}
                  / 2 construction slots
                </span>
              </div>
              <div className="cards three">
                {catalogue
                  .filter((p) => filter === "All" || p.category === filter)
                  .map((p, i) => {
                    const built = c.projects.find(
                      (x: any) => x.id === p.id && x.status !== "Cancelled",
                    );
                    const locked =
                      p.prereq &&
                      !c.projects.some(
                        (x: any) =>
                          x.id === p.prereq && x.status === "Completed",
                      );
                    return (
                      <section
                        className={
                          "panel project-card " + (locked ? "locked" : "")
                        }
                        key={p.id}
                      >
                        <div className="project-art">
                          <div className="orbit" />
                          {[
                            Building2,
                            HeartPulse,
                            Flame,
                            Leaf,
                            Activity,
                            ShieldAlert,
                          ].map(
                            (Icon, j) =>
                              j === catalogue.indexOf(p) && (
                                <Icon key={j} size={50} strokeWidth={1} />
                              ),
                          )}
                        </div>
                        <div className="panel-top">
                          <span className="eyebrow">{p.category}</span>
                          {built && tag(built.status)}
                        </div>
                        <h2>{p.name}</h2>
                        <p>{p.description}</p>
                        <div className="project-costs">
                          <span>
                            <Coins size={14} />
                            {p.cost} BU
                          </span>
                          <span>
                            <Boxes size={14} />
                            {p.materials} RU
                          </span>
                          <span>
                            <Clock size={14} />
                            {p.duration} ticks
                          </span>
                        </div>
                        {built ? (
                          <>
                            <div className="meter">
                              <i
                                style={{
                                  width:
                                    Math.min(
                                      100,
                                      (built.work / p.duration) * 100,
                                    ) + "%",
                                }}
                              />
                            </div>
                            <p className="footnote">
                              {built.work} / {p.duration} funded intervals ·{" "}
                              {p.upkeep} BU upkeep
                            </p>
                            {built.status !== "Completed" && (
                              <button
                                className="secondary full"
                                onClick={() =>
                                  setModal({
                                    type: "cancel",
                                    project: p.id,
                                    status: built.status,
                                  })
                                }
                              >
                                Cancel project
                              </button>
                            )}
                          </>
                        ) : (
                          <button
                            className="secondary full"
                            disabled={!!locked}
                            onClick={() =>
                              setModal({ type: "project", project: p.id })
                            }
                          >
                            {locked
                              ? "Requires national research"
                              : "Review investment"}
                          </button>
                        )}
                      </section>
                    );
                  })}
              </div>
            </>
          )}
          {tab === "diplomacy" && (
            <>
              {heading(
                "FOREIGN AFFAIRS",
                "No country governs alone.",
                "Negotiate supplies, make peace and keep your commitments.",
                <button className="primary" onClick={() => openTrade("JP")}>
                  <Plus size={16} /> New proposal
                </button>,
              )}
              <div className="cards two">
                <section className="panel">
                  <div className="section-title">
                    <h2>Diplomatic channels</h2>
                    <div className="search-box">
                      <Search size={15} />
                      <input
                        aria-label="Search countries"
                        placeholder="Find a country"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>
                  {countries
                    .filter(
                      (x) =>
                        x.id !== data.country &&
                        x.name.toLowerCase().includes(search.toLowerCase()),
                    )
                    .map((x) => (
                      <div className="country-row" key={x.id}>
                        <span className="flag">{x.flag}</span>
                        <div>
                          <h3>{x.name}</h3>
                          <small>
                            {data.humans.includes(x.id)
                              ? "Human cabinet"
                              : "Autonomous cabinet"}
                          </small>
                        </div>
                        <button
                          className="small-button"
                          onClick={() =>
                            setModal({ type: "message", to: x.id })
                          }
                        >
                          Message
                        </button>
                        <button
                          className="small-button"
                          onClick={() => openTrade(x.id)}
                        >
                          Propose
                        </button>
                      </div>
                    ))}
                </section>
                <section className="panel">
                  <h2>Treaty register</h2>
                  {!w.treaties.length && (
                    <div className="empty">
                      <Handshake size={36} />
                      <h3>Start with common ground.</h3>
                      <p>
                        Send a supply proposal or a peace agreement. Accepted
                        supplies travel over two ticks.
                      </p>
                      <button
                        className="secondary"
                        onClick={() => openTrade("JP")}
                      >
                        Open negotiations
                      </button>
                    </div>
                  )}
                  {w.treaties.map((t: any) => (
                    <div className="treaty" key={t.id}>
                      <div className="panel-top">
                        <h3>
                          {meta(t.from).flag} {meta(t.from).name} ·{" "}
                          {meta(t.to).name}
                        </h3>
                        {tag(t.status)}
                      </div>
                      <p>
                        {t.resource === "peace"
                          ? "Peace & non-aggression agreement"
                          : `${t.quantity} ${t.resource} RU · ${n(t.quantity * t.price)} BU · buyer: ${meta(t.from).name}`}
                      </p>
                      <small>
                        {t.status === "Proposed"
                          ? `Offer expires: ${gameDate(w,t.expires)}`
                          : `Delivery due: ${gameDate(w,t.due)}`}
                      </small>
                      {t.to === data.country && t.status === "Proposed" && (
                        <div className="button-row">
                          <button
                            className="primary"
                            disabled={busy}
                            onClick={() =>
                              act({ type: "accept", treaty: t.id })
                            }
                          >
                            Accept terms
                          </button>
                          <button
                            className="secondary"
                            disabled={busy}
                            onClick={() =>
                              act({ type: "reject", treaty: t.id })
                            }
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </section>
              </div>
              <section className="panel">
                <h2>Private correspondence</h2>
                {w.messages.length ? (
                  w.messages.map((x: any) => (
                    <div className="message" key={x.id}>
                      <small>
                        {meta(x.from).name} to {meta(x.to).name} · Tick {x.tick}
                      </small>
                      <p>{x.text}</p>
                    </div>
                  ))
                ) : (
                  <p className="muted">
                    Your diplomatic conversations will appear here. Bot cabinets
                    respond to structured proposals at settlement.
                  </p>
                )}
              </section>
            </>
          )}
          {tab === "crisis" && (
            <>
              {heading(
                "NATIONAL SECURITY & RESILIENCE",
                "Stay ahead of the next crisis.",
                "Read the warning. Weigh the response. Protect your people.",
                <button
                  className="secondary"
                  onClick={() => setModal({ type: "directive" })}
                >
                  <FileText size={16} /> Submit directive
                </button>,
              )}
              {w.worldClock&&<Suspense fallback={<p>Loading operations…</p>}><WorldOperations world={w} country={data.country} admin={data.admin} busy={busy} onAction={act}/></Suspense>}
              <details open={!w.worldClock}><summary>Regional response desk and earlier scenarios</summary>
              <MutualAid world={w} country={data.country} busy={busy} onAction={act}/>
              <Suspense fallback={<p role="status">Loading this panel…</p>}><RegionalCommand manager={data.admin} focus={regionalFocus} world={w} country={data.country} busy={busy} onAction={act} onLocate={cr=>{setRegionalFocus({...cr});setSelected(cr.country);setAtlasMode(true);setTab("world")}}/></Suspense>
              <div className="cards two">
                {w.crises.map((cr: any) => (
                  <section className="panel crisis-card" key={cr.id}>
                    <div className="crisis-art">
                      <ShieldAlert size={48} strokeWidth={1} />
                      <span>WEATHER ADVISORY</span>
                    </div>
                    <div className="panel-top">
                      {tag(cr.severity)}
                      <small>
                        {meta(cr.country).flag} {meta(cr.country).name}
                      </small>
                    </div>
                    <h2>{cr.title}</h2>
                    <p>{cr.description}</p>
                    <div className="timeline">
                      <span className={w.tick >= cr.start ? "done" : ""}>
                        Warning received
                      </span>
                      <span className={w.tick >= cr.start ? "done" : ""}>
                        Impact · tick {cr.start}
                      </span>
                      <span className={cr.resolved ? "done" : ""}>
                        Recovery · tick {cr.end}
                      </span>
                    </div>
                    {cr.country === data.country && !cr.resolved && (
                      <button
                        className="primary full"
                        disabled={cr.response || busy}
                        onClick={() =>
                          setModal({ type: "respond", crisis: cr.id })
                        }
                      >
                        {cr.response
                          ? "Response commissioned"
                          : "Commission emergency response"}
                      </button>
                    )}
                  </section>
                ))}
                <section className="panel">
                  <p className="eyebrow">PREPAREDNESS BRIEF</p>
                  <h2>Resilience starts before impact.</h2>
                  <p className="muted">
                    Your reserves and operating budgets determine how well your
                    cabinet can absorb a shock.
                  </p>
                  {[
                    ["Maintain food coverage", c.food >= 40],
                    ["Maintain medicine coverage", c.medicine >= 12],
                    ["Maintain fuel coverage", c.fuel >= 20],
                    ["Fund emergency readiness", c.budget[2] >= 12],
                  ].map(([l, ok]) => (
                    <div className="readiness-row" key={String(l)}>
                      {ok ? (
                        <CheckCircle2 size={19} className="mint" />
                      ) : (
                        <ShieldAlert size={19} className="gold" />
                      )}
                      <span>{l}</span>
                      {tag(ok ? "Ready" : "Attention")}
                    </div>
                  ))}
                  <button
                    className="secondary full"
                    onClick={() => setTab("economy")}
                  >
                    Review national resources
                  </button>
                </section>
              </div>
              <section className="panel">
                <h2>Custom directives</h2>
                <p className="muted">
                  Creative proposals go to the organiser for discussion. A
                  review does not automatically grant funds or change the
                  simulation.
                </p>
                {w.directives.length ? (
                  w.directives.map((d: any) => (
                    <div className="treaty" key={d.id}>
                      <div className="panel-top">
                        <h3>{d.title}</h3>
                        {tag(d.status)}
                      </div>
                      <p>{d.body}</p>
                      {d.note && <blockquote>{d.note}</blockquote>}
                    </div>
                  ))
                ) : (
                  <p>No directives submitted yet.</p>
                )}
              </section>
              </details>
            </>
          )}
          {tab === "news" && (
            <>
              {heading(
                "NATIONAL & INTERNATIONAL MEDIA",
                "The world is listening.",
                "Follow national channels, publish your position and address other cabinets.",
                <div className="button-row">
                  <button
                    className="secondary"
                    onClick={() => setModal({ type: "statement" })}
                  >
                    <FileText size={16} /> Publish statement
                  </button>
                  <button
                    className="primary"
                    onClick={() => setModal({ type: "broadcast" })}
                  >
                    <Video size={16} /> Go Live
                  </button>
                </div>,
              )}
              {watching && (
                <section className="panel video-panel">
                  <div className="panel-top">
                    <h2>{meta(watching).name} · Live address</h2>
                    <button
                      className="icon-button"
                      onClick={() => {
                        setWatching(null);
                        watchingRef.current = null;
                        setRemote(null);
                        Object.values(peers.current).forEach((p) => p.close());
                      }}
                      aria-label="Close live player"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  <video autoPlay playsInline controls ref={remoteVideo} />
                  {!remote && <p>Connecting to the cabinet’s camera…</p>}
                  {mediaError && <p className="error-text">{mediaError}</p>}
                </section>
              )}
              <div className="news-layout">
                <section>
                  <div className="featured-news">
                    <div className="news-globe">
                      <Globe2 size={150} strokeWidth={0.5} />
                    </div>
                    <span className="tag gold">WORLDWIRE · LATEST</span>
                    <h2>{w.news[0]?.title}</h2>
                    <p>{w.news[0]?.body}</p>
                    <small>
                      Tick {w.news[0]?.tick} · {meta(w.news[0]?.country).name}
                    </small>
                  </div>
                  <div className="filter-tabs">
                    {["All", "Crisis", "Diplomacy", "Statement", "Trade"].map(
                      (f) => (
                        <button
                          key={f}
                          className={filter === f ? "active" : ""}
                          onClick={() => setFilter(f)}
                        >
                          {f}
                        </button>
                      ),
                    )}
                  </div>
                  {w.news
                    .filter((x: any) => filter === "All" || x.kind === filter)
                    .map((x: any) => (
                      <article className="news-item" key={x.id}>
                        <span className="news-source">
                          {meta(x.country).flag}
                        </span>
                        <div>
                          <small>
                            {meta(x.country).name.toUpperCase()}{" "}
                            <span>
                              · TICK {x.tick} · {x.kind}
                            </span>
                          </small>
                          <h3>{x.title}</h3>
                          <p>{x.body}</p>
                        </div>
                      </article>
                    ))}
                </section>
                <aside className="panel channels">
                  <h2>National channels</h2>
                  <p className="muted">
                    Listen when you choose. Addresses never interrupt your
                    cabinet.
                  </p>
                  {countries.map((x) => (
                    <button
                      className="channel"
                      key={x.id}
                      onClick={() => {
                        const b = live.find((b: any) => b.country === x.id);
                        if (b && x.id !== data.country) {
                          setWatching(x.id);
                          watchingRef.current = x.id;
                          signal(x.id, { watch: true });
                        } else setModal({ type: "channel", country: x.id });
                      }}
                    >
                      <span>{x.flag}</span>
                      <div>
                        <h3>{x.name}</h3>
                        <small>
                          {live.some((b: any) => b.country === x.id)
                            ? "Live presidential address"
                            : `${w.news.filter((n: any) => n.country === x.id).length} published updates`}
                        </small>
                      </div>
                      {live.some((b: any) => b.country === x.id) ? (
                        <span className="tag red">LIVE</span>
                      ) : (
                        <ChevronRight size={16} />
                      )}
                    </button>
                  ))}
                </aside>
              </div>
            </>
          )}
          {tab === "council" && (
            <>
              {heading(
                "INTERNATIONAL COOPERATION",
                "A shared world. A shared responsibility.",
                "Coordinate common goals and make your voice count.",
                <button
                  className="primary"
                  onClick={() => setModal({ type: "motion" })}
                >
                  <Plus size={16} /> Propose a motion
                </button>,
              )}
              <div className="cards two">
                <section className="panel goal-card">
                  <Globe2 size={40} strokeWidth={1} />
                  <p className="eyebrow">SHARED HUMANITARIAN GOAL</p>
                  <h2>Global relief reserve</h2>
                  <p>
                    Help build a finite reserve of 40 food RU for the
                    international relief programme. Contributions count once.
                  </p>
                  <div className="large-number">
                    {w.goals[0].delivered}
                    <small> / 40 RU</small>
                  </div>
                  <div className="meter">
                    <i
                      style={{ width: (w.goals[0].delivered / 40) * 100 + "%" }}
                    />
                  </div>
                  <button
                    className="primary"
                    disabled={w.goals[0].delivered >= 40}
                    onClick={() => setModal({ type: "aid" })}
                  >
                    Contribute supplies
                  </button>
                </section>
                <section className="panel">
                  <h2>Council chamber</h2>
                  <p className="muted">
                    10 nations · 7 votes for quorum · more Yes than No to pass.
                    Motions express council positions; they do not create
                    resources.
                  </p>
                  {w.votes.length ? (
                    w.votes.map((v: any) => (
                      <div className="treaty" key={v.id}>
                        <div className="panel-top">
                          <h3>{v.title}</h3>
                          {tag(v.status)}
                        </div>
                        <p>{v.body}</p>
                        <small>
                          Closes {gameDate(w,v.end)} · {Object.keys(v.votes).length}/{Object.keys(w.countries).length}
                          votes
                        </small>
                        {v.status === "Open" && (
                          <div className="button-row">
                            {["Yes", "No", "Abstain"].map((x) => (
                              <button
                                className={
                                  v.votes[data.country] === x
                                    ? "primary"
                                    : "secondary"
                                }
                                key={x}
                                disabled={busy}
                                onClick={() =>
                                  act({ type: "vote", motion: v.id, choice: x })
                                }
                              >
                                {x}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="empty">
                      <Users size={35} />
                      <h3>The floor is open.</h3>
                      <p>Submit the first motion for this session.</p>
                    </div>
                  )}
                </section>
              </div>
            </>
          )}
          {tab === "records" && (
            <>
              {heading(
                "ACCOUNTABILITY & OUTCOMES",
                "Your decisions leave a record.",
                "Trace your cabinet’s progress, review receipts and inspect the pilot score.",
                <button
                  className="secondary"
                  onClick={() => {
                    const blob = new Blob(
                      [
                        JSON.stringify(
                          {
                            country: data.country,
                            tick: w.tick,
                            history: w.history.map((h: any) => ({
                              ...h,
                              countries: {
                                [data.country]: h.countries[data.country],
                              },
                            })),
                            receipts: w.receipts.filter(
                              (r: any) => r.country === data.country,
                            ),
                          },
                          null,
                          2,
                        ),
                      ],
                      { type: "application/json" },
                    );
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = "crisis-command-national-record.json";
                    a.click();
                    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
                  }}
                >
                  <Download size={16} /> Export national record
                </button>,
              )}
              <div className="cards two">
                <section className="panel">
                  <div className="panel-top">
                    <h2>Governance score</h2>
                    <span className="tag">Pilot model</span>
                  </div>
                  <div className="score-total">
                    {n(total(c))}
                    <small>/100</small>
                  </div>
                  {scores.map(([l, v, color], i) => (
                    <div className="score-row" key={String(l)}>
                      <div>
                        <span>{l}</span>
                        <strong>
                          {n(v)} <small>× {[30, 25, 25, 20][i]}%</small>
                        </strong>
                      </div>
                      <div className="meter">
                        <i
                          className={String(color)}
                          style={{ width: v + "%" }}
                        />
                      </div>
                    </div>
                  ))}
                  <p className="footnote">
                    This playable pilot uses simplified scoring. Competition
                    scoring, crisis benchmarks and country calibration still
                    require implementation and playtesting.
                  </p>
                </section>
                <section className="panel">
                  <h2>Country trajectory</h2>
                  <p className="muted">
                    Governance score after each committed tick.
                  </p>
                  <div className="chart">
                    {c.scoreHistory.length ? (
                      <svg viewBox="0 0 500 200">
                        <defs>
                          <linearGradient
                            id="chartFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop stopColor="#dcc18c" stopOpacity=".25" />
                            <stop
                              offset="1"
                              stopColor="#dcc18c"
                              stopOpacity="0"
                            />
                          </linearGradient>
                        </defs>
                        {[0, 25, 50, 75, 100].map((x) => (
                          <g key={x}>
                            <line
                              x1="30"
                              x2="490"
                              y1={190 - x * 1.7}
                              y2={190 - x * 1.7}
                              stroke="#263746"
                            />
                            <text
                              x="0"
                              y={195 - x * 1.7}
                              fill="#8496a5"
                              fontSize="11"
                            >
                              {x}
                            </text>
                          </g>
                        ))}
                        <path
                          d={`M30,190 L${c.scoreHistory.map((v: number, i: number) => `${30 + (i * 460) / Math.max(1, c.scoreHistory.length - 1)},${190 - v * 1.7}`).join(" L")} L490,190 Z`}
                          fill="url(#chartFill)"
                        />
                        <polyline
                          points={c.scoreHistory
                            .map(
                              (v: number, i: number) =>
                                `${30 + (i * 460) / Math.max(1, c.scoreHistory.length - 1)},${190 - v * 1.7}`,
                            )
                            .join(" ")}
                          fill="none"
                          stroke="#e2c48c"
                          strokeWidth="3"
                        />
                      </svg>
                    ) : (
                      <div className="empty">
                        <Activity size={32} />
                        <p>
                          Advance the first tick to begin your national record.
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="history-list">
                    {w.history
                      .slice(-6)
                      .reverse()
                      .map((h: any) => (
                        <div className="detail-row" key={h.tick}>
                          <span>Tick {h.tick}</span>
                          <span>
                            Welfare {n(h.countries[data.country]?.welfare)}
                          </span>
                          <strong>{n(h.countries[data.country]?.score)}</strong>
                        </div>
                      ))}
                  </div>
                </section>
              </div>
              <section className="panel">
                <h2>Decision receipts</h2>
                {w.receipts
                  .filter((r: any) => r.country === data.country)
                  .slice(-15)
                  .reverse()
                  .map((r: any) => (
                    <div className="receipt" key={r.id}>
                      <CheckCircle2 size={17} className="mint" />
                      <span className="capitalize">{r.type}</span>
                      <small>Tick {r.tick}</small>
                      <code>{r.id.slice(0, 8)}</code>
                      <span className="tag mint">Committed</span>
                    </div>
                  ))}
                {!w.receipts.length && (
                  <p className="muted">
                    Every accepted decision receives a unique receipt.
                  </p>
                )}
              </section>
            </>
          )}
          {tab === "admin" && data.admin && (
            <>
              {heading(
                "ORGANISER CONTROL",
                "Keep the world moving.",
                "Control the test session, review directives and monitor cabinets.",
              )}
              <div className="cards three">
                <section className="panel">
                  <p className="eyebrow">SIMULATION CLOCK</p>
                  <h2>{w.worldClock?`Simulation hour ${w.tick}`:`Round ${w.tick} of 24`}</h2><WorldTime world={w}/>
                  <p>
                    {w.worldClock?'The shared clock runs on the server. Pause for breaks. Manual advancement processes the entire world.':'Legacy mode: automatic rounds require the organiser page. Enable the shared world clock below.'}
                  </p>
                  <div className="button-row">
                    <button
                      className="primary"
                      disabled={busy || w.status === "Closed"}
                      onClick={() => act({ type: "tick" }, false)}
                    >
                      Advance one simulation hour
                    </button>
                    <button
                      className="secondary"
                      disabled={busy || w.status === "Closed"}
                      onClick={() => act({ type: "clock" }, false)}
                    >
                      {w.status === "Running" ? "Pause" : "Run"}
                    </button>
                  </div>
                </section>
                <section className="panel">
                  <p className="eyebrow">CABINET ACCESS</p>
                  <h2>Room {data.room}</h2>
                  <p>
                    {data.humans.length} human cabinet ·{" "}
                    {Math.max(0,Object.keys(w.countries).length - data.humans.length)} autonomous cabinets. Assign verified delegates to the five cabinet seats in Teams below.
                  </p>
                  <button
                    className="secondary"
                    onClick={() => setModal({ type: "session" })}
                  >
                    <Users size={16} /> Session information
                  </button>
                </section>
                <section className="panel">
                  <p className="eyebrow">BUILD STATUS</p>
                  <h2>Playable pilot</h2>
                  <p>
                    Economy, projects, trade, bots, news and council are
                    connected to persisted state. Full competition rules and
                    managed broadcast infrastructure are still in development.
                  </p>
                  <button
                    className="text-button"
                    onClick={() => setModal({ type: "guide" })}
                  >
                    Read pilot boundaries
                  </button>
                </section>
              </div>
              <Suspense fallback={<p role="status">Loading teams…</p>}><TeamManager/></Suspense>
              <Suspense fallback={<p role="status">Loading this panel…</p>}><AdminConsole world={w} humans={data.humans} busy={busy} onAction={act}/></Suspense>
              <Suspense fallback={<p role="status">Loading world operations…</p>}><WorldOperations world={w} country={data.country} admin={data.admin} busy={busy} onAction={act}/></Suspense>
              <details><summary>Legacy regional scenario editor</summary><Suspense fallback={<p role="status">Loading this panel…</p>}><ScenarioEditor room={data.room} world={w} busy={busy} onAction={act}/></Suspense></details>
              <section className="panel">
                <h2>Directive review queue</h2>
                {w.directives
                  .filter((d: any) => d.status === "Pending")
                  .map((d: any) => (
                    <div className="treaty" key={d.id}>
                      <h3>
                        {meta(d.country).name}: {d.title}
                      </h3>
                      <p>{d.body}</p>
                      <button
                        className="secondary"
                        onClick={() =>
                          setModal({ type: "review", directive: d.id })
                        }
                      >
                        Review directive
                      </button>
                    </div>
                  ))}
                {!w.directives.some((d: any) => d.status === "Pending") && (
                  <p className="muted">No pending directives.</p>
                )}
              </section>
              <section className="panel">
                <h2>World monitor</h2>
                {countries.map((x) => (
                  <div className="list-row" key={x.id}>
                    <span>
                      {x.flag} {x.name}
                    </span>
                    <span>{data.humans.includes(x.id) ? "Human" : "Bot"}</span>
                    <span>Welfare {n(w.countries[x.id].welfare)}</span>
                    <span>Treasury {n(w.countries[x.id].treasury)} BU</span>
                    <span>Food {n(w.countries[x.id].food)} RU</span>
                  </div>
                ))}
              </section>
            </>
          )}
          <footer className="game-footer">
            <span>
              ÉLAN SUMMIT <b>·</b> CRISIS COMMAND
            </span>
            <span>
              Sourced national data · Simulated outcomes <b>·</b> State v
              {w.version}
            </span>
          </footer>
          {tab!=='practice'&&!modal&&<MiraHelp tab={tab} seat={data.access?.seat} manager={!!data.admin} training={!!training} onOpenChange={training?.onHelp} scope={()=>document.querySelector(training?'.training-stage':'main')} onNavigate={next=>{if(training)return next===tab;setTab(next);return true}} onPractice={training?undefined:()=>{setTab('practice');setTourSuggested(false)}}/>}
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {toast}
          <button onClick={() => setToast("")} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}
      {tourOpen&&<Suspense fallback={<p role="status">Opening guide…</p>}><GuidedTour room={data.room} role={`${data.country}:${data.access?.seat||'admin'}`} onNavigate={setTab} onClose={()=>{setTourOpen(false);setTourSuggested(false)}}/></Suspense>}
      {pendingReview&&<Suspense fallback={<p role="status">Preparing commitment review…</p>}><SpendingReview world={w} country={data.country} admin={!!data.admin} action={pendingReview.a} stale={pendingReview.version!==w.version} onConfirm={confirmReview} onCancel={cancelReview} busy={busy}/></Suspense>}
      {modal && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              if (
                modal.type === "broadcast" &&
                !live.some((b: any) => b.country === data.country)
              )
                stopCamera();
              setModal(null);
            }
          }}
        >
          <section
            className={"modal " + (modal.type === "broadcast" ? "wide" : "")}
            role="dialog"
            aria-modal="true"
            aria-label={modal.type}
          >
            <button
              className="modal-close"
              aria-label="Close dialog"
              onClick={() => {
                if (
                  modal.type === "broadcast" &&
                  !live.some((b: any) => b.country === data.country)
                )
                  stopCamera();
                setModal(null);
              }}
            >
              <X size={20} />
            </button>
            <p className="eyebrow">
              {m.flag} {m.name} · CABINET DECISION
            </p>
            {modal.type === "trade" && (
              <>
                <h2>Open negotiations.</h2>
                <p className="muted">
                  Propose an import or peace agreement. Supplies and payment are
                  reserved together when the supplier accepts.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    act({
                      type: "trade",
                      to: f.get("to"),
                      resource: f.get("resource"),
                      quantity: +String(f.get("quantity")),
                      price: +String(f.get("price")),
                    });
                  }}
                >
                  <label>
                    Counterparty
                    <select name="to" defaultValue={modal.to}>
                      {countries
                        .filter((x) => x.id !== data.country)
                        .map((x) => (
                          <option value={x.id} key={x.id}>
                            {x.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    Agreement
                    <select name="resource" aria-label="Agreement" value={modal.resource || "food"} onChange={e=>setModal({...modal,resource:e.target.value})}>
                      <option value="food">Import food</option>
                      <option value="medicine">Import medicine</option>
                      <option value="fuel">Import fuel</option>
                      <option value="materials">Import materials</option>
                      <option value="peace">Peace & non-aggression</option>
                    </select>
                  </label>
                  <div className="form-grid">
                    <label>
                      Quantity (1–50 RU)
                      <input
                        name="quantity"
                        disabled={modal.resource === "peace"}
                        type="number"
                        min="1"
                        max="50"
                        defaultValue="20"
                        required
                      />
                    </label>
                    <label>
                      Unit price (0.8–1.2 BU)
                      <input
                        name="price"
                        disabled={modal.resource === "peace"}
                        type="number"
                        min="0.8"
                        max="1.2"
                        step="0.01"
                        defaultValue="1"
                        required
                      />
                    </label>
                  </div>
                  <p className="footnote">
                    Offers expire after 3 ticks. Bot suppliers assess surplus at
                    settlement. Quantity and price do not apply to peace
                    agreements.
                  </p>
                  <button className="primary full" disabled={busy}>
                    Send proposal
                  </button>
                </form>
              </>
            )}
            {["statement", "directive", "motion", "message", "review"].includes(
              modal.type,
            ) && (
              <>
                <h2>
                  {
                    (
                      {
                        statement: "State your position.",
                        directive: "Propose a new approach.",
                        motion: "Bring it to the council.",
                        message: `Message ${meta(modal.to).name}.`,
                        review: "Review the directive.",
                      } as any
                    )[modal.type]
                  }
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    act({
                      type: modal.type,
                      title: f.get("title"),
                      body: f.get("body"),
                      text: f.get("body"),
                      to: modal.to,
                      directive: modal.directive,
                      decision: f.get("decision"),
                      note: f.get("body"),
                    });
                  }}
                >
                  {!["message", "review"].includes(modal.type) && (
                    <label>
                      {modal.type === "statement" ? "Headline" : "Title"}
                      <input
                        name="title"
                        maxLength={100}
                        required
                        placeholder="A clear, specific title"
                      />
                    </label>
                  )}
                  {modal.type === "review" && (
                    <label>
                      Decision
                      <select name="decision">
                        <option>Accepted for discussion</option>
                        <option>Needs clarification</option>
                        <option>Declined</option>
                      </select>
                    </label>
                  )}
                  <label>
                    {modal.type === "review"
                      ? "Reason for decision"
                      : "Your message"}
                    <textarea
                      name="body"
                      rows={5}
                      maxLength={modal.type === "review" ? 500 : 1000}
                      required
                      placeholder="Explain your position and intended outcome."
                    />
                  </label>
                  <p className="footnote">
                    {modal.type === "statement"
                      ? "Public to every cabinet. Statements do not enact policy."
                      : modal.type === "message"
                        ? "Private to the recipient and organiser. Bots act on structured proposals, not chat messages."
                        : "Recorded for organiser and cabinet review."}
                  </p>
                  <button className="primary full" disabled={busy}>
                    <Send size={16} />
                    {modal.type === "statement"
                      ? "Publish statement"
                      : "Submit"}
                  </button>
                </form>
              </>
            )}
            {modal.type === "project" &&
              (() => {
                const p = catalogue.find((x) => x.id === modal.project)!;
                return (
                  <>
                    <h2>{p.name}</h2>
                    <p>{p.description}</p>
                    <div className="confirm-details">
                      <div>
                        <span>Reserved upfront</span>
                        <strong>
                          {p.cost} BU + {p.materials} materials
                        </strong>
                      </div>
                      <div>
                        <span>Construction time</span>
                        <strong>{p.duration} funded ticks</strong>
                      </div>
                      <div>
                        <span>Operating requirement</span>
                        <strong>{p.upkeep} BU / tick</strong>
                      </div>
                      <div>
                        <span>Earliest completion</span>
                        <strong>{gameDate(w,w.tick+1+p.duration)}</strong>
                      </div>
                    </div>
                    <p className="footnote">
                      Cancellation before starting returns reserved inputs.
                      After starting, upfront costs are lost. Two construction
                      slots per country.
                    </p>
                    <button
                      className="primary full"
                      disabled={busy}
                      onClick={() => act({ type: "project", project: p.id })}
                    >
                      Authorise investment
                    </button>
                  </>
                );
              })()}
            {modal.type === "cancel" && (
              <>
                <h2>Cancel this project?</h2>
                <p>
                  {modal.status === "Scheduled"
                    ? "Reserved upfront money and materials will be returned."
                    : "Construction has started. Upfront costs will not be refunded."}
                </p>
                <button
                  className="primary full"
                  disabled={busy}
                  onClick={() =>
                    act({ type: "cancel", project: modal.project })
                  }
                >
                  Confirm cancellation
                </button>
              </>
            )}
            {modal.type === "tax" && (
              <>
                <h2>Set tax at {modal.value}%?</h2>
                <p>
                  Effective at the next settlement. The policy locks for three
                  ticks. A high tax setting increases revenue but reduces
                  employment and trust.
                </p>
                <button
                  className="primary full"
                  disabled={busy}
                  onClick={() => act({ type: "tax", value: modal.value })}
                >
                  Confirm tax policy
                </button>
              </>
            )}
            {["loan", "aid"].includes(modal.type) && (
              <>
                <h2>
                  {modal.type === "loan"
                    ? "A temporary fiscal lifeline."
                    : "Contribute to global relief."}
                </h2>
                <p>
                  {modal.type === "loan"
                    ? "Credit arrives next tick. Simple interest is 1% per tick from the following tick; principal is due six ticks after disbursement. Total principal cap: 150 BU."
                    : "Food leaves your reserves immediately and fills a finite verified relief goal. It cannot earn credit twice."}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    act({
                      type: modal.type,
                      [modal.type === "loan" ? "amount" : "quantity"]: +String(
                        f.get("amount"),
                      ),
                    });
                  }}
                >
                  <label>
                    {modal.type === "loan"
                      ? "Amount (BU)"
                      : "Food quantity (RU)"}
                    <input
                      name="amount"
                      type="number"
                      min={modal.type === "loan" ? 10 : 1}
                      max={
                        modal.type === "loan" ? 150 : 40 - w.goals[0].delivered
                      }
                      defaultValue={
                        modal.type === "loan"
                          ? 50
                          : Math.min(10, 40 - w.goals[0].delivered)
                      }
                      required
                    />
                  </label>
                  <button className="primary full" disabled={busy}>
                    Confirm{" "}
                    {modal.type === "loan" ? "borrowing" : "contribution"}
                  </button>
                </form>
              </>
            )}
            {modal.type === "respond" && (
              <>
                <h2>Mobilise emergency relief?</h2>
                <p>
                  Commit 20 BU and 5 medicine RU to emergency teams. This
                  protects against the pilot crisis welfare penalty. Food
                  production remains affected.
                </p>
                <button
                  className="primary full"
                  disabled={busy}
                  onClick={() => act({ type: "respond", crisis: modal.crisis })}
                >
                  Authorise response
                </button>
              </>
            )}
            {modal.type === "broadcast" && (window as any).__ELAN_OFFLINE__ && <><h2>Live addresses need a shared room.</h2><p>This local game runs against bots. Use the server edition to broadcast to other cabinets. You can publish a written statement here.</p><button className="primary full" onClick={()=>setModal({type:"statement"})}>Write a statement</button></>}
            {modal.type === "broadcast" && !(window as any).__ELAN_OFFLINE__ && (
              <>
                <h2>Your country has the floor.</h2>
                <p className="muted">
                  {training?"Rehearse the broadcast controls. No video, audio or messages leave this practice room.":"Preview your camera, then begin a live address. Other cabinets choose whether to watch."}
                </p>
                <div className="camera-preview">
                  {stream ? (
                    <video ref={localVideo} autoPlay playsInline muted />
                  ) : (
                    <div>
                      <Video size={40} />
                      <p>{training?"Practice broadcast · camera and microphone stay off":"Your camera is off"}</p>
                      <button className="secondary" hidden={!!training} onClick={camera}>
                        Enable camera & microphone
                      </button>
                    </div>
                  )}
                  <span className="camera-label">
                    {live.some((b: any) => b.country === data.country)
                      ? "LIVE"
                      : "PRIVATE PREVIEW"}
                  </span>
                </div>
                {mediaError && <p className="error-text">{mediaError}</p>}
                {live.some((b: any) => b.country === data.country) ? (
                  <button className="danger full" onClick={stopCamera}>
                    <Square size={16} /> End address
                  </button>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!stream&&!training) return;
                      const f = new FormData(e.currentTarget);
                      if (
                        await act(
                          { type: "broadcast", title: f.get("title") },
                          false,
                        )
                      )
                        publishedRef.current = true;
                    }}
                  >
                    <label>
                      Address title
                      <input
                        name="title"
                        maxLength={100}
                        required
                        defaultValue={`${m.name}: presidential address`}
                      />
                    </label>
                    <button className="primary full" disabled={(!stream&&!training) || busy}>
                      <Radio size={16} /> Go live · maximum 4 minutes
                    </button>
                  </form>
                )}
                <p className="footnote">
                  Live peer-to-peer pilot. Camera permission is required;
                  restrictive networks may need a relay. Recording, transcripts
                  and production moderation are not enabled. Keep this tab open
                  during your address.
                </p>
              </>
            )}
            {modal.type === "channel" && (
              <>
                <h2>
                  {meta(modal.country).flag} {meta(modal.country).name} news
                </h2>
                {w.news
                  .filter((x: any) => x.country === modal.country)
                  .map((x: any) => (
                    <article className="news-item" key={x.id}>
                      <div>
                        <small>
                          Tick {x.tick} · {x.kind}
                        </small>
                        <h3>{x.title}</h3>
                        <p>{x.body}</p>
                      </div>
                    </article>
                  ))}
                {!w.news.some((x: any) => x.country === modal.country) && (
                  <p className="muted">
                    This channel has not published a statement yet.
                  </p>
                )}
              </>
            )}
            {modal.type === "briefing" && (
              <>
                <h2>Your cabinet briefing.</h2>
                <CabinetBriefing world={w} country={data.country} onNavigate={page=>{setModal(null);setTab(page)}}/>
                <p className="muted">
                  Tick {w.tick} · {m.full}
                </p>
                <div className="brief-item">
                  <Leaf size={22} />
                  <div>
                    <h3>{n(c.food / 20)} ticks of food coverage</h3>
                    <p>
                      Gross essential demand is 20 food RU per tick. Keep
                      reserves for production shocks.
                    </p>
                  </div>
                </div>
                <div className="brief-item">
                  <ShieldAlert size={22} />
                  <div>
                    <h3>
                      {
                        activeCrises.filter(
                          (x: any) => x.country === data.country,
                        ).length
                      }{" "}
                      national warnings
                    </h3>
                    <p>
                      Check the crisis centre before committing long-term
                      spending.
                    </p>
                  </div>
                </div>
                <div className="brief-item">
                  <Handshake size={22} />
                  <div>
                    <h3>{incoming.length} incoming proposals</h3>
                    <p>
                      Accepted treaties reserve resources and create delivery
                      obligations.
                    </p>
                  </div>
                </div>
                <button
                  className="primary full"
                  onClick={() => {
                    setTab("crisis");
                    setModal(null);
                  }}
                >
                  Review national priorities
                </button>
              </>
            )}
            {modal.type === "session" && (window as any).__ELAN_OFFLINE__ && <><h2>Local play against bots.</h2><p>This file runs on one computer. Use Export save and Load save in the top bar to back up your world. Shared rooms and live broadcasts are available in the server edition.</p></>}
            {modal.type === "session" && !(window as any).__ELAN_OFFLINE__ && (
              <>
                <h2>One cabinet. One shared world.</h2>
                <p>Event room code</p>
                <div className="room-code">{data.room}</div>
                <p className="muted">
                  Share this link with your event teams. Each team claims an
                  available country and sets a cabinet password before the first
                  tick. Treat the room link as an invitation: anyone with it can
                  claim an unassigned country. Return with the same room,
                  country and password.
                </p>
                <button
                  className="secondary full"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        location.origin + gamePath("/") + "?room=" + data.room,
                      );
                      setToast("Room link copied.");
                    } catch {
                      setToast("Copy this room code: " + data.room);
                    }
                  }}
                >
                  Copy invitation link
                </button>
                <button className="secondary full mt" onClick={logout}>
                  Sign out / change cabinet
                </button>
                <p className="footnote">
                  One shared screen per cabinet. Signing in elsewhere transfers
                  control to that device. Your decisions remain saved.
                </p>
              </>
            )}
            {modal.type === "guide" && (
              <>
                <h2>Welcome to Crisis Command.</h2>
                <p>
                  Govern your country across welfare, prosperity, preparedness
                  and cooperation. This first playable build connects ten
                  countries in a persisted test world.
                </p>
                <ol className="guide-list">
                  <li>Read your cabinet briefing and national warning.</li>
                  <li>Set service budgets and build reserves.</li>
                  <li>Negotiate imports with a bot cabinet.</li>
                  <li>Authorise a development project.</li>
                  <li>
                    Advance a tick from organiser controls to see consequences.
                  </li>
                </ol>
                <div className="pilot-note">
                  <h3>What this pilot covers</h3>
                  <p>
                    Persisted economy, queued policies, projects, basic debt,
                    trade, peace proposals, autonomous suppliers, a scripted
                    crisis, council voting, directives, written news, live peer
                    connections and national records.
                  </p>
                  <h3>Before competition use</h3>
                  <p>
                    Full audited settlement and scoring, shipping loss and route
                    capacity, richer bot strategy, control handoff, joint
                    projects, intelligence, recording and managed media,
                    security load tests, richer international dependencies and
                    country balancing still require event rehearsal. Server-driven time is available in world-clock mode. All remain in the product
                    scope.
                  </p>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
