import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, ArrowLeft, TrendingUp } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route = createFileRoute("/trade/forex")({
  head: () => ({ meta: [
    { title: "Demo Forex Trading | Kyven Markets" },
    { name: "description", content: "Select a currency pair and practice forex trades in the Kyven Markets simulation." },
    { property: "og:title", content: "Demo Forex Trading | Kyven Markets" },
    { property: "og:description", content: "Select a currency pair and practice forex trades in the Kyven Markets simulation." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ForexTrade,
});

const pairs = [
  ["FX_IDC:EURUSD","EUR/USD"],["FX_IDC:GBPUSD","GBP/USD"],["FX_IDC:USDJPY","USD/JPY"],["FX_IDC:AUDUSD","AUD/USD"],
  ["FX_IDC:USDCAD","USD/CAD"],["FX_IDC:USDCHF","USD/CHF"],["FX_IDC:NZDUSD","NZD/USD"],["FX_IDC:EURGBP","EUR/GBP"],
] as const;

function ForexTrade() {
  const [pair, setPair] = useState<(typeof pairs)[number][0]>("FX_IDC:EURUSD");
  const [amount, setAmount] = useState("100");
  const [leverage, setLeverage] = useState(5);
  const [duration, setDuration] = useState("2 minutes");
  const [message, setMessage] = useState("");
  const label = pairs.find(([symbol]) => symbol === pair)?.[1] ?? "EUR/USD";
  const chart = "https://s.tradingview.com/widgetembed/?frameElementId=kyven-forex&symbol="+encodeURIComponent(pair)+"&interval=60&hidesidetoolbar=1&symboledit=0&toolbarbg=%230b1113&theme=dark&style=1&timezone=Etc%2FUTC&withdateranges=1&hideideas=1&studies=%5B%5D&hidevolume=0&hidelegend=0&calendar=0&hotlist=0&locale=en";
  return <KyvenShell><div className="mx-auto w-full max-w-[760px] px-3 pb-20 pt-3 sm:px-4 sm:pt-4">
    <div className="mb-3 flex items-center gap-2"><Link to="/trade" className="grid h-8 w-8 place-items-center rounded-lg border border-border"><ArrowLeft className="h-4 w-4"/></Link><div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Trade / Forex</p><h1 className="text-lg font-bold">Forex Trading</h1></div></div>
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="p-3 sm:p-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {pairs.slice(0,4).map(([symbol,name])=><button key={symbol} onClick={()=>setPair(symbol)} className={pair===symbol?"rounded-lg bg-primary px-2 py-2 text-xs font-bold text-primary-foreground":"rounded-lg bg-muted px-2 py-2 text-xs font-bold text-muted-foreground"}>{name}</button>)}
        </div>
        <div className="mt-3 overflow-hidden rounded-xl border border-border bg-background"><iframe title={label+" forex chart"} className="h-[300px] w-full border-0 sm:h-[380px]" src={chart} allow="fullscreen" loading="lazy"/></div>
        <div className="mt-3 grid gap-3">
          <label><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Currency pair</span><div className="relative"><select value={pair} onChange={e=>{const nextPair=pairs.find(([symbol])=>symbol===e.target.value)?.[0];if(nextPair)setPair(nextPair);}} className="h-11 w-full appearance-none rounded-xl border border-border bg-background px-3 text-sm font-semibold outline-none">{pairs.map(([symbol,name])=><option key={symbol} value={symbol}>{name}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2"/></div></label>
          <label><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Trade amount (USD)</span><input value={amount} onChange={e=>setAmount(e.target.value.replace(/[^0-9.]/g,""))} inputMode="decimal" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold outline-none"/></label>
          <div className="rounded-xl border border-border p-3"><div className="flex items-center justify-between text-xs font-semibold"><span>Leverage</span><span>{leverage}x</span></div><input aria-label="Forex leverage" type="range" min="1" max="100" value={leverage} onChange={e=>setLeverage(Number(e.target.value))} className="mt-2 h-5 w-full accent-primary"/><div className="flex justify-between text-[9px] font-bold text-muted-foreground"><span>1x</span><span>25x</span><span>50x</span><span>75x</span><span>100x</span></div></div>
          <label><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Duration</span><select value={duration} onChange={e=>setDuration(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold"><option>2 minutes</option><option>5 minutes</option><option>15 minutes</option><option>30 minutes</option><option>1 hour</option></select></label>
          {message&&<p className="rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground">{message}</p>}
          <div className="grid grid-cols-2 gap-2"><button onClick={()=>setMessage("Demo buy order ready for "+label+".")} className="h-11 rounded-xl bg-emerald-500 text-sm font-bold text-white">Buy</button><button onClick={()=>setMessage("Demo sell order ready for "+label+".")} className="h-11 rounded-xl bg-red-500 text-sm font-bold text-white">Sell</button></div>
        </div>
      </div>
    </section>
  </div></KyvenShell>;
}
