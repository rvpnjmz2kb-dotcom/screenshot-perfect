import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Eye, EyeOff, Plus, Repeat2, Search, TrendingUp } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatUsd } from "@/lib/account-currency";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [
    { title: "Live Dashboard | Kyven Markets" },
    { name: "description", content: "Review live market data and connected trading account balances in Kyven Markets." },
    { property: "og:title", content: "Live Dashboard | Kyven Markets" },
    { property: "og:description", content: "Review live market data and connected trading account balances in Kyven Markets." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Dashboard,
});

const assets = [
  { symbol: "BTC", name: "Bitcoin" },
  { symbol: "ETH", name: "Ethereum" },
  { symbol: "SOL", name: "Solana" },
  { symbol: "AAPL", name: "Apple" },
  { symbol: "GOOGL", name: "Alphabet" },
  { symbol: "USD", name: "US Dollar" },
];

function Dashboard() {
  const { assets: liveAssets } = useMarketData();
  const [visible, setVisible] = useState(true);
  const [tab, setTab] = useState<"Assets" | "Overview" | "Categories">("Assets");
  const btc = liveAssets.find((a) => a.symbol.toUpperCase() === "BTC") ?? liveAssets[0];
  const [tradeType, setTradeType] = useState("Crypto");
  const [amount, setAmount] = useState("100");
  const [leverage, setLeverage] = useState(5);
  const [duration, setDuration] = useState("2 minutes");
  const [useRisk, setUseRisk] = useState(false);
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const leverageMarks = useMemo(() => Array.from({ length: 41 }, (_, index) => index * 2.5), []);
  const [accountMode, setAccountMode] = useState<"demo" | "real">("demo");

  useEffect(() => {
    const sync = () => setAccountMode(window.localStorage.getItem("kyven-account-mode-v1") === "real" ? "real" : "demo");
    sync();
    window.addEventListener("kyven-account-mode-change", sync);
    return () => window.removeEventListener("kyven-account-mode-change", sync);
  }, []);

  const total = 0;

  const rows = useMemo(() => assets.map((item) => {
    const market = liveAssets.find((a) => a.symbol.toUpperCase() === item.symbol);
    const holding = account.holdings.find((h) => h.symbol.toUpperCase() === item.symbol);
    const qty = holding?.quantity ?? 0;
    return { ...item, market, qty, value: qty * (market?.current_price ?? holding?.averageBuyPrice ?? 0) };
  }), [liveAssets, account.holdings]);



  return (
    <KyvenShell>
      <div className="min-h-screen bg-background">
        <div className="mx-auto w-full max-w-[480px] px-4 pb-8 pt-3 sm:max-w-[720px] sm:px-6 lg:max-w-[900px] lg:px-8">
          <section className="overflow-hidden rounded-[28px] border border-border bg-card">
            <div className="px-5 pb-5 pt-5 sm:px-7">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[13px] font-medium text-muted-foreground">Total balance</p>
                  <div className="mt-1 flex items-center gap-2">
                    <h1 className="text-[34px] font-bold tracking-[-0.04em] sm:text-[40px]">{visible ? "—" : "••••••"}</h1>
                    <button onClick={() => setVisible(v => !v)} className="text-muted-foreground">{visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                  </div>
                  <p className="mt-1 text-xs font-medium text-muted-foreground">Connect a live account to view your balance</p>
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
              <div className="divide-y divide-border">
                {rows.map((row) => (
                  <div key={row.symbol} className="flex items-center justify-between px-5 py-4 sm:px-7">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-muted text-xs font-bold">{row.symbol.slice(0, 1)}</span>
                      <div>
                        <p className="text-sm font-semibold">{row.name}</p>
                        <p className="text-[11px] text-muted-foreground">{row.symbol}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{row.value ? formatUsd(row.value) : "—"}</p>
                      <p className="text-[11px] text-muted-foreground">{row.qty ? row.qty.toFixed(4) : "Not connected"}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <section className="mt-3 rounded-[28px] border border-border bg-card p-5 sm:p-7">
              <h2 className="text-base font-bold">{tab}</h2>
              <p className="mt-1 text-xs text-muted-foreground">Your {tab.toLowerCase()} view will appear here.</p>
            </section>
          )}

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
                <iframe title="TradingView BTCUSD chart" className="h-[360px] w-full border-0 sm:h-[420px]" src="https://s.tradingview.com/widgetembed/?frameElementId=kyven-btc&symbol=BINANCE%3ABTCUSDT&interval=60&hidesidetoolbar=1&symboledit=1&saveimage=1&toolbarbg=%230b1113&theme=dark&style=1&timezone=Etc%2FUTC&withdateranges=1&hideideas=1&studies=%5B%5D&hidevolume=0&hidelegend=0&calendar=0&hotlist=0&locale=en" allow="fullscreen" loading="lazy" />
              </div>
              <div className="grid grid-cols-3 gap-2 border-t border-border p-3">
                <Link to="/trade" className="rounded-xl bg-emerald-500 py-3.5 text-center text-xs font-bold text-white">Buy</Link>
                <Link to="/trade" className="rounded-xl bg-red-500 py-3.5 text-center text-xs font-bold text-white">Sell</Link>
                <Link to="/convert" className="rounded-xl bg-muted py-3.5 text-center text-xs font-bold">Convert</Link>
              </div>
            </div>
          </section>

          <section className="mt-3 overflow-hidden rounded-[28px] border border-primary/20 bg-card">
            <div className="p-5 sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <div><p className="text-[11px] font-medium text-muted-foreground">Live trading</p><h2 className="mt-0.5 text-lg font-bold">Connect your trading account</h2></div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-semibold text-primary">REAL</span>
              </div>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Kyven does not create or display simulated balances. Connect an approved brokerage or exchange account before placing real orders.</p>
              <Link to="/settings" className="mt-4 inline-flex rounded-xl bg-primary px-4 py-3 text-xs font-bold text-primary-foreground">Connect account</Link>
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
