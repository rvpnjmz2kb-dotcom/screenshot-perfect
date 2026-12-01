import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, ChevronDown, ChevronRight, Eye, EyeOff, Menu, MessageCircle, Plus, Repeat2, Search, TrendingUp } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatUsd, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketChart, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/app")({ component: Dashboard });

const assets = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "SOL", name: "Solana" },
  { symbol: "AAPL", name: "Apple" },
  { symbol: "GOOGL", name: "Alphabet" },
  { symbol: "USD", name: "US Dollar" },
];

function Dashboard() {
  const account = useDemoAccount();
  const { assets: liveAssets } = useMarketData();
  const [visible, setVisible] = useState(true);
  const [tab, setTab] = useState<"Assets" | "Overview" | "Categories">("Assets");
  const btc = liveAssets.find((a) => a.symbol.toUpperCase() === "BTC") ?? liveAssets[0];
  const { points } = useMarketChart(btc?.id ?? "bitcoin", 40);

  const holdingsValue = account.holdings.reduce((sum, h) => {
    const market = liveAssets.find((a) => a.symbol.toUpperCase() === h.symbol.toUpperCase());
    return sum + h.quantity * (market?.current_price ?? h.averageBuyPrice);
  }, 0);
  const total = account.balance + holdingsValue;

  const rows = useMemo(() => assets.map((item) => {
    const market = liveAssets.find((a) => a.symbol.toUpperCase() === item.symbol);
    const holding = account.holdings.find((h) => h.symbol.toUpperCase() === item.symbol);
    const qty = holding?.quantity ?? 0;
    return { ...item, market, qty, value: qty * (market?.current_price ?? holding?.averageBuyPrice ?? 0) };
  }), [liveAssets, account.holdings]);

  const values = points.slice(-28).map((p) => p.price);
  const fallback = [103, 101, 105, 104, 108, 106, 111, 109, 113, 110, 116, 114, 119, 117, 121, 118];
  const chart = values.length > 4 ? values : fallback;
  const min = Math.min(...chart);
  const max = Math.max(...chart);
  const range = max - min || 1;
  const path = chart.map((v, i) => {
    const x = 2 + (i / (chart.length - 1)) * 96;
    const y = 78 - ((v - min) / range) * 58;
    return (i ? "L" : "M") + " " + x.toFixed(2) + " " + y.toFixed(2);
  }).join(" ");

  return (
    <KyvenShell>
      <div className="min-h-screen bg-background">
        <div className="mx-auto w-full max-w-[480px] px-4 pb-8 pt-3 sm:max-w-[720px] sm:px-6 lg:max-w-[900px] lg:px-8">
          <div className="mb-3 flex items-center justify-between lg:hidden">
            <button className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card"><Menu className="h-5 w-5" /></button>
            <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Demo Account <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <Link to="/alerts" className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card"><MessageCircle className="h-5 w-5" /></Link>
          </div>

          <section className="overflow-hidden rounded-[28px] border border-border bg-card">
            <div className="px-5 pb-5 pt-5 sm:px-7">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[13px] font-medium text-muted-foreground">Total balance</p>
                  <div className="mt-1 flex items-center gap-2">
                    <h1 className="text-[34px] font-bold tracking-[-0.04em] sm:text-[40px]">{visible ? formatUsd(total) : "••••••"}</h1>
                    <button onClick={() => setVisible(v => !v)} className="text-muted-foreground">{visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                  </div>
                  <p className="mt-1 text-xs font-medium text-emerald-500">+0.00% <span className="text-muted-foreground">today</span></p>
                </div>
                <button className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground"><Search className="h-4 w-4" /></button>
              </div>

              <div className="mt-7 grid grid-cols-4 gap-2">
                {[
                  { label: "Deposit", icon: Plus, to: "/deposit" },
                  { label: "Withdraw", icon: ArrowUpRight, to: "/withdraw" },
                  { label: "Trade", icon: TrendingUp, to: "/trade" },
                  { label: "Convert", icon: Repeat2, to: "/convert" },
                ].map(({ label, icon: Icon, to }) => (
                  <Link key={label} to={to} className="flex min-w-0 flex-col items-center gap-2">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-muted/80 sm:h-14 sm:w-14"><Icon className="h-5 w-5" /></span>
                    <span className="text-[11px] font-semibold">{label}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-border px-5 pt-4 sm:px-7">
              <div className="flex items-center justify-between">
                <div className="flex gap-6">
                  {(["Assets", "Overview", "Categories"] as const).map((item) => (
                    <button key={item} onClick={() => setTab(item)} className={tab === item ? "relative pb-3 text-[13px] font-semibold text-foreground" : "pb-3 text-[13px] font-semibold text-muted-foreground"}>
                      {item}
                      {tab === item && <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary" />}
                    </button>
                  ))}
                </div>
                <Link to="/portfolio" className="pb-3 text-[12px] font-semibold text-primary">View all</Link>
              </div>
            </div>
          </section>

          {tab === "Assets" ? (
            <section className="mt-3 overflow-hidden rounded-[28px] border border-border bg-card">
              <div className="px-5 pt-5 sm:px-7">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold">Top assets</h2>
                  <span className="text-[11px] text-muted-foreground">Portfolio</span>
                </div>
                <div className="mt-2 divide-y divide-border">
                  {rows.map((asset) => (
                    <div key={asset.symbol} className="flex items-center justify-between py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-muted text-[12px] font-bold">{asset.symbol === "USD" ? "$" : asset.symbol.slice(0, 1)}</div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold">{asset.name}</p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">{asset.symbol}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[13px] font-semibold">{visible ? formatUsd(asset.value) : "••••"}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{visible ? asset.qty.toLocaleString("en-US", { maximumFractionDigits: 6 }) + " " + asset.symbol : "••••"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <Link to="/portfolio" className="flex items-center justify-center gap-1 border-t border-border py-3.5 text-[12px] font-semibold text-primary">View portfolio <ChevronRight className="h-3.5 w-3.5" /></Link>
            </section>
          ) : (
            <section className="mt-3 rounded-[28px] border border-border bg-card px-5 py-12 text-center text-sm text-muted-foreground">{tab === "Overview" ? "Your portfolio overview will appear here." : "Asset categories will appear here."}</section>
          )}

          <section className="mt-3 rounded-[28px] border border-border bg-card p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <div><p className="text-[13px] text-muted-foreground">Trading progress</p><p className="mt-1 text-xl font-bold">0%</p></div>
              <div className="text-right"><p className="text-[13px] text-muted-foreground">Signal strength</p><p className="mt-1 text-xl font-bold text-red-500">0%</p></div>
            </div>
            <div className="mt-5 grid grid-cols-15 gap-1.5">
              {Array.from({ length: 15 }).map((_, i) => <span key={i} className="h-2 rounded-full bg-red-500/30" />)}
            </div>
            <div className="mt-4 h-2 rounded-full bg-muted"><div className="h-full w-0 rounded-full bg-primary" /></div>
          </section>

          <section className="mt-3 overflow-hidden rounded-[28px] border border-border bg-card">
            <div className="flex items-center justify-between px-5 pt-5 sm:px-7">
              <div><p className="text-[13px] text-muted-foreground">Market</p><h2 className="mt-0.5 text-lg font-bold">{btc?.name ?? "Bitcoin"}</h2></div>
              <Link to="/trade" className="rounded-full bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground">Trade</Link>
            </div>
            <div className="px-5 pt-4 sm:px-7">
              <div className="flex items-end justify-between">
                <div><p className="text-[25px] font-bold tracking-tight">{btc ? formatMarketPrice(btc.current_price) : "—"}</p><p className="mt-0.5 text-[11px] font-semibold text-red-500">−1.27%</p></div>
                <div className="text-[10px] font-medium text-muted-foreground">1D</div>
              </div>
              <div className="mt-4 h-52 w-full">
                <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
                  {[20,40,60,80].map(y => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="currentColor" strokeOpacity=".06" />)}
                  <path d={path + " L 98 100 L 2 100 Z"} fill="currentColor" className="text-primary/10" />
                  <path d={path} fill="none" stroke="currentColor" strokeWidth="1.4" className="text-primary" />
                </svg>
              </div>
              <div className="flex justify-between pb-4 text-[10px] text-muted-foreground"><span>Nov</span><span>Dec</span></div>
            </div>
            <div className="grid grid-cols-3 border-t border-border">
              <Link to="/trade" className="flex items-center justify-center gap-1 py-3.5 text-xs font-bold text-emerald-500"><ArrowDownLeft className="h-3.5 w-3.5" /> Buy</Link>
              <Link to="/trade" className="flex items-center justify-center gap-1 border-x border-border py-3.5 text-xs font-bold text-red-500"><ArrowUpRight className="h-3.5 w-3.5" /> Sell</Link>
              <Link to="/convert" className="flex items-center justify-center gap-1 py-3.5 text-xs font-bold"><Repeat2 className="h-3.5 w-3.5" /> Swap</Link>
            </div>
          </section>

          <div className="mt-4 flex items-center justify-between px-1 text-[11px] text-muted-foreground">
            <span>Kyven Markets</span><span>Professional trading workspace</span>
          </div>
        </div>
      </div>
    </KyvenShell>
  );
}
