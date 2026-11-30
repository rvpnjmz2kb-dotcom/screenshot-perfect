import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, Clock3, Settings2, X } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { cancelDemoLimitOrder, closeDemoPosition, evaluateDemoLimitOrders, evaluateDemoRiskLevels, formatUsd, placeDemoLimitOrder, placeDemoOrder, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketChart, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/trade")({
  validateSearch: (search: Record<string, unknown>) => ({ symbol: typeof search.symbol === "string" ? search.symbol : "BTC/USDT" }),
  component: Trade,
});

const periods = [{ label: "1D", days: 1 }, { label: "7D", days: 7 }, { label: "30D", days: 30 }, { label: "90D", days: 90 }, { label: "1Y", days: 365 }];

function Trade() {
  const { symbol: requestedSymbol } = Route.useSearch();
  const symbol = requestedSymbol.toUpperCase().endsWith("/USDT") ? requestedSymbol.toUpperCase() : "BTC/USDT";
  const baseSymbol = symbol.split("/")[0];
  const account = useDemoAccount();
  const { assets, isLive } = useMarketData();
  const selectedAsset = assets.find((asset) => asset.symbol.toUpperCase() === baseSymbol) ?? assets[0];
  const markPrice = selectedAsset?.current_price ?? 0;
  const [side, setSide] = useState<"Buy" | "Sell">("Buy");
  const [orderType, setOrderType] = useState<"Market" | "Limit">("Market");
  const [limitPrice, setLimitPrice] = useState("");
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [attachRisk, setAttachRisk] = useState(false);
  const [size, setSize] = useState("0.01");
  const [leverage, setLeverage] = useState(5);
  const [message, setMessage] = useState("");
  const [period, setPeriod] = useState(1);
  const { points, loading, chartLive } = useMarketChart(selectedAsset?.id ?? "bitcoin", periods[period].days);
  const quantity = Number(size);
  const margin = Number.isFinite(quantity) && quantity > 0 ? quantity * markPrice / leverage : 0;
  const firstPrice = points[0]?.price ?? markPrice;
  const lastPrice = points[points.length - 1]?.price ?? markPrice;
  const chartUp = lastPrice >= firstPrice;
  const stopReferencePrice = orderType === "Limit" ? Number(limitPrice) : markPrice;
  const stopPresets = [1, 2, 3, 5, 10];
  function applyRiskPercent(target: "sl" | "tp", percent: number) {
    if (!Number.isFinite(stopReferencePrice) || stopReferencePrice <= 0) return;
    const isStopLoss = target === "sl";
    const belowEntry = side === "Buy" ? isStopLoss : !isStopLoss;
    const calculated = stopReferencePrice * (belowEntry ? 1 - percent / 100 : 1 + percent / 100);
    const value = Number(calculated.toPrecision(10)).toString();
    if (isStopLoss) setStopLoss(value);
    else setTakeProfit(value);
  }

  useEffect(() => {
    if (!isLive || (account.positions.length === 0 && account.pendingOrders.length === 0)) return;
    const prices = Object.fromEntries(assets.map((asset) => [asset.symbol.toUpperCase(), asset.current_price]));
    const evaluate = () => {
      evaluateDemoLimitOrders(prices);
      evaluateDemoRiskLevels(prices);
    };
    evaluate();
    const timer = window.setInterval(evaluate, 10_000);
    return () => window.clearInterval(timer);
  }, [assets, isLive, account.positions, account.pendingOrders]);

  function submitOrder() {
    const executionPrice = orderType === "Limit" ? Number(limitPrice) : markPrice;
    const sl = attachRisk && stopLoss.trim() ? Number(stopLoss) : null;
    const tp = attachRisk && takeProfit.trim() ? Number(takeProfit) : null;
    const error = orderType === "Limit"
      ? placeDemoLimitOrder(side, quantity, leverage, symbol, executionPrice, sl, tp)
      : placeDemoOrder(side, quantity, leverage, symbol, executionPrice, sl, tp);
    setMessage(error ?? (orderType === "Limit" ? `${side} limit order saved as pending in demo mode with attached risk levels.` : `${side} order placed successfully in demo mode with attached risk levels.`));
    if (!error) { setSize("0.01"); setStopLoss(""); setTakeProfit(""); setAttachRisk(false); if (orderType === "Limit") setLimitPrice(""); }
  }

  return <KyvenShell><div className="mx-auto max-w-[1600px] p-3 sm:p-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.08] font-bold">{baseSymbol.slice(0,1)}</div><div><div className="flex items-center gap-2"><h1 className="text-lg font-semibold">{symbol}</h1><span className="rounded bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-400">PERP</span></div><p className="text-xs text-gray-500 dark:text-white/35">{selectedAsset?.name ?? baseSymbol} Perpetual · Demo trading</p></div></div>
      <div className="flex items-center gap-5"><div><p className="text-xs text-gray-500 dark:text-white/35">Mark price</p><p className="font-medium">{formatMarketPrice(markPrice)}</p></div><div><p className="text-xs text-gray-500 dark:text-white/35">24h change</p><p className={`text-sm ${(selectedAsset?.price_change_percentage_24h ?? 0)>=0?"text-emerald-400":"text-red-400"}`}>{(selectedAsset?.price_change_percentage_24h ?? 0)>=0?"+":""}{(selectedAsset?.price_change_percentage_24h ?? 0).toFixed(2)}%</p></div><div><p className="text-xs text-gray-500 dark:text-white/35">Available</p><p className="font-medium">{formatUsd(account.balance)}</p></div></div>
    </div>
    <div className="mb-3 flex flex-wrap gap-2">{assets.map((asset)=><Link key={asset.id} to="/trade" search={{symbol:`${asset.symbol.toUpperCase()}/USDT`}} className={`rounded-lg border px-3 py-2 text-xs ${asset.symbol.toUpperCase()===baseSymbol?"border-white/25 bg-white/10 text-gray-900 dark:text-white":"border-gray-200 dark:border-white/[0.08] text-gray-500 dark:text-white/45 hover:bg-white/5"}`}>{asset.symbol.toUpperCase()}/USDT</Link>)}</div>
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-3">
        <section className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 dark:border-white/[0.07] px-4 py-3"><div className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-gray-500 dark:text-white/35"/><span className="text-sm font-medium">Price chart</span><span className={`text-[10px] ${chartLive?"text-emerald-400":"text-gray-500 dark:text-white/30"}`}>{chartLive?"LIVE DATA":"DATA UNAVAILABLE"}</span></div><div className="flex gap-1">{periods.map((item,index)=><button key={item.label} onClick={()=>setPeriod(index)} className={`rounded px-2.5 py-1 text-xs ${period===index?"bg-white/[0.1] text-gray-900 dark:text-white":"text-gray-500 dark:text-white/35 hover:text-gray-900 dark:text-white"}`}>{item.label}</button>)}</div></div>
          <div className="h-[320px] p-3">
            {loading?<div className="grid h-full place-items-center text-sm text-gray-500 dark:text-white/35">Loading market chart…</div>:points.length>1?<ResponsiveContainer width="100%" height="100%"><AreaChart data={points} margin={{top:12,right:8,left:0,bottom:0}}><defs><linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={chartUp?"#34d399":"#f87171"} stopOpacity={0.25}/><stop offset="95%" stopColor={chartUp?"#34d399":"#f87171"} stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="rgba(255,255,255,0.07)" vertical={false}/><XAxis dataKey="time" tick={{fill:"rgba(255,255,255,.35)",fontSize:10}} axisLine={false} tickLine={false} minTickGap={32}/><YAxis domain={["auto","auto"]} orientation="right" tick={{fill:"rgba(255,255,255,.35)",fontSize:10}} axisLine={false} tickLine={false} tickFormatter={(value:number)=>formatMarketPrice(value)}/><Tooltip contentStyle={{background:"#111",border:"1px solid rgba(255,255,255,.12)",borderRadius:12,fontSize:12}} formatter={(value:number)=>[formatMarketPrice(value),"Price"]}/><Area type="monotone" dataKey="price" stroke={chartUp?"#34d399":"#f87171"} strokeWidth={2} fill="url(#priceFill)" dot={false} activeDot={{r:4}}/></AreaChart></ResponsiveContainer>:<div className="grid h-full place-items-center text-center"><div><p className="text-sm text-gray-500 dark:text-white/45">Chart data is temporarily unavailable</p><p className="mt-1 text-xs text-gray-400 dark:text-white/25">Market prices above may still be available.</p></div></div>}
          </div>
          <div className="border-t border-white/[0.06] px-4 py-2 text-[10px] text-gray-400 dark:text-white/25">{chartLive?"Historical prices from CoinGecko":"Chart feed unavailable"} · {isLive?"Live market quote":"Fallback quote"} · Informational only</div>
        </section>
        <section className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a]">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-white/[0.07] px-4 py-3"><span className="text-sm font-medium">Open positions <span className="ml-1 text-gray-500 dark:text-white/35">({account.positions.length})</span></span><span className="text-[10px] text-gray-500 dark:text-white/30">Demo account</span></div>
          {account.positions.length===0?<div className="grid min-h-[130px] place-items-center p-6 text-center"><Clock3 className="mb-2 h-5 w-5 text-gray-400 dark:text-white/20"/><p className="text-sm text-gray-500 dark:text-white/45">No open positions</p><p className="mt-1 text-xs text-gray-400 dark:text-white/25">Your demo positions will appear here after an order.</p></div>:<div className="divide-y divide-white/[0.06]">{account.positions.map(position=><div key={position.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center"><div><p className="text-sm font-medium">{position.symbol} <span className={position.side==="Buy"?"text-emerald-400":"text-red-400"}>{position.side==="Buy"?"LONG":"SHORT"}</span></p><p className="mt-1 text-xs text-gray-500 dark:text-white/35">{position.leverage}x leverage</p><p className="mt-1 text-[10px] text-gray-500 dark:text-white/35">{position.stopLoss != null ? `SL ${formatMarketPrice(position.stopLoss)}` : "No SL"} · {position.takeProfit != null ? `TP ${formatMarketPrice(position.takeProfit)}` : "No TP"}</p></div><div><p className="text-xs text-gray-500 dark:text-white/30">Size</p><p className="text-sm">{position.quantity} {position.symbol.split("/")[0]}</p></div><div><p className="text-xs text-gray-500 dark:text-white/30">Entry price</p><p className="text-sm">{formatUsd(position.entryPrice)}</p></div><button onClick={()=>{const base=position.symbol.split("/")[0].toLowerCase();const live=assets.find(a=>a.symbol.toLowerCase()===base)?.current_price;closeDemoPosition(position.id,live);}} className="rounded-lg border border-gray-200 dark:border-white/10 px-3 py-2 text-xs hover:bg-white/5">Close position</button></div>)}</div>}
        </section>
        <section className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a]"><div className="flex items-center justify-between border-b border-gray-200 dark:border-white/[0.07] px-4 py-3"><span className="text-sm font-medium">Pending limit orders <span className="ml-1 text-gray-500 dark:text-white/35">({account.pendingOrders.length})</span></span><span className="text-[10px] text-gray-500 dark:text-white/30">Demo only</span></div>{account.pendingOrders.filter(order=>order.symbol===symbol).length===0?<div className="p-5 text-center text-xs text-gray-500 dark:text-white/35">No pending limit orders for {symbol}.</div>:<div className="divide-y divide-white/[0.06]">{account.pendingOrders.filter(order=>order.symbol===symbol).map(order=><div key={order.id} className="flex items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="text-sm font-medium">{order.side} {order.quantity} {baseSymbol} <span className="text-gray-500 dark:text-white/35">· Limit</span></p><p className="mt-1 text-xs text-gray-500 dark:text-white/40">{formatUsd(order.limitPrice)} · {order.leverage}x · {formatUsd(order.margin)} margin</p></div><button onClick={()=>cancelDemoLimitOrder(order.id)} className="shrink-0 rounded-lg border border-gray-200 dark:border-white/10 px-3 py-2 text-xs text-gray-900 dark:text-white/65 hover:bg-white/5">Cancel</button></div>)}</div>}</section>
      </div>
      <aside className="space-y-3">
        <section className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a]"><div className="flex items-center justify-between border-b border-gray-200 dark:border-white/[0.07] p-4"><span className="text-sm font-medium">Market snapshot</span><Settings2 className="h-4 w-4 text-gray-500 dark:text-white/30"/></div><div className="space-y-3 p-4"><div className="flex justify-between text-xs"><span className="text-gray-500 dark:text-white/35">Last price</span><span>{formatMarketPrice(markPrice)}</span></div><div className="flex justify-between text-xs"><span className="text-gray-500 dark:text-white/35">24h high/low</span><span className="text-gray-900 dark:text-white/50">Not supplied by feed</span></div><div className="flex justify-between text-xs"><span className="text-gray-500 dark:text-white/35">24h volume</span><span>{selectedAsset?formatUsd(selectedAsset.total_volume):"—"}</span></div><div className="border-t border-white/[0.06] pt-3 text-[10px] text-gray-400 dark:text-white/25">Limit orders are stored as pending demo orders. They do not auto-fill or reach an exchange.</div></div></section>
        <section className="rounded-2xl border border-gray-200 dark:border-white/[0.07] bg-white dark:bg-[#12151a] p-4">
          <div className="mb-3 flex rounded-lg bg-white/[0.04] p-1"><button onClick={()=>setSide("Buy")} className={`flex-1 rounded-md py-2 text-xs font-semibold ${side==="Buy"?"bg-emerald-400/15 text-emerald-400":"text-gray-500 dark:text-white/35"}`}>Buy / Long</button><button onClick={()=>setSide("Sell")} className={`flex-1 rounded-md py-2 text-xs font-semibold ${side==="Sell"?"bg-red-400/15 text-red-400":"text-gray-500 dark:text-white/35"}`}>Sell / Short</button></div>
          <div className="mb-3 flex items-center justify-between gap-2"><span className="text-xs text-gray-500 dark:text-white/35">Order type</span><div className="flex rounded-lg bg-white/[0.04] p-1"><button onClick={()=>setOrderType("Market")} className={`rounded-md px-3 py-1.5 text-xs ${orderType==="Market"?"bg-white text-black":"text-gray-500 dark:text-white/40"}`}>Market</button><button onClick={()=>setOrderType("Limit")} className={`rounded-md px-3 py-1.5 text-xs ${orderType==="Limit"?"bg-white text-black":"text-gray-500 dark:text-white/40"}`}>Limit</button></div></div>
          {orderType==="Limit"&&<label className="mb-3 block"><span className="mb-1.5 block text-xs text-gray-500 dark:text-white/35">Limit price (USDT)</span><input type="number" min="0" step="any" value={limitPrice} onChange={e=>setLimitPrice(e.target.value)} className="h-10 w-full rounded-lg border border-gray-200 dark:border-white/[0.08] bg-black/20 px-3 text-sm outline-none focus:border-white/25" placeholder={markPrice.toString()}/></label>}<label className="block"><span className="mb-1.5 block text-xs text-gray-500 dark:text-white/35">Size ({baseSymbol})</span><input type="number" min="0" step="0.000001" value={size} onChange={e=>setSize(e.target.value)} className="h-10 w-full rounded-lg border border-gray-200 dark:border-white/[0.08] bg-black/20 px-3 text-sm outline-none focus:border-white/25" placeholder="0.00"/></label>
          <div className="mt-3 rounded-lg border border-gray-200 dark:border-white/[0.07] bg-black/15 p-3"><label className="flex cursor-pointer items-center justify-between gap-3"><span><span className="block text-xs font-medium text-gray-900 dark:text-white/80">Take Profit / Stop Loss</span><span className="mt-0.5 block text-[10px] text-gray-500 dark:text-white/30">Attach risk levels to this order</span></span><input type="checkbox" checked={attachRisk} onChange={e=>setAttachRisk(e.target.checked)} className="h-4 w-4 accent-emerald-400"/></label>{attachRisk&&<div className="mt-3 grid grid-cols-2 gap-2 border-t border-gray-200 dark:border-white/[0.07] pt-3"><label><span className="mb-1.5 block text-xs text-gray-500 dark:text-white/45">Take profit (USDT)</span><input type="number" min="0" step="any" value={takeProfit} onChange={e=>setTakeProfit(e.target.value)} className="h-10 w-full rounded-lg border border-gray-200 dark:border-white/[0.08] bg-black/20 px-3 text-sm outline-none focus:border-emerald-400/40" placeholder="Target price"/><span className="mt-2 block text-[10px] text-gray-500 dark:text-white/30">Quick distance from {orderType === "Limit" ? "limit" : "market"} entry</span><div className="mt-1.5 grid grid-cols-5 gap-1">{stopPresets.map(percent=><button type="button" key={percent} disabled={!Number.isFinite(stopReferencePrice) || stopReferencePrice <= 0} onClick={()=>applyRiskPercent("tp",percent)} className="rounded-md border border-gray-200 dark:border-white/[0.08] px-1 py-1.5 text-[10px] text-gray-900 dark:text-white/55 hover:border-emerald-400/40 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-30">{percent}%</button>)}</div></label><label><span className="mb-1.5 block text-xs text-gray-500 dark:text-white/45">Stop loss (USDT)</span><input type="number" min="0" step="any" value={stopLoss} onChange={e=>setStopLoss(e.target.value)} className="h-10 w-full rounded-lg border border-gray-200 dark:border-white/[0.08] bg-black/20 px-3 text-sm outline-none focus:border-red-400/40" placeholder="Trigger price"/><span className="mt-2 block text-[10px] text-gray-500 dark:text-white/30">Quick distance from {orderType === "Limit" ? "limit" : "market"} entry</span><div className="mt-1.5 grid grid-cols-5 gap-1">{stopPresets.map(percent=><button type="button" key={percent} disabled={!Number.isFinite(stopReferencePrice) || stopReferencePrice <= 0} onClick={()=>applyRiskPercent("sl",percent)} className="rounded-md border border-gray-200 dark:border-white/[0.08] px-1 py-1.5 text-[10px] text-gray-900 dark:text-white/55 hover:border-red-400/40 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30">{percent}%</button>)}</div></label></div>}</div>
          <label className="mt-3 block"><span className="mb-1.5 block text-xs text-gray-500 dark:text-white/35">Leverage</span><div className="grid grid-cols-5 gap-1">{[1,2,5,10,20].map(x=><button key={x} onClick={()=>setLeverage(x)} className={`rounded-md border py-2 text-[10px] ${leverage===x?"border-white/20 bg-white/[0.08] text-gray-900 dark:text-white":"border-white/[0.06] text-gray-500 dark:text-white/35"}`}>{x}x</button>)}</div></label>
          <div className="mt-4 space-y-2 rounded-lg bg-black/20 p-3 text-xs"><div className="flex justify-between text-gray-500 dark:text-white/40"><span>Order value</span><span>{formatUsd(Math.max(0,quantity)*(orderType==="Limit"?(Number(limitPrice)||0):markPrice))}</span></div><div className="flex justify-between text-gray-500 dark:text-white/40"><span>Required margin</span><span>{formatUsd(Math.max(0,quantity)*(orderType==="Limit"?(Number(limitPrice)||0):markPrice)/leverage)}</span></div><div className="flex justify-between text-gray-500 dark:text-white/40"><span>Available balance</span><span>{formatUsd(account.balance)}</span></div></div>
          {message&&<div className="mt-3 flex items-start justify-between gap-2 rounded-lg border border-gray-200 dark:border-white/10 p-3 text-xs text-gray-900 dark:text-white/65"><span>{message}</span><button onClick={()=>setMessage("")}><X className="h-3 w-3"/></button></div>}
          <button onClick={submitOrder} className={`mt-3 w-full rounded-lg py-3 text-sm font-semibold text-black ${side==="Buy"?"bg-emerald-400 hover:bg-emerald-300":"bg-red-400 hover:bg-red-300"}`}>{orderType==="Limit"?"Place demo limit order":`Place demo ${side.toLowerCase()} order`}</button>
          <p className="mt-3 text-center text-[10px] text-gray-400 dark:text-white/25">SL/TP monitor while this trading page is open and live quotes are available. Demo simulation only · No real funds</p>
        </section>
      </aside>
    </div>
  </div></KyvenShell>;
}
