import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowLeft, CheckCircle2 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { addDemoFunds, formatUsd, useDemoAccount } from "@/lib/demo-account";
import { getAccountCurrency, currencyRateAvailable, getCurrencySymbol, toAccountCurrency, toUsd } from "@/lib/account-currency";

export const Route = createFileRoute("/deposit")({ component: Deposit });

function Deposit() {
  const account = useDemoAccount();
  const [amount, setAmount] = useState("500");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  function submit() {
    if (!currencyRateAvailable()) { setError("The exchange rate for your selected currency is not available yet. Try USD or select another currency."); setMessage(""); return; }
    const result = addDemoFunds(toUsd(Number(amount)));
    if (result) { setError(result); setMessage(""); return; }
    setError("");
    setMessage("Demo USDT balance credited successfully.");
    setAmount("");
  }
  return <KyvenShell><main className="mx-auto max-w-xl p-4 py-8 sm:p-7"><Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-white/45 hover:text-white"><ArrowLeft className="h-4 w-4"/>Dashboard</Link><section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-7"><div className="mb-6 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400/10 text-emerald-400"><ArrowDownToLine className="h-5 w-5"/></div><div><h1 className="text-xl font-semibold">Deposit</h1><p className="mt-1 text-xs text-white/40">Add funds to your Kyven demo account · displayed in {getAccountCurrency()}</p></div></div><div className="rounded-xl bg-white/[0.035] p-4"><p className="text-xs text-white/40">Estimated value · demo USDT balance</p><p className="mt-1 text-2xl font-semibold">{formatUsd(account.balance)}</p></div><label className="mt-6 block text-sm text-white/65">Amount ({getAccountCurrency()})<div className="mt-2 flex items-center rounded-xl border border-white/10 bg-black/20 px-3"><span className="text-white/35">{getCurrencySymbol()}</span><input type="number" min="1" max="1000000000" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} className="h-12 w-full bg-transparent px-2 text-lg outline-none" placeholder="0.00"/></div></label><div className="mt-3 flex gap-2">{[100,500,1000,5000].map(v=><button key={v} onClick={()=>setAmount(String(toAccountCurrency(v)))} className="flex-1 rounded-lg border border-white/[0.08] py-2 text-xs text-white/55 hover:bg-white/5">{formatUsd(v)}</button>)}</div>{error&&<p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{error}</p>}{message&&<p className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300"><CheckCircle2 className="h-4 w-4"/>{message}</p>}<button onClick={submit} className="mt-6 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold hover:bg-blue-500">Add demo funds</button><p className="mt-4 text-center text-[11px] leading-5 text-white/30">Demo only. This does not connect to a bank, card, payment provider or blockchain. No real deposit is made.</p></section></main></KyvenShell>;
}
