import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, Clock3, Maximize2, Settings2, X } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { closeDemoPosition, formatUsd, placeDemoOrder, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/trade")({ validateSearch: (search: Record<string, unknown>) => ({ symbol: typeof search.symbol === "string" ? search.symbol : "BTC/USDT" }), component: Trade });

const candles = [38,42,39,47,45,53,49,57,54,61,58,66,63,70,67,74,72,79,76,83,81,88,85,91];
const book = [["91,842.90","0.42"],["91,840.50","0.18"],["91,838.20","1.07"],["91,835.80","0.31"],["91,832.40","0.76"],["91,829.10","0.22"]];

function Trade() {
  const { symbol: requestedSymbol } = Route.useSearch();
  const symbol = requestedSymbol.toUpperCase().endsWith("/USDT") ? requestedSymbol.toUpperCase() : "BTC/USDT";
  const baseSymbol = symbol.split("/")[0];
  const account = useDemoAccount();
  const { assets, isLive } = useMarketData();
  const selectedAsset = assets.find((asset) => asset.symbol.toUpperCase() === baseSymbol) ?? assets[0];
  const markPrice = selectedAsset?.current_price ?? 0;
  const [side, setSide] = useState<"Buy" | "Sell">("Buy");
  const [size, setSize] = useState("0.01");
  const [leverage, setLeverage] = useState(5);
  const [message, setMessage] = useState("");
  const [timeframe, setTimeframe] = useState("1H");
  const quantity = Number(size);
  const margin = Number.isFinite(quantity) && quantity > 0 ? quantity * markPrice / leverage : 0;

  function submitOrder() {
    const error = placeDemoOrder(side, quantity, leverage, symbol, markPrice);
    setMessage(error ?? `${side} order placed successfully in demo mode.`);
    if (!error) setSize("0.01");
  }

  return <KyvenShell><div className="mx-auto max-w-[1600px] p-3 sm:p-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.08] font-bold">₿</div><div><div className="flex items-center gap-2"><h1 className="text-lg font-semibold">{symbol}</h1><span className="rounded bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-400">PERP</span></div><p className="text-xs text-white/35">{selectedAsset?.name ?? baseSymbol} Perpetual · Demo trading</p></div></div>
      <div className="flex items-center gap-5"><div><p className="text-xs text-white/35">Mark price</p><p className="font-medium">{formatMarketPrice(markPrice)}</p></div><div><p className="text-xs text-white/35">24h change</p><p className={`text-sm ${(selectedAsset?.price_change_percentage_24h ?? 0)>=0?"text-emerald-400":"text-red-400"}`}>{(selectedAsset?.price_change_percentage_24h ?? 0)>=0?"+":""}{(selectedAsset?.price_change_percentage_24h ?? 0).toFixed(2)}%</p></div><div><p className="text-xs text-white/35">Available</p><p className="font-medium">{formatUsd(account.balance)}</p></div></div>
    </div>
    <div className="mb-3 flex flex-wrap gap-2">{assets.map((asset)=><Link key={asset.id} to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} className={`rounded-lg border px-3 py-2 text-xs ${asset.symbol.toUpperCase()===baseSymbol?"border-white/25 bg-white/10 text-white":"border-white/[0.08] text-white/45 hover:bg-white/5"}`}>{asset.symbol.toUpperCase()}/USDT</Link>)}</div>
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3"><div className="flex gap-1">{["1m","5m","15m","1H","4H","1D"].map(x=><button key={x} onClick={()=>setTimeframe(x)} className={`rounded px-2.5 py-1 text-xs ${timeframe===x?"bg-white/[0.1] text-white":"text-white/35 hover:text-white"}`}>{x}</button>)}</div><div className="flex gap-2 text-white/35"><BarChart3 className="h-4 w-4"/><Maximize2 className="h-4 w-4"/></div></div>
          <div className="relative h-[340px] overflow-hidden p-4"><div className="absolute inset-0 opacity-20" style={{backgroundImage:"linear-gradient(to right,rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.08) 1px,transparent 1px)",backgroundSize:"64px 48px"}}/><div className="absolute inset-x-8 bottom-10 top-8 flex items-end gap-1">{candles.map((h,i)=><div key={i} className="relative flex-1" style={{height:`${h}%`}}><div className={`absolute inset-x-1 top-1/2 h-[2px] ${i%3===0?"bg-red-400/60":"bg-emerald-400/60"}`}/><div className={`absolute inset-x-0 top-[15%] bottom-[15%] rounded-sm ${i%3===0?"bg-red-400/55":"bg-emerald-400/55"}`}/></div>)}</div><div className="absolute right-3 top-[28%] rounded bg-white px-2 py-1 text-[10px] font-semibold text-black">$91,842</div><div className="absolute bottom-3 left-8 right-8 flex justify-between text-[9px] text-white/20"><span>09:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span></div></div>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3"><span className="text-sm font-medium">Open positions <span className="ml-1 text-white/35">({account.positions.length})</span></span><span className="text-[10px] text-white/30">Demo account</span></div>
          {account.positions.length===0?<div className="grid min-h-[130px] place-items-center p-6 text-center"><Clock3 className="mb-2 h-5 w-5 text-white/20"/><p className="text-sm text-white/45">No open positions</p><p className="mt-1 text-xs text-white/25">Your demo positions will appear here after an order.</p></div>:<div className="divide-y divide-white/[0.06]">{account.positions.map(position=><div key={position.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center"><div><p className="text-sm font-medium">{position.symbol} <span className={position.side==="Buy"?"text-emerald-400":"text-red-400"}>{position.side==="Buy"?"LONG":"SHORT"}</span></p><p className="mt-1 text-xs text-white/35">{position.leverage}x leverage</p></div><div><p className="text-xs text-white/30">Size</p><p className="text-sm">{position.quantity} {position.symbol.split("/")[0]}</p></div><div><p className="text-xs text-white/30">Entry price</p><p className="text-sm">{formatUsd(position.entryPrice)}</p></div><button onClick={()=>{const base=position.symbol.split("/")[0].toLowerCase();const live=assets.find(a=>a.symbol.toLowerCase()===base)?.current_price;closeDemoPosition(position.id,live);}} className="rounded-lg border border-white/10 px-3 py-2 text-xs hover:bg-white/5">Close position</button></div>)}</div>}
        </div>
      </div>
      <aside className="space-y-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]"><div className="flex items-center justify-between border-b border-white/[0.07] p-4"><span className="text-sm font-medium">Order book</span><Settings2 className="h-4 w-4 text-white/30"/></div><div className="grid grid-cols-2 px-4 py-2 text-[10px] text-white/25"><span>Price (USDT)</span><span className="text-right">Size ({baseSymbol})</span></div><div className="space-y-1 px-4 pb-2">{book.map(([p,s])=><div key={p} className="grid grid-cols-2 text-xs"><span className="text-red-400/80">{p}</span><span className="text-right text-white/45">{s}</span></div>)}</div><div className="border-y border-white/[0.06] px-4 py-2 text-sm font-medium">$91,842.20</div><div className="space-y-1 p-4 pt-2">{book.slice(0,5).reverse().map(([p,s])=><div key={p+"b"} className="grid grid-cols-2 text-xs"><span className="text-emerald-400/80">{p}</span><span className="text-right text-white/45">{s}</span></div>)}</div></div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
          <div className="mb-3 flex rounded-lg bg-white/[0.04] p-1"><button onClick={()=>setSide("Buy")} className={`flex-1 rounded-md py-2 text-xs font-semibold ${side==="Buy"?"bg-emerald-400/15 text-emerald-400":"text-white/35"}`}>Buy / Long</button><button onClick={()=>setSide("Sell")} className={`flex-1 rounded-md py-2 text-xs font-semibold ${side==="Sell"?"bg-red-400/15 text-red-400":"text-white/35"}`}>Sell / Short</button></div>
          <div className="mb-3 flex items-center justify-between"><span className="text-xs text-white/35">Order type</span><span className="text-xs">Market</span></div>
          <label className="block"><span className="mb-1.5 block text-xs text-white/35">Size (BTC)</span><input type="number" min="0" step="0.001" value={size} onChange={e=>setSize(e.target.value)} className="h-10 w-full rounded-lg border border-white/[0.08] bg-black/20 px-3 text-sm outline-none focus:border-white/25" placeholder="0.00"/></label>
          <label className="mt-3 block"><span className="mb-1.5 block text-xs text-white/35">Leverage</span><div className="grid grid-cols-5 gap-1">{[1,2,5,10,20].map(x=><button key={x} onClick={()=>setLeverage(x)} className={`rounded-md border py-2 text-[10px] ${leverage===x?"border-white/20 bg-white/[0.08] text-white":"border-white/[0.06] text-white/35"}`}>{x}x</button>)}</div></label>
          <div className="mt-4 space-y-2 rounded-lg bg-black/20 p-3 text-xs"><div className="flex justify-between text-white/40"><span>Order value</span><span>{formatUsd(Math.max(0,quantity)*markPrice)}</span></div><div className="flex justify-between text-white/40"><span>Required margin</span><span>{formatUsd(margin)}</span></div><div className="flex justify-between text-white/40"><span>Available balance</span><span>{formatUsd(account.balance)}</span></div></div>
          {message&&<div className="mt-3 flex items-start justify-between gap-2 rounded-lg border border-white/10 p-3 text-xs text-white/65"><span>{message}</span><button onClick={()=>setMessage("")}><X className="h-3 w-3"/></button></div>}
          <button onClick={submitOrder} className={`mt-3 w-full rounded-lg py-3 text-sm font-semibold text-black ${side==="Buy"?"bg-emerald-400 hover:bg-emerald-300":"bg-red-400 hover:bg-red-300"}`}>Place demo {side.toLowerCase()} order</button>
          <p className="mt-3 text-center text-[10px] text-white/25">Simulated execution only · No real funds</p>
        </div>
      </aside>
    </div>
  </div></KyvenShell>;
}
