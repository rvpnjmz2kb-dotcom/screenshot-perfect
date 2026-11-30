import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpFromLine, ArrowUpRight, ChevronRight, Eye, EyeOff, Flame, Plus, Repeat2, TrendingDown, TrendingUp, Wallet, Zap, LineChart } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatEventTime, formatUsd, useDemoAccount } from "@/lib/demo-account";
import { formatCompactUsd, formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/app")({ component: Dashboard });

function Dashboard() {
  const account = useDemoAccount();
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [assetTab, setAssetTab] = useState<"Top Assets" | "Overview" | "Categories">("Top Assets");
  const { assets, isLive, updatedAt } = useMarketData();
  const lockedMargin = account.positions.reduce((sum, position) => sum + position.margin, 0);
  const unrealizedPnl = account.positions.reduce((sum, position) => {
    const base = position.symbol.split("/")[0].toLowerCase();
    const mark = assets.find((asset) => asset.symbol.toLowerCase() === base)?.current_price ?? position.entryPrice;
    return sum + (mark - position.entryPrice) * position.quantity * (position.side === "Buy" ? 1 : -1);
  }, 0);
  const holdingsValue = account.holdings.reduce((sum, holding) => {
    const mark = assets.find((asset) => asset.symbol.toUpperCase() === holding.symbol.toUpperCase())?.current_price ?? holding.averageBuyPrice;
    return sum + holding.quantity * mark;
  }, 0);
  const equity = account.balance + holdingsValue + lockedMargin + unrealizedPnl;
  const walletAssets = useMemo(() => {
    const preferred = ["BTC", "ETH", "SOL", "XRP", "DOGE", "BNB"];
    const selected = preferred.map((symbol) => assets.find((asset) => asset.symbol.toUpperCase() === symbol)).filter(Boolean);
    const list = selected.length >= 3 ? selected : assets.slice(0, 6);
    return list.slice(0, 6).map((asset) => {
      const holding = account.holdings.find((item) => item.symbol.toUpperCase() === asset!.symbol.toUpperCase());
      const quantity = holding?.quantity ?? 0;
      return { ...asset!, quantity, value: quantity * asset!.current_price };
    });
  }, [assets, account.holdings]);
  const movers = [...assets].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h).slice(0, 5);
  const recentEvents = account.events.slice(0, 5);

  return <KyvenShell><div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8"><div className="mb-4 flex items-center justify-between"><div><p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-400">Kyven Markets</p><h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Trading dashboard</h1></div><span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-medium text-emerald-400">Markets live</span></div>
    

    <section className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
      <div className="rounded-3xl border border-white/[0.06] bg-[#0b0c10] p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-white/45">Account equity <button onClick={() => setBalanceVisible(!balanceVisible)} aria-label={balanceVisible ? "Hide balance" : "Show balance"} className="text-white/40 hover:text-white">{balanceVisible ? <Eye className="h-4 w-4"/> : <EyeOff className="h-4 w-4"/>}</button></div>
            <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">{balanceVisible ? formatUsd(equity) : "••••••"}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs"><span className="text-emerald-400">+2.84% today</span><span className="text-white/25">·</span><span className="text-white/30">Demo account</span><span className="text-white/25">·</span><span className={isLive ? "text-emerald-400" : "text-white/30"}>{isLive ? "Markets live" : "Indicative prices"}</span></div>
          </div>
          <Link to="/portfolio" className="rounded-xl border border-white/[0.08] px-3 py-2 text-xs font-semibold text-white/55 transition hover:border-white/[0.16] hover:text-white">Wallet</Link>
        </div>
        <div className="mt-7 grid grid-cols-4 gap-2 border-t border-white/[0.06] pt-5 sm:gap-3">
          <Link to="/trade" className="flex flex-col items-center gap-2 rounded-xl py-2 text-center transition hover:bg-white/[0.04]"><span className="grid h-11 w-11 place-items-center rounded-full bg-blue-600/15 text-blue-400"><LineChart className="h-5 w-5"/></span><span className="text-xs font-semibold">Trade</span></Link>
          <Link to="/deposit" className="flex flex-col items-center gap-2 rounded-xl py-2 text-center transition hover:bg-white/[0.04]"><span className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.05] text-white"><Plus className="h-5 w-5"/></span><span className="text-xs font-semibold">Deposit</span></Link>
          <Link to="/withdraw" className="flex flex-col items-center gap-2 rounded-xl py-2 text-center transition hover:bg-white/[0.04]"><span className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.05] text-white"><ArrowUpFromLine className="h-5 w-5"/></span><span className="text-xs font-semibold">Withdraw</span></Link>
          <Link to="/convert" className="flex flex-col items-center gap-2 rounded-xl py-2 text-center transition hover:bg-white/[0.04]"><span className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.05] text-white"><Repeat2 className="h-5 w-5"/></span><span className="text-xs font-semibold">Convert</span></Link>
        </div>
      </div>

      <div className="rounded-3xl border border-white/[0.06] bg-[#0b0c10] p-5 sm:p-7">
        <div className="flex items-center justify-between"><div><p className="text-sm font-medium">Trading overview</p><p className="mt-1 text-xs text-white/30">Your account at a glance</p></div><TrendingUp className="h-4 w-4 text-emerald-400"/></div>
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6">
          <div><p className="text-[11px] text-white/35">Available</p><p className="mt-1 text-lg font-semibold tabular-nums">{balanceVisible ? formatUsd(account.balance) : "••••"}</p></div>
          <div><p className="text-[11px] text-white/35">Wallet</p><p className="mt-1 text-lg font-semibold tabular-nums">{balanceVisible ? formatUsd(holdingsValue) : "••••"}</p></div>
          <div><p className="text-[11px] text-white/35">Open positions</p><p className="mt-1 text-lg font-semibold">{account.positions.length}</p></div>
          <div><p className="text-[11px] text-white/35">Margin used</p><p className="mt-1 text-lg font-semibold tabular-nums">{balanceVisible ? formatUsd(lockedMargin) : "••••"}</p></div>
        </div>
        <Link to="/trade" className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500">Open trading terminal <ArrowUpRight className="h-4 w-4"/></Link>
      </div>
    </section>

    <section className="mt-4 rounded-3xl border border-white/[0.06] bg-[#0b0c10] px-4 py-5 sm:px-6 sm:py-6">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div><h2 className="font-semibold">Your assets</h2><p className="mt-1 text-xs text-white/30">Portfolio value by market</p></div>
        <Link to="/portfolio" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-500 hover:text-blue-400">View wallet <ChevronRight className="h-4 w-4"/></Link>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {walletAssets.map((asset) => <Link key={asset.id} to="/asset/$symbol" params={{symbol:asset.symbol.toLowerCase()}} className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4 transition hover:border-white/[0.12] hover:bg-white/[0.04]">
          <div className="flex items-center justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/[0.06]">{asset.image?<img src={asset.image} alt="" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-xs font-semibold">{asset.symbol.slice(0,1)}</div>}</div><div className="min-w-0"><p className="truncate text-sm font-semibold">{asset.symbol.toUpperCase()}</p><p className="truncate text-xs text-white/30">{asset.name}</p></div></div><span className={asset.price_change_percentage_24h >= 0 ? "text-xs text-emerald-400" : "text-xs text-red-400"}>{asset.price_change_percentage_24h >= 0 ? "+" : ""}{asset.price_change_percentage_24h.toFixed(2)}%</span></div>
          <div className="mt-5 flex items-end justify-between gap-2"><div><p className="text-[11px] text-white/30">Position</p><p className="mt-1 text-sm text-white/65">{asset.quantity ? asset.quantity.toLocaleString("en-US",{maximumFractionDigits:8}) : "0"} {asset.symbol.toUpperCase()}</p></div><p className="text-base font-semibold tabular-nums">{balanceVisible ? formatUsd(asset.value) : "••••"}</p></div>
        </Link>)}
      </div>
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
