import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpFromLine, Clock3 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatUsd, requestDemoWithdrawal, useDemoAccount } from "@/lib/demo-account";
import { getAccountCurrency, currencyRateAvailable, getCurrencySymbol, toUsd } from "@/lib/account-currency";

export const Route = createFileRoute("/withdraw")({ component: Withdraw });

function Withdraw() {
  const account = useDemoAccount();
  const [amount, setAmount] = useState("");
  const [destination, setDestination] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  function submit() {
    if (!currencyRateAvailable()) { setError("The exchange rate for your selected currency is not available yet. Try USD or select another currency."); setMessage(""); return; }
    if (!destination.trim()) { setError("Enter a demo destination or wallet label."); return; }
    const result = requestDemoWithdrawal(toUsd(Number(amount)), destination.trim());
    if (result) { setError(result); setMessage(""); return; }
    setError("");
    setMessage("Demo withdrawal request created. No funds have been transferred.");
    setAmount("");
    setDestination("");
  }
  return <KyvenShell><main className="mx-auto max-w-xl p-4 py-8 sm:p-7"><Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-white/45 hover:text-white"><ArrowLeft className="h-4 w-4"/>Dashboard</Link><section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-7"><div className="mb-6 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-400/10 text-blue-300"><ArrowUpFromLine className="h-5 w-5"/></div><div><h1 className="text-xl font-semibold">Withdraw</h1><p className="mt-1 text-xs text-white/40">Create a simulated withdrawal request</p></div></div><div className="rounded-xl bg-white/[0.035] p-4"><p className="text-xs text-white/40">Estimated value · demo USDT balance</p><p className="mt-1 text-2xl font-semibold">{formatUsd(account.balance)}</p></div><label className="mt-6 block text-sm text-white/65">Amount ({getAccountCurrency()})<input type="number" min="0.01" step="any" value={amount} onChange={e=>setAmount(e.target.value)} placeholder={`${getCurrencySymbol()} 0.00`} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-black/20 px-3 text-lg outline-none focus:border-white/25"/></label><label className="mt-4 block text-sm text-white/65">Destination label<input value={destination} onChange={e=>setDestination(e.target.value)} placeholder="e.g. My external wallet" className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-black/20 px-3 text-sm outline-none focus:border-white/25"/></label>{error&&<p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{error}</p>}{message&&<p className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300"><Clock3 className="h-4 w-4"/>{message}</p>}<button onClick={submit} className="mt-6 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold hover:bg-blue-500">Submit demo request</button><p className="mt-4 text-center text-[11px] leading-5 text-white/30">Demo only. The request is recorded as pending and the amount is reserved from your demo balance. No blockchain transfer or real withdrawal occurs.</p></section></main></KyvenShell>;
}
