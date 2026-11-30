import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpFromLine, ArrowUpRight, ChevronRight, Flame, Repeat2, TrendingDown, TrendingUp, Wallet, Zap } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatEventTime, formatUsd, useDemoAccount } from "@/lib/demo-account";
import { formatCompactUsd, formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/")({ component: Dashboard });

function Dashboard() {
  const account = useDemoAccount();
  const { assets, isLive, updatedAt } = useMarketData();
  const lockedMargin = account.positions.reduce((sum, position) => sum + position.margin, 0);
  const unrealizedPnl = account.positions.reduce((sum, position) => {
    const base = position.symbol.split("/")[0].toLowerCase();
    const mark = assets.find((asset) => asset.symbol.toLowerCase() === base)?.current_price ?? position.entryPrice;
    return sum + (mark - position.entryPrice) * position.quantity * (position.side === "Buy" ? 1 : -1);
  }, 0);
  const equity = account.balance + lockedMargin + unrealizedPnl;
  const movers = [...assets].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h).slice(0, 5);
  const recentEvents = account.events.slice(0, 5);

  return <KyvenShell><div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-white/35">Markets overview</p><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1><p className="mt-1 text-sm text-white/40">Your crypto markets and demo account at a glance.</p></div>
      <Link to="/trade" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-black hover:bg-white/90">Open trading terminal <ArrowUpRight className="h-4 w-4"/></Link>
    </div>

    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 sm:col-span-2"><div className="flex items-center justify-between"><span className="text-xs text-white/40">Demo account equity</span><Wallet className="h-4 w-4 text-white/25"/></div><p className="mt-3 text-3xl font-semibold tabular-nums">{formatUsd(equity)}</p><div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-3"><div><p className="text-[11px] text-white/35">Available balance</p><p className="mt-1 text-sm font-medium">{formatUsd(account.balance)}</p></div><div><p className="text-[11px] text-white/35">Locked margin</p><p className="mt-1 text-sm font-medium">{formatUsd(lockedMargin)}</p></div></div><div className="mt-5 grid grid-cols-4 gap-2 border-t border-white/[0.06] pt-4"><Link to="/deposit" className="flex min-w-0 flex-col items-center gap-2 rounded-xl bg-white/[0.035] px-2 py-3 text-center transition hover:bg-white/[0.08]"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-500/15 text-blue-300"><ArrowDownToLine className="h-4 w-4"/></span><span className="text-[11px] font-medium text-white/75 sm:text-xs">Deposit</span></Link><Link to="/withdraw" className="flex min-w-0 flex-col items-center gap-2 rounded-xl bg-white/[0.035] px-2 py-3 text-center transition hover:bg-white/[0.08]"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-500/15 text-blue-300"><ArrowUpFromLine className="h-4 w-4"/></span><span className="text-[11px] font-medium text-white/75 sm:text-xs">Withdraw</span></Link><Link to="/trade" className="flex min-w-0 flex-col items-center gap-2 rounded-xl bg-white/[0.035] px-2 py-3 text-center transition hover:bg-white/[0.08]"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-500/15 text-blue-300"><TrendingUp className="h-4 w-4"/></span><span className="text-[11px] font-medium text-white/75 sm:text-xs">Trade</span></Link><Link to="/convert" className="flex min-w-0 flex-col items-center gap-2 rounded-xl bg-white/[0.035] px-2 py-3 text-center transition hover:bg-white/[0.08]"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-500/15 text-blue-300"><Repeat2 className="h-4 w-4"/></span><span className="text-[11px] font-medium text-white/75 sm:text-xs">Convert</span></Link></div></div>
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><div className="flex items-center justify-between"><span className="text-xs text-white/40">Unrealized P&L</span>{unrealizedPnl >= 0 ? <TrendingUp className="h-4 w-4 text-emerald-400"/> : <TrendingDown className="h-4 w-4 text-red-400"/>}</div><p className={`mt-3 text-2xl font-semibold tabular-nums ${unrealizedPnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>{unrealizedPnl >= 0 ? "+" : ""}{formatUsd(unrealizedPnl)}</p><p className="mt-2 text-xs text-white/30">Across {account.positions.length} open demo positions</p></div>
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><div className="flex items-center justify-between"><span className="text-xs text-white/40">Market feed</span><span className={`h-2 w-2 rounded-full ${isLive ? "bg-emerald-400" : "bg-amber-400"}`}/></div><p className="mt-3 text-2xl font-semibold">{isLive ? "Live prices" : "Sample prices"}</p><p className="mt-2 text-xs text-white/30">{isLive && updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}` : "Public feed unavailable"}</p></div>
    </section>

    <section className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]">
        <div className="flex items-center justify-between border-b border-white/[0.07] p-5"><div><h2 className="font-medium">Crypto markets</h2><p className="mt-1 text-xs text-white/35">{isLive ? "Live public market prices" : "Fallback market prices"}</p></div><Link to="/markets" className="flex items-center gap-1 text-xs text-white/45 hover:text-white">All markets <ChevronRight className="h-3.5 w-3.5"/></Link></div>
        <div className="divide-y divide-white/[0.06]">{assets.slice(0,6).map((asset) => <Link to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} key={asset.id} className="flex items-center justify-between gap-3 p-4 transition hover:bg-white/[0.025]"><div className="flex min-w-0 items-center gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.07] text-[11px] font-bold">{asset.image ? <img src={asset.image} alt="" className="h-full w-full object-cover"/> : asset.symbol[0].toUpperCase()}</div><div className="min-w-0"><p className="text-sm font-medium">{asset.symbol.toUpperCase()}</p><p className="truncate text-xs text-white/30">{asset.name}</p></div></div><div className="shrink-0 text-right"><p className="text-sm font-medium">{formatMarketPrice(asset.current_price)}</p><p className={`text-xs ${asset.price_change_percentage_24h >= 0 ? "text-emerald-400" : "text-red-400"}`}>{asset.price_change_percentage_24h >= 0 ? "+" : ""}{asset.price_change_percentage_24h.toFixed(2)}%</p></div></Link>)}</div>
      </div>

      <div className="space-y-5">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]">
          <div className="flex items-center justify-between border-b border-white/[0.07] p-5"><div><h2 className="font-medium">Top movers</h2><p className="mt-1 text-xs text-white/35">Strongest positive 24h changes</p></div><Flame className="h-4 w-4 text-orange-400"/></div>
          <div className="space-y-1 p-2">{movers.map((asset,index)=><Link to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} key={asset.id} className="flex items-center justify-between rounded-xl p-3 hover:bg-white/[0.04]"><div className="flex items-center gap-3"><span className="text-xs text-white/25">0{index+1}</span><div><p className="text-sm">{asset.symbol.toUpperCase()}/USDT</p><p className="text-[10px] text-white/30">{formatCompactUsd(asset.total_volume)} volume</p></div></div><span className={`text-xs font-medium ${asset.price_change_percentage_24h >= 0 ? "text-emerald-400" : "text-red-400"}`}>{asset.price_change_percentage_24h >= 0 ? "+" : ""}{asset.price_change_percentage_24h.toFixed(2)}%</span></Link>)}</div>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><div className="flex items-center justify-between"><div><h2 className="font-medium">Open positions</h2><p className="mt-1 text-xs text-white/35">Your active demo trades</p></div><Zap className="h-4 w-4 text-white/30"/></div><p className="mt-4 text-2xl font-semibold">{account.positions.length}</p><p className="mt-1 text-xs text-white/30">{formatUsd(lockedMargin)} margin in use</p><Link to="/trade" className="mt-4 inline-flex items-center gap-1 text-xs text-white/55 hover:text-white">Manage positions <ArrowUpRight className="h-3 w-3"/></Link></div>
      </div>
    </section>

    <section className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025]">
      <div className="flex items-center justify-between border-b border-white/[0.07] p-5"><div><h2 className="font-medium">Recent activity</h2><p className="mt-1 text-xs text-white/35">Latest events from this demo account</p></div><Link to="/activity" className="flex items-center gap-1 text-xs text-white/45 hover:text-white">View history <ChevronRight className="h-3.5 w-3.5"/></Link></div>
      {recentEvents.length ? <div className="divide-y divide-white/[0.06]">{recentEvents.map(event=><div key={event.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"><div><p className="text-sm font-medium">{event.title}</p><p className="mt-1 text-xs text-white/30">{event.detail} · {formatEventTime(event.createdAt)}</p></div><span className={`text-sm tabular-nums ${event.amount >= 0 ? "text-emerald-400" : "text-white/70"}`}>{event.amount >= 0 ? "+" : "−"}{formatUsd(Math.abs(event.amount))}</span></div>)}</div> : <div className="p-8 text-center"><p className="text-sm text-white/45">No account activity yet</p><p className="mt-1 text-xs text-white/25">Your demo trades and account events will appear here.</p></div>}
    </section>

    <section className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><h2 className="font-medium">Quick actions</h2><p className="mt-1 text-xs text-white/35">Jump straight into Kyven</p><div className="mt-4 grid gap-3 sm:grid-cols-3">{[["Trade crypto","Open the terminal and place a demo order.","/trade"],["Discover markets","Compare movers and trading volume.","/discover"],["Build a strategy","Create and monitor your own rules.","/strategies"]].map(([title,desc,to])=><Link to={to} key={title} className="group rounded-xl border border-white/[0.07] p-4 transition hover:border-white/[0.15]"><p className="text-sm font-medium">{title}</p><p className="mt-1 text-xs leading-5 text-white/35">{desc}</p><ArrowUpRight className="mt-4 h-4 w-4 text-white/25 group-hover:text-white"/></Link>)}</div></section>
    <p className="mt-5 text-center text-[10px] text-white/25">Kyven demo account · No real funds or exchange execution · Market data may be delayed</p>
  </div></KyvenShell>;
}
