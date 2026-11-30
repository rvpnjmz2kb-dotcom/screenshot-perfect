import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpFromLine, Clock3 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatUsd, requestDemoWithdrawal, useDemoAccount } from "@/lib/demo-account";

export const Route = createFileRoute("/withdraw")({ component: Withdraw });

const networks = ["TRC20", "ERC20", "BEP20"];

function Withdraw() {
  const account = useDemoAccount();
  const [amount, setAmount] = useState("");
  const [network, setNetwork] = useState("TRC20");
  const [destination, setDestination] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function submit() {
    if (!destination.trim()) {
      setError("Enter the USDT wallet address for your demo request.");
      setMessage("");
      return;
    }
    const result = requestDemoWithdrawal(Number(amount), destination.trim());
    if (result) {
      setError(result);
      setMessage("");
      return;
    }
    setError("");
    setMessage("Demo USDT withdrawal request created. No funds have been transferred.");
    setAmount("");
    setDestination("");
  }

  return <KyvenShell><main className="mx-auto max-w-xl p-4 py-8 sm:p-7">
    <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-white/45 hover:text-white"><ArrowLeft className="h-4 w-4"/>Dashboard</Link>
    <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-7">
      <div className="mb-6 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-400/10 text-blue-300"><ArrowUpFromLine className="h-5 w-5"/></div><div><h1 className="text-xl font-semibold">Crypto withdrawal</h1><p className="mt-1 text-xs text-white/40">Withdraw crypto to an external wallet</p></div></div>
      <div className="rounded-xl bg-white/[0.035] p-4"><p className="text-xs text-white/40">Available demo balance</p><p className="mt-1 text-2xl font-semibold">{formatUsd(account.balance)}</p></div>
      <div className="mt-6"><p className="text-sm text-white/65">Asset</p><div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-emerald-400/10 text-sm font-bold text-emerald-300">₮</div><div><p className="text-sm font-medium">Tether (USDT)</p><p className="text-xs text-white/35">Stablecoin · USD-pegged</p></div><span className="ml-auto text-xs text-white/40">USDT</span></div></div>
      <label className="mt-5 block text-sm text-white/65">Network<select value={network} onChange={e=>setNetwork(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#111318] px-3 text-sm text-white outline-none">{networks.map(n=><option key={n} value={n}>{n}</option>)}</select></label>
      <label className="mt-5 block text-sm text-white/65">Amount (USDT)<input type="number" min="0.01" step="any" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-black/20 px-3 text-lg outline-none focus:border-white/25"/></label>
      <label className="mt-4 block text-sm text-white/65">Destination wallet address<input value={destination} onChange={e=>setDestination(e.target.value)} placeholder="Paste your USDT wallet address" className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-black/20 px-3 text-sm outline-none focus:border-white/25"/></label>
      <div className="mt-4 rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-3 text-xs leading-5 text-amber-200/70">Make sure your wallet supports USDT on {network}. Sending to an incompatible network can result in permanent loss. This is a demo request only; no blockchain transfer will occur.</div>
      {error&&<p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{error}</p>}
      {message&&<p className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300"><Clock3 className="h-4 w-4"/>{message}</p>}
      <button onClick={submit} className="mt-6 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold hover:bg-blue-500">Submit demo withdrawal</button>
      <p className="mt-4 text-center text-[11px] leading-5 text-white/30">Demo only. The request is recorded as pending and the amount is reserved from your demo balance. No blockchain transfer occurs.</p>
    </section>
  </main></KyvenShell>;
}
