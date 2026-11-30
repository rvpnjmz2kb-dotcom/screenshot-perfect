import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, Search, Filter, CheckCircle2, Clock3, XCircle } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route=createFileRoute("/activity")({component:Activity});

const events=[
 {type:"trade",title:"Bought 0.02 BTC",detail:"BTC/USDT · Market",amount:"+$1,836.84",status:"Completed",time:"Today, 4:18 PM"},
 {type:"trade",title:"Sold 420 DOGE",detail:"DOGE/USDT · Limit",amount:"+$70.72",status:"Completed",time:"Today, 2:42 PM"},
 {type:"position",title:"Opened BTC perpetual",detail:"BTC-PERP · 5x leverage",amount:"-$2,500.00",status:"Completed",time:"Today, 12:09 PM"},
 {type:"deposit",title:"Deposited demo funds",detail:"USDT · Demo balance",amount:"+$5,000.00",status:"Completed",time:"Yesterday, 9:30 AM"},
 {type:"withdraw",title:"Withdrawal request",detail:"USDT · TRC20",amount:"-$1,000.00",status:"Pending",time:"Yesterday, 8:12 PM"},
];

function Activity(){
 const [filter,setFilter]=useState("All");
 const [search,setSearch]=useState("");
 const filtered=events.filter(e=>(filter==="All"||e.type===filter.toLowerCase())&&(e.title+" "+e.detail).toLowerCase().includes(search.toLowerCase()));
 return <KyvenShell><div className="mx-auto max-w-[1100px] p-5 sm:p-8">
 <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs uppercase tracking-[.18em] text-white/30">Account</p><h1 className="mt-2 text-3xl font-semibold">Activity</h1><p className="mt-2 text-sm text-white/40">Trades, deposits, withdrawals and account events.</p></div><div className="flex gap-2"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search activity" className="h-10 w-48 rounded-lg border border-white/10 bg-white/[.03] pl-9 pr-3 text-xs outline-none"/></div><button className="grid h-10 w-10 place-items-center rounded-lg border border-white/10"><Filter className="h-4 w-4 text-white/40"/></button></div></div>
 <div className="mt-6 flex gap-2 overflow-x-auto pb-1">{["All","Trade","Deposit","Withdraw","Position"].map(x=><button key={x} onClick={()=>setFilter(x)} className={`rounded-full px-4 py-2 text-xs ${filter===x?"bg-white text-black":"border border-white/10 text-white/45"}`}>{x}</button>)}</div>
 <div className="mt-4 overflow-hidden rounded-2xl border border-white/[.07] bg-white/[.025]"><div className="hidden grid-cols-[1fr_140px_120px] border-b border-white/[.07] px-5 py-3 text-[10px] uppercase tracking-wider text-white/25 sm:grid"><span>Event</span><span>Amount</span><span>Status</span></div>{filtered.map(e=><div key={e.title} className="grid gap-3 border-b border-white/[.06] p-5 last:border-0 sm:grid-cols-[1fr_140px_120px] sm:items-center"><div className="flex items-start gap-3">{e.type==="deposit"?<ArrowDownLeft className="mt-1 h-4 w-4 text-emerald-400"/>:e.type==="withdraw"?<ArrowUpRight className="mt-1 h-4 w-4 text-amber-400"/>:<ArrowUpRight className="mt-1 h-4 w-4 text-white/45"/>}<div><p className="text-sm font-medium">{e.title}</p><p className="mt-1 text-xs text-white/30">{e.detail} · {e.time}</p></div></div><p className="text-sm">{e.amount}</p><span className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[10px] ${e.status==="Completed"?"bg-emerald-400/10 text-emerald-400":"bg-amber-400/10 text-amber-400"}`}>{e.status==="Completed"?<CheckCircle2 className="h-3 w-3"/>:<Clock3 className="h-3 w-3"/>}{e.status}</span></div>)}{filtered.length===0&&<div className="p-12 text-center text-sm text-white/30">No activity found.</div>}</div>
 </div></KyvenShell>
}