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

  return <KyvenShell><div className="mx-auto max-w-[1450px] px-4 py-5 sm:px-6 lg:px-8">
    <div className="mb-6 flex items-center justify-between gap-4">
      <div><p className="text-xs font-medium text-white/40">Overview</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Welcome back</h1></div>
      <span className="rounded-full border border-emerald-400/15 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-medium text-emerald-400">{isLive ? "Markets live" : "Markets available"}</span>
    </div>

    <section className="grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
      <div className="overflow-hidden rounded-[28px] border border-white/[0.07] bg-[#101116]">
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div><p className="text-sm text-white/40">Total portfolio</p><div className="mt-2 flex items-center gap-3"><p className="text-4xl font-semibold tracking-tight tabular-nums">{balanceVisible ? formatUsd(equity) : "••••••"}</p><button onClick={() => setBalanceVisible(!balanceVisible)} className="text-white/35 hover:text-white">{balanceVisible ? <Eye className="h-4 w-4"/> : <EyeOff className="h-4 w-4"/>}</button></div><p className="mt-2 text-xs text-emerald-400">+2.84% today</p></div>
            <Link to="/portfolio" className="rounded-xl border border-white/[0.08] px-3 py-2 text-xs font-semibold text-white/60 hover:border-white/[0.16] hover:text-white">Portfolio</Link>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-5">
            <div><p className="text-[11px] text-white/35">Available</p><p className="mt-1 text-sm font-semibold">{balanceVisible ? formatUsd(account.balance) : "••••"}</p></div>
            <div><p className="text-[11px] text-white/35">Invested</p><p className="mt-1 text-sm font-semibold">{balanceVisible ? formatUsd(holdingsValue) : "••••"}</p></div>
            <div><p className="text-[11px] text-white/35">Open trades</p><p className="mt-1 text-sm font-semibold">{account.positions.length}</p></div>
          </div>
        </div>
        <div className="grid grid-cols-4 border-t border-white/[0.06] bg-white/[0.02]">
          <Link to="/trade" className="flex flex-col items-center gap-2 px-3 py-4 text-xs font-medium hover:bg-white/[0.04]"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-500/10 text-blue-400"><LineChart className="h-4 w-4"/></span>Trade</Link>
          <Link to="/deposit" className="flex flex-col items-center gap-2 px-3 py-4 text-xs font-medium hover:bg-white/[0.04]"><span className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.05]"><Plus className="h-4 w-4"/></span>Deposit</Link>
          <Link to="/withdraw" className="flex flex-col items-center gap-2 px-3 py-4 text-xs font-medium hover:bg-white/[0.04]"><span className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.05]"><ArrowUpFromLine className="h-4 w-4"/></span>Withdraw</Link>
          <Link to="/convert" className="flex flex-col items-center gap-2 px-3 py-4 text-xs font-medium hover:bg-white/[0.04]"><span className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.05]"><Repeat2 className="h-4 w-4"/></span>Swap</Link>
        </div>
      </div>

      <div className="rounded-[28px] border border-white/[0.07] bg-[#101116] p-6">
        <div className="flex items-center justify-between"><div><p className="text-sm font-semibold">Your performance</p><p className="mt-1 text-xs text-white/35">Account snapshot</p></div><TrendingUp className="h-4 w-4 text-emerald-400"/></div>
        <div className="mt-7 space-y-5">
          <div className="flex items-center justify-between"><span className="text-xs text-white/40">Equity</span><span className="text-sm font-semibold">{balanceVisible ? formatUsd(equity) : "••••"}</span></div>
          <div className="h-px bg-white/[0.06]"/>
          <div className="flex items-center justify-between"><span className="text-xs text-white/40">Margin used</span><span className="text-sm font-semibold">{balanceVisible ? formatUsd(lockedMargin) : "••••"}</span></div>
          <div className="h-px bg-white/[0.06]"/>
          <div className="flex items-center justify-between"><span className="text-xs text-white/40">Unrealized P&amp;L</span><span className={unrealizedPnl >= 0 ? "text-sm font-semibold text-emerald-400" : "text-sm font-semibold text-red-400"}>{balanceVisible ? (unrealizedPnl >= 0 ? "+" : "−") + formatUsd(Math.abs(unrealizedPnl)) : "••••"}</span></div>
        </div>
        <Link to="/trade" className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold hover:bg-blue-500">Start trading <ArrowUpRight className="h-4 w-4"/></Link>
      </div>
    </section>

    <section className="mt-5 rounded-[28px] border border-white/[0.07] bg-[#101116] p-5 sm:p-6">
      <div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Markets</h2><p className="mt-1 text-xs text-white/35">Explore popular assets</p></div><Link to="/markets" className="flex items-center gap-1 text-xs font-medium text-white/45 hover:text-white">View all <ChevronRight className="h-3.5 w-3.5"/></Link></div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {assets.slice(0,6).map((asset)=><Link to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} key={asset.id} className="group rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 transition hover:border-white/[0.12] hover:bg-white/[0.035]">
          <div className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="h-9 w-9 overflow-hidden rounded-full bg-white/[0.06]">{asset.image?<img src={asset.image} alt="" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-xs font-semibold">{asset.symbol[0]}</div>}</div><div><p className="text-sm font-semibold">{asset.symbol.toUpperCase()}</p><p className="text-[11px] text-white/30">{asset.name}</p></div></div><span className={asset.price_change_percentage_24h>=0?"text-xs text-emerald-400":"text-xs text-red-400"}>{asset.price_change_percentage_24h>=0?"+":""}{asset.price_change_percentage_24h.toFixed(2)}%</span></div>
          <div className="mt-5 flex items-end justify-between"><p className="text-lg font-semibold tabular-nums">{formatMarketPrice(asset.current_price)}</p><span className="text-xs text-white/25">24h</span></div>
        </Link>)}
      </div>
    </section>

    <section className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
      <div className="rounded-[28px] border border-white/[0.07] bg-[#101116]">
        <div className="flex items-center justify-between border-b border-white/[0.06] p-5"><div><h2 className="font-semibold">Your assets</h2><p className="mt-1 text-xs text-white/35">Holdings at current market value</p></div><Link to="/portfolio" className="text-xs text-white/45 hover:text-white">View portfolio</Link></div>
        <div className="divide-y divide-white/[0.06]">{walletAssets.slice(0,5).map(asset=><Link key={asset.id} to="/asset/$symbol" params={{symbol:asset.symbol.toLowerCase()}} className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-white/[0.02]"><div className="flex items-center gap-3"><div className="h-9 w-9 overflow-hidden rounded-full bg-white/[0.06]">{asset.image?<img src={asset.image} alt="" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-xs font-semibold">{asset.symbol[0]}</div>}</div><div><p className="text-sm font-medium">{asset.symbol.toUpperCase()}</p><p className="text-[11px] text-white/30">{asset.quantity ? asset.quantity.toLocaleString("en-US",{maximumFractionDigits:8}) : "0"} {asset.symbol.toUpperCase()}</p></div></div><div className="text-right"><p className="text-sm font-semibold">{balanceVisible ? formatUsd(asset.value) : "••••"}</p><p className={asset.price_change_percentage_24h>=0?"text-[11px] text-emerald-400":"text-[11px] text-red-400"}>{asset.price_change_percentage_24h>=0?"+":""}{asset.price_change_percentage_24h.toFixed(2)}%</p></div></Link>)}</div>
      </div>
      <div className="rounded-[28px] border border-white/[0.07] bg-[#101116]">
        <div className="flex items-center justify-between border-b border-white/[0.06] p-5"><div><h2 className="font-semibold">Market movers</h2><p className="mt-1 text-xs text-white/35">Top 24h performers</p></div><Flame className="h-4 w-4 text-orange-400"/></div>
        <div className="p-3">{movers.slice(0,5).map((asset,index)=><Link to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} key={asset.id} className="flex items-center justify-between rounded-xl p-3 hover:bg-white/[0.03]"><div className="flex items-center gap-3"><span className="w-4 text-[10px] text-white/25">0{index+1}</span><div><p className="text-sm font-medium">{asset.symbol.toUpperCase()}</p><p className="text-[10px] text-white/30">{formatCompactUsd(asset.total_volume)} volume</p></div></div><span className={asset.price_change_percentage_24h>=0?"text-xs text-emerald-400":"text-xs text-red-400"}>{asset.price_change_percentage_24h>=0?"+":""}{asset.price_change_percentage_24h.toFixed(2)}%</span></Link>)}</div>
      </div>
    </section>

    <section className="mt-5 rounded-[28px] border border-white/[0.07] bg-[#101116]">
      <div className="flex items-center justify-between border-b border-white/[0.06] p-5"><div><h2 className="font-semibold">Recent activity</h2><p className="mt-1 text-xs text-white/35">Latest account activity</p></div><Link to="/activity" className="text-xs text-white/45 hover:text-white">View all</Link></div>
      {recentEvents.length ? <div className="divide-y divide-white/[0.06]">{recentEvents.slice(0,4).map(event=><div key={event.id} className="flex items-center justify-between gap-3 px-5 py-4"><div><p className="text-sm font-medium">{event.title}</p><p className="mt-1 text-[11px] text-white/30">{event.detail} · {formatEventTime(event.createdAt)}</p></div><span className={event.amount>=0?"text-sm text-emerald-400":"text-sm text-white/65"}>{event.amount>=0?"+":"−"}{formatUsd(Math.abs(event.amount))}</span></div>)}</div> : <div className="p-7 text-center text-xs text-white/30">No recent activity</div>}
    </section>
    <p className="mt-5 text-center text-[10px] text-white/20">Kyven demo account · No real funds or exchange execution</p>
  </div></KyvenShell>;
}
