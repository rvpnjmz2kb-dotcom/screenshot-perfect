import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronRight, Flame, TrendingUp, Wallet, Zap } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatUsd, useDemoAccount } from "@/lib/demo-account";

export const Route = createFileRoute("/")({ component: Dashboard });

const markets = [
  ["BTC","Bitcoin","$91,842.20","+2.84%"],
  ["ETH","Ethereum","$3,142.88","+1.92%"],
  ["SOL","Solana","$137.46","+5.71%"],
  ["DOGE","Dogecoin","$0.1684","+8.42%"],
];

function Dashboard() {
  const account = useDemoAccount();
  const lockedMargin = account.positions.reduce((sum, position) => sum + position.margin, 0);

  return <KyvenShell><div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-white/35">Markets overview</p><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Good evening, Jay.</h1><p className="mt-1 text-sm text-white/40">Here’s what’s happening across the markets.</p></div>
      <Link to="/trade" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-black hover:bg-white/90">Start trading <ArrowUpRight className="h-4 w-4" /></Link>
    </div>
    <section className="grid gap-4 md:grid-cols-3">
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 md:col-span-1"><div className="flex items-center justify-between"><span className="text-xs text-white/40">Total balance</span><Wallet className="h-4 w-4 text-white/25" /></div><div className="mt-4 text-2xl font-semibold">{formatUsd(account.balance + lockedMargin)}</div><p className="mt-2 text-xs text-white/40">Demo equity · {formatUsd(account.balance)} available</p><div className="mt-5 grid grid-cols-2 gap-2"><Link to="/portfolio" className="rounded-lg border border-white/10 px-3 py-2.5 text-center text-xs font-medium hover:bg-white/5">Deposit</Link><Link to="/portfolio" className="rounded-lg bg-white px-3 py-2.5 text-center text-xs font-semibold text-black hover:bg-white/90">Withdraw</Link></div></div>
      {[["Today's P&L","+$1,284.42","+5.42% from yesterday",TrendingUp],["Today's P&L","+$1,284.42","+5.42% from yesterday",TrendingUp],["Open positions",String(account.positions.length),formatUsd(lockedMargin)+" in margin",Zap]].map(([title,value,sub,Icon]) => <div key={String(title)} className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><div className="flex items-center justify-between"><span className="text-xs text-white/40">{title}</span><Icon className="h-4 w-4 text-white/25" /></div><div className="mt-4 text-2xl font-semibold">{value}</div><p className="mt-2 text-xs text-emerald-400">{sub}</p></div>)}
    </section>
    <section className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]">
        <div className="flex items-center justify-between border-b border-white/[0.07] p-5"><div><h2 className="font-medium">Markets</h2><p className="mt-1 text-xs text-white/35">Assets moving right now</p></div><Link to="/markets" className="flex items-center gap-1 text-xs text-white/45 hover:text-white">View all <ChevronRight className="h-3.5 w-3.5" /></Link></div>
        <div className="divide-y divide-white/[0.06]">{markets.map(([symbol,name,price,change]) => <Link to="/trade" key={symbol} className="flex items-center justify-between p-4 hover:bg-white/[0.025]"><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.07] text-[11px] font-bold">{symbol[0]}</div><div><p className="text-sm font-medium">{symbol}</p><p className="text-xs text-white/30">{name}</p></div></div><div className="text-right"><p className="text-sm font-medium">{price}</p><p className="text-xs text-emerald-400">{change}</p></div></Link>)}</div>
      </div>
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]">
        <div className="flex items-center justify-between border-b border-white/[0.07] p-5"><div><h2 className="font-medium">Trending</h2><p className="mt-1 text-xs text-white/35">What traders are watching</p></div><Flame className="h-4 w-4 text-orange-400" /></div>
        <div className="space-y-1 p-2">{["SOL/USDT","DOGE/USDT","PEPE/USDT","BTC/USDT"].map((pair,i) => <Link to="/trade" key={pair} className="flex items-center justify-between rounded-xl p-3 hover:bg-white/[0.04]"><div className="flex items-center gap-3"><span className="text-xs text-white/25">0{i+1}</span><span className="text-sm">{pair}</span></div><span className="text-xs text-emerald-400">{["+5.71%","+8.42%","+12.18%","+2.84%"][i]}</span></Link>)}</div>
      </div>
    </section>
    <section className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><h2 className="font-medium">Quick actions</h2><p className="mt-1 text-xs text-white/35">Jump straight into Kyven</p><div className="mt-4 grid gap-3 sm:grid-cols-3">{[["Trade an asset","Open the terminal and place a demo order.","/trade"],["Explore markets","Find movers, new listings and whales.","/markets"],["Build a strategy","Create and test your own rules.","/strategies"]].map(([title,desc,to]) => <Link to={to} key={title} className="group rounded-xl border border-white/[0.07] p-4 hover:border-white/[0.15]"><p className="text-sm font-medium">{title}</p><p className="mt-1 text-xs leading-5 text-white/35">{desc}</p><ArrowUpRight className="mt-4 h-4 w-4 text-white/25 group-hover:text-white" /></Link>)}</div></section>
  </div></KyvenShell>;
}