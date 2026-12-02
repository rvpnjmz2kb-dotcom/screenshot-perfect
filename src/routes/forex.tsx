import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route = createFileRoute("/forex")({
  head: () => ({ meta: [
    { title: "Forex Market Live | Kyven Markets" },
    { name: "description", content: "Explore forex currency pairs and practice with the live connected brokerage trading interface." },
    { property: "og:title", content: "Forex Market Demo | Kyven Markets" },
    { property: "og:description", content: "Explore forex currency pairs and practice with the simulated Kyven Markets trading interface." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Forex,
});

const pairs = [
  ["FX_IDC:EURUSD", "EUR/USD"],
  ["FX_IDC:GBPUSD", "GBP/USD"],
  ["FX_IDC:USDJPY", "USD/JPY"],
  ["FX_IDC:AUDUSD", "AUD/USD"],
  ["FX_IDC:USDCAD", "USD/CAD"],
  ["FX_IDC:USDCHF", "USD/CHF"],
  ["FX_IDC:NZDUSD", "NZD/USD"],
  ["FX_IDC:EURGBP", "EUR/GBP"],
] as const;

function Forex() {
  const [pair, setPair] = useState<(typeof pairs)[number][0]>("FX_IDC:EURUSD");
  const [amount, setAmount] = useState("100");
  const [leverage, setLeverage] = useState(5);
  const [useRisk, setUseRisk] = useState(false);
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [message, setMessage] = useState("");
  const leverageMarks = Array.from({ length: 41 }, (_, index) => index * 2.5);
  const label = pairs.find(([symbol]) => symbol === pair)?.[1] ?? "EUR/USD";
  const chart = "https://s.tradingview.com/widgetembed/?frameElementId=kyven-forex&symbol=" + encodeURIComponent(pair) + "&interval=60&hidesidetoolbar=1&symboledit=0&toolbarbg=%230b1113&theme=dark&style=1&timezone=Etc%2FUTC&withdateranges=1&hideideas=1&studies=%5B%5D&hidevolume=0&hidelegend=0&calendar=0&hotlist=0&locale=en";

  return (
    <KyvenShell>
      <main className="mx-auto w-full max-w-[820px] px-3 pb-20 pt-3 sm:px-5 sm:pt-5">
        <div className="mb-3 flex items-center gap-2">
          <Link to="/trade" className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-card">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Kyven Markets</p>
            <h1 className="text-lg font-bold">Forex Trading</h1>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="border-b border-border px-3 py-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">Currency pair</p>
                <p className="mt-0.5 text-base font-bold">{label}</p>
              </div>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold text-primary">LIVE</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
              {pairs.map(([symbol, name]) => (
                <button key={symbol} onClick={() => setPair(symbol)} className={pair === symbol ? "rounded-lg bg-primary px-2 py-2 text-[11px] font-bold text-primary-foreground" : "rounded-lg bg-muted px-2 py-2 text-[11px] font-bold text-muted-foreground hover:text-foreground"}>
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3">
            <div className="overflow-hidden rounded-xl border border-border bg-background">
              <iframe title={label + " forex chart"} className="h-[320px] w-full border-0 sm:h-[410px]" src={chart} allow="fullscreen" loading="lazy" />
            </div>

            <div className="mt-3 grid gap-2.5">
              <label>
                <span className="mb-1 block text-[11px] font-semibold text-muted-foreground">Trade amount (USD)</span>
                <input value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} inputMode="decimal" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold outline-none focus:border-primary" />
              </label>

              <div className="rounded-xl border border-border bg-background p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                  <span>Leverage</span><span>{leverage}x</span>
                </div>
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="relative h-7">
                      <div className="pointer-events-none absolute inset-x-1 top-1/2 flex h-8 -translate-y-1/2 items-center justify-between">
                        {leverageMarks.map((mark) => (
                          <span key={mark} className={mark % 25 === 0 ? "h-8 w-px rounded-full bg-muted-foreground/80" : "h-4 w-px rounded-full bg-muted-foreground/60"} />
                        ))}
                      </div>
                      <input aria-label="Forex leverage" type="range" min="0" max="100" step="2.5" value={leverage} onChange={(e) => setLeverage(Number(e.target.value))} className="relative z-10 h-7 w-full cursor-pointer appearance-none bg-transparent accent-primary" />
                    </div>
                    <div className="mt-1 flex justify-between text-[9px] font-bold text-muted-foreground sm:text-[10px]">
                      <span>0x</span><span>25x</span><span>50x</span><span>75x</span><span>100x</span>
                    </div>
                  </div>
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-background text-xs font-bold sm:h-12 sm:w-12 sm:text-sm">{leverage}x</div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-1">
                <span className="text-sm font-semibold">Use TP/SL</span>
                <label className="relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full bg-muted" aria-label="Toggle TP/SL">
                  <input type="checkbox" checked={useRisk} onChange={(e) => setUseRisk(e.target.checked)} className="peer sr-only" />
                  <span className="h-4 w-4 translate-x-1 rounded-full bg-foreground transition peer-checked:translate-x-5 peer-checked:bg-primary" />
                </label>
              </div>

              {useRisk && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-semibold text-muted-foreground">Stop Loss</span>
                    <div className="flex h-11 items-center rounded-xl border border-border bg-background px-3">
                      <input inputMode="decimal" value={stopLoss} onChange={(e) => setStopLoss(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="Price" className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none" />
                      <span className="rounded-lg bg-muted px-2 py-1 text-[10px] font-bold">Price</span>
                    </div>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[11px] font-semibold text-muted-foreground">Take Profit</span>
                    <div className="flex h-11 items-center rounded-xl border border-border bg-background px-3">
                      <input inputMode="decimal" value={takeProfit} onChange={(e) => setTakeProfit(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="Price" className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none" />
                      <span className="rounded-lg bg-muted px-2 py-1 text-[10px] font-bold">Price</span>
                    </div>
                  </label>
                </div>
              )}

              {message && <p className="rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground">{message}</p>}

              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setMessage("Connect a supported live brokerage account in Settings before placing real orders.")} className="h-11 rounded-xl bg-emerald-500 text-sm font-bold text-white">Buy</button>
                <button onClick={() => setMessage("Connect a supported live brokerage account in Settings before placing real orders.")} className="h-11 rounded-xl bg-red-500 text-sm font-bold text-white">Sell</button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </KyvenShell>
  );
}
