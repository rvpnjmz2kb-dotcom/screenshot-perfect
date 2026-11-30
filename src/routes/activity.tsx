import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, Search, CheckCircle2, Clock3, Activity as ActivityIcon } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatEventTime, formatUsd, useDemoAccount } from "@/lib/demo-account";

export const Route=createFileRoute("/activity")({component:Activity});

function Activity(){
 const account=useDemoAccount();
 const [filter,setFilter]=useState("All");
 const [search,setSearch]=useState("");
 const filtered=account.events.filter(e=>(filter==="All"||e.type===filter.toLowerCase())&&(e.title+" "+e.detail).toLowerCase().includes(search.toLowerCase()));
 return <KyvenShell><div className="mx-auto max-w-[1100px] p-5 sm:p-8">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs uppercase tracking-[.18em] text-white/30">Account</p><h1 className="mt-2 text-3xl font-semibold">Activity</h1><p className="mt-2 text-sm text-white/40">A live record of your demo trades and account events.</p></div><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search activity" className="h-10 w-full rounded-lg border border-white/10 bg-white/[.03] pl-9 pr-3 text-xs outline-none sm:w-64"/></div></div>
  <div className="mt-6 flex gap-2 overflow-x-auto pb-1">{["All","Trade","Position","Deposit","Withdraw"].map(x=><button key={x} onClick={()=>setFilter(x)} className={`rounded-full px-4 py-2 text-xs ${filter===x?"bg-white text-black":"border border-white/10 text-white/45"}`}>{x}</button>)}</div>
  <div className="mt-4 overflow-hidden rounded-2xl border border-white/[.07] bg-white/[.025]"><div className="hidden grid-cols-[1fr_140px_120px] border-b border-white/[.07] px-5 py-3 text-[10px] uppercase tracking-wider text-white/25 sm:grid"><span>Event</span><span>Amount</span><span>Status</span></div>
   {filtered.map(e=><div key={e.id} className="grid gap-3 border-b border-white/[.06] p-5 last:border-0 sm:grid-cols-[1fr_140px_120px] sm:items-center"><div className="flex items-start gap-3">{e.type==="deposit"?<ArrowDownLeft className="mt-1 h-4 w-4 text-emerald-400"/>:e.type==="withdraw"?<ArrowUpRight className="mt-1 h-4 w-4 text-amber-400"/>:<ActivityIcon className="mt-1 h-4 w-4 text-white/45"/>}<div><p className="text-sm font-medium">{e.title}</p><p className="mt-1 text-xs text-white/30">{e.detail} · {formatEventTime(e.createdAt)}</p></div></div><p className={`text-sm ${e.amount>=0?"text-emerald-400":"text-white"}`}>{e.amount>=0?"+":"−"}{formatUsd(Math.abs(e.amount))}</p><span className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[10px] ${e.status==="Completed"?"bg-emerald-400/10 text-emerald-400":"bg-amber-400/10 text-amber-400"}`}>{e.status==="Completed"?<CheckCircle2 className="h-3 w-3"/>:<Clock3 className="h-3 w-3"/>}{e.status}</span></div>)}
   {filtered.length===0&&<div className="p-12 text-center"><Clock3 className="mx-auto mb-3 h-6 w-6 text-white/20"/><p className="text-sm text-white/45">{search||filter!=="All"?"No matching activity.":"Your activity will appear here."}</p><p className="mt-1 text-xs text-white/25">Place a demo trade to create your first account event.</p></div>}
  </div>
  <p className="mt-3 text-center text-[10px] text-white/25">Demo account history is stored in this browser on this device.</p>
 </div></KyvenShell>
}
