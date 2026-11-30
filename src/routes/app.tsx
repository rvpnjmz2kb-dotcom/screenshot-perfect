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

  return <KyvenShell><div className="min-h-full bg-[#f7f8fa] text-[#111827] dark:bg-[#f5f7fa] dark:bg-[#0b0d10] dark:text-gray-900 dark:text-white">
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-xs font-medium text-gray-500 dark:text-gray-500 dark:text-white/40">Dashboard</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Overview</h1></div>
        <Link to="/trade" className="rounded-xl bg-[#111827] px-4 py-2.5 text-xs font-semibold text-gray-900 dark:text-white transition hover:opacity-90 dark:bg-white dark:text-black">Trade now</Link>
      </div>

      <section className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-200 dark:border-white/[0.07] dark:bg-white dark:bg-[#12151a]">
          <div className="flex items-start justify-between"><div><p className="text-sm text-gray-500 dark:text-gray-500 dark:text-white/40">Total balance</p><div className="mt-2 flex items-center gap-3"><p className="text-4xl font-semibold tracking-tight tabular-nums">{balanceVisible?formatUsd(equity):"••••••"}</p><button onClick={()=>setBalanceVisible(!balanceVisible)}>{balanceVisible?<Eye className="h-4 w-4 text-gray-400"/>:<EyeOff className="h-4 w-4 text-gray-400"/>}</button></div><p className="mt-2 text-xs text-emerald-500">+2.84% today</p></div><Link to="/portfolio" className="text-xs font-medium text-gray-500 hover:text-black dark:text-gray-500 dark:text-white/45 dark:hover:text-gray-900 dark:text-white">View portfolio</Link></div>
          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-gray-100 pt-5 dark:border-white/[0.06]">
            <div><p className="text-[11px] text-gray-400 dark:text-gray-500 dark:text-white/35">Available</p><p className="mt-1 text-sm font-semibold">{balanceVisible?formatUsd(account.balance):"••••"}</p></div>
            <div><p className="text-[11px] text-gray-400 dark:text-gray-500 dark:text-white/35">Invested</p><p className="mt-1 text-sm font-semibold">{balanceVisible?formatUsd(holdingsValue):"••••"}</p></div>
            <div><p className="text-[11px] text-gray-400 dark:text-gray-500 dark:text-white/35">P&amp;L</p><p className={`mt-1 text-sm font-semibold ${unrealizedPnl>=0?"text-emerald-500":"text-red-500"}`}>{balanceVisible?formatUsd(unrealizedPnl):"••••"}</p></div>
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-200 dark:border-white/[0.07] dark:bg-white dark:bg-[#12151a]">
          <div className="flex items-center justify-between"><div><p className="font-semibold">Quick actions</p><p className="mt-1 text-xs text-gray-400 dark:text-gray-500 dark:text-white/35">Manage your account</p></div><Wallet className="h-4 w-4 text-gray-400"/></div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link to="/deposit" className="rounded-xl border border-gray-200 p-4 text-xs font-medium hover:bg-gray-50 dark:border-gray-200 dark:border-white/[0.07] dark:hover:bg-gray-50 dark:bg-white/[0.03]"><Plus className="mb-3 h-4 w-4"/>Deposit</Link>
            <Link to="/withdraw" className="rounded-xl border border-gray-200 p-4 text-xs font-medium hover:bg-gray-50 dark:border-gray-200 dark:border-white/[0.07] dark:hover:bg-gray-50 dark:bg-white/[0.03]"><ArrowUpFromLine className="mb-3 h-4 w-4"/>Withdraw</Link>
            <Link to="/convert" className="rounded-xl border border-gray-200 p-4 text-xs font-medium hover:bg-gray-50 dark:border-gray-200 dark:border-white/[0.07] dark:hover:bg-gray-50 dark:bg-white/[0.03]"><Repeat2 className="mb-3 h-4 w-4"/>Swap</Link>
            <Link to="/activity" className="rounded-xl border border-gray-200 p-4 text-xs font-medium hover:bg-gray-50 dark:border-gray-200 dark:border-white/[0.07] dark:hover:bg-gray-50 dark:bg-white/[0.03]"><LineChart className="mb-3 h-4 w-4"/>Activity</Link>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-200 dark:border-white/[0.07] dark:bg-white dark:bg-[#12151a]">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-white/[0.06]"><div><h2 className="font-semibold">Markets</h2><p className="mt-1 text-xs text-gray-400 dark:text-gray-500 dark:text-white/35">Track assets across global markets</p></div><Link to="/markets" className="text-xs text-gray-500 hover:text-black dark:text-gray-500 dark:text-white/45 dark:hover:text-gray-900 dark:text-white">View all</Link></div>
        <div className="grid gap-0 md:grid-cols-2 xl:grid-cols-3">{assets.slice(0,6).map(asset=><Link key={asset.id} to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} className="border-b border-gray-100 p-5 transition hover:bg-gray-50 md:border-r dark:border-white/[0.06] dark:hover:bg-white dark:bg-[#12151a]"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="h-9 w-9 overflow-hidden rounded-full bg-gray-100 dark:bg-white/[0.06]">{asset.image?<img src={asset.image} alt="" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-xs font-semibold">{asset.symbol[0]}</div>}</div><div><p className="text-sm font-semibold">{asset.symbol.toUpperCase()}</p><p className="text-[11px] text-gray-400 dark:text-gray-500 dark:text-white/30">{asset.name}</p></div></div><span className={asset.price_change_percentage_24h>=0?"text-xs text-emerald-500":"text-xs text-red-500"}>{asset.price_change_percentage_24h>=0?"+":""}{asset.price_change_percentage_24h.toFixed(2)}%</span></div><p className="mt-5 text-lg font-semibold tabular-nums">{formatMarketPrice(asset.current_price)}</p></Link>)}</div>
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-200 dark:border-white/[0.07] dark:bg-white dark:bg-[#12151a]">
          <div className="flex items-center justify-between border-b border-gray-100 p-5 dark:border-white/[0.06]"><div><h2 className="font-semibold">Portfolio</h2><p className="mt-1 text-xs text-gray-400 dark:text-gray-500 dark:text-white/35">Your current crypto holdings</p></div><Link to="/portfolio" className="text-xs text-gray-500 dark:text-gray-500 dark:text-white/45">View all</Link></div>
          <div className="divide-y divide-gray-100 dark:divide-white/[0.06]">{walletAssets.slice(0,5).map(asset=><Link key={asset.id} to="/asset/$symbol" params={{symbol:asset.symbol.toLowerCase()}} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-50 dark:bg-white/[0.02]"><div className="flex items-center gap-3"><div className="h-9 w-9 overflow-hidden rounded-full bg-gray-100 dark:bg-white/[0.06]">{asset.image?<img src={asset.image} alt="" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-xs font-semibold">{asset.symbol[0]}</div>}</div><div><p className="text-sm font-medium">{asset.symbol.toUpperCase()}</p><p className="text-[11px] text-gray-400 dark:text-gray-500 dark:text-white/30">{asset.quantity.toLocaleString("en-US",{maximumFractionDigits:8})}</p></div></div><div className="text-right"><p className="text-sm font-semibold">{balanceVisible?formatUsd(asset.value):"••••"}</p><p className={asset.price_change_percentage_24h>=0?"text-[11px] text-emerald-500":"text-[11px] text-red-500"}>{asset.price_change_percentage_24h>=0?"+":""}{asset.price_change_percentage_24h.toFixed(2)}%</p></div></Link>)}</div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-200 dark:border-white/[0.07] dark:bg-white dark:bg-[#12151a]">
          <div className="flex items-center justify-between border-b border-gray-100 p-5 dark:border-white/[0.06]"><div><h2 className="font-semibold">Top movers</h2><p className="mt-1 text-xs text-gray-400 dark:text-gray-500 dark:text-white/35">24h market performance</p></div><Flame className="h-4 w-4 text-orange-400"/></div>
          <div className="p-3">{movers.map((asset,index)=><Link to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} key={asset.id} className="flex items-center justify-between rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-gray-50 dark:bg-white/[0.03]"><div className="flex items-center gap-3"><span className="w-5 text-[10px] text-gray-400 dark:text-gray-400 dark:text-white/25">0{index+1}</span><span className="text-sm font-medium">{asset.symbol.toUpperCase()}</span></div><span className={asset.price_change_percentage_24h>=0?"text-xs text-emerald-500":"text-xs text-red-500"}>{asset.price_change_percentage_24h>=0?"+":""}{asset.price_change_percentage_24h.toFixed(2)}%</span></Link>)}</div>
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-200 dark:border-white/[0.07] dark:bg-white dark:bg-[#12151a]">
        <div className="flex items-center justify-between border-b border-gray-100 p-5 dark:border-white/[0.06]"><div><h2 className="font-semibold">Recent activity</h2><p className="mt-1 text-xs text-gray-400 dark:text-gray-500 dark:text-white/35">Latest account activity</p></div><Link to="/activity" className="text-xs text-gray-500 dark:text-gray-500 dark:text-white/45">View all</Link></div>
        {recentEvents.length?<div className="divide-y divide-gray-100 dark:divide-white/[0.06]">{recentEvents.slice(0,4).map(event=><div key={event.id} className="flex items-center justify-between px-5 py-4"><div><p className="text-sm font-medium">{event.title}</p><p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500 dark:text-white/30">{event.detail} · {formatEventTime(event.createdAt)}</p></div><span className={event.amount>=0?"text-sm text-emerald-500":"text-sm text-gray-500 dark:text-gray-900 dark:text-white/60"}>{event.amount>=0?"+":"−"}{formatUsd(Math.abs(event.amount))}</span></div>)}</div>:<div className="p-8 text-center text-xs text-gray-400">No recent activity</div>}
      </section>
    </div>
  </div></KyvenShell>;
}
}
