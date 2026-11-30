import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, PieChart, TrendingUp, Wallet } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route = createFileRoute("/portfolio")({ component: Portfolio });

const assets = [
  ["BTC","Bitcoin","0.0842","$7,731.11","30.9%"],
  ["ETH","Ethereum","1.820","$5,719.04","22.9%"],
  ["SOL","Solana","18.40","$2,529.26","10.1%"],
  ["USDT","Tether","$6,820.59","$6,820.59","27.3%"],
  ["DOGE","Dogecoin","4,980","$838.33","3.4%"],
];

function Portfolio() {
  return <KyvenShell><div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
    <div className="mb-8"><p className="mb-2 text-xs uppercase tracking-[0.18em] text-white/35">Your account</p><h1 className="text-3xl font-semibold tracking-tight">Portfolio</h1><p className="mt-1 text-sm text-white/40">Track your assets, performance and activity.</p></div>
    <div className="grid gap-4 md:grid-cols-3">
      {[[Wallet,"Total equity","$25,638.33","+5.42%"],[TrendingUp,"Unrealized P&L","+$1,284.42","+5.27%"],[PieChart,"Available balance","$16,940.18","66.1%"]].map(([Icon,title,value,change])=><div key={String(title)} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><div className="flex justify-between"><span className="text-xs text-white/40">{title}</span><Icon className="h-4 w-4 text-white/25"/></div><div className="mt-4 text-2xl font-semibold">{value}</div><div className="mt-2 text-xs text-emerald-400">{change}</div></div>)}
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025]"><div className="border-b border-white/[0.07] p-5"><h2 className="font-medium">Performance</h2><p className="mt-1 text-xs text-white/35">Portfolio value over the last 30 days</p></div><div className="relative h-72 p-5"><div className="absolute inset-5 opacity-20" style={{backgroundImage:"linear-gradient(to right,rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.08) 1px,transparent 1px)",backgroundSize:"70px 52px"}}/><svg viewBox="0 0 700 240" className="relative h-full w-full" preserveAspectRatio="none"><path d="M0 195 C70 180 100 205 160 160 S250 175 315 120 S390 140 450 95 S540 115 590 60 S650 72 700 30" fill="none" stroke="currentColor" strokeWidth="3" className="text-emerald-400"/><path d="M0 195 C70 180 100 205 160 160 S250 175 315 120 S390 140 450 95 S540 115 590 60 S650 72 700 30 L700 240 L0 240 Z" className="fill-emerald-400/5"/></svg><div className="absolute bottom-1 left-5 right-5 flex justify-between text-[9px] text-white/20"><span>Nov 1</span><span>Nov 8</span><span>Nov 15</span><span>Nov 22</span><span>Nov 30</span></div></div></section>
      <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025]"><div className="p-5"><h2 className="font-medium">Allocation</h2><p className="mt-1 text-xs text-white/35">Where your equity is held</p><div className="mx-auto mt-6 grid h-40 w-40 place-items-center rounded-full border-[22px] border-emerald-400/40"><div className="text-center"><p className="text-lg font-semibold">100%</p><p className="text-[10px] text-white/30">invested</p></div></div><div className="mt-5 space-y-2">{assets.slice(0,4).map(([symbol,, ,value,pct])=><div key={symbol} className="flex justify-between text-xs"><span className="text-white/45">{symbol}</span><span>{pct}</span></div>)}</div></div></section>
    </div>
    <section className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025]"><div className="flex items-center justify-between border-b border-white/[0.07] p-5"><div><h2 className="font-medium">Assets</h2><p className="mt-1 text-xs text-white/35">Your demo holdings</p></div><div className="flex gap-2"><button className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs"><ArrowDownLeft className="mr-1 inline h-3 w-3"/>Deposit</button><button className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-black"><ArrowUpRight className="mr-1 inline h-3 w-3"/>Withdraw</button></div></div><div className="divide-y divide-white/[0.06]">{assets.map(([symbol,name,qty,value,pct])=><div key={symbol} className="grid grid-cols-[1fr_auto] gap-3 p-4 sm:grid-cols-[1.5fr_1fr_1fr_80px] sm:items-center"><div><p className="text-sm font-medium">{symbol}</p><p className="text-xs text-white/30">{name} · {qty}</p></div><p className="hidden text-sm sm:block">{value}</p><p className="text-right text-sm sm:text-left">{pct}</p><span className="hidden rounded bg-emerald-400/10 px-2 py-1 text-center text-[10px] text-emerald-400 sm:block">HOLDING</span></div>)}</div></section>
  </div></KyvenShell>;
}