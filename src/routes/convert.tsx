import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowDownUp, CheckCircle2, Repeat2 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { convertDemoAsset, formatUsd, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/convert")({
  head: () => ({ meta: [
    { title: "Demo Crypto Swap | Kyven Markets" },
    { name: "description", content: "Swap supported assets inside your Kyven Markets simulated wallet using indicative market prices." },
    { property: "og:title", content: "Demo Crypto Swap | Kyven Markets" },
    { property: "og:description", content: "Swap supported assets inside your Kyven Markets simulated wallet using indicative market prices." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Convert,
});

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
  function AssetIcon({ asset }: { asset?: (typeof options)[number] | undefined }) {
    const marketAsset = assets.find(a => a.symbol.toUpperCase() === asset?.symbol);
    return <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full bg-white/[0.07] text-xs font-semibold">{marketAsset?.image ? <img src={marketAsset.image} alt={asset?.symbol ?? ""} className="h-full w-full object-cover"/> : <span>{asset?.symbol.slice(0,1) ?? "?"}</span>}</span>;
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
  return <KyvenShell><main className="mx-auto max-w-lg p-3 py-5 sm:p-5"><Link to="/app" className="mb-4 inline-flex items-center gap-2 text-sm text-foreground/45 hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5"/>Home</Link><section className="rounded-xl border border-border bg-card/60 p-3"><div className="mb-4 flex items-center gap-2.5"><div className="grid h-8 w-8 place-items-center rounded-lg bg-violet-400/10 text-violet-300"><Repeat2 className="h-4 w-4"/></div><div><h1 className="text-base font-semibold">Swap</h1><p className="mt-1 text-xs text-muted-foreground">Exchange one cryptocurrency for another in your wallet</p></div></div><div className="rounded-lg border border-border bg-black/20 p-3"><div className="flex items-center justify-between"><label className="text-xs text-muted-foreground">From</label><span className="text-[11px] text-muted-foreground/70">Available: {fromBalance.toLocaleString("en-US",{maximumFractionDigits:8})} {from}</span></div><div className="mt-2 flex items-center gap-2"><input type="number" min="0" max={fromBalance} step="any" value={amount} onChange={e=>{setAmount(e.target.value);setError("");setMessage("");}} placeholder="0.00" className="min-w-0 flex-1 bg-transparent text-xl outline-none"/><div className="flex items-center gap-2"><AssetIcon asset={fromAsset}/><select value={from} onChange={e=>{setFrom(e.target.value);setAmount("");setError("");setMessage("");}} className="max-w-[90px] rounded-lg border border-border bg-[#15161b] px-2 py-1.5 text-xs">{options.map(a=><option key={a.symbol} value={a.symbol}>{a.symbol}</option>)}</select></div></div><div className="mt-3 grid grid-cols-4 gap-1.5">{[25,50,75,100].map(percent=><button key={percent} type="button" onClick={()=>setAmountPercent(percent/100)} disabled={fromBalance<=0} className="rounded-lg border border-border bg-white/[0.035] px-2 py-1.5 text-[11px] font-semibold text-foreground/65 transition hover:border-blue-400/40 hover:bg-blue-500/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30">{percent===100?"Max":`${percent}%`}</button>)}</div></div><div className="relative z-10 -my-3 flex justify-center"><button onClick={swap} className="grid h-8 w-8 place-items-center rounded-xl border border-border bg-[#15161b] text-foreground/80 hover:bg-white/10" aria-label="Swap assets"><ArrowDownUp className="h-4 w-4"/></button></div><div className="rounded-lg border border-border bg-black/20 p-3"><label className="text-xs text-muted-foreground">To</label><div className="mt-2 flex items-center justify-between gap-2"><p className="min-w-0 flex-1 truncate text-xl tabular-nums">{estimated ? estimated.toLocaleString("en-US",{maximumFractionDigits:8}) : "0.00"}</p><div className="flex items-center gap-2"><AssetIcon asset={toAsset}/><select value={to} onChange={e=>{setTo(e.target.value);setError("");setMessage("");}} className="max-w-[90px] rounded-lg border border-border bg-[#15161b] px-2 py-1.5 text-xs">{options.filter(a=>a.symbol!==from).map(a=><option key={a.symbol} value={a.symbol}>{a.symbol}</option>)}</select></div></div></div><div className="mt-3 space-y-1.5 rounded-lg bg-white/[0.035] p-2.5 text-[11px]"><div className="flex justify-between text-foreground/45"><span>Rate</span><span>1 {from} ≈ {fromAsset&&toAsset?(fromAsset.price/toAsset.price).toLocaleString("en-US",{maximumFractionDigits:8}):"—"} {to}</span></div><div className="flex justify-between text-foreground/45"><span>Estimated value</span><span>{formatUsd(estimated*(toAsset?.price??0))}</span></div><div className="flex justify-between text-foreground/45"><span>Reference price</span><span>{fromAsset?formatMarketPrice(fromAsset.price):"—"}</span></div></div>{error&&<p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{error}</p>}{message&&<p className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300"><CheckCircle2 className="h-4 w-4"/>{message}</p>}<button onClick={submit} className="mt-3 w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold hover:bg-blue-500">Confirm swap</button><p className="mt-4 text-center text-[11px] leading-5 text-muted-foreground/60">Demo wallet swap at indicative public market prices. Your demo balances update immediately; no blockchain transaction or live exchange order is sent.</p></section></main></KyvenShell>;
}
