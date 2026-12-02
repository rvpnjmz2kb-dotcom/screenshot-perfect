import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import {
  AlertTriangle,
  Check,
  Clipboard,
  Download,
  Eye,
  KeyRound,
  RefreshCw,
  Search,
  Shield,
  WalletCards,
} from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { prototypeUsers, prototypeWallets, type KyvenWallet } from "@/lib/wallets";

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
  const [selectedUserId, setSelectedUserId] = useState(prototypeUsers[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");

  const users = useMemo(
    () => prototypeUsers.filter((user) =>
      [user.name, user.email].some((value) => value.toLowerCase().includes(search.toLowerCase())),
    ),
    [search],
  );

  const selectedUser = prototypeUsers.find((user) => user.id === selectedUserId) ?? users[0];
  const wallets = prototypeWallets.filter((wallet) => wallet.userId === selectedUser?.id);

  function copyValue(value: string, label: string) {
    void navigator.clipboard?.writeText(value);
    setCopied(label);
    window.setTimeout(() => setCopied(""), 1400);
  }

  function exportWallet(wallet: KyvenWallet) {
    const payload = JSON.stringify({
      asset: wallet.asset,
      network: wallet.network,
      address: wallet.address,
      privateKey: wallet.privateKey,
      exportedAt: new Date().toISOString(),
    }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `kyven-${wallet.asset.toLowerCase()}-${wallet.userId}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported the prototype ${wallet.asset} wallet record.`);
  }

  function rotateWallet(wallet: KyvenWallet) {
    setNotice(`Rotation requested for ${wallet.asset} on ${wallet.network}. The live key-management service will perform this action in the production wallet engine.`);
  }

  return (
    <KyvenShell>
      <main className="mx-auto max-w-[1180px] p-4 pb-24 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">Kyven Admin</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Wallet Center</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Manage per-user deposit wallets, addresses, QR codes and key-management actions.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[.06] px-3 py-2 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Prototype / testnet records only
          </div>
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
              {users.map((user) => {
                const active = user.id === selectedUser?.id;
                const count = prototypeWallets.filter((wallet) => wallet.userId === user.id).length;
                return (
                  <button
                    key={user.id}
                    onClick={() => setSelectedUserId(user.id)}
                    className={active
                      ? "w-full rounded-xl bg-accent px-3 py-3 text-left"
                      : "w-full rounded-xl px-3 py-3 text-left hover:bg-accent/60"}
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
            {selectedUser ? (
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
                      <Shield className="h-4 w-4" /> Wallet records active
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-4">
                  {wallets.map((wallet) => {
                    const revealed = revealedId === wallet.id;
                    return (
                      <article key={wallet.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                        <div className="flex flex-col gap-4 xl:flex-row">
                          <div className="flex min-w-0 flex-1 gap-4">
                            <div className="grid h-28 w-28 shrink-0 place-items-center rounded-xl bg-white p-2">
                              <QRCodeSVG value={wallet.address} size={100} marginSize={2} title={`${wallet.asset} deposit address`} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold">{wallet.asset}</h3>
                                <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">{wallet.network}</span>
                                <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-400">ACTIVE</span>
                              </div>
                              <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Deposit address</p>
                              <p className="mt-1 break-all font-mono text-xs leading-5 text-foreground/80">{wallet.address}</p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <button onClick={() => copyValue(wallet.address, `address-${wallet.id}`)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-accent">
                                  {copied === `address-${wallet.id}` ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Clipboard className="h-3.5 w-3.5" />}
                                  {copied === `address-${wallet.id}` ? "Copied" : "Copy address"}
                                </button>
                                <button onClick={() => setRevealedId(revealed ? null : wallet.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/20 px-3 py-2 text-xs text-amber-200 hover:bg-amber-400/[.06]">
                                  {revealed ? <Eye className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
                                  {revealed ? "Hide key" : "Reveal private key"}
                                </button>
                                <button onClick={() => exportWallet(wallet)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-accent">
                                  <Download className="h-3.5 w-3.5" /> Export key
                                </button>
                                <button onClick={() => rotateWallet(wallet)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-accent">
                                  <RefreshCw className="h-3.5 w-3.5" /> Rotate wallet
                                </button>
                              </div>
                            </div>
                          </div>
                          <div className="xl:w-[320px]">
                            <div className="rounded-xl border border-border bg-muted/20 p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-muted-foreground">Private key</p>
                              {revealed ? (
                                <p className="mt-2 break-all font-mono text-xs leading-5 text-amber-200">{wallet.privateKey}</p>
                              ) : (
                                <p className="mt-2 font-mono text-sm tracking-[.2em] text-muted-foreground">••••••••••••••••••••</p>
                              )}
                              <p className="mt-2 text-[10px] leading-4 text-muted-foreground">
                                Prototype key only. Production keys will be held by the secure server-side key-management layer.
                              </p>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {notice && (
                  <div className="mt-4 rounded-xl border border-primary/20 bg-primary/[.05] px-4 py-3 text-xs text-primary">
                    {notice}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                No users found.
              </div>
            )}
          </section>
        </div>
      </main>
    </KyvenShell>
  );
}
