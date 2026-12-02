import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDownLeft, ArrowUpRight, Search, CheckCircle2, Clock3, Activity as ActivityIcon, TrendingUp, Target, BarChart3, Sparkles, LoaderCircle, RotateCcw } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatEventTime, formatUsd, useDemoAccount } from "@/lib/demo-account";
import { generateActivitySummary } from "@/lib/activity-summary.functions";

export const Route = createFileRoute("/activity")({
  head: () => ({ meta: [
    { title: "Trading Activity | Kyven Markets" },
    { name: "description", content: "Review completed paper trades, simulated account movements, and activity in Kyven Markets." },
    { property: "og:title", content: "Trading Activity | Kyven Markets" },
    { property: "og:description", content: "Review completed paper trades, simulated account movements, and activity in Kyven Markets." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Activity,
});

function Activity() {
  const account = useDemoAccount();
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const summarize = useServerFn(generateActivitySummary);
  const [summaryState, setSummaryState] = useState<Record<string, { status: "idle" | "loading" | "success" | "error"; text?: string; retryable?: boolean }>>({});

  const handleSummarize = async (event: (typeof account.events)[number]) => {
    setSummaryState((current) => ({ ...current, [event.id]: { status: "loading" } }));
    try {
      const result = await summarize({
        data: {
          eventType: event.type as "trade" | "position" | "deposit" | "withdraw",
          title: event.title,
          detail: event.detail,
          amount: event.amount,
          status: event.status as "Completed" | "Pending",
          createdAt: event.createdAt,
        },
      });
      if (result.ok) {
        setSummaryState((current) => ({ ...current, [event.id]: { status: "success", text: result.summary } }));
      } else {
        setSummaryState((current) => ({ ...current, [event.id]: { status: "error", text: result.message, retryable: result.retryable } }));
      }
    } catch {
      setSummaryState((current) => ({ ...current, [event.id]: { status: "error", text: "The summary could not be generated. You can try again.", retryable: true } }));
    }
  };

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
      <div><p className="text-xs uppercase tracking-[.18em] text-muted-foreground/60">Account</p><h1 className="mt-2 text-3xl font-semibold">Trade history & performance</h1><p className="mt-2 text-sm text-muted-foreground">Review demo account activity and track realized trading results.</p></div>
      <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search activity" className="h-10 w-full rounded-lg border border-border bg-white/[.03] pl-9 pr-3 text-xs outline-none sm:w-64"/></div>
    </div>

    <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-2xl border border-white/[.07] bg-white/[.025] p-4"><div className="flex items-center justify-between text-muted-foreground/70"><span className="text-xs">Realized P&L</span><TrendingUp className="h-4 w-4"/></div><p className={`mt-3 text-2xl font-semibold tabular-nums ${realizedPnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>{realizedPnl > 0 ? "+" : ""}{formatUsd(realizedPnl)}</p><p className="mt-1 text-[10px] text-muted-foreground/50">From closed demo positions</p></div>
      <div className="rounded-2xl border border-white/[.07] bg-white/[.025] p-4"><div className="flex items-center justify-between text-muted-foreground/70"><span className="text-xs">Closed trades</span><BarChart3 className="h-4 w-4"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{closedTrades.length}</p><p className="mt-1 text-[10px] text-muted-foreground/50">Completed position exits</p></div>
      <div className="rounded-2xl border border-white/[.07] bg-white/[.025] p-4"><div className="flex items-center justify-between text-muted-foreground/70"><span className="text-xs">Win rate</span><Target className="h-4 w-4"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{closedTrades.length ? `${winRate.toFixed(1)}%` : "—"}</p><p className="mt-1 text-[10px] text-muted-foreground/50">{wins} profitable · {closedTrades.length - wins} non-profitable</p></div>
      <div className="rounded-2xl border border-white/[.07] bg-white/[.025] p-4"><div className="flex items-center justify-between text-muted-foreground/70"><span className="text-xs">Pending orders</span><Clock3 className="h-4 w-4"/></div><p className="mt-3 text-2xl font-semibold tabular-nums">{account.pendingOrders.length}</p><p className="mt-1 text-[10px] text-muted-foreground/50">Demo limit orders awaiting price</p></div>
    </section>

    <div className="mt-7 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-base font-semibold">Account activity</h2><p className="mt-1 text-xs text-muted-foreground/60">Orders, position changes and account events</p></div><div className="flex gap-2 overflow-x-auto pb-1">{["All","Trade","Position","Deposit","Withdraw"].map((item) => <button key={item} onClick={() => setFilter(item)} className={`rounded-full px-4 py-2 text-xs ${filter === item ? "bg-white text-black" : "border border-border text-foreground/45"}`}>{item}</button>)}</div></div>
    <div className="mt-4 overflow-hidden rounded-2xl border border-white/[.07] bg-white/[.025]">
      <div className="hidden grid-cols-[1fr_140px_120px] border-b border-white/[.07] px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground/50 sm:grid"><span>Event</span><span>Amount</span><span>Status</span></div>
      {filtered.map((event) => <div key={event.id} className="grid gap-3 border-b border-white/[.06] p-5 last:border-0 sm:grid-cols-[1fr_140px_120px] sm:items-center">
        <div className="flex items-start gap-3">{event.type === "deposit" ? <ArrowDownLeft className="mt-1 h-4 w-4 text-emerald-400"/> : event.type === "withdraw" ? <ArrowUpRight className="mt-1 h-4 w-4 text-amber-400"/> : <ActivityIcon className="mt-1 h-4 w-4 text-foreground/45"/>}<div className="min-w-0"><p className="text-sm font-medium">{event.title}</p><p className="mt-1 text-xs text-muted-foreground/60">{event.detail} · {formatEventTime(event.createdAt)}</p>{summaryState[event.id]?.status === "success" && <div className="mt-3 rounded-lg border border-primary/15 bg-primary/5 px-3 py-2"><div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-primary/80"><Sparkles className="h-3 w-3"/>AI summary</div><p className="mt-1 text-xs leading-5 text-foreground/70">{summaryState[event.id].text}</p></div>}{summaryState[event.id]?.status === "error" && <p className="mt-2 text-[11px] text-amber-400/90">{summaryState[event.id].text}</p>}</div></div>
        <p className={`text-sm tabular-nums ${event.amount > 0 ? "text-emerald-400" : event.amount < 0 ? "text-foreground" : "text-muted-foreground/70"}`}>{event.amount > 0 ? "+" : event.amount < 0 ? "−" : ""}{formatUsd(Math.abs(event.amount))}</p>
        <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end"><span className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[10px] ${event.status === "Completed" ? "bg-emerald-400/10 text-emerald-400" : "bg-amber-400/10 text-amber-400"}`}>{event.status === "Completed" ? <CheckCircle2 className="h-3 w-3"/> : <Clock3 className="h-3 w-3"/>}{event.status}</span>{summaryState[event.id]?.status === "loading" ? <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground/60"><LoaderCircle className="h-3 w-3 animate-spin"/>Summarizing</span> : summaryState[event.id]?.status === "error" && summaryState[event.id]?.retryable ? <button type="button" onClick={() => void handleSummarize(event)} className="inline-flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"><RotateCcw className="h-3 w-3"/>Retry</button> : summaryState[event.id]?.status !== "success" ? <button type="button" onClick={() => void handleSummarize(event)} className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[10px] font-medium text-foreground/70 hover:bg-white/[.04]"><Sparkles className="h-3 w-3"/>Summarize</button> : null}</div>
      </div>)}
      {filtered.length === 0 && <div className="p-12 text-center"><Clock3 className="mx-auto mb-3 h-6 w-6 text-muted-foreground/40"/><p className="text-sm text-foreground/45">{search || filter !== "All" ? "No matching activity." : "Your activity will appear here."}</p><p className="mt-1 text-xs text-muted-foreground/50">Place or close a demo trade to create your first history entry.</p></div>}
    </div>
    <p className="mt-3 text-center text-[10px] text-muted-foreground/50">Performance is calculated from recorded demo position exits only. It is not live brokerage performance. History is stored in this browser on this device.</p>
  </div></KyvenShell>;
}
