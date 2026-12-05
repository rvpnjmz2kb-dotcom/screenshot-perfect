import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, BarChart3, Flame, Search, Sparkles, TrendingUp, Zap } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatCompactUsd, formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/discover")({
  head: () => ({ meta: [
    { title: "Crypto Market Discovery | Kyven Markets" },
    { name: "description", content: "Find crypto market movers, compare price trends, and explore market activity in Kyven Markets." },
    { property: "og:title", content: "Crypto Market Discovery | Kyven Markets" },
    { property: "og:description", content: "Find crypto market movers, compare price trends, and explore market activity in Kyven Markets." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Discover,
});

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
    return <Link to="/trade" search={{ symbol: `${symbol}/USDT` }} className="flex min-w-0 items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-accent">
      <div className="flex min-w-0 items-center gap-3">
        <span className="w-4 text-xs text-muted-foreground">{rank}</span>
        <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-[11px] font-bold">{asset.image ? <img src={asset.image} alt="" className="h-full w-full object-cover" /> : symbol.slice(0, 1)}</div>
        <div className="min-w-0"><p className="truncate text-sm font-medium">{asset.name}</p><p className="text-[11px] text-muted-foreground">{symbol}/USDT</p></div>
      </div>
      <div className="shrink-0 text-right"><p className="text-sm font-medium">{metric === "volume" ? formatCompactUsd(asset.total_volume) : formatMarketPrice(asset.current_price)}</p><p className={`mt-0.5 text-xs ${positive ? "text-emerald-400" : "text-red-400"}`}>{positive ? "+" : ""}{asset.price_change_percentage_24h.toFixed(2)}%</p></div>
    </Link>;
  };

  return <KyvenShell>
    <div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Explore the market</p><h1 className="text-3xl font-semibold tracking-tight">Discover</h1><p className="mt-2 text-sm text-muted-foreground">Find momentum, compare market moves, and explore crypto assets.</p></div>
        <Link to="/markets" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-muted px-4 text-sm text-foreground transition hover:bg-accent"><Search className="h-4 w-4"/> Explore all markets</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Assets tracked</span><BarChart3 className="h-4 w-4 text-muted-foreground"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{assets.length}</p><p className="mt-1 text-xs text-muted-foreground">Across the current crypto feed</p></div>
        <div className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Combined 24h volume</span><TrendingUp className="h-4 w-4 text-muted-foreground"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{formatCompactUsd(totalVolume)}</p><p className="mt-1 text-xs text-muted-foreground">Volume across tracked assets</p></div>
        <div className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Market data</span><span className={`h-2 w-2 rounded-full ${isLive ? "bg-emerald-400" : "bg-amber-400"}`}/></div><p className="mt-3 text-2xl font-semibold">{isLive ? "Live feed" : "Sample feed"}</p><p className="mt-1 text-xs text-muted-foreground">{isLive && updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · refreshes every minute` : "Public market feed unavailable; showing fallback values"}</p></div>
      </div>

      <section className="mt-7 rounded-2xl border border-border bg-gradient-to-br from-muted to-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-violet-300"/><h2 className="font-medium">Market momentum</h2></div><span className="rounded-full border border-border px-2.5 py-1 text-[10px] text-muted-foreground">Based on 24h price movement</span></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{momentum.map((asset, index) => { const positive = asset.price_change_percentage_24h >= 0; return <Link key={asset.id} to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} className="rounded-xl border border-border bg-muted/60 p-4 transition hover:border-primary/40"><div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">0{index + 1}</span>{positive ? <ArrowUpRight className="h-4 w-4 text-emerald-400"/> : <ArrowDownRight className="h-4 w-4 text-red-400"/>}</div><p className="mt-4 text-base font-semibold">{asset.symbol.toUpperCase()} <span className="text-xs font-normal text-muted-foreground">{asset.name}</span></p><p className={`mt-1 text-xl font-semibold tabular-nums ${positive ? "text-emerald-400" : "text-red-400"}`}>{positive ? "+" : ""}{asset.price_change_percentage_24h.toFixed(2)}%</p><p className="mt-1 text-xs text-muted-foreground">24h change</p></Link>; })}</div>
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-5"><div className="flex items-center justify-between"><div><div className="flex items-center gap-2"><ArrowUpRight className="h-4 w-4 text-emerald-400"/><h2 className="font-medium">Top gainers</h2></div><p className="mt-1 text-xs text-muted-foreground">Biggest positive moves over 24 hours</p></div><span className="text-[10px] text-muted-foreground">24H</span></div><div className="mt-4 divide-y divide-border">{gainers.map((asset, index) => <AssetRow key={asset.id} asset={asset} rank={index + 1} metric="change"/>)}</div></section>
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-5"><div className="flex items-center justify-between"><div><div className="flex items-center gap-2"><ArrowDownRight className="h-4 w-4 text-red-400"/><h2 className="font-medium">Top losers</h2></div><p className="mt-1 text-xs text-muted-foreground">Biggest negative moves over 24 hours</p></div><span className="text-[10px] text-muted-foreground">24H</span></div><div className="mt-4 divide-y divide-border">{losers.map((asset, index) => <AssetRow key={asset.id} asset={asset} rank={index + 1} metric="change"/>)}</div></section>
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 xl:col-span-2"><div className="flex items-center justify-between"><div><div className="flex items-center gap-2"><Flame className="h-4 w-4 text-orange-300"/><h2 className="font-medium">Most traded</h2></div><p className="mt-1 text-xs text-muted-foreground">Ranked by reported 24-hour trading volume</p></div><Zap className="h-4 w-4 text-muted-foreground"/></div><div className="mt-4 grid gap-1 sm:grid-cols-2 xl:grid-cols-3">{volumeLeaders.map((asset, index) => <AssetRow key={asset.id} asset={asset} rank={index + 1} metric="volume"/>)}</div></section>
      </div>
      <div className="mt-6 flex flex-col gap-2 rounded-xl border border-border bg-muted/50 p-4 text-[11px] leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><span>Market rankings are calculated from the assets currently supplied by the public price feed. They are not trading signals or recommendations.</span><span className="shrink-0">Informational only · Demo trading</span></div>
    </div>
  </KyvenShell>;
}
