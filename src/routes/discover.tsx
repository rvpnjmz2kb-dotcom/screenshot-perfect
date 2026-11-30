import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, BarChart3, Flame, Search, Sparkles, TrendingUp, Zap } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatCompactUsd, formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/discover")({ component: Discover });

function Discover() {
  const { assets, isLive, updatedAt } = useMarketData();
  const gainers = [...assets].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h).slice(0, 5);
  const losers = [...assets].sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h).slice(0, 5);
  const volumeLeaders = [...assets].sort((a, b) => b.total_volume - a.total_volume).slice(0, 5);
  const momentum = [...assets].sort((a, b) => Math.abs(b.price_change_percentage_24h) - Math.abs(a.price_change_percentage_24h)).slice(0, 4);
  const totalVolume = assets.reduce((sum, asset) => sum + (asset.total_volume || 0), 0);

  const AssetRow = ({ asset, rank, metric }: { asset: (typeof assets)[number]; rank: number; metric: "change" | "volume" }) => {
    const positive = asset.price_change_percentage_24h >= 0;
    const symbol = asset.symbol.toUpperCase();
    return <Link to="/trade" search={{ symbol: `${symbol}/USDT` }} className="flex min-w-0 items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-white/[0.045]">
      <div className="flex min-w-0 items-center gap-3">
        <span className="w-4 text-xs text-gray-400 dark:text-white/25">{rank}</span>
        <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.07] text-[11px] font-bold">{asset.image ? <img src={asset.image} alt="" className="h-full w-full object-cover" /> : symbol.slice(0, 1)}</div>
        <div className="min-w-0"><p className="truncate text-sm font-medium">{asset.name}</p><p className="text-[11px] text-gray-500 dark:text-white/35">{symbol}/USDT</p></div>
      </div>
      <div className="shrink-0 text-right"><p className="text-sm font-medium">{metric === "volume" ? formatCompactUsd(asset.total_volume) : formatMarketPrice(asset.current_price)}</p><p className={`mt-0.5 text-xs ${positive ? "text-emerald-400" : "text-red-400"}`}>{positive ? "+" : ""}{asset.price_change_percentage_24h.toFixed(2)}%</p></div>
    </Link>;
  };

  return <KyvenShell>
    <div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-gray-500 dark:text-white/35">Explore the market</p><h1 className="text-3xl font-semibold tracking-tight">Discover</h1><p className="mt-2 text-sm text-gray-500 dark:text-white/40">Find momentum, compare market moves, and explore crypto assets.</p></div>
        <Link to="/markets" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-white/10 bg-white/[0.04] px-4 text-sm text-gray-900 dark:text-white/70 transition hover:bg-white/[0.08]"><Search className="h-4 w-4"/> Explore all markets</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-5"><div className="flex items-center justify-between"><span className="text-xs text-gray-500 dark:text-white/40">Assets tracked</span><BarChart3 className="h-4 w-4 text-gray-500 dark:text-white/30"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{assets.length}</p><p className="mt-1 text-xs text-gray-500 dark:text-white/30">Across the current crypto feed</p></div>
        <div className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-5"><div className="flex items-center justify-between"><span className="text-xs text-gray-500 dark:text-white/40">Combined 24h volume</span><TrendingUp className="h-4 w-4 text-gray-500 dark:text-white/30"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{formatCompactUsd(totalVolume)}</p><p className="mt-1 text-xs text-gray-500 dark:text-white/30">Volume across tracked assets</p></div>
        <div className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-5"><div className="flex items-center justify-between"><span className="text-xs text-gray-500 dark:text-white/40">Market data</span><span className={`h-2 w-2 rounded-full ${isLive ? "bg-emerald-400" : "bg-amber-400"}`}/></div><p className="mt-3 text-2xl font-semibold">{isLive ? "Live feed" : "Sample feed"}</p><p className="mt-1 text-xs text-gray-500 dark:text-white/30">{isLive && updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · refreshes every minute` : "Public market feed unavailable; showing fallback values"}</p></div>
      </div>

      <section className="mt-7 rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-gradient-to-br from-white/[0.07] to-white/[0.015] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-violet-300"/><h2 className="font-medium">Market momentum</h2></div><span className="rounded-full border border-gray-200 dark:border-white/10 px-2.5 py-1 text-[10px] text-gray-500 dark:text-white/40">Based on 24h price movement</span></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{momentum.map((asset, index) => { const positive = asset.price_change_percentage_24h >= 0; return <Link key={asset.id} to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} className="rounded-xl border border-gray-200 dark:border-white/[0.07] bg-black/20 p-4 transition hover:border-white/20"><div className="flex items-center justify-between"><span className="text-xs text-gray-500 dark:text-white/35">0{index + 1}</span>{positive ? <ArrowUpRight className="h-4 w-4 text-emerald-400"/> : <ArrowDownRight className="h-4 w-4 text-red-400"/>}</div><p className="mt-4 text-base font-semibold">{asset.symbol.toUpperCase()} <span className="text-xs font-normal text-gray-500 dark:text-white/35">{asset.name}</span></p><p className={`mt-1 text-xl font-semibold tabular-nums ${positive ? "text-emerald-400" : "text-red-400"}`}>{positive ? "+" : ""}{asset.price_change_percentage_24h.toFixed(2)}%</p><p className="mt-1 text-xs text-gray-500 dark:text-white/30">24h change</p></Link>; })}</div>
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-4 sm:p-5"><div className="flex items-center justify-between"><div><div className="flex items-center gap-2"><ArrowUpRight className="h-4 w-4 text-emerald-400"/><h2 className="font-medium">Top gainers</h2></div><p className="mt-1 text-xs text-gray-500 dark:text-white/35">Biggest positive moves over 24 hours</p></div><span className="text-[10px] text-gray-400 dark:text-white/25">24H</span></div><div className="mt-4 divide-y divide-white/[0.05]">{gainers.map((asset, index) => <AssetRow key={asset.id} asset={asset} rank={index + 1} metric="change"/>)}</div></section>
        <section className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-4 sm:p-5"><div className="flex items-center justify-between"><div><div className="flex items-center gap-2"><ArrowDownRight className="h-4 w-4 text-red-400"/><h2 className="font-medium">Top losers</h2></div><p className="mt-1 text-xs text-gray-500 dark:text-white/35">Biggest negative moves over 24 hours</p></div><span className="text-[10px] text-gray-400 dark:text-white/25">24H</span></div><div className="mt-4 divide-y divide-white/[0.05]">{losers.map((asset, index) => <AssetRow key={asset.id} asset={asset} rank={index + 1} metric="change"/>)}</div></section>
        <section className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-4 sm:p-5 xl:col-span-2"><div className="flex items-center justify-between"><div><div className="flex items-center gap-2"><Flame className="h-4 w-4 text-orange-300"/><h2 className="font-medium">Most traded</h2></div><p className="mt-1 text-xs text-gray-500 dark:text-white/35">Ranked by reported 24-hour trading volume</p></div><Zap className="h-4 w-4 text-gray-400 dark:text-white/25"/></div><div className="mt-4 grid gap-1 sm:grid-cols-2 xl:grid-cols-3">{volumeLeaders.map((asset, index) => <AssetRow key={asset.id} asset={asset} rank={index + 1} metric="volume"/>)}</div></section>
      </div>
      <div className="mt-6 flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-gray-50 dark:bg-white/[0.02] p-4 text-[11px] leading-relaxed text-gray-500 dark:text-white/30 sm:flex-row sm:items-center sm:justify-between"><span>Market rankings are calculated from the assets currently supplied by the public price feed. They are not trading signals or recommendations.</span><span className="shrink-0">Informational only · Demo trading</span></div>
    </div>
  </KyvenShell>;
}
