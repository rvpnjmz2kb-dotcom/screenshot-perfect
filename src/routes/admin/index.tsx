import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ArrowUpRight, CircleAlert, RefreshCw, Search, ShieldCheck, Users, WalletCards } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [
    { title: "Admin Control Centre | Kyven Markets" },
    { name: "description", content: "Kyven Markets administrative overview." },
  ] }),
  component: AdminControlCentre,
});

type AdminUser = { id: string; name: string; email: string };
type AdminWallet = { id: string; user_id: string; asset: string; network: string; address: string; status: string; created_at: string };

function AdminControlCentre() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [wallets, setWallets] = useState<AdminWallet[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    const { data, error: requestError } = await supabase.functions.invoke("kyven-wallets", { method: "GET" });
    if (requestError) { setError(requestError.message); setLoading(false); return; }
    setUsers(data?.users ?? []);
    setWallets(data?.wallets ?? []);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  const activeWallets = wallets.filter(wallet => wallet.status === "active");
  const filteredUsers = useMemo(() => users.filter(user =>
    [user.name, user.email].some(value => value.toLowerCase().includes(search.toLowerCase()))
  ), [users, search]);

  const recentWallets = [...wallets].sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0,5);

  return <KyvenShell><main className="mx-auto max-w-[1200px] p-4 pb-24 sm:p-7">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-primary">Administration</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Control Centre</h1><p className="mt-2 text-sm text-muted-foreground">Manage users, wallets and operational oversight.</p></div>
      <button onClick={()=>void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold hover:bg-accent disabled:opacity-50"><RefreshCw className={loading?"h-4 w-4 animate-spin":"h-4 w-4"}/>Refresh data</button>
    </div>

    {error && <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0"/><div><p className="font-semibold">Admin data unavailable</p><p className="mt-1">{error}</p><p className="mt-2 text-xs">Your account must be listed in KYVEN_ADMIN_USER_IDS or have the admin role.</p></div></div>}

    <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Registered users</span><Users className="h-4 w-4 text-muted-foreground"/></div><p className="mt-3 text-3xl font-semibold tabular-nums">{loading?"—":users.length}</p><p className="mt-1 text-[11px] text-muted-foreground">Accounts in Supabase Auth</p></article>
      <article className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Active wallets</span><WalletCards className="h-4 w-4 text-muted-foreground"/></div><p className="mt-3 text-3xl font-semibold tabular-nums">{loading?"—":activeWallets.length}</p><p className="mt-1 text-[11px] text-muted-foreground">Generated deposit addresses</p></article>
      <article className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Historical wallets</span><Activity className="h-4 w-4 text-muted-foreground"/></div><p className="mt-3 text-3xl font-semibold tabular-nums">{loading?"—":wallets.length}</p><p className="mt-1 text-[11px] text-muted-foreground">Active and rotated records</p></article>
      <article className="rounded-2xl border border-border bg-card p-5"><div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">Admin access</span><ShieldCheck className="h-4 w-4 text-emerald-500"/></div><p className="mt-3 text-lg font-semibold">{error?"Restricted":loading?"Checking…":"Verified"}</p><p className="mt-1 text-[11px] text-muted-foreground">Server-side permission check</p></article>
    </section>

    <section className="mt-6 grid gap-4 xl:grid-cols-[1.15fr_.85fr]">
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">User management</h2><p className="mt-1 text-xs text-muted-foreground">Search registered Kyven accounts.</p></div><span className="text-xs text-muted-foreground">{filteredUsers.length} users</span></div>
        <div className="relative mt-4"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or email" className="h-10 w-full rounded-xl border border-border bg-muted/30 pl-9 pr-3 text-sm outline-none focus:border-primary/40"/></div>
        <div className="mt-3 divide-y divide-border">
          {loading?<p className="py-6 text-center text-sm text-muted-foreground">Loading users…</p>:filteredUsers.slice(0,8).map(user=><div key={user.id} className="flex items-center gap-3 py-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{user.name.slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></div><span className="text-[10px] text-muted-foreground">User</span></div>)}
          {!loading&&!filteredUsers.length&&<p className="py-6 text-center text-sm text-muted-foreground">No matching users.</p>}
        </div>
      </div>

      <div className="space-y-4">
        <Link to="/admin/wallets" className="group flex items-center justify-between rounded-2xl border border-border bg-card p-5 transition hover:border-primary/40"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><WalletCards className="h-5 w-5"/></div><div><h2 className="text-sm font-semibold">Wallet management</h2><p className="mt-1 text-xs text-muted-foreground">Addresses, QR codes, key controls and history</p></div></div><ArrowUpRight className="h-4 w-4 text-muted-foreground transition group-hover:text-primary"/></Link>
        <div className="rounded-2xl border border-border bg-card p-5"><h2 className="font-semibold">Recent wallet activity</h2><p className="mt-1 text-xs text-muted-foreground">Latest wallet records created in Kyven.</p><div className="mt-3 divide-y divide-border">{loading?<p className="py-4 text-sm text-muted-foreground">Loading…</p>:recentWallets.map(wallet=><div key={wallet.id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="text-sm font-medium">{wallet.asset} · {wallet.network}</p><p className="truncate font-mono text-[10px] text-muted-foreground">{wallet.address}</p></div><span className={wallet.status==="active"?"rounded-full bg-emerald-500/10 px-2 py-1 text-[9px] text-emerald-500":"rounded-full bg-muted px-2 py-1 text-[9px] text-muted-foreground"}>{wallet.status}</span></div>)}{!loading&&!recentWallets.length&&<p className="py-4 text-sm text-muted-foreground">No wallet records yet.</p>}</div></div>
      </div>
    </section>

    <section className="mt-6 rounded-2xl border border-dashed border-border bg-muted/20 p-5"><div className="flex items-start gap-3"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"/><div><h2 className="text-sm font-semibold">Transaction monitoring not yet connected</h2><p className="mt-1 max-w-3xl text-xs leading-5 text-muted-foreground">Deposit monitoring, withdrawal approvals and trade oversight will appear here after Kyven's transaction ledger and blockchain monitoring services are implemented. This dashboard intentionally does not display invented transaction data.</p></div></div></section>
  </main></KyvenShell>;
}
