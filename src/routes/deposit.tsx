import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowLeft, ShieldCheck } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route = createFileRoute("/deposit")({
  head: () => ({ meta: [
    { title: "Crypto Deposits | Kyven Markets" },
    { name: "description", content: "Review USDT deposit networks in Kyven Markets. No deposit address is active; do not send funds." },
    { property: "og:title", content: "Crypto Deposits | Kyven Markets" },
    { property: "og:description", content: "Review USDT deposit networks in Kyven Markets. No deposit address is active; do not send funds." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Deposit,
});

const networks = [
  { value: "TRC20", label: "TRON (TRC20)" },
  { value: "ERC20", label: "Ethereum (ERC20)" },
  { value: "BEP20", label: "BNB Smart Chain (BEP20)" },
];

function Deposit() {
  const [network, setNetwork] = useState("TRC20");

  return <KyvenShell><main className="mx-auto max-w-xl p-4 py-8 sm:p-7">
    <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-white/45 hover:text-white"><ArrowLeft className="h-4 w-4"/>Dashboard</Link>
    <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-7">
      <div className="mb-6 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-400/10 text-emerald-400"><ArrowDownToLine className="h-5 w-5"/></div><div><h1 className="text-xl font-semibold">Crypto deposit</h1><p className="mt-1 text-xs text-white/40">Receive USDT into your Kyven account</p></div></div>
      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-emerald-400/10 text-sm font-bold text-emerald-300">₮</div><div><p className="text-sm font-medium">Tether (USDT)</p><p className="text-xs text-white/35">USD-pegged stablecoin</p></div><span className="ml-auto text-xs text-white/40">USDT</span></div>
      <label className="mt-5 block text-sm text-white/65">Network<select value={network} onChange={e=>setNetwork(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#111318] px-3 text-sm text-white outline-none">{networks.map(n=><option key={n.value} value={n.value}>{n.label}</option>)}</select></label>
      <div className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/[.05] p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-amber-200"><ShieldCheck className="h-4 w-4"/>Custody setup in progress</div>
        <p className="mt-2 text-sm leading-6 text-white/55">Your secure {network} deposit address will appear here once Kyven's custody provider and blockchain monitoring are connected.</p>
        <p className="mt-3 text-xs font-medium text-amber-200/80">Do not send funds yet. No deposit address is active.</p>
      </div>
      <div className="mt-5 space-y-2 text-xs text-white/35"><p>• Deposits will be credited only after on-chain verification and required confirmations.</p><p>• Deposits will be matched to your account automatically.</p><p>• Network and minimum-deposit details will be shown before an address is issued.</p></div>
    </section>
  </main></KyvenShell>;
}
