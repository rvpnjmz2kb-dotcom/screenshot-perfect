import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Play, Pause, Trash2, Activity, X, Zap } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { useMarketData } from "@/lib/market-data";

export const Route=createFileRoute("/strategies")({
  head: () => ({ meta: [
    { title: "Demo Trading Strategies | Kyven Markets" },
    { name: "description", content: "Create and monitor simulated market strategies in the Kyven Markets trading workspace." },
    { property: "og:title", content: "Demo Trading Strategies | Kyven Markets" },
    { property: "og:description", content: "Create and monitor simulated market strategies in the Kyven Markets trading workspace." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Strategies,
});

type Strategy = { id:string; name:string; symbol:string; setup:string; timeframe:string; risk:string; active:boolean; createdAt:string };
const KEY="kyven-strategies-v1";
const templates=[
  {name:"Momentum breakout",setup:"Breakout",description:"Watch for price pushing above recent resistance with strong momentum."},
  {name:"Trend following",setup:"Trend",description:"Follow the prevailing trend and monitor pullbacks."},
  {name:"Mean reversion",setup:"Mean reversion",description:"Watch for price returning toward its recent average."},
];

function Strategies(){
  const {assets}=useMarketData();
  const [items,setItems]=useState<Strategy[]>([]);
  const [loaded,setLoaded]=useState(false);
  const [creating,setCreating]=useState(false);
  const [name,setName]=useState("");
  const [symbol,setSymbol]=useState("BTC");
  const [setup,setSetup]=useState("Breakout");
  const [timeframe,setTimeframe]=useState("4H");
  const [risk,setRisk]=useState("Moderate");
  const [notice,setNotice]=useState("");

  useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))setItems(parsed);}}catch{}setLoaded(true);},[]);
  useEffect(()=>{if(loaded)localStorage.setItem(KEY,JSON.stringify(items));},[items,loaded]);

  function save(){
    if(!name.trim()){setNotice("Give your strategy a name first.");return;}
    const next:Strategy={id:crypto.randomUUID(),name:name.trim(),symbol,setup,timeframe,risk,active:false,createdAt:new Date().toISOString()};
    setItems(current=>[next,...current]);setCreating(false);setName("");setNotice("Strategy saved to this device.");
  }
  function toggle(id:string){setItems(current=>current.map(item=>item.id===id?{...item,active:!item.active}:item));}
  function remove(id:string){setItems(current=>current.filter(item=>item.id!==id));}

  return <KyvenShell><div className="mx-auto max-w-[1400px] p-4 sm:p-8">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs uppercase tracking-[.18em] text-white/30">Automation lab</p><h1 className="mt-2 text-3xl font-semibold">Strategies</h1><p className="mt-2 text-sm text-white/40">Create and monitor your own crypto trading ideas in demo mode.</p></div><button onClick={()=>{setCreating(true);setNotice("");}} className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black"><Plus className="mr-2 inline h-4 w-4"/>Create strategy</button></div>
    {notice&&<div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[.03] p-3 text-xs text-white/70">{notice}<button onClick={()=>setNotice("")}><X className="h-4 w-4"/></button></div>}
    <div className="mt-7 grid gap-4 md:grid-cols-3"><div className="rounded-2xl border border-white/[.07] bg-white/[.025] p-5"><p className="text-xs text-white/35">Saved strategies</p><p className="mt-3 text-3xl font-semibold">{items.length}</p></div><div className="rounded-2xl border border-white/[.07] bg-white/[.025] p-5"><p className="text-xs text-white/35">Demo monitoring</p><p className="mt-3 text-3xl font-semibold">{items.filter(x=>x.active).length}</p></div><div className="rounded-2xl border border-white/[.07] bg-white/[.025] p-5"><p className="text-xs text-white/35">Available crypto markets</p><p className="mt-3 text-3xl font-semibold">{assets.length}</p></div></div>
    <div className="mt-8 flex items-center justify-between"><div><h2 className="font-medium">Your strategies</h2><p className="mt-1 text-xs text-white/35">Saved locally on this device</p></div><span className="rounded-full border border-white/10 px-3 py-1 text-[10px] text-white/40">DEMO ONLY</span></div>
    {items.length===0?<div className="mt-4 rounded-2xl border border-dashed border-white/10 p-10 text-center"><Zap className="mx-auto h-7 w-7 text-white/25"/><p className="mt-4 text-sm text-white/60">No strategies yet</p><p className="mt-1 text-xs text-white/30">Start with a template or create your own setup.</p><div className="mt-5 flex flex-wrap justify-center gap-2">{templates.map(t=><button key={t.setup} onClick={()=>{setName(t.name);setSetup(t.setup);setCreating(true);}} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/60 hover:bg-white/5">{t.name}</button>)}</div></div>:<div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map(item=><article key={item.id} className="rounded-2xl border border-white/[.07] bg-white/[.025] p-5"><div className="flex items-start justify-between"><div><p className="text-xs text-white/35">{item.symbol}/USDT · {item.timeframe}</p><h3 className="mt-2 font-medium">{item.name}</h3></div><span className={`rounded-full px-2.5 py-1 text-[10px] ${item.active?"bg-emerald-400/10 text-emerald-400":"bg-white/5 text-white/40"}`}>{item.active?"Monitoring":"Paused"}</span></div><div className="mt-5 space-y-2 text-xs"><div className="flex justify-between"><span className="text-white/35">Setup</span><span>{item.setup}</span></div><div className="flex justify-between"><span className="text-white/35">Risk profile</span><span>{item.risk}</span></div></div><p className="mt-4 rounded-lg bg-black/20 p-3 text-[11px] leading-5 text-white/40">Demo monitoring only. No orders are generated or sent to an exchange.</p><div className="mt-4 flex gap-2"><button onClick={()=>toggle(item.id)} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-xs font-semibold text-black">{item.active?<Pause className="h-3.5 w-3.5"/>:<Play className="h-3.5 w-3.5"/>}{item.active?"Pause":"Start demo monitoring"}</button><button onClick={()=>remove(item.id)} aria-label="Delete strategy" className="rounded-lg border border-white/10 px-3 text-white/40 hover:text-red-400"><Trash2 className="h-4 w-4"/></button></div></article>)}</div>}
    <div className="mt-8"><h2 className="font-medium">Strategy templates</h2><div className="mt-3 grid gap-3 md:grid-cols-3">{templates.map(t=><button key={t.setup} onClick={()=>{setName(t.name);setSetup(t.setup);setCreating(true);}} className="rounded-xl border border-white/[.07] bg-white/[.02] p-4 text-left hover:bg-white/[.04]"><p className="text-sm font-medium">{t.name}</p><p className="mt-2 text-xs leading-5 text-white/35">{t.description}</p><span className="mt-3 inline-block text-[10px] text-white/50">Use template →</span></button>)}</div></div>
    {creating&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4" onClick={()=>setCreating(false)}><div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111] p-6" onClick={e=>e.stopPropagation()}><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">New strategy</h2><p className="mt-1 text-xs text-white/35">Configure a demo monitoring rule.</p></div><button onClick={()=>setCreating(false)}><X className="h-4 w-4 text-white/40"/></button></div><label className="mt-5 block text-xs text-white/45">Strategy name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. ETH momentum setup" className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white outline-none"/></label><div className="mt-4 grid grid-cols-2 gap-3"><label className="text-xs text-white/45">Market<select value={symbol} onChange={e=>setSymbol(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#181818] px-3 text-sm">{assets.map(a=><option key={a.id} value={a.symbol.toUpperCase()}>{a.symbol.toUpperCase()}/USDT</option>)}</select></label><label className="text-xs text-white/45">Setup<select value={setup} onChange={e=>setSetup(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#181818] px-3 text-sm"><option>Breakout</option><option>Trend</option><option>Mean reversion</option></select></label><label className="text-xs text-white/45">Timeframe<select value={timeframe} onChange={e=>setTimeframe(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#181818] px-3 text-sm">{["15m","1H","4H","1D","1W"].map(x=><option key={x}>{x}</option>)}</select></label><label className="text-xs text-white/45">Risk profile<select value={risk} onChange={e=>setRisk(e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-white/10 bg-[#181818] px-3 text-sm">{["Conservative","Moderate","Aggressive"].map(x=><option key={x}>{x}</option>)}</select></label></div><button onClick={save} className="mt-6 w-full rounded-lg bg-white py-3 text-sm font-semibold text-black">Save strategy</button></div></div>}
    <p className="mt-6 text-center text-[10px] text-white/25">Strategy settings are stored in this browser. Monitoring is a UI demo and does not place trades.</p>
  </div></KyvenShell>;
}
