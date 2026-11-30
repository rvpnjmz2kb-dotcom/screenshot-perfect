import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, Coins, Plus, Trash2, Wallet, X, TrendingUp, TrendingDown, PieChart } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { addDemoHolding, formatUsd, removeDemoHolding, seedDemoWallet, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/portfolio")({ component: WalletPage });

function WalletPage() {
  const account = useDemoAccount();
  const { assets, isLive, updatedAt } = useMarketData();
  const [addOpen, setAddOpen] = useState(false);
  const [symbol, setSymbol] = useState("BTC");
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (assets.length === 0) return;
    const prices = Object.fromEntries(assets.map((asset) => [asset.symbol.toUpperCase(), asset.current_price]));
    seedDemoWallet(prices);
  }, [assets, account.holdings.length]);
  const marketMap = useMemo(() => new Map(assets.map((asset) => [asset.symbol.toUpperCase(), asset])), [assets]);
  const walletHoldings = [...account.holdings, ...(account.balance > 0 ? [{ symbol: "USDT", quantity: account.balance, averageBuyPrice: 1, updatedAt: "" }] : [])];
  const rows = walletHoldings.map((holding) => {
    const asset = marketMap.get(holding.symbol);
    const price = holding.symbol === "USDT" ? 1 : asset?.current_price ?? holding.averageBuyPrice;
    const value = holding.quantity * price;
    const cost = holding.quantity * holding.averageBuyPrice;
    const pnl = value - cost;
    return { ...holding, name: asset?.name ?? holding.symbol, image: asset?.image, price, value, cost, pnl, pnlPercent: cost > 0 ? pnl / cost * 100 : 0, change: asset?.price_change_percentage_24h ?? 0 };
  }).sort((a, b) => b.value - a.value);
  const holdingsValue = rows.reduce((sum, row) => sum + row.value, 0);
  const costBasis = rows.reduce((sum, row) => sum + row.cost, 0);
  const totalPnl = holdingsValue - costBasis;
  const equity = holdingsValue;
  const allocation = rows.map((row) => ({ ...row, percent: holdingsValue > 0 ? row.value / holdingsValue * 100 : 0 }));

  function saveHolding() {
    const selected = assets.find((asset) => asset.symbol.toUpperCase() === symbol);
    const result = addDemoHolding(symbol, Number(quantity), Number(buyPrice));
    if (result) { setError(result); return; }
    setError("");
    setNotice(`${selected?.name ?? symbol} added to your demo portfolio.`);
    setQuantity("");
    setBuyPrice("");
    setAddOpen(false);
  }

  return <KyvenShell><main className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/35">Your wallet</p><h1 className="text-3xl font-semibold tracking-tight">Wallet</h1><p className="mt-1 text-sm text-white/40">See each cryptocurrency balance and its current value in one place.</p></div>
      <button onClick={() => { setError(""); setAddOpen(true); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition hover:bg-white/90"><Plus className="h-4 w-4"/>Add asset</button>
    </div>
    {notice && <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-300"><span>{notice}</span><button onClick={() => setNotice("")}><X className="h-4 w-4"/></button></div>}
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 sm:col-span-2"><div className="flex items-center justify-between"><span className="text-xs text-white/45">Total wallet balance</span><Wallet className="h-4 w-4 text-white/30"/></div><p className="mt-3 text-3xl font-semibold tracking-tight">{formatUsd(equity)}</p><p className="mt-2 text-xs text-white/35">All crypto assets + available demo USDT</p></div>
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5"><div className="flex items-center justify-between"><span className="text-xs text-white/45">Total crypto balance</span><Coins className="h-4 w-4 text-white/30"/></div><p className="mt-3 text-2xl font-semibold">{formatUsd(holdingsValue)}</p><p className="mt-2 text-xs text-white/35">{rows.length} asset{rows.length===1?"":"s"} held</p></div>
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5"><div className="flex items-center justify-between"><span className="text-xs text-white/45">Unrealized P&L</span>{totalPnl>=0?<TrendingUp className="h-4 w-4 text-emerald-400"/>:<TrendingDown className="h-4 w-4 text-red-400"/>}</div><p className={`mt-3 text-2xl font-semibold ${totalPnl>=0?"text-emerald-400":"text-red-400"}`}>{totalPnl>=0?"+":""}{formatUsd(totalPnl)}</p><p className="mt-2 text-xs text-white/35">{costBasis>0?`${totalPnl>=0?"+":""}${(totalPnl/costBasis*100).toFixed(2)}% overall return`:"Add assets to track returns"}</p></div>
    </section>
    <section className="mt-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
      <div className="flex flex-col gap-2 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-medium">Your assets</h2><p className="mt-1 text-xs text-white/35">Wallet assets balances, shown separately by asset</p></div><div className="flex items-center gap-2 text-[11px] text-white/35"><span className={`h-1.5 w-1.5 rounded-full ${isLive?"bg-emerald-400":"bg-amber-400"}`}/>{isLive?"Live market feed":"Indicative market prices"}{updatedAt&&<span>· Updated {new Date(updatedAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</span>}</div></div>
      {rows.length===0 ? <div className="px-6 py-16 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.03]"><Coins className="h-6 w-6 text-white/35"/></div><h3 className="mt-4 text-base font-medium">Your wallet is ready</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/40">Your wallet displays each cryptocurrency separately, with its token amount and current USD value. Add the assets and balances you want to track.</p><button onClick={()=>setAddOpen(true)} className="mt-5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black"><Plus className="mr-1.5 inline h-4 w-4"/>Add your first crypto</button></div> :
      <><div className="hidden grid-cols-[minmax(180px,1.4fr)_1fr_1fr_1fr_1fr_36px] gap-4 border-b border-white/[0.06] px-5 py-3 text-[10px] uppercase tracking-[0.14em] text-white/30 md:grid"><span>Asset</span><span className="text-right">Quantity</span><span className="text-right">Avg. buy price</span><span className="text-right">Current price</span><span className="text-right">Value / P&L</span><span/></div>
      {rows.map((row)=><div key={row.symbol} className="grid gap-3 border-b border-white/[0.06] p-4 last:border-0 sm:p-5 md:grid-cols-[minmax(180px,1.4fr)_1fr_1fr_1fr_1fr_36px] md:items-center md:gap-4">
        <div className="flex min-w-0 items-center gap-3">{row.image?<img src={row.image} alt="" className="h-9 w-9 rounded-full"/>:<div className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-semibold">{row.symbol.slice(0,3)}</div>}<div className="min-w-0"><p className="truncate text-sm font-medium">{row.name}</p><p className="text-xs uppercase text-white/35">{row.symbol}</p></div></div>
        <div className="flex justify-between text-sm md:block md:text-right"><span className="text-xs text-white/35 md:hidden">Quantity</span><span>{row.quantity.toLocaleString("en-US",{maximumFractionDigits:8})}</span></div>
        <div className="flex justify-between text-sm md:block md:text-right"><span className="text-xs text-white/35 md:hidden">Avg. buy</span><span>{formatMarketPrice(row.averageBuyPrice)}</span></div>
        <div className="flex justify-between text-sm md:block md:text-right"><span className="text-xs text-white/35 md:hidden">Current price</span><span>{formatMarketPrice(row.price)}</span></div>
        <div className="flex items-center justify-between md:block md:text-right"><div className="md:hidden"><span className="text-xs text-white/35">Value / P&L</span></div><div><p className="text-sm font-medium">{formatUsd(row.value)}</p><p className={`mt-1 text-xs ${row.pnl>=0?"text-emerald-400":"text-red-400"}`}>{row.pnl>=0?"+":""}{formatUsd(row.pnl)} ({row.pnlPercent>=0?"+":""}{row.pnlPercent.toFixed(2)}%)</p></div></div>
        {row.symbol !== "USDT" && <><button title={`Remove ${row.symbol}`} onClick={()=>{removeDemoHolding(row.symbol);setNotice(`${row.symbol} removed from your demo portfolio.`);}} className="absolute right-4 hidden rounded-lg p-2 text-white/25 hover:bg-red-400/10 hover:text-red-300 md:static md:block"><Trash2 className="h-4 w-4"/></button>
        <button title={`Remove ${row.symbol}`} onClick={()=>{removeDemoHolding(row.symbol);setNotice(`${row.symbol} removed from your demo portfolio.`);}} className="justify-self-end rounded-lg p-2 text-white/25 hover:bg-red-400/10 hover:text-red-300 md:hidden"><Trash2 className="h-4 w-4"/></button></>}
      </div>)}</>}
    </section>
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"><div className="flex items-center justify-between"><div><h2 className="font-medium">Asset allocation</h2><p className="mt-1 text-xs text-white/35">Share of your crypto holdings</p></div><PieChart className="h-4 w-4 text-white/30"/></div>
        {allocation.length===0?<p className="py-10 text-center text-sm text-white/35">Your allocation will appear when you add crypto.</p>:<div className="mt-6 space-y-4">{allocation.map((row)=><div key={row.symbol}><div className="mb-2 flex items-center justify-between text-xs"><span className="font-medium">{row.symbol}</span><span className="text-white/45">{row.percent.toFixed(1)}% · {formatUsd(row.value)}</span></div><div className="h-2 overflow-hidden rounded-full bg-white/[0.07]"><div className="h-full rounded-full bg-emerald-400" style={{width:`${row.percent}%`}}/></div></div>)}</div>}
      </section>
      <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"><h2 className="font-medium">Wallet breakdown</h2><p className="mt-1 text-xs text-white/35">Your demo account at a glance</p><div className="mt-6 space-y-4 text-sm"><div className="flex justify-between"><span className="text-white/45">Crypto cost basis</span><span>{formatUsd(costBasis)}</span></div><div className="flex justify-between"><span className="text-white/45">Crypto market value</span><span>{formatUsd(holdingsValue)}</span></div><div className="flex justify-between"><span className="text-white/45">Available USDT</span><span>{formatUsd(account.balance)}</span></div><div className="border-t border-white/[0.07] pt-4"><div className="flex justify-between"><span className="text-white/45">Total demo equity</span><span className="font-semibold">{formatUsd(equity)}</span></div></div></div><Link to="/trade" className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm hover:bg-white/5">Go to trading <ArrowUpRight className="h-4 w-4"/></Link></section>
    </div>
    <p className="mt-5 text-center text-[10px] leading-5 text-white/25">Demo wallet only. Crypto balances are simulated and saved on this device; this wallet is not connected to a blockchain wallet or exchange. Market prices are indicative and may be delayed.</p>
    {addOpen&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4" onClick={()=>setAddOpen(false)}><div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111] p-6 shadow-2xl" onClick={(event)=>event.stopPropagation()}><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold">Add wallet asset</h2><p className="mt-1 text-xs text-white/40">Enter the amount you hold and your average entry cost.</p></div><button onClick={()=>setAddOpen(false)} className="rounded-lg p-1 text-white/40 hover:bg-white/5"><X className="h-4 w-4"/></button></div>
      {error&&<p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs text-red-300">{error}</p>}
      <label className="mt-5 block text-xs text-white/50">Cryptocurrency<select value={symbol} onChange={(event)=>setSymbol(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#1b1b1b] px-3 text-sm text-white outline-none focus:border-white/30"><option value="USDT">Tether (USDT)</option>{assets.map((asset)=><option key={asset.id} value={asset.symbol.toUpperCase()}>{asset.name} ({asset.symbol.toUpperCase()})</option>)}</select></label>
      <label className="mt-4 block text-xs text-white/50">Quantity held<input type="number" min="0" step="any" value={quantity} onChange={(event)=>setQuantity(event.target.value)} placeholder="e.g. 0.25" className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none focus:border-white/30"/></label>
      <label className="mt-4 block text-xs text-white/50">Average buy price (USD)<input type="number" min="0" step="any" value={buyPrice} onChange={(event)=>setBuyPrice(event.target.value)} placeholder="e.g. 65000" className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none focus:border-white/30"/></label>
      <p className="mt-3 text-[11px] leading-5 text-white/30">Adding the same asset again combines the quantity and recalculates its weighted average buy price.</p>
      <button onClick={saveHolding} className="mt-5 w-full rounded-xl bg-white py-3 text-sm font-semibold text-black hover:bg-white/90">Save holding</button>
    </div></div>}
  </main></KyvenShell>;
}
