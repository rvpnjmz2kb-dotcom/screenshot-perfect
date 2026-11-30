import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpFromLine, ShieldCheck } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route = createFileRoute("/withdraw")({ component: Withdraw });

function Withdraw() {
  return <KyvenShell><main className="mx-auto max-w-xl p-4 py-8 sm:p-7">
    <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 dark:text-white/45 hover:text-gray-900 dark:text-white"><ArrowLeft className="h-4 w-4"/>Dashboard</Link>
    <section className="rounded-2xl border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-[#12151a] p-5 sm:p-7">
      <div className="mb-6 flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-400/10 text-blue-300"><ArrowUpFromLine className="h-5 w-5"/></div><div><h1 className="text-xl font-semibold">Crypto withdrawal</h1><p className="mt-1 text-xs text-gray-500 dark:text-white/40">Send USDT to an external wallet</p></div></div>
      <div className="rounded-xl border border-amber-400/20 bg-amber-400/[.05] p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-amber-200"><ShieldCheck className="h-4 w-4"/>Secure withdrawals are being configured</div>
        <p className="mt-2 text-sm leading-6 text-gray-900 dark:text-white/55">Kyven will enable withdrawals after custody infrastructure, transaction approvals, address screening and account security checks are connected.</p>
        <p className="mt-3 text-xs font-medium text-amber-200/80">Withdrawals are currently unavailable. No funds will be sent or reserved.</p>
      </div>
      <div className="mt-5 space-y-2 text-xs text-gray-500 dark:text-white/35"><p>• Supported networks and fees will be displayed before confirmation.</p><p>• New withdrawal addresses will require security verification.</p><p>• Every request will have a trackable transaction status and on-chain transaction ID.</p></div>
    </section>
  </main></KyvenShell>;
}
