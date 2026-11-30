import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowDownUp, CheckCircle2, Repeat2 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { convertDemoAsset, formatUsd, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/convert")({ component: Convert });

function Convert() {
  const account = useDemoAccount();
  const { assets } = useMarketData();
  const [from, setFrom] = useState("USDT");
  const [to, setTo] = useState("BTC");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const options = useMemo(() => [{symbol:"USDT",name:"Tether",price:1},...assets.map(a=>({symbol:a.symbol.toUpperCase(),name:a.name,price:a.current_price}))], [assets]);
  const fromAsset = options.find(a=>a.symbol===from);
  const toAsset = options.find(a=>a.symbol===to);
  const fromBalance = from==="USDT" ? account.balance : account.holdings.find(h=>h.symbol===from)?.quantity ?? 0;
  const estimated = Number(amount)>0 && fromAsset && toAsset ? Number(amount)*fromAsset.price/toAsset.price : 0;
  function setAmountPercent(percent: number) {
    setAmount(fromBalance > 0 ? String(Number((fromBalance * percent).toFixed(8))) : "");
    setError(""); setMessage("");
  }
  function AssetIcon({ asset }: { asset?: typeof options[number] }) {
    const marketAsset = assets.find(a => a.symbol.toUpperCase() === asset?.symbol);
    return <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.07] text-xs font-semibold">{marketAsset?.image ? <img src={marketAsset.image} alt={asset?.symbol ?? ""} className="h-full w-full object-cover"/> : <span>{asset?.symbol.slice(0,1) ?? "?"}</span>}</span>;
  }
  function swap() { setFrom(to); setTo(from); setAmount(""); setMessage(""); setError(""); }
  function submit() {
    if (!fromAsset || !toAsset) { setError("Select supported assets."); return; }
    const result = convertDemoAsset(from,to,Number(amount),fromAsset.price,toAsset.price);
    if (result) { setError(result); setMessage(""); return; }
    setError("");
    setMessage(`Swapped ${amount} ${from} for ${estimated.toLocaleString("en-US",{maximumFractionDigits:8})} ${to}.`);
    setAmount("");
  }
  return <KyvenShell><main className="mx-auto max-w-xl p-4 py-8 sm:p-7"><Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 dark:text-white/45 hover:text-gray-900 dark:text-white"><ArrowLeft className="h-4 w-4"/>Home</Link><section className="rounded-2xl border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-[#12151a] p-5 sm:p-7"><div className="mb-6 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-violet-400/10 text-violet-300"><Repeat2 className="h-5 w-5"/></div><div><h1 className="text-xl font-semibold">Swap</h1><p className="mt-1 text-xs text-gray-500 dark:text-white/40">Exchange one cryptocurrency for another in your wallet</p></div></div><div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-black/20 p-4"><div className="flex items-center justify-between"><label className="text-xs text-gray-500 dark:text-white/40">From</label><span className="text-[11px] text-gray-500 dark:text-white/35">Available: {fromBalance.toLocaleString("en-US",{maximumFractionDigits:8})} {from}</span></div><div className="mt-3 flex items-center gap-3"><input type="number" min="0" max={fromBalance} step="any" value={amount} onChange={e=>{setAmount(e.target.value);setError("");setMessage("");}} placeholder="0.00" className="min-w-0 flex-1 bg-transparent text-2xl outline-none"/><div className="flex items-center gap-2"><AssetIcon asset={fromAsset}/><select value={from} onChange={e=>{setFrom(e.target.value);setAmount("");setError("");setMessage("");}} className="max-w-[110px] rounded-lg border border-gray-200 dark:border-white/10 bg-[#15161b] px-3 py-2 text-sm">{options.map(a=><option key={a.symbol} value={a.symbol}>{a.symbol}</option>)}</select></div></div><div className="mt-4 grid grid-cols-4 gap-2">{[25,50,75,100].map(percent=><button key={percent} type="button" onClick={()=>setAmountPercent(percent/100)} disabled={fromBalance<=0} className="rounded-lg border border-gray-200 dark:border-white/10 bg-white/[0.035] px-2 py-2 text-xs font-semibold text-gray-900 dark:text-white/65 transition hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-gray-900 dark:text-white disabled:cursor-not-allowed disabled:opacity-30">{percent===100?"Max":`${percent}%`}</button>)}</div></div><div className="relative z-10 -my-3 flex justify-center"><button onClick={swap} className="grid h-10 w-10 place-items-center rounded-xl border border-gray-200 dark:border-white/10 bg-[#15161b] text-gray-900 dark:text-white/70 hover:bg-white/10" aria-label="Swap assets"><ArrowDownUp className="h-4 w-4"/></button></div><div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-black/20 p-4"><label className="text-xs text-gray-500 dark:text-white/40">To</label><div className="mt-3 flex items-center justify-between gap-3"><p className="min-w-0 flex-1 truncate text-2xl tabular-nums">{estimated ? estimated.toLocaleString("en-US",{maximumFractionDigits:8}) : "0.00"}</p><div className="flex items-center gap-2"><AssetIcon asset={toAsset}/><select value={to} onChange={e=>{setTo(e.target.value);setError("");setMessage("");}} className="max-w-[110px] rounded-lg border border-gray-200 dark:border-white/10 bg-[#15161b] px-3 py-2 text-sm">{options.filter(a=>a.symbol!==from).map(a=><option key={a.symbol} value={a.symbol}>{a.symbol}</option>)}</select></div></div></div><div className="mt-5 space-y-3 rounded-xl bg-white/[0.035] p-4 text-xs"><div className="flex justify-between text-gray-500 dark:text-white/45"><span>Rate</span><span>1 {from} ≈ {fromAsset&&toAsset?(fromAsset.price/toAsset.price).toLocaleString("en-US",{maximumFractionDigits:8}):"—"} {to}</span></div><div className="flex justify-between text-gray-500 dark:text-white/45"><span>Estimated value</span><span>{formatUsd(estimated*(toAsset?.price??0))}</span></div><div className="flex justify-between text-gray-500 dark:text-white/45"><span>Reference price</span><span>{fromAsset?formatMarketPrice(fromAsset.price):"—"}</span></div></div>{error&&<p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{error}</p>}{message&&<p className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300"><CheckCircle2 className="h-4 w-4"/>{message}</p>}<button onClick={submit} className="mt-5 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold hover:bg-blue-500">Confirm swap</button><p className="mt-4 text-center text-[11px] leading-5 text-gray-500 dark:text-white/30">Demo wallet swap at indicative public market prices. Your demo balances update immediately; no blockchain transaction or live exchange order is sent.</p></section></main></KyvenShell>;
}
