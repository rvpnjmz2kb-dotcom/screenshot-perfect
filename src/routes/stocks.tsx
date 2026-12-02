import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route = createFileRoute("/stocks")({
  head: () => ({ meta: [
    { title: "Live Stock Market | Kyven Markets" },
    { name: "description", content: "Explore US stock charts and trade through a connected live brokerage account." },
    { property: "og:title", content: "Stock Market Demo | Kyven Markets" },
    { property: "og:description", content: "Explore US stock charts and practice with the simulated Kyven Markets trading interface." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: StockTrade,
});

const stocks = [
  ["NASDAQ:AAPL","AAPL","Apple"],["NASDAQ:MSFT","MSFT","Microsoft"],["NASDAQ:NVDA","NVDA","NVIDIA"],["NASDAQ:TSLA","TSLA","Tesla"],
  ["NASDAQ:AMZN","AMZN","Amazon"],["NASDAQ:GOOGL","GOOGL","Alphabet"],
] as const;

function StockTrade() {
  const [symbol, setSymbol] = useState<(typeof stocks)[number][0]>("NASDAQ:AAPL");
  const [amount, setAmount] = useState("100");
  const [orderType, setOrderType] = useState("Market");
  const [limitPrice, setLimitPrice] = useState("");
  const [useRisk, setUseRisk] = useState(false);
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [message, setMessage] = useState("");
  const current = stocks.find(([tv])=>tv===symbol) ?? stocks[0];
  const prices: Record<string, number> = { AAPL: 278.25, MSFT: 492.10, NVDA: 183.44, TSLA: 444.70, AMZN: 233.82, GOOGL: 321.15 };
  const price = prices[current[1]] ?? 0;
  const cleanNumber = (value: string) => value.replace(/[^0-9.]/g, "");
  const chart = "https://s.tradingview.com/widgetembed/?frameElementId=kyven-stock&symbol="+encodeURIComponent(symbol)+"&interval=D&hidesidetoolbar=1&symboledit=0&toolbarbg=%230b1113&theme=dark&style=1&timezone=Etc%2FUTC&withdateranges=1&hideideas=1&studies=%5B%5D&hidevolume=0&hidelegend=0&calendar=0&hotlist=0&locale=en";
  return <KyvenShell><div className="mx-auto w-full max-w-[760px] px-3 pb-20 pt-3 sm:px-4 sm:pt-4">
    <div className="mb-3 flex items-center gap-2"><Link to="/trade" className="grid h-8 w-8 place-items-center rounded-lg border border-border"><ArrowLeft className="h-4 w-4"/></Link><div><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Trade / Stocks</p><h1 className="text-lg font-bold">Stock Trading</h1></div></div>
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="p-3 sm:p-4">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{stocks.map(([tv,ticker])=><button key={tv} onClick={()=>setSymbol(tv)} className={symbol===tv?"rounded-lg bg-primary px-2 py-2 text-[11px] font-bold text-primary-foreground":"rounded-lg bg-muted px-2 py-2 text-[11px] font-bold text-muted-foreground"}>{ticker}</button>)}</div>
        <div className="mt-3 flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2.5"><div><p className="text-sm font-bold">{current[1]}</p><p className="text-[11px] text-muted-foreground">{current[2]}</p></div><div className="text-right"><p className="text-sm font-bold">${price.toFixed(2)}</p><p className="text-[10px] font-semibold text-primary">Live quote connection required</p></div></div>
        <div className="mt-3 overflow-hidden rounded-xl border border-border bg-background"><iframe title={current[1]+" stock chart"} className="h-[300px] w-full border-0 sm:h-[380px]" src={chart} allow="fullscreen" loading="lazy"/></div>
        <div className="mt-3 grid gap-3">
          <label><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Stock</span><div className="relative"><select value={symbol} onChange={e=>{const nextSymbol=stocks.find(([tv])=>tv===e.target.value)?.[0];if(nextSymbol)setSymbol(nextSymbol);}} className="h-11 w-full appearance-none rounded-xl border border-border bg-background px-3 text-sm font-semibold">{stocks.map(([tv,ticker,name])=><option key={tv} value={tv}>{ticker} — {name}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2"/></div></label>
          <label><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Order amount (USD)</span><input value={amount} onChange={e=>setAmount(cleanNumber(e.target.value))} inputMode="decimal" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold outline-none"/></label>
          <label><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Order type</span><select value={orderType} onChange={e=>setOrderType(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold"><option>Market</option><option>Limit</option></select></label>
          {orderType === "Limit" && <label><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">Limit price</span><div className="flex h-11 items-center rounded-xl border border-border bg-background px-3"><span className="mr-2 text-xs font-bold text-muted-foreground">$</span><input value={limitPrice} onChange={e=>setLimitPrice(cleanNumber(e.target.value))} placeholder={price.toFixed(2)} inputMode="decimal" className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"/></div></label>}
          <div className="flex items-center justify-between gap-3 py-1"><span className="text-sm font-semibold">Use TP/SL</span><label className="relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full bg-muted" aria-label="Toggle TP/SL"><input type="checkbox" checked={useRisk} onChange={e=>setUseRisk(e.target.checked)} className="peer sr-only"/><span className="h-4 w-4 translate-x-1 rounded-full bg-foreground transition peer-checked:translate-x-5 peer-checked:bg-primary"/></label></div>
          {useRisk && <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"><label><span className="mb-1 block text-[11px] font-semibold text-muted-foreground">Stop Loss</span><div className="flex h-11 items-center rounded-xl border border-border bg-background px-3"><span className="mr-2 text-xs font-bold text-muted-foreground">$</span><input value={stopLoss} onChange={e=>setStopLoss(cleanNumber(e.target.value))} placeholder={price.toFixed(2)} inputMode="decimal" className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"/></div></label><label><span className="mb-1 block text-[11px] font-semibold text-muted-foreground">Take Profit</span><div className="flex h-11 items-center rounded-xl border border-border bg-background px-3"><span className="mr-2 text-xs font-bold text-muted-foreground">$</span><input value={takeProfit} onChange={e=>setTakeProfit(cleanNumber(e.target.value))} placeholder={price.toFixed(2)} inputMode="decimal" className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"/></div></label></div>}
          {message&&<p className="rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground">{message}</p>}
          <div className="grid grid-cols-2 gap-2"><button onClick={()=>setMessage("Connect a supported live brokerage account in Settings before placing real orders.")} className="h-11 rounded-xl bg-emerald-500 text-sm font-bold text-white">Buy</button><button onClick={()=>setMessage("Connect a supported live brokerage account in Settings before placing real orders.")} className="h-11 rounded-xl bg-red-500 text-sm font-bold text-white">Sell</button></div>
        </div>
      </div>
    </section>
  </div></KyvenShell>;
}
