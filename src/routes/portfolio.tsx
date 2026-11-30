import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, PieChart, TrendingUp, Wallet, X, Plus, Clock3 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { addDemoFunds, formatUsd, requestDemoWithdrawal, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/portfolio")({ component: Portfolio });

function Portfolio() {
  const account = useDemoAccount();
  const { assets, isLive } = useMarketData();
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [amount, setAmount] = useState("5000");
  const [destination, setDestination] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const locked = account.positions.reduce((sum, position) => sum + position.margin, 0);
  const equity = account.balance + locked;
  const cryptoHoldings = account.positions.reduce((groups, position) => {
    const base = position.symbol.split("/")[0].toUpperCase();
    const asset = assets.find((item) => item.symbol.toUpperCase() === base);
    const price = asset?.current_price ?? position.entryPrice;
    const existing = groups.get(base) ?? { quantity: 0, value: 0, pnl: 0, price };
    existing.quantity += position.quantity;
    existing.value += position.quantity * price;
    existing.pnl += (price - position.entryPrice) * position.quantity * (position.side === "Buy" ? 1 : -1);
    existing.price = price;
    groups.set(base, existing);
    return groups;
  }, new Map<string, { quantity: number; value: number; pnl: number; price: number }>());
  const holdings = [...cryptoHoldings.entries()];

  function deposit() {
    const result = addDemoFunds(Number(amount));
    setError(result ?? "");
    if (!result) { setNotice("Demo funds added to your account."); setDepositOpen(false); }
  }
  function withdraw() {
    const result = requestDemoWithdrawal(Number(amount), destination);
    setError(result ?? "");
    if (!result) { setNotice("Demo withdrawal request recorded. No funds were transferred."); setWithdrawOpen(false); }
  }

  return <KyvenShell><div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
    <div className="mb-8"><p className="mb-2 text-xs uppercase tracking-[0.18em] text-white/35">Your account</p><h1 className="text-3xl font-semibold tracking-tight">Portfolio</h1><p className="mt-1 text-sm text-white/40">Your live demo account balance, margin and positions.</p></div>
    {notice&&<div className="mb-4 flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300"><span>{notice}</span><button onClick={()=>setNotice("")}><X className="h-4 w-4"/></button></div>}
    {error&&<div className="mb-4 flex items-center justify-between rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300"><span>{error}</span><button onClick={()=>setError("")}><X className="h-4 w-4"/></button></div>}
    <div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><div className="flex justify-between"><span className="text-xs text-white/40">Total demo equity</span><Wallet className="h-4 w-4 text-white/25"/></div><div className="mt-4 text-2xl font-semibold">{formatUsd(equity)}</div><div className="mt-2 text-xs text-white/35">Available + margin in positions</div></div>
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><div className="flex justify-between"><span className="text-xs text-white/40">Available balance</span><TrendingUp className="h-4 w-4 text-white/25"/></div><div className="mt-4 text-2xl font-semibold">{formatUsd(account.balance)}</div><div className="mt-2 text-xs text-emerald-400">Available to open new demo trades</div></div>
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><div className="flex justify-between"><span className="text-xs text-white/40">Margin in positions</span><PieChart className="h-4 w-4 text-white/25"/></div><div className="mt-4 text-2xl font-semibold">{formatUsd(locked)}</div><div className="mt-2 text-xs text-white/35">{account.positions.length} open position(s)</div></div>
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025]"><div className="border-b border-white/[0.07] p-5"><h2 className="font-medium">Account overview</h2><p className="mt-1 text-xs text-white/35">Your demo capital at a glance</p></div><div className="p-5"><div className="flex items-center justify-between text-sm"><span className="text-white/45">Available USDT</span><span>{formatUsd(account.balance)}</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-emerald-400" style={{width:`${equity>0?Math.max(0,Math.min(100,account.balance/equity*100)):0}%`}}/></div><div className="mt-3 flex justify-between text-xs text-white/35"><span>Available capital</span><span>{equity>0?(account.balance/equity*100).toFixed(1):"0.0"}%</span></div><div className="mt-6 grid grid-cols-2 gap-3"><button onClick={()=>{setAmount("5000");setError("");setDepositOpen(true)}} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm hover:bg-white/5"><ArrowDownLeft className="h-4 w-4"/>Add demo funds</button><button onClick={()=>{setAmount("100");setError("");setWithdrawOpen(true)}} className="flex items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-semibold text-black"><ArrowUpRight className="h-4 w-4"/>Request withdrawal</button></div></div></section>
      <section className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><h2 className="font-medium">Account allocation</h2><p className="mt-1 text-xs text-white/35">Available capital vs. locked margin</p><div className="mx-auto mt-6 grid h-40 w-40 place-items-center rounded-full border-[22px] border-emerald-400/35" style={{borderRightColor:locked>0?"#f59e0b":"rgba(52,211,153,.35)"}}><div className="text-center"><p className="text-lg font-semibold">{equity>0?(account.balance/equity*100).toFixed(0):"0"}%</p><p className="text-[10px] text-white/30">available</p></div></div><div className="mt-5 space-y-3 text-xs"><div className="flex justify-between"><span className="text-white/45">Available</span><span>{formatUsd(account.balance)}</span></div><div className="flex justify-between"><span className="text-white/45">Locked margin</span><span>{formatUsd(locked)}</span></div></div></section>
    </div>
    <section className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.025]"><div className="border-b border-white/[0.07] p-5"><h2 className="font-medium">Crypto assets & balances</h2><p className="mt-1 text-xs text-white/35">USDT demo cash and crypto exposure from open demo positions · {isLive ? "Live market prices" : "Indicative prices"}</p></div>
      <div className="grid grid-cols-[1.2fr_1fr_1fr] gap-2 border-b border-white/[0.06] px-4 py-3 text-[10px] uppercase tracking-wider text-white/30"><span>Asset</span><span className="text-right">Quantity / price</span><span className="text-right">Value (USD)</span></div>
      <div className="grid grid-cols-[1.2fr_1fr_1fr] items-center gap-2 border-b border-white/[0.06] p-4"><div><p className="text-sm font-medium">USDT</p><p className="mt-1 text-xs text-white/30">Demo cash · Stablecoin</p></div><div className="text-right"><p className="text-sm">{account.balance.toLocaleString("en-US", { maximumFractionDigits: 2 })}</p><p className="mt-1 text-xs text-white/30">$1.00</p></div><p className="text-right text-sm font-medium">{formatUsd(account.balance)}</p></div>
      {holdings.map(([symbol, holding])=><div key={symbol} className="grid grid-cols-[1.2fr_1fr_1fr] items-center gap-2 border-b border-white/[0.06] p-4"><div><p className="text-sm font-medium">{symbol}</p><p className="mt-1 text-xs text-white/30">Demo position exposure</p></div><div className="text-right"><p className="text-sm">{holding.quantity.toLocaleString("en-US", { maximumFractionDigits: 8 })}</p><p className="mt-1 text-xs text-white/30">{formatMarketPrice(holding.price)}</p></div><div className="text-right"><p className="text-sm font-medium">{formatUsd(holding.value)}</p><p className={`mt-1 text-xs ${holding.pnl>=0?"text-emerald-400":"text-red-400"}`}>{holding.pnl>=0?"+":""}{formatUsd(holding.pnl)}</p></div></div>)}
      {holdings.length===0&&<div className="border-b border-white/[0.06] p-6 text-center text-xs text-white/30">No crypto exposure yet. Open a demo position from Trade to see an asset appear here.</div>}
      {account.positions.map(position=><div key={position.id} className="flex items-center justify-between gap-3 border-b border-white/[0.06] p-4"><div><p className="text-sm font-medium">{position.symbol} · {position.side==="Buy"?"Long":"Short"}</p><p className="mt-1 text-xs text-white/30">{position.quantity} {position.symbol.split("/")[0]} · {position.leverage}x leverage</p></div><div className="text-right"><p className="text-sm font-medium">{formatUsd(position.margin)}</p><p className="mt-1 text-xs text-white/30">Margin used</p></div></div>)}
      {account.positions.length===0&&<div className="p-8 text-center"><Clock3 className="mx-auto mb-2 h-5 w-5 text-white/20"/><p className="text-sm text-white/40">No open positions yet</p><p className="mt-1 text-xs text-white/25">Your positions will show here after you place a demo trade.</p></div>}
    </section>
    <p className="mt-4 text-center text-[10px] text-white/25">Demo environment only. Deposits add simulated credits; withdrawal requests do not transfer or remove real funds.</p>
    {depositOpen&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4" onClick={()=>setDepositOpen(false)}><div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111] p-6" onClick={e=>e.stopPropagation()}><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Add demo funds</h2><p className="mt-1 text-xs text-white/40">Credit simulated USDT to test the platform.</p></div><button onClick={()=>setDepositOpen(false)}><X className="h-4 w-4 text-white/40"/></button></div><label className="mt-6 block text-xs text-white/45">Amount (USD)<input type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm outline-none"/></label><button onClick={deposit} className="mt-4 w-full rounded-xl bg-white py-3 text-sm font-semibold text-black"><Plus className="mr-2 inline h-4 w-4"/>Add simulated balance</button><p className="mt-3 text-center text-[10px] text-white/25">This does not process a payment or blockchain deposit.</p></div></div>}
    {withdrawOpen&&<div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4" onClick={()=>setWithdrawOpen(false)}><div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111] p-6" onClick={e=>e.stopPropagation()}><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Request demo withdrawal</h2><p className="mt-1 text-xs text-white/40">Record a simulated withdrawal request.</p></div><button onClick={()=>setWithdrawOpen(false)}><X className="h-4 w-4 text-white/40"/></button></div><label className="mt-6 block text-xs text-white/45">Amount (USD)<input type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm outline-none"/></label><label className="mt-4 block text-xs text-white/45">Destination note (optional)<input value={destination} onChange={e=>setDestination(e.target.value)} placeholder="e.g. external wallet test" className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm outline-none"/></label><button onClick={withdraw} className="mt-4 w-full rounded-xl bg-white py-3 text-sm font-semibold text-black">Submit demo request</button><p className="mt-3 text-center text-[10px] text-white/25">Request is recorded as pending. No funds are transferred.</p></div></div>}
  </div></KyvenShell>;
}
