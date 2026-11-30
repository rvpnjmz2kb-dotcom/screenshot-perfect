import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowLeft, CheckCircle2 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { addDemoFunds, formatUsd, useDemoAccount } from "@/lib/demo-account";

export const Route = createFileRoute("/deposit")({ component: Deposit });

const networks = ["TRC20", "ERC20", "BEP20"];

function Deposit() {
  const account = useDemoAccount();
  const [amount, setAmount] = useState("100");
  const [network, setNetwork] = useState("TRC20");
  const [txHash, setTxHash] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function submit() {
    if (!txHash.trim()) {
      setError("Enter a transaction hash to record your demo deposit.");
      setMessage("");
      return;
    }
    const result = addDemoFunds(Number(amount));
    if (result) {
      setError(result);
      setMessage("");
      return;
    }
    setError("");
    setMessage("Demo USDT deposit recorded. No blockchain transaction was verified.");
    setAmount("");
    setTxHash("");
  }

  return <KyvenShell><main className="mx-auto max-w-xl p-4 py-8 sm:p-7">
    <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-white/45 hover:text-white"><ArrowLeft className="h-4 w-4"/>Dashboard</Link>
    <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-7">
      <div className="mb-6 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400/10 text-emerald-400"><ArrowDownToLine className="h-5 w-5"/></div><div><h1 className="text-xl font-semibold">Crypto deposit</h1><p className="mt-1 text-xs text-white/40">Deposit crypto into your Kyven account</p></div></div>
      <div className="rounded-xl bg-white/[0.035] p-4"><p className="text-xs text-white/40">Available demo balance</p><p className="mt-1 text-2xl font-semibold">{formatUsd(account.balance)}</p></div>
      <div className="mt-6"><p className="text-sm text-white/65">Asset</p><div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-emerald-400/10 text-sm font-bold text-emerald-300">₮</div><div><p className="text-sm font-medium">Tether (USDT)</p><p className="text-xs text-white/35">Stablecoin · USD-pegged</p></div><span className="ml-auto text-xs text-white/40">USDT</span></div></div>
      <label className="mt-5 block text-sm text-white/65">Network<select value={network} onChange={e=>setNetwork(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#111318] px-3 text-sm text-white outline-none">{networks.map(n=><option key={n} value={n}>{n}</option>)}</select></label>
      <label className="mt-5 block text-sm text-white/65">Amount (USDT)<input type="number" min="1" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-black/20 px-3 text-lg outline-none focus:border-white/25"/></label>
      <label className="mt-4 block text-sm text-white/65">Transaction hash <input value={txHash} onChange={e=>setTxHash(e.target.value)} placeholder="Enter transaction hash (demo only)" className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-black/20 px-3 text-sm outline-none focus:border-white/25"/></label>
      <div className="mt-4 rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-3 text-xs leading-5 text-amber-200/70">Selected network: {network}. Live deposit addresses are not connected yet. Do not send real crypto to this demo page.</div>
      {error&&<p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-300">{error}</p>}
      {message&&<p className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm text-emerald-300"><CheckCircle2 className="h-4 w-4"/>{message}</p>}
      <button onClick={submit} className="mt-6 w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold hover:bg-blue-500">Record demo deposit</button>
      <p className="mt-4 text-center text-[11px] leading-5 text-white/30">Demo simulation only. Transaction hashes are not checked on-chain and no real funds are credited.</p>
    </section>
  </main></KyvenShell>;
}
