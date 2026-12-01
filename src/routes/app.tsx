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
            <div className="flex items-center justify-between px-5 pt-5 sm:px-7">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">TradingView</p>
                <h2 className="mt-0.5 text-lg font-bold">{btc?.name ?? "Bitcoin"} / USD</h2>
              </div>
              <Link to="/trade" className="rounded-full bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground">Trade</Link>
            </div>
            <div className="px-5 pt-4 sm:px-7">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[25px] font-bold tracking-tight">{btc ? formatMarketPrice(btc.current_price) : "—"}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-red-500">−1.27% <span className="font-medium text-muted-foreground">Today</span></p>
                </div>
                <div className="flex gap-1 text-[10px] font-semibold text-muted-foreground">
                  {["1m","5m","15m","1H","4H","1D"].map((t) => <span key={t} className={t === "1H" ? "rounded-md bg-muted px-2 py-1 text-foreground" : "px-2 py-1"}>{t}</span>)}
                </div>
              </div>
              <div className="mt-3 overflow-hidden rounded-xl border border-border bg-background">
                <div className="flex items-center justify-between border-b border-border px-3 py-2 text-[10px] text-muted-foreground">
                  <span>BTCUSD · 1H</span><span>Indicators&nbsp;&nbsp;⚙</span>
                </div>
                <div className="h-64 w-full p-2">
                  <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
                    {[20,40,60,80].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="currentColor" strokeOpacity=".055" />)}
                    {[20,40,60,80].map((x) => <line key={x} x1={x} x2={x} y1="0" y2="100" stroke="currentColor" strokeOpacity=".035" />)}
                    <line key="c0" x1="3" x2="3" y1="55.5" y2="65.0" stroke="currentColor" strokeOpacity=".8" /><rect key="b0" x="1.95" y="58.0" width="2.1" height="4.0" rx=".35" className="fill-red-500" /><line key="c1" x1="7" x2="7" y1="43.1" y2="51.1" stroke="currentColor" strokeOpacity=".8" /><rect key="b1" x="5.95" y="45.6" width="2.1" height="2.5" rx=".35" className="fill-emerald-500" /><line key="c2" x1="11" x2="11" y1="38.2" y2="44.4" stroke="currentColor" strokeOpacity=".8" /><rect key="b2" x="9.95" y="40.7" width="2.1" height="2.2" rx=".35" className="fill-emerald-500" /><line key="c3" x1="15" x2="15" y1="45.8" y2="52.4" stroke="currentColor" strokeOpacity=".8" /><rect key="b3" x="13.95" y="48.3" width="2.1" height="2.2" rx=".35" className="fill-emerald-500" /><line key="c4" x1="19" x2="19" y1="54.8" y2="63.0" stroke="currentColor" strokeOpacity=".8" /><rect key="b4" x="17.95" y="57.3" width="2.1" height="2.7" rx=".35" className="fill-emerald-500" /><line key="c5" x1="23" x2="23" y1="56.0" y2="65.8" stroke="currentColor" strokeOpacity=".8" /><rect key="b5" x="21.95" y="58.5" width="2.1" height="4.3" rx=".35" className="fill-red-500" /><line key="c6" x1="27" x2="27" y1="60.3" y2="70.8" stroke="currentColor" strokeOpacity=".8" /><rect key="b6" x="25.95" y="62.8" width="2.1" height="5.1" rx=".35" className="fill-red-500" /><line key="c7" x1="31" x2="31" y1="67.7" y2="79.0" stroke="currentColor" strokeOpacity=".8" /><rect key="b7" x="29.95" y="70.2" width="2.1" height="5.8" rx=".35" className="fill-emerald-500" /><line key="c8" x1="35" x2="35" y1="61.3" y2="72.1" stroke="currentColor" strokeOpacity=".8" /><rect key="b8" x="33.95" y="63.8" width="2.1" height="5.3" rx=".35" className="fill-emerald-500" /><line key="c9" x1="39" x2="39" y1="44.9" y2="55.3" stroke="currentColor" strokeOpacity=".8" /><rect key="b9" x="37.95" y="47.4" width="2.1" height="4.9" rx=".35" className="fill-red-500" /><line key="c10" x1="43" x2="43" y1="40.4" y2="49.2" stroke="currentColor" strokeOpacity=".8" /><rect key="b10" x="41.95" y="42.9" width="2.1" height="3.4" rx=".35" className="fill-red-500" /><line key="c11" x1="47" x2="47" y1="44.9" y2="52.5" stroke="currentColor" strokeOpacity=".8" /><rect key="b11" x="45.95" y="47.4" width="2.1" height="2.2" rx=".35" className="fill-emerald-500" /><line key="c12" x1="51" x2="51" y1="46.5" y2="52.2" stroke="currentColor" strokeOpacity=".8" /><rect key="b12" x="49.95" y="49.0" width="2.1" height="2.2" rx=".35" className="fill-emerald-500" /><line key="c13" x1="55" x2="55" y1="48.4" y2="55.6" stroke="currentColor" strokeOpacity=".8" /><rect key="b13" x="53.95" y="50.9" width="2.1" height="2.2" rx=".35" className="fill-emerald-500" /><line key="c14" x1="59" x2="59" y1="57.7" y2="66.3" stroke="currentColor" strokeOpacity=".8" /><rect key="b14" x="57.95" y="60.2" width="2.1" height="3.1" rx=".35" className="fill-emerald-500" /><line key="c15" x1="63" x2="63" y1="65.9" y2="76.2" stroke="currentColor" strokeOpacity=".8" /><rect key="b15" x="61.95" y="68.4" width="2.1" height="4.9" rx=".35" className="fill-red-500" /><line key="c16" x1="67" x2="67" y1="66.4" y2="77.0" stroke="currentColor" strokeOpacity=".8" /><rect key="b16" x="65.95" y="68.9" width="2.1" height="5.0" rx=".35" className="fill-red-500" /><line key="c17" x1="71" x2="71" y1="55.4" y2="66.9" stroke="currentColor" strokeOpacity=".8" /><rect key="b17" x="69.95" y="57.9" width="2.1" height="6.0" rx=".35" className="fill-emerald-500" /><line key="c18" x1="75" x2="75" y1="40.0" y2="50.4" stroke="currentColor" strokeOpacity=".8" /><rect key="b18" x="73.95" y="42.5" width="2.1" height="4.9" rx=".35" className="fill-emerald-500" /><line key="c19" x1="79" x2="79" y1="35.9" y2="46.1" stroke="currentColor" strokeOpacity=".8" /><rect key="b19" x="77.95" y="38.4" width="2.1" height="4.7" rx=".35" className="fill-red-500" /><line key="c20" x1="83" x2="83" y1="46.2" y2="54.5" stroke="currentColor" strokeOpacity=".8" /><rect key="b20" x="81.95" y="48.7" width="2.1" height="2.8" rx=".35" className="fill-red-500" /><line key="c21" x1="87" x2="87" y1="50.1" y2="57.1" stroke="currentColor" strokeOpacity=".8" /><rect key="b21" x="85.95" y="52.6" width="2.1" height="2.2" rx=".35" className="fill-emerald-500" /><line key="c22" x1="91" x2="91" y1="47.3" y2="53.2" stroke="currentColor" strokeOpacity=".8" /><rect key="b22" x="89.95" y="49.8" width="2.1" height="2.2" rx=".35" className="fill-red-500" /><line key="c23" x1="95" x2="95" y1="55.6" y2="63.5" stroke="currentColor" strokeOpacity=".8" /><rect key="b23" x="93.95" y="58.1" width="2.1" height="2.4" rx=".35" className="fill-emerald-500" />
                    <path d="M 2 68 C 16 60, 27 65, 38 54 S 58 62, 72 43 S 88 48, 98 30" fill="none" stroke="currentColor" strokeOpacity=".3" strokeWidth=".7" className="text-primary" />
                  </svg>
                </div>
                <div className="flex items-center justify-between px-3 pb-2 text-[9px] text-muted-foreground"><span>Nov 28</span><span>Nov 30</span><span>Dec 1</span></div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 border-t border-border p-3">
              <Link to="/trade" className="rounded-xl bg-emerald-500 py-3.5 text-center text-xs font-bold text-white">Buy</Link>
              <Link to="/trade" className="rounded-xl bg-red-500 py-3.5 text-center text-xs font-bold text-white">Sell</Link>
              <Link to="/convert" className="rounded-xl bg-muted py-3.5 text-center text-xs font-bold">Convert</Link>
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
