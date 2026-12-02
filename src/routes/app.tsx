import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Eye, EyeOff, Plus, Repeat2, Search, TrendingUp } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatUsd, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [
    { title: "Demo Dashboard | Kyven Markets" },
    { name: "description", content: "Review your simulated balance, crypto holdings, and market performance in the Kyven Markets dashboard." },
    { property: "og:title", content: "Demo Dashboard | Kyven Markets" },
    { property: "og:description", content: "Review your simulated balance, crypto holdings, and market performance in the Kyven Markets dashboard." },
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
  const account = useDemoAccount();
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
                      <p className="text-[11px] text-muted-foreground">{row.qty ? row.qty.toFixed(4) : "0"} {row.symbol}</p>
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

          <section className="mt-3 overflow-hidden rounded-[28px] border border-border bg-card">
            <div className="px-5 py-5 sm:px-7">
              <div className="flex items-center justify-between">
                <div><p className="text-[11px] font-medium text-muted-foreground">Trade</p><h2 className="mt-0.5 text-lg font-bold">Place an order</h2></div>
                <div className="rounded-full bg-muted px-3 py-1 text-[10px] font-semibold">{accountMode === "real" ? "REAL" : "DEMO"}</div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {["Crypto","Forex"].map((type) => <button key={type} onClick={() => setTradeType(type)} className={tradeType === type ? "rounded-xl bg-primary py-3 text-xs font-bold text-primary-foreground" : "rounded-xl bg-muted py-3 text-xs font-bold text-muted-foreground"}>{type}</button>)}
              </div>
              <div className="mt-3 rounded-xl border border-border p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground"><span>Amount</span><span>USD balance: {formatUsd(accountMode === "real" ? 0 : account.balance)}</span></div>
                <div className="mt-2 flex items-center gap-3">
                  <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" className="min-w-0 flex-1 bg-transparent text-2xl font-bold outline-none" />
                  <div className="flex items-center gap-1 rounded-lg bg-muted px-3 py-2 text-xs font-bold">BTC <ChevronDown className="h-3 w-3" /></div>
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">BTC price: {btc ? formatMarketPrice(btc.current_price) : "—"}</p>
              </div>
              <div className="mt-3 rounded-xl border border-border p-4">
                <div className="flex items-center justify-between"><span className="text-xs font-semibold sm:text-sm">Leverage</span><span className="text-xs font-bold">{leverage}x</span></div>
                <div className="mt-2">
                  <div className="relative h-7">
                    <div className="pointer-events-none absolute inset-x-0 top-1/2 flex h-8 -translate-y-1/2 items-center justify-between">
                      {leverageMarks.map((mark) => <span key={mark} className={mark % 25 === 0 ? "h-8 w-px bg-muted-foreground/80" : "h-4 w-px bg-muted-foreground/60"} />)}
                    </div>
                    <input aria-label="Homepage leverage" type="range" min="0" max="100" step="2.5" value={leverage} onChange={(e) => setLeverage(Number(e.target.value))} className="relative z-10 h-6 w-full cursor-pointer appearance-none bg-transparent accent-primary" />
                  </div>
                  <div className="mt-1 flex justify-between text-[9px] font-bold text-muted-foreground"><span>0x</span><span>25x</span><span>50x</span><span>75x</span><span>100x</span></div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold">Use TP/SL</span>
                <label className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-muted" aria-label="Toggle TP/SL">
                  <input type="checkbox" checked={useRisk} onChange={(e) => setUseRisk(e.target.checked)} className="peer sr-only" />
                  <span className="h-4 w-4 translate-x-1 rounded-full bg-foreground transition peer-checked:translate-x-6 peer-checked:bg-primary" />
                </label>
              </div>
              {useRisk && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block rounded-xl border border-border p-3">
                    <span className="text-[10px] text-muted-foreground">Stop Loss</span>
                    <div className="mt-2 flex items-center rounded-lg bg-muted px-3 py-2">
                      <input inputMode="decimal" value={stopLoss} onChange={(e) => setStopLoss(e.target.value.replace(/[^0-9.]/g,""))} placeholder={btc ? btc.current_price.toFixed(3) : "0.000"} className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none" />
                      <span className="text-xs font-bold">BTC</span>
                    </div>
                  </label>
                  <label className="block rounded-xl border border-border p-3">
                    <span className="text-[10px] text-muted-foreground">Take Profit</span>
                    <div className="mt-2 flex items-center rounded-lg bg-muted px-3 py-2">
                      <input inputMode="decimal" value={takeProfit} onChange={(e) => setTakeProfit(e.target.value.replace(/[^0-9.]/g,""))} placeholder={btc ? btc.current_price.toFixed(3) : "0.000"} className="min-w-0 flex-1 bg-transparent text-sm font-bold outline-none" />
                      <span className="text-xs font-bold">BTC</span>
                    </div>
                  </label>
                </div>
              )}
              <div className="mt-3">
                <div className="rounded-xl border border-border p-3"><p className="text-[10px] text-muted-foreground">Duration</p><select value={duration} onChange={(e) => setDuration(e.target.value)} className="mt-2 w-full bg-transparent text-xs font-bold outline-none"><option>2 minutes</option><option>5 minutes</option><option>15 minutes</option><option>1 hour</option></select></div>
              </div>
              <button type="button" onClick={() => {}} className="mt-4 w-full rounded-xl bg-emerald-500 py-4 text-sm font-bold text-white">Buy BTC</button>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to="/trade" className="rounded-xl border border-border py-3 text-center text-xs font-bold">Advanced Trade</Link>
                <Link to="/convert" className="rounded-xl bg-muted py-3 text-center text-xs font-bold">Convert</Link>
              </div>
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
