import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, BarChart3, Flame, Search, Star, TrendingUp } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatCompactUsd, formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/markets")({ component: Markets });

const tabs = ["All", "Crypto", "Perpetuals", "Memecoins", "Watchlist"];
const memeSymbols = new Set(["doge", "pepe"]);

function Sparkline({ values, positive }: { values?: number[]; positive: boolean }) {
  if (!values || values.length < 2) return <span className="text-xs text-gray-400 dark:text-white/20">—</span>;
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
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-gray-500 dark:text-white/35">Discover</p>
            <h1 className="text-3xl font-semibold tracking-tight">Markets</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-white/40">Crypto prices and 24-hour market moves, refreshed automatically.</p>
          </div>
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-white/25" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="h-10 w-full rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50 dark:bg-white/[0.03] pl-10 pr-4 text-sm outline-none placeholder:text-gray-400 dark:text-white/25 focus:border-white/20" placeholder="Search assets, pairs..." />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-gray-500 dark:text-white/40">Tracked market cap</span><BarChart3 className="h-4 w-4 text-gray-400 dark:text-white/25" /></div>
            <p className="mt-3 text-2xl font-semibold">{formatCompactUsd(trackedCap)}</p>
            <p className="mt-1 text-xs text-gray-500 dark:text-white/35">Combined cap of listed assets</p>
          </div>
          <div className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-gray-500 dark:text-white/40">Tracked 24h volume</span><TrendingUp className="h-4 w-4 text-gray-400 dark:text-white/25" /></div>
            <p className="mt-3 text-2xl font-semibold">{formatCompactUsd(trackedVolume)}</p>
            <p className="mt-1 text-xs text-gray-500 dark:text-white/35">Across the assets shown below</p>
          </div>
          <div className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-gray-500 dark:text-white/40">Market feed</span><span className={`h-2 w-2 rounded-full ${isLive ? "bg-emerald-400" : "bg-amber-400"}`} /></div>
            <p className="mt-3 text-2xl font-semibold">{isLive ? "Live prices" : "Sample prices"}</p>
            <p className="mt-1 text-xs text-gray-500 dark:text-white/35">{isLive && updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · refreshes every minute` : "Waiting for public market feed"}</p>
          </div>
        </div>

        <div className="mt-7 flex items-center gap-2 overflow-x-auto border-b border-gray-200 dark:border-white/[0.07] pb-3">
          {tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${activeTab === tab ? "bg-white font-medium text-black" : "text-gray-500 dark:text-white/40 hover:bg-gray-50 dark:bg-white/[0.05] hover:text-gray-900 dark:text-white"}`}>{tab}</button>)}
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-gray-500 dark:text-white/35">{activeTab === "Watchlist" ? `${visibleAssets.length} saved asset(s)` : `${visibleAssets.length} assets shown`}</p><label className="flex items-center gap-2 text-xs text-gray-500 dark:text-white/35">Sort by <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-lg border border-gray-200 dark:border-white/10 bg-[#111] px-3 py-2 text-xs text-gray-900 dark:text-white/75 outline-none"><option value="market_cap">Market cap</option><option value="change">24h change</option><option value="volume">24h volume</option></select></label></div>
        <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a]">
          <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_100px_80px] gap-4 border-b border-gray-200 dark:border-white/[0.07] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-400 dark:text-white/25 md:grid">
            <span>Asset</span><span>Price</span><span>24h</span><span>Volume</span><span>Market cap</span><span>7D trend</span><span />
          </div>
          <div className="divide-y divide-white/[0.06]">
            {visibleAssets.map((asset) => {
              const positive = asset.price_change_percentage_24h >= 0;
              const symbol = asset.symbol.toUpperCase();
              return (
                <Link key={asset.id} to="/asset/$symbol" params={{ symbol: asset.symbol.toLowerCase() }} className="grid grid-cols-2 gap-3 px-4 py-4 transition hover:bg-white dark:bg-[#12151a] md:grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] md:items-center md:gap-4 md:px-5">
                  <div className="flex items-center gap-3">
                    <button aria-label={watchlist.includes(symbol) ? "Remove from watchlist" : "Add to watchlist"} onClick={(event) => { event.preventDefault(); event.stopPropagation(); toggleWatch(symbol); }} className={watchlist.includes(symbol) ? "text-yellow-400" : "text-gray-400 dark:text-white/20 hover:text-yellow-400"}><Star className="h-4 w-4" fill={watchlist.includes(symbol) ? "currentColor" : "none"} /></button>
                    <div className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-white/[0.07] text-[11px] font-bold">{asset.image ? <img src={asset.image} alt="" className="h-full w-full object-cover" /> : symbol.slice(0, 1)}</div>
                    <div><div className="flex items-center gap-2"><span className="text-sm font-medium">{symbol}</span>{memeSymbols.has(asset.symbol.toLowerCase()) && <span className="rounded bg-orange-400/10 px-1.5 py-0.5 text-[9px] font-medium text-orange-300">MEME</span>}</div><p className="text-xs text-gray-500 dark:text-white/30">{asset.name}</p></div>
                  </div>
                  <div className="text-right md:text-left"><p className="text-sm font-medium">{formatMarketPrice(asset.current_price)}</p><p className="text-[10px] text-gray-400 dark:text-white/25 md:hidden">Crypto</p></div>
                  <div className={`text-right text-sm font-medium md:text-left ${positive ? "text-emerald-400" : "text-red-400"}`}>{positive ? <ArrowUp className="mr-1 inline h-3 w-3" /> : <ArrowDown className="mr-1 inline h-3 w-3" />}{positive ? "+" : ""}{asset.price_change_percentage_24h.toFixed(2)}%</div>
                  <div className="hidden text-sm text-gray-900 dark:text-white/55 md:block">{formatCompactUsd(asset.total_volume)}</div>
                  <div className="hidden text-sm text-gray-900 dark:text-white/55 md:block">{formatCompactUsd(asset.market_cap)}</div>
                  <div className="hidden md:block"><Sparkline values={asset.sparkline_in_7d?.price} positive={(asset.sparkline_in_7d?.price.at(-1) ?? asset.current_price) >= (asset.sparkline_in_7d?.price[0] ?? asset.current_price)} /></div>
                  <div className="hidden md:block"><span className="rounded-lg border border-gray-200 dark:border-white/[0.08] px-3 py-1.5 text-xs text-gray-900 dark:text-white/55">Details</span></div>
                </Link>
              );
            })}
            {visibleAssets.length === 0 && <div className="p-10 text-center"><p className="text-sm text-gray-900 dark:text-white/50">No matching assets</p><p className="mt-1 text-xs text-gray-400 dark:text-white/25">Try another search or market category.</p></div>}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-5">
            <div className="flex items-center justify-between"><div><h2 className="font-medium">Top gainers</h2><p className="mt-1 text-xs text-gray-500 dark:text-white/35">Strongest moves in the last 24h</p></div><ArrowUp className="h-4 w-4 text-emerald-400" /></div>
            <div className="mt-4 space-y-1">{gainers.map((asset) => <div key={asset.id} className="flex items-center justify-between rounded-xl p-3 hover:bg-gray-50 dark:bg-white/[0.03]"><span className="text-sm">{asset.symbol.toUpperCase()}/USDT</span><span className="text-sm font-medium text-emerald-400">+{asset.price_change_percentage_24h.toFixed(2)}%</span></div>)}</div>
          </div>
          <div className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-5">
            <div className="flex items-center justify-between"><div><h2 className="font-medium">Watchlist</h2><p className="mt-1 text-xs text-gray-500 dark:text-white/35">Saved across visits on this device</p></div><Flame className="h-4 w-4 text-orange-400" /></div>
            <div className="mt-4 flex flex-wrap gap-2">{watchlist.length ? watchlist.map((symbol) => <button key={symbol} onClick={() => setSearch(symbol)} className="rounded-lg border border-gray-200 dark:border-white/[0.08] px-3 py-2 text-xs text-gray-900 dark:text-white/65 hover:border-white/20">{symbol}</button>) : <p className="text-xs text-gray-500 dark:text-white/30">Tap the star beside an asset to add it here.</p>}</div>
          </div>
        </div>
        <p className="mt-5 text-center text-[10px] text-gray-400 dark:text-white/25">Crypto prices are informational and may be delayed. Forex and commodities markets are not connected yet. Demo order execution is not connected to an exchange.</p>
      </div>
    </KyvenShell>
  );
}
