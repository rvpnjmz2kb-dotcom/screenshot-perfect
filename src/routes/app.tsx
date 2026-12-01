import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronRight, Eye, EyeOff, MessageSquare, Plus, Repeat2, TrendingUp } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatUsd, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketChart, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/app")({ component: Dashboard });

const assetFallbacks = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "SOL", name: "Solana" },
  { symbol: "AAPL", name: "Apple" },
  { symbol: "GOOGL", name: "Alphabet" },
  { symbol: "USD", name: "United States Dollars" },
];

function Dashboard() {
  const account = useDemoAccount();
  const { assets, isLive } = useMarketData();
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [assetTab, setAssetTab] = useState<"Top Assets" | "Overview" | "Categories">("Top Assets");
  const selectedAsset = assets.find((asset) => asset.symbol.toUpperCase() === "BTC") ?? assets[0];
  const { points } = useMarketChart(selectedAsset?.id ?? "bitcoin", 30);

  const holdingsValue = account.holdings.reduce((sum, holding) => {
    const mark = assets.find((asset) => asset.symbol.toUpperCase() === holding.symbol.toUpperCase())?.current_price ?? holding.averageBuyPrice;
    return sum + holding.quantity * mark;
  }, 0);
  const equity = account.balance + holdingsValue;
  const topAssets = useMemo(() => assetFallbacks.map((fallback) => {
    const live = assets.find((asset) => asset.symbol.toUpperCase() === fallback.symbol);
    const holding = account.holdings.find((item) => item.symbol.toUpperCase() === fallback.symbol);
    const quantity = holding?.quantity ?? 0;
    return {
      ...fallback,
      live,
      quantity,
      value: quantity * (live?.current_price ?? holding?.averageBuyPrice ?? 0),
    };
  }), [assets, account.holdings]);

  const chartPoints = points.slice(-26);
  const chartValues = chartPoints.length ? chartPoints.map((point) => point.price) : [100, 103, 101, 108, 105, 112, 109, 115, 111, 118, 116, 121];
  const chartMin = Math.min(...chartValues);
  const chartMax = Math.max(...chartValues);
  const chartRange = chartMax - chartMin || 1;
  const chartPath = chartValues.map((value, index) => {
    const x = 10 + (index / Math.max(1, chartValues.length - 1)) * 76;
    const y = 84 - ((value - chartMin) / chartRange) * 58;
    return (index ? "L" : "M") + ` ${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(" ");

  return (
    <KyvenShell>
      <div className="min-h-screen bg-background px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[760px] space-y-4">

          <section className="rounded-[24px] border border-border bg-card px-5 py-6 sm:px-7">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[17px] font-semibold text-muted-foreground">Total Balance</h1>
                  <button onClick={() => setBalanceVisible((v) => !v)} aria-label="Toggle balance visibility">
                    {balanceVisible ? <EyeOff className="h-5 w-5 text-muted-foreground/70" /> : <Eye className="h-5 w-5 text-muted-foreground/70" />}
                  </button>
                </div>
                <p className="mt-1 text-[42px] font-bold tracking-tight">{balanceVisible ? formatUsd(equity) : "••••"}</p>
              </div>
              <button className="mt-3 text-xl font-bold tracking-[0.25em] text-muted-foreground">•••</button>
            </div>

            <div className="mt-20 grid grid-cols-4 gap-2 sm:mt-16">
              {[
                { label: "Deposit", icon: Plus, to: "/deposit" },
                { label: "Withdraw", icon: ArrowUpRight, to: "/withdraw" },
                { label: "Trade", icon: TrendingUp, to: "/trade" },
                { label: "Convert", icon: Repeat2, to: "/convert" },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.label} to={action.to} className="flex flex-col items-center gap-3">
                    <span className="grid h-20 w-20 place-items-center rounded-full bg-muted/70 sm:h-16 sm:w-16">
                      <Icon className="h-7 w-7 text-foreground" strokeWidth={1.8} />
                    </span>
                    <span className="text-[16px] font-bold">{action.label}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="rounded-[24px] border border-border bg-card px-6 py-7 sm:px-8">
            <div className="flex gap-8 border-b border-border">
              {(["Top Assets", "Overview", "Categories"] as const).map((tab) => (
                <button key={tab} onClick={() => setAssetTab(tab)} className={`relative pb-4 text-[17px] font-bold ${assetTab === tab ? "text-foreground" : "text-muted-foreground"}`}>
                  {tab}
                  {assetTab === tab && <span className="absolute bottom-0 left-0 h-[3px] w-full bg-primary" />}
                </button>
              ))}
            </div>

            {assetTab === "Top Assets" ? (
              <div className="pt-10">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-[17px] font-bold text-muted-foreground">Top Assets</h2>
                  <Link to="/portfolio" className="flex items-center gap-2 text-[17px] font-bold text-primary">
                    View all assets <ChevronRight className="h-5 w-5" />
                  </Link>
                </div>
                <div>
                  {topAssets.map((asset) => (
                    <div key={asset.symbol} className="flex items-center justify-between border-b border-border/70 py-5 last:border-b-0">
                      <div className="flex min-w-0 items-center gap-4">
                        <div className={`grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full ${asset.symbol === "BTC" ? "bg-orange-500" : asset.symbol === "ETH" ? "bg-violet-500" : asset.symbol === "SOL" ? "bg-violet-500" : asset.symbol === "USD" ? "bg-blue-600" : "bg-white"}`}>
                          {asset.live?.image ? <img src={asset.live.image} alt="" className="h-full w-full object-cover" /> : <span className={`text-xl font-bold ${asset.symbol === "USD" || asset.symbol === "BTC" ? "text-white" : "text-black"}`}>{asset.symbol === "AAPL" ? "●" : asset.symbol === "GOOGL" ? "G" : asset.symbol === "USD" ? "$" : asset.symbol[0]}</span>}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[20px] font-bold">{asset.name}</p>
                          <p className="mt-1 text-[18px] font-semibold text-muted-foreground">{asset.symbol}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[20px] font-bold">{balanceVisible ? formatUsd(asset.value) : "••••"}</p>
                        <p className="mt-1 text-[18px] font-semibold text-muted-foreground">{balanceVisible ? `${asset.quantity.toLocaleString("en-US", { maximumFractionDigits: 8 })} ${asset.symbol}` : "••••"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">
                {assetTab === "Overview" ? "Your portfolio overview will appear here." : "Asset categories will appear here."}
              </div>
            )}
          </section>

          <section className="rounded-[24px] border border-border bg-card px-6 py-7 sm:px-8">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-muted-foreground">Trading progress</h2>
              <span className="text-[28px] font-bold">0%</span>
            </div>
            <div className="mt-10 h-6 rounded-full bg-emerald-900/80 p-0.5">
              <div className="h-full w-0 rounded-full bg-emerald-400" />
            </div>

            <div className="mt-20 flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-muted-foreground">Signal strength</h2>
              <span className="text-[28px] font-bold text-red-500">0%</span>
            </div>
            <div className="mt-10 grid grid-cols-15 gap-2">
              {Array.from({ length: 15 }).map((_, index) => <span key={index} className="h-6 rounded-sm bg-red-700/80" />)}
            </div>
          </section>

          <section className="rounded-[24px] border border-border bg-card px-6 py-7 sm:px-8">
            <div className="flex items-center justify-between">
              <h2 className="text-[30px] font-bold">Trade</h2>
              <Link to="/trade" className="rounded-xl bg-primary px-6 py-3 text-[18px] font-bold text-primary-foreground">Hide chart <span className="ml-2">◫</span></Link>
            </div>

            <div className="mt-8 flex items-center gap-5 overflow-hidden border-b border-border pb-4 text-[20px] font-bold text-muted-foreground">
              <span>⌕ <b>{selectedAsset?.symbol?.toUpperCase() ?? "BTC"}</b></span>
              <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-muted-foreground">+</span>
              <span>1m</span><span>30m</span><span>1h</span><span className="rounded-xl bg-muted px-3 py-2">D</span><span>⌁</span>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl bg-background">
              <div className="flex items-center justify-between px-4 pt-3">
                <div>
                  <p className="text-[18px] font-bold">◉ {selectedAsset?.name ?? "Bitcoin"} <span className="ml-2 text-orange-500">D</span></p>
                  <p className="mt-2 text-[17px] font-bold text-red-500">{selectedAsset ? formatMarketPrice(selectedAsset.current_price) : "—"} <span>−1.27%</span></p>
                  <p className="mt-2 text-[16px] font-bold text-muted-foreground">Vol</p>
                </div>
                <div className="text-right text-sm text-muted-foreground">LIVE<br />{isLive ? "Market" : "Demo"}</div>
              </div>
              <div className="h-64 w-full px-2 py-3">
                <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="kyvenChartFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="currentColor" stopOpacity=".16" />
                      <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={`${chartPath} L 86 100 L 10 100 Z`} fill="url(#kyvenChartFill)" className="text-primary" />
                  <path d={chartPath} fill="none" stroke="currentColor" strokeWidth="1.2" className="text-primary" />
                  {[25, 50, 75].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="currentColor" strokeOpacity=".08" />)}
                </svg>
              </div>
              <div className="flex justify-between px-5 pb-4 text-xs font-semibold text-muted-foreground"><span>Nov</span><span>Dec</span></div>
            </div>

            <div className="mt-6 grid grid-cols-3 rounded-2xl border border-border bg-muted/50 p-1">
              <Link to="/trade" className="rounded-xl bg-emerald-500 px-4 py-4 text-center text-[18px] font-bold text-white">Buy</Link>
              <Link to="/trade" className="px-4 py-4 text-center text-[18px] font-bold text-muted-foreground">Sell</Link>
              <Link to="/convert" className="px-4 py-4 text-center text-[18px] font-bold text-muted-foreground">Convert</Link>
            </div>
          </section>

        </div>
      </div>

      <Link to="/alerts" aria-label="Open support" className="fixed bottom-6 right-5 z-40 grid h-16 w-16 place-items-center rounded-full bg-blue-600 text-white shadow-xl">
        <MessageSquare className="h-7 w-7" />
      </Link>
    </KyvenShell>
  );
}
