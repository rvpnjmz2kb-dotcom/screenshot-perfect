import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, BarChart3, Flame, Search, Star, TrendingUp } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatCompactUsd, formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/markets")({
  head: () => ({ meta: [
    { title: "Crypto Markets | Kyven Markets" },
    { name: "description", content: "Compare crypto prices, market moves, trading volume, and saved assets in Kyven Markets." },
    { property: "og:title", content: "Crypto Markets | Kyven Markets" },
    { property: "og:description", content: "Compare crypto prices, market moves, trading volume, and saved assets in Kyven Markets." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Markets,
});

const tabs = ["All", "Crypto", "Perpetuals", "Memecoins", "Watchlist"];
const memeSymbols = new Set(["doge", "pepe"]);

function Sparkline({ values, positive }: { values?: number[] | undefined; positive: boolean }) {
  if (!values || values.length < 2) return <span className="text-xs text-muted-foreground/40">—</span>;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${28 - ((value - min) / range) * 24}`).join(" ");
  return <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-8 w-24 overflow-visible" aria-label={positive ? "Positive seven-day trend" : "Negative seven-day trend"}><polyline points={points} fill="none" stroke={positive ? "#34d399" : "#f87171"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /></svg>;
}

function Markets() {
  const { assets, isLive, updatedAt } = useMarketData();
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [watchlist, setWatchlist] = useState<string[]>(() => { if (typeof window === "undefined") return []; try { return JSON.parse(window.localStorage.getItem("kyven-watchlist-v1") || "[]") as string[]; } catch { return []; } });
  const [sortBy, setSortBy] = useState("market_cap");

  useEffect(() => { window.localStorage.setItem("kyven-watchlist-v1", JSON.stringify(watchlist)); }, [watchlist]);

  const visibleAssets = useMemo(() => assets.filter((asset) => {
    const matchesSearch = !search || asset.name.toLowerCase().includes(search.toLowerCase()) || asset.symbol.toLowerCase().includes(search.toLowerCase());
    const category = memeSymbols.has(asset.symbol.toLowerCase()) ? "Memecoins" : "Crypto";
    const matchesTab = activeTab === "All" || activeTab === "Crypto" || activeTab === "Perpetuals" || (activeTab === "Memecoins" && category === "Memecoins") || (activeTab === "Watchlist" && watchlist.includes(asset.symbol.toUpperCase()));
    return matchesSearch && matchesTab;
  }).sort((a, b) => sortBy === "change" ? b.price_change_percentage_24h - a.price_change_percentage_24h : sortBy === "volume" ? b.total_volume - a.total_volume : b.market_cap - a.market_cap), [assets, activeTab, search, sortBy, watchlist]);

  const trackedCap = assets.reduce((sum, asset) => sum + (asset.market_cap || 0), 0);
  const trackedVolume = assets.reduce((sum, asset) => sum + (asset.total_volume || 0), 0);
  const gainers = [...assets].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h).slice(0, 4);

  function toggleWatch(symbol: string) {
    setWatchlist((current) => current.includes(symbol) ? current.filter((item) => item !== symbol) : [...current, symbol]);
  }

  return (
    <KyvenShell>
      <div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground/70">Discover</p>
            <h1 className="text-3xl font-semibold tracking-tight">Markets</h1>
            <p className="mt-1 text-sm text-muted-foreground">Crypto prices and 24-hour market moves, refreshed automatically.</p>
          </div>
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="h-10 w-full rounded-xl border border-border bg-muted/40 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground/50 focus:border-border" placeholder="Search assets, pairs..." />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Tracked market cap</span><BarChart3 className="h-4 w-4 text-muted-foreground/50" /></div>
            <p className="mt-3 text-2xl font-semibold">{formatCompactUsd(trackedCap)}</p>
            <p className="mt-1 text-xs text-muted-foreground/70">Combined cap of listed assets</p>
          </div>
          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Tracked 24h volume</span><TrendingUp className="h-4 w-4 text-muted-foreground/50" /></div>
            <p className="mt-3 text-2xl font-semibold">{formatCompactUsd(trackedVolume)}</p>
            <p className="mt-1 text-xs text-muted-foreground/70">Across the assets shown below</p>
          </div>
          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Market feed</span><span className={`h-2 w-2 rounded-full ${isLive ? "bg-emerald-400" : "bg-amber-400"}`} /></div>
            <p className="mt-3 text-2xl font-semibold">{isLive ? "Live prices" : "Sample prices"}</p>
            <p className="mt-1 text-xs text-muted-foreground/70">{isLive && updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · refreshes every minute` : "Waiting for public market feed"}</p>
          </div>
        </div>

        <div className="mt-7 flex items-center gap-2 overflow-x-auto border-b border-border pb-3">
          {tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${activeTab === tab ? "bg-white font-medium text-black" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}>{tab}</button>)}
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted-foreground/70">{activeTab === "Watchlist" ? `${visibleAssets.length} saved asset(s)` : `${visibleAssets.length} assets shown`}</p><label className="flex items-center gap-2 text-xs text-muted-foreground/70">Sort by <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-lg border border-border bg-[#111] px-3 py-2 text-xs text-foreground/75 outline-none"><option value="market_cap">Market cap</option><option value="change">24h change</option><option value="volume">24h volume</option></select></label></div>
        <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card/60">
          <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_100px_80px] gap-4 border-b border-border px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/50 md:grid">
            <span>Asset</span><span>Price</span><span>24h</span><span>Volume</span><span>Market cap</span><span>7D trend</span><span />
          </div>
          <div className="divide-y divide-white/[0.06]">
            {visibleAssets.map((asset) => {
              const positive = asset.price_change_percentage_24h >= 0;
              const symbol = asset.symbol.toUpperCase();
              return (
                <Link key={asset.id} to="/asset/$symbol" params={{ symbol: asset.symbol.toLowerCase() }} className="grid grid-cols-2 gap-3 px-4 py-4 transition hover:bg-card/60 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] md:items-center md:gap-4 md:px-5">
                  <div className="flex items-center gap-3">
                    <button aria-label={watchlist.includes(symbol) ? "Remove from watchlist" : "Add to watchlist"} onClick={(event) => { event.preventDefault(); event.stopPropagation(); toggleWatch(symbol); }} className={watchlist.includes(symbol) ? "text-yellow-400" : "text-muted-foreground/40 hover:text-yellow-400"}><Star className="h-4 w-4" fill={watchlist.includes(symbol) ? "currentColor" : "none"} /></button>
                    <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-white/[0.07] text-[11px] font-bold">{asset.image ? <img src={asset.image} alt="" className="h-full w-full object-cover" /> : symbol.slice(0, 1)}</div>
                    <div><div className="flex items-center gap-2"><span className="text-sm font-medium">{symbol}</span>{memeSymbols.has(asset.symbol.toLowerCase()) && <span className="rounded bg-orange-400/10 px-1.5 py-0.5 text-[9px] font-medium text-orange-300">MEME</span>}</div><p className="text-xs text-muted-foreground/60">{asset.name}</p></div>
                  </div>
                  <div className="text-right md:text-left"><p className="text-sm font-medium">{formatMarketPrice(asset.current_price)}</p><p className="text-[10px] text-muted-foreground/50 md:hidden">Crypto</p></div>
                  <div className={`text-right text-sm font-medium md:text-left ${positive ? "text-emerald-400" : "text-red-400"}`}>{positive ? <ArrowUp className="mr-1 inline h-3 w-3" /> : <ArrowDown className="mr-1 inline h-3 w-3" />}{positive ? "+" : ""}{asset.price_change_percentage_24h.toFixed(2)}%</div>
                  <div className="hidden text-sm text-foreground/55 md:block">{formatCompactUsd(asset.total_volume)}</div>
                  <div className="hidden text-sm text-foreground/55 md:block">{formatCompactUsd(asset.market_cap)}</div>
                  <div className="hidden md:block"><Sparkline values={asset.sparkline_in_7d?.price} positive={(asset.sparkline_in_7d?.price.at(-1) ?? asset.current_price) >= (asset.sparkline_in_7d?.price[0] ?? asset.current_price)} /></div>
                  <div className="hidden md:block"><span className="rounded-lg border border-border px-3 py-1.5 text-xs text-foreground/55">Details</span></div>
                </Link>
              );
            })}
            {visibleAssets.length === 0 && <div className="p-10 text-center"><p className="text-sm text-muted-foreground">No matching assets</p><p className="mt-1 text-xs text-muted-foreground/50">Try another search or market category.</p></div>}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <div className="flex items-center justify-between"><div><h2 className="font-medium">Top gainers</h2><p className="mt-1 text-xs text-muted-foreground/70">Strongest moves in the last 24h</p></div><ArrowUp className="h-4 w-4 text-emerald-400" /></div>
            <div className="mt-4 space-y-1">{gainers.map((asset) => <div key={asset.id} className="flex items-center justify-between rounded-xl p-3 hover:bg-muted/40"><span className="text-sm">{asset.symbol.toUpperCase()}/USDT</span><span className="text-sm font-medium text-emerald-400">+{asset.price_change_percentage_24h.toFixed(2)}%</span></div>)}</div>
          </div>
          <div className="rounded-2xl border border-border bg-card/60 p-5">
            <div className="flex items-center justify-between"><div><h2 className="font-medium">Watchlist</h2><p className="mt-1 text-xs text-muted-foreground/70">Saved across visits on this device</p></div><Flame className="h-4 w-4 text-orange-400" /></div>
            <div className="mt-4 flex flex-wrap gap-2">{watchlist.length ? watchlist.map((symbol) => <button key={symbol} onClick={() => setSearch(symbol)} className="rounded-lg border border-border px-3 py-2 text-xs text-foreground/65 hover:border-border">{symbol}</button>) : <p className="text-xs text-muted-foreground/60">Tap the star beside an asset to add it here.</p>}</div>
          </div>
        </div>
        <p className="mt-5 text-center text-[10px] text-muted-foreground/50">Crypto prices are informational and may be delayed. Forex and commodities markets are not connected yet. Demo order execution is not connected to an exchange.</p>
      </div>
    </KyvenShell>
  );
}
