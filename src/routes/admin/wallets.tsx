import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Clipboard,
  Download,
  Eye,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Shield,
  WalletCards,
} from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { supabase } from "@/integrations/supabase/client";

async function walletApi(method: "GET" | "POST", body?: Record<string, unknown>) {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) return { data: null, error: new Error("Please sign in again.") };
  const response = await fetch("/api/wallets", {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  return response.ok ? { data, error: null } : { data: null, error: new Error(data.error ?? "Wallet request failed") };
}
import { walletNetworks, type KyvenWallet, type WalletNetwork } from "@/lib/wallets";

type AdminUser = { id: string; name: string; email: string };
type AuditLog = {
  id: string;
  action: string;
  network: string | null;
  address: string | null;
  created_at: string;
};

export const Route = createFileRoute("/admin/wallets")({
  head: () => ({
    meta: [
      { title: "Wallet Center | Kyven Admin" },
      { name: "description", content: "Kyven administrative wallet management." },
    ],
  }),
  component: AdminWallets,
});

function AdminWallets() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [wallets, setWallets] = useState<KyvenWallet[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [search, setSearch] = useState("");
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState("");
  const [auditWalletId, setAuditWalletId] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  async function loadWallets() {
    setLoading(true);
    const { data, error } = await walletApi("GET");
    if (error) {
      setNotice(error.message);
      setLoading(false);
      return;
    }
    setUsers(data?.users ?? []);
    setWallets(
      (data?.wallets ?? []).map((wallet: Record<string, unknown>) => ({
        id: String(wallet.id),
        userId: String(wallet.user_id),
        userName: String(wallet.user_name ?? ""),
        userEmail: String(wallet.user_email ?? ""),
        asset: String(wallet.asset),
        network: wallet.network as WalletNetwork,
        address: String(wallet.address),
        keyFormat: String(wallet.key_format ?? ""),
        status: wallet.status as KyvenWallet["status"],
        createdAt: String(wallet.created_at),
        rotatedAt: wallet.rotated_at ? String(wallet.rotated_at) : null,
        lastKeyAccessedAt: wallet.last_key_accessed_at ? String(wallet.last_key_accessed_at) : null,
      })),
    );
    setSelectedUserId((current) => current || data?.users?.[0]?.id || "");
    setLoading(false);
  }

  useEffect(() => {
    void loadWallets();
  }, []);

  const filteredUsers = useMemo(
    () =>
      users.filter((user) =>
        [user.name, user.email].some((value) =>
          value.toLowerCase().includes(search.toLowerCase()),
        ),
      ),
    [users, search],
  );

  const selectedUser =
    users.find((user) => user.id === selectedUserId) ?? filteredUsers[0];
  const selectedWallets = wallets.filter((wallet) => wallet.userId === selectedUser?.id);

  async function createWallet(network: WalletNetwork) {
    if (!selectedUser) return;
    const key = `create-${selectedUser.id}-${network}`;
    setWorking(key);
    setNotice("");
    const { data, error } = await supabase.functions.invoke("kyven-wallets", {
      body: { action: "create", userId: selectedUser.id, network },
    });
    if (error) {
      setNotice(error.message);
    } else {
      setNotice(data?.created ? `${network} wallet created.` : `${network} wallet already exists.`);
      await loadWallets();
    }
    setWorking("");
  }

  async function ensureAllWallets() {
    if (!selectedUser) return;
    setWorking(`ensure-${selectedUser.id}`);
    setNotice("");
    const { data, error } = await supabase.functions.invoke("kyven-wallets", {
      body: { action: "ensure-user", userId: selectedUser.id },
    });
    if (error) {
      setNotice(error.message);
    } else {
      setNotice(`${data?.results?.length ?? 0} wallet networks processed.`);
      await loadWallets();
    }
    setWorking("");
  }

  async function revealKey(walletId: string) {
    if (revealedId === walletId) {
      setRevealedId(null);
      return;
    }
    setWorking(`reveal-${walletId}`);
    const { data, error } = await supabase.functions.invoke("kyven-wallets", {
      body: { action: "reveal", walletId },
    });
    if (error) {
      setNotice(error.message);
    } else {
      setRevealedKeys((current) => ({ ...current, [walletId]: data.privateKey }));
      setRevealedId(walletId);
      setNotice("Private key revealed. Access was recorded in the audit log.");
    }
    setWorking("");
  }

  async function copyValue(value: string, label: string) {
    await navigator.clipboard?.writeText(value);
    setCopied(label);
    window.setTimeout(() => setCopied(""), 1400);
  }

  async function exportKey(wallet: KyvenWallet) {
    let privateKey = revealedKeys[wallet.id];
    if (!privateKey) {
      const { data, error } = await supabase.functions.invoke("kyven-wallets", {
        body: { action: "reveal", walletId: wallet.id },
      });
      if (error) {
        setNotice(error.message);
        return;
      }
      privateKey = data.privateKey;
      setRevealedKeys((current) => ({ ...current, [wallet.id]: privateKey! }));
    }

    const payload = JSON.stringify(
      {
        asset: wallet.asset,
        network: wallet.network,
        address: wallet.address,
        privateKey,
        keyFormat: wallet.keyFormat,
        exportedAt: new Date().toISOString(),
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `kyven-${wallet.asset.toLowerCase()}-${wallet.userId}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Private key exported. Access was recorded in the audit log.");
  }

  async function rotateWallet(wallet: KyvenWallet) {
    setWorking(`rotate-${wallet.id}`);
    const { data, error } = await supabase.functions.invoke("kyven-wallets", {
      body: { action: "rotate", walletId: wallet.id },
    });
    if (error) {
      setNotice(error.message);
    } else {
      setNotice(`${wallet.network} wallet rotated. The previous address remains recorded as rotated.`);
      await loadWallets();
      if (data?.wallet?.id) setRevealedId(null);
    }
    setWorking("");
  }

  async function loadAudit(walletId: string) {
    if (auditWalletId === walletId) {
      setAuditWalletId(null);
      return;
    }
    const { data, error } = await supabase.functions.invoke("kyven-wallets", {
      body: { action: "audit", walletId },
    });
    if (error) {
      setNotice(error.message);
      return;
    }
    setAuditLogs(data?.logs ?? []);
    setAuditWalletId(walletId);
  }

  return (
    <KyvenShell>
      <main className="mx-auto max-w-[1180px] p-4 pb-24 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">Kyven Admin</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Wallet Center</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Manage real deposit addresses, QR codes and protected key-management actions.
            </p>
          </div>
          <button
            onClick={ensureAllWallets}
            disabled={!selectedUser || working.startsWith("ensure-")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {working.startsWith("ensure-") ? "Generating..." : "Generate all wallets"}
          </button>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[290px_1fr]">
          <section className="rounded-2xl border border-border bg-card p-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search users..."
                className="h-10 w-full rounded-xl border border-border bg-muted/30 pl-9 pr-3 text-sm outline-none focus:border-primary/40"
              />
            </div>
            <div className="mt-3 space-y-1">
              {filteredUsers.map((user) => {
                const active = user.id === selectedUser?.id;
                const count = wallets.filter((wallet) => wallet.userId === user.id && wallet.status === "active").length;
                return (
                  <button
                    key={user.id}
                    onClick={() => setSelectedUserId(user.id)}
                    className={active ? "w-full rounded-xl bg-accent px-3 py-3 text-left" : "w-full rounded-xl px-3 py-3 text-left hover:bg-accent/60"}
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {user.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{count}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            {loading ? (
              <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">Loading wallet records...</div>
            ) : selectedUser ? (
              <>
                <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
                        <WalletCards className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="font-semibold">{selectedUser.name}</h2>
                        <p className="text-xs text-muted-foreground">{selectedUser.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-emerald-400">
                      <Shield className="h-4 w-4" /> Wallet infrastructure connected
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-4">
                  {walletNetworks.map((network) => {
                    const wallet = selectedWallets.find((item) => item.network === network.network && item.status === "active");
                    const revealed = revealedId === wallet?.id;
                    const keyValue = wallet ? revealedKeys[wallet.id] : "";
                    return (
                      <article key={network.network} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                        {wallet ? (
                          <div className="flex flex-col gap-4 xl:flex-row">
                            <div className="flex min-w-0 flex-1 gap-4">
                              <div className="grid h-28 w-28 shrink-0 place-items-center rounded-xl bg-white p-2">
                                <QRCodeSVG value={wallet.address} size={100} marginSize={2} title={`${wallet.asset} deposit address`} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="font-semibold">{network.label}</h3>
                                  <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">{wallet.network}</span>
                                  <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-400">ACTIVE</span>
                                </div>
                                <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Deposit address</p>
                                <p className="mt-1 break-all font-mono text-xs leading-5 text-foreground/80">{wallet.address}</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  <button onClick={() => void copyValue(wallet.address, `address-${wallet.id}`)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-accent">
                                    {copied === `address-${wallet.id}` ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Clipboard className="h-3.5 w-3.5" />}
                                    {copied === `address-${wallet.id}` ? "Copied" : "Copy address"}
                                  </button>
                                  <button onClick={() => void revealKey(wallet.id)} disabled={working === `reveal-${wallet.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/20 px-3 py-2 text-xs text-amber-200 hover:bg-amber-400/[.06] disabled:opacity-50">
                                    {revealed ? <Eye className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
                                    {revealed ? "Hide key" : "Reveal private key"}
                                  </button>
                                  <button onClick={() => void copyValue(keyValue, `key-${wallet.id}`)} disabled={!keyValue} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-accent disabled:opacity-40">
                                    <Clipboard className="h-3.5 w-3.5" /> Copy private key
                                  </button>
                                  <button onClick={() => void exportKey(wallet)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-accent">
                                    <Download className="h-3.5 w-3.5" /> Export key
                                  </button>
                                  <button onClick={() => void rotateWallet(wallet)} disabled={working === `rotate-${wallet.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-accent disabled:opacity-50">
                                    <RefreshCw className="h-3.5 w-3.5" /> {working === `rotate-${wallet.id}` ? "Rotating..." : "Rotate wallet"}
                                  </button>
                                  <button onClick={() => void loadAudit(wallet.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-accent">
                                    View audit log
                                  </button>
                                </div>
                              </div>
                            </div>
                            <div className="xl:w-[320px]">
                              <div className="rounded-xl border border-border bg-muted/20 p-3">
                                <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground">Private key</p>
                                {revealed && keyValue ? (
                                  <p className="mt-2 break-all font-mono text-xs leading-5 text-amber-200">{keyValue}</p>
                                ) : (
                                  <p className="mt-2 font-mono text-sm tracking-[.2em] text-muted-foreground">••••••••••••••••••••</p>
                                )}
                                <p className="mt-2 text-[10px] leading-4 text-muted-foreground">
                                  Key access is restricted to authorized administrators and is recorded in the audit log.
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="font-semibold">{network.label}</p>
                              <p className="mt-1 text-xs text-muted-foreground">No active deposit wallet has been generated for this user.</p>
                            </div>
                            <button onClick={() => void createWallet(network.network)} disabled={working === `create-${selectedUser.id}-${network.network}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground disabled:opacity-50">
                              <Plus className="h-4 w-4" />
                              {working === `create-${selectedUser.id}-${network.network}` ? "Generating..." : "Generate wallet"}
                            </button>
                          </div>
                        )}
                        {auditWalletId === wallet?.id && (
                          <div className="mt-4 rounded-xl border border-border bg-muted/20 p-3">
                            <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground">Audit log</p>
                            <div className="mt-2 space-y-2">
                              {auditLogs.map((log) => (
                                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <span>{log.action}</span>
                                  <span className="text-muted-foreground">{new Date(log.created_at).toLocaleString()}</span>
                                </div>
                              ))}
                              {!auditLogs.length && <p className="text-xs text-muted-foreground">No recorded actions.</p>}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                {notice && (
                  <div className="mt-4 rounded-xl border border-primary/20 bg-primary/[.05] px-4 py-3 text-xs text-primary">{notice}</div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No users found.</div>
            )}
          </section>
        </div>
      </main>
    </KyvenShell>
  );
}
