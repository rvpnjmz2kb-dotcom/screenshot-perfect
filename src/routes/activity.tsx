import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownLeft, ArrowUpRight, Search, CheckCircle2, Clock3, Activity as ActivityIcon, TrendingUp, Target, BarChart3 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatEventTime, formatUsd, useDemoAccount } from "@/lib/demo-account";

export const Route = createFileRoute("/activity")({ component: Activity });

function Activity() {
  const account = useDemoAccount();
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  // Only completed position exits count as realized trading performance.
  // Deposits, withdrawals, conversions, order placements and margin movements are excluded.
  const closedTrades = useMemo(
    () => account.events.filter((event) => /^(Closed:|Stop loss triggered:|Take profit reached:)/i.test(event.title)),
    [account.events],
  );
  const realizedPnl = closedTrades.reduce((sum, event) => sum + event.amount, 0);
  const wins = closedTrades.filter((event) => event.amount > 0).length;
  const winRate = closedTrades.length ? (wins / closedTrades.length) * 100 : 0;

  const filtered = account.events.filter((event) =>
    (filter === "All" || event.type === filter.toLowerCase()) &&
    (event.title + " " + event.detail).toLowerCase().includes(search.toLowerCase()),
  );

  return <KyvenShell><div className="mx-auto max-w-[1100px] p-5 sm:p-8">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs uppercase tracking-[.18em] text-gray-500 dark:text-white/30">Account</p><h1 className="mt-2 text-3xl font-semibold">Trade history & performance</h1><p className="mt-2 text-sm text-gray-500 dark:text-white/40">Review demo account activity and track realized trading results.</p></div>
      <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-white/25"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search activity" className="h-10 w-full rounded-lg border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[.03] pl-9 pr-3 text-xs outline-none sm:w-64"/></div>
    </div>

    <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-2xl border border-gray-200 dark:border-white/[.07] bg-white dark:bg-[#12151a] p-4"><div className="flex items-center justify-between text-gray-500 dark:text-white/35"><span className="text-xs">Realized P&L</span><TrendingUp className="h-4 w-4"/></div><p className={`mt-3 text-2xl font-semibold tabular-nums ${realizedPnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>{realizedPnl > 0 ? "+" : ""}{formatUsd(realizedPnl)}</p><p className="mt-1 text-[10px] text-gray-400 dark:text-white/25">From closed demo positions</p></div>
      <div className="rounded-2xl border border-gray-200 dark:border-white/[.07] bg-white dark:bg-[#12151a] p-4"><div className="flex items-center justify-between text-gray-500 dark:text-white/35"><span className="text-xs">Closed trades</span><BarChart3 className="h-4 w-4"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{closedTrades.length}</p><p className="mt-1 text-[10px] text-gray-400 dark:text-white/25">Completed position exits</p></div>
      <div className="rounded-2xl border border-gray-200 dark:border-white/[.07] bg-white dark:bg-[#12151a] p-4"><div className="flex items-center justify-between text-gray-500 dark:text-white/35"><span className="text-xs">Win rate</span><Target className="h-4 w-4"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{closedTrades.length ? `${winRate.toFixed(1)}%` : "—"}</p><p className="mt-1 text-[10px] text-gray-400 dark:text-white/25">{wins} profitable · {closedTrades.length - wins} non-profitable</p></div>
      <div className="rounded-2xl border border-gray-200 dark:border-white/[.07] bg-white dark:bg-[#12151a] p-4"><div className="flex items-center justify-between text-gray-500 dark:text-white/35"><span className="text-xs">Pending orders</span><Clock3 className="h-4 w-4"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{account.pendingOrders.length}</p><p className="mt-1 text-[10px] text-gray-400 dark:text-white/25">Demo limit orders awaiting price</p></div>
    </section>

    <div className="mt-7 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-semibold">Account activity</h2><p className="mt-1 text-xs text-gray-500 dark:text-white/30">Orders, position changes and account events</p></div><div className="flex gap-2 overflow-x-auto pb-1">{["All","Trade","Position","Deposit","Withdraw"].map((item) => <button key={item} onClick={() => setFilter(item)} className={`rounded-full px-4 py-2 text-xs ${filter === item ? "bg-white text-black" : "border border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/45"}`}>{item}</button>)}</div></div>
    <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 dark:border-white/[.07] bg-white dark:bg-[#12151a]">
      <div className="hidden grid-cols-[1fr_140px_120px] border-b border-gray-200 dark:border-white/[.07] px-5 py-3 text-[10px] uppercase tracking-wider text-gray-400 dark:text-white/25 sm:grid"><span>Event</span><span>Amount</span><span>Status</span></div>
      {filtered.map((event) => <div key={event.id} className="grid gap-3 border-b border-white/[.06] p-5 last:border-0 sm:grid-cols-[1fr_140px_120px] sm:items-center">
        <div className="flex items-start gap-3">{event.type === "deposit" ? <ArrowDownLeft className="mt-1 h-4 w-4 text-emerald-400"/> : event.type === "withdraw" ? <ArrowUpRight className="mt-1 h-4 w-4 text-amber-400"/> : <ActivityIcon className="mt-1 h-4 w-4 text-gray-500 dark:text-white/45"/>}<div><p className="text-sm font-medium">{event.title}</p><p className="mt-1 text-xs text-gray-500 dark:text-white/30">{event.detail} · {formatEventTime(event.createdAt)}</p></div></div>
        <p className={`text-sm tabular-nums ${event.amount > 0 ? "text-emerald-400" : event.amount < 0 ? "text-gray-900 dark:text-white" : "text-gray-500 dark:text-white/35"}`}>{event.amount > 0 ? "+" : event.amount < 0 ? "−" : ""}{formatUsd(Math.abs(event.amount))}</p>
        <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[10px] ${event.status === "Completed" ? "bg-emerald-400/10 text-emerald-400" : "bg-amber-400/10 text-amber-400"}`}>{event.status === "Completed" ? <CheckCircle2 className="h-3 w-3"/> : <Clock3 className="h-3 w-3"/>}{event.status}</span>
      </div>)}
      {filtered.length === 0 && <div className="p-12 text-center"><Clock3 className="mx-auto mb-3 h-6 w-6 text-gray-400 dark:text-white/20"/><p className="text-sm text-gray-500 dark:text-white/45">{search || filter !== "All" ? "No matching activity." : "Your activity will appear here."}</p><p className="mt-1 text-xs text-gray-400 dark:text-white/25">Place or close a demo trade to create your first history entry.</p></div>}
    </div>
    <p className="mt-3 text-center text-[10px] text-gray-400 dark:text-white/25">Performance is calculated from recorded demo position exits only. It is not live brokerage performance. History is stored in this browser on this device.</p>
  </div></KyvenShell>;
}
