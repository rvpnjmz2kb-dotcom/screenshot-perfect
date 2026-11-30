import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bell, CheckCheck, CircleCheck, CreditCard, ShieldAlert, Trash2, UserRound, Wallet } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { deleteNotification, getNotifications, markAllNotificationsRead, markNotificationRead, type KyvenNotification } from "@/lib/notifications";

export const Route = createFileRoute("/alerts")({ component: Notifications });

const filters = ["All", "Unread", "Deposits", "Account", "Trading", "Important"] as const;
type Filter = typeof filters[number];

function Notifications() {
  const [items, setItems] = useState<KyvenNotification[]>([]);
  const [filter, setFilter] = useState<Filter>("All");

  useEffect(() => {
    const refresh = () => setItems(getNotifications());
    refresh();
    window.addEventListener("kyven-notifications-change", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("kyven-notifications-change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const unreadCount = items.filter(item => !item.read).length;
  const visible = useMemo(() => items.filter(item => {
    if (filter === "Unread") return !item.read;
    if (filter === "Deposits") return item.category === "deposit";
    if (filter === "Account") return item.category === "account";
    if (filter === "Trading") return item.category === "trading";
    if (filter === "Important") return item.category === "security" || item.category === "system";
    return true;
  }), [items, filter]);

  const iconFor = (category: KyvenNotification["category"]) => {
    if (category === "deposit") return <Wallet className="h-4 w-4"/>;
    if (category === "account") return <UserRound className="h-4 w-4"/>;
    if (category === "trading") return <CreditCard className="h-4 w-4"/>;
    if (category === "security") return <ShieldAlert className="h-4 w-4"/>;
    return <Bell className="h-4 w-4"/>;
  };

  return <KyvenShell>
    <main className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-white/40">Deposits, important account updates and trading activity.</p>
        </div>
        <button onClick={() => { markAllNotificationsRead(); setItems(getNotifications()); }} disabled={unreadCount === 0} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 dark:border-white/[0.08] px-3 py-2 text-xs text-gray-900 dark:text-white/55 transition hover:bg-gray-50 dark:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-30"><CheckCheck className="h-3.5 w-3.5"/>Mark all as read</button>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-gray-200 dark:border-white/[0.07] bg-gray-50 dark:bg-white/[0.02] p-1">
        {filters.map(item => <button key={item} onClick={() => setFilter(item)} className={`shrink-0 rounded-lg px-3 py-2 text-xs transition ${filter === item ? "bg-white text-black" : "text-gray-500 dark:text-white/45 hover:text-gray-900 dark:text-white"}`}>{item}{item === "Unread" && unreadCount > 0 ? ` · ${unreadCount}` : ""}</button>)}
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-200 dark:border-white/[0.08] bg-gray-50 dark:bg-white/[0.02]">
        {visible.length === 0 ? <div className="grid min-h-[280px] place-items-center p-8 text-center">
          <div><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-gray-50 dark:bg-white/[0.05] text-gray-500 dark:text-white/35"><Bell className="h-5 w-5"/></div><p className="text-sm font-medium text-gray-900 dark:text-white/70">{items.length === 0 ? "You're all caught up" : "No notifications here"}</p><p className="mt-1 max-w-xs text-xs leading-5 text-gray-500 dark:text-white/35">{items.length === 0 ? "Important deposit updates, account notices and trading activity will appear here." : "Try another notification filter."}</p></div>
        </div> : <div className="divide-y divide-white/[0.06]">{visible.map(item => <article key={item.id} role="button" tabIndex={0} onClick={() => { if (!item.read) { markNotificationRead(item.id); setItems(getNotifications()); } }} onKeyDown={(event) => { if ((event.key === "Enter" || event.key === " ") && !item.read) { event.preventDefault(); markNotificationRead(item.id); setItems(getNotifications()); } }} className={`flex cursor-pointer items-start gap-3 px-4 py-4 transition hover:bg-white/[0.035] sm:px-5 ${item.read ? "opacity-65" : ""}`}>
          <div className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gray-50 dark:bg-white/[0.05] text-gray-900 dark:text-white/55">{iconFor(item.category)}</div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-medium text-gray-900 dark:text-white/90">{item.title}</p>{!item.read && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/>}</div>
            <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-white/45">{item.detail}</p>
            <p className="mt-2 text-[10px] text-gray-500 dark:text-white/30">{new Date(item.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {!item.read && <button onClick={(event) => { event.stopPropagation(); markNotificationRead(item.id); setItems(getNotifications()); }} aria-label="Mark as read" title="Mark as read" className="rounded-lg p-2 text-gray-500 dark:text-white/35 hover:bg-white/[0.06] hover:text-gray-900 dark:text-white"><CircleCheck className="h-4 w-4"/></button>}
            <button onClick={(event) => { event.stopPropagation(); deleteNotification(item.id); setItems(getNotifications()); }} aria-label="Delete notification" title="Delete notification" className="rounded-lg p-2 text-gray-500 dark:text-white/30 hover:bg-red-400/10 hover:text-red-300"><Trash2 className="h-4 w-4"/></button>
          </div>
        </article>)}</div>}
      </section>
      <p className="mt-4 text-[11px] leading-5 text-gray-400 dark:text-white/25">Deposit notices will appear here once secure deposit processing is connected. No real deposits or withdrawals are currently enabled.</p>
    </main>
  </KyvenShell>;
}
