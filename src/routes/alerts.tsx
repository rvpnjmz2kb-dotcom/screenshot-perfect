import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BellRing, Check, Clock3, Plus, Trash2, TrendingUp } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { createPriceAlert, deletePriceAlert, getPriceAlerts, type PriceAlert, type PriceAlertDirection } from "@/lib/price-alerts";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/alerts")({ component: Alerts });

function Alerts() {
  const { assets, isLive } = useMarketData();
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [symbol, setSymbol] = useState("BTC");
  const [direction, setDirection] = useState<PriceAlertDirection>("above");
  const [target, setTarget] = useState("");
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "triggered">("all");

  useEffect(() => {
    const refresh = () => setAlerts(getPriceAlerts());
    refresh();
    window.addEventListener("kyven-alerts-change", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("kyven-alerts-change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const selectedAsset = assets.find((asset) => asset.symbol.toUpperCase() === symbol);
  const currentPrice = selectedAsset?.current_price ?? 0;
  const visibleAlerts = useMemo(
    () => alerts.filter((alert) => filter === "all" || alert.status === filter),
    [alerts, filter],
  );
  const activeCount = alerts.filter((alert) => alert.status === "active").length;
  const triggeredCount = alerts.filter((alert) => alert.status === "triggered").length;

  function addAlert() {
    const price = Number(target);
    if (!selectedAsset) { setMessage("Select a supported asset."); return; }
    if (!Number.isFinite(price) || price <= 0) { setMessage("Enter a valid target price."); return; }
    if (direction === "above" && price <= currentPrice) { setMessage("For an above alert, the target must be higher than the current price."); return; }
    if (direction === "below" && price >= currentPrice) { setMessage("For a below alert, the target must be lower than the current price."); return; }
    const error = createPriceAlert({ symbol, assetName: selectedAsset.name, direction, targetPrice: price });
    setMessage(error ?? `Alert created for ${symbol}.`);
    if (!error) setTarget("");
  }

  function removeAlert(id: string) {
    deletePriceAlert(id);
    setAlerts(getPriceAlerts());
  }

  return <KyvenShell>
    <main className="mx-auto max-w-[1200px] p-4 sm:p-6 lg:p-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-white/35">Market tools</p>
          <h1 className="text-3xl font-semibold tracking-tight">Price alerts</h1>
          <p className="mt-1 text-sm text-white/40">Get an in-app alert when a tracked market reaches your target.</p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-white/45">
          <span className={isLive ? "h-2 w-2 rounded-full bg-emerald-400" : "h-2 w-2 rounded-full bg-amber-400"} />
          {isLive ? "Live market feed" : "Sample market feed"}
        </div>
      </div>

      <section className="mb-6 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2"><Plus className="h-4 w-4 text-white/45" /><h2 className="font-medium">Create a price alert</h2></div>
        <div className="grid gap-4 md:grid-cols-[1.1fr_1fr_1.2fr_auto] md:items-end">
          <label className="block"><span className="mb-2 block text-xs text-white/40">Asset</span><select value={symbol} onChange={(event) => setSymbol(event.target.value)} className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#111] px-3 text-sm outline-none focus:border-white/25">{assets.map((asset) => <option key={asset.id} value={asset.symbol.toUpperCase()}>{asset.name} ({asset.symbol.toUpperCase()})</option>)}</select></label>
          <label className="block"><span className="mb-2 block text-xs text-white/40">Trigger when price goes</span><select value={direction} onChange={(event) => setDirection(event.target.value as PriceAlertDirection)} className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#111] px-3 text-sm outline-none focus:border-white/25"><option value="above">Above target</option><option value="below">Below target</option></select></label>
          <label className="block"><span className="mb-2 block text-xs text-white/40">Target price (USD)</span><input type="number" min="0" step="any" value={target} onChange={(event) => setTarget(event.target.value)} placeholder={currentPrice ? currentPrice.toString() : "Enter target"} className="h-11 w-full rounded-xl border border-white/[0.08] bg-black/20 px-3 text-sm outline-none placeholder:text-white/20 focus:border-white/25" /></label>
          <button onClick={addAlert} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-black transition hover:bg-white/85"><Plus className="h-4 w-4" />Create alert</button>
        </div>
        {selectedAsset && <p className="mt-3 text-xs text-white/35">Current {symbol} price: {formatMarketPrice(currentPrice)}</p>}
        {message && <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-black/20 px-3 py-2.5 text-xs text-white/65"><span>{message}</span><button onClick={() => setMessage("")} className="text-white/35 hover:text-white">Dismiss</button></div>}
      </section>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><p className="text-xs text-white/40">Total alerts</p><p className="mt-2 text-2xl font-semibold">{alerts.length}</p></div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><p className="text-xs text-white/40">Active</p><p className="mt-2 text-2xl font-semibold">{activeCount}</p></div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><p className="text-xs text-white/40">Triggered</p><p className="mt-2 text-2xl font-semibold">{triggeredCount}</p></div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
          <div className="flex items-center gap-2"><BellRing className="h-4 w-4 text-white/40" /><h2 className="text-sm font-medium">Your alerts</h2></div>
          <div className="flex gap-1 rounded-lg bg-white/[0.04] p-1">{(["all", "active", "triggered"] as const).map((item) => <button key={item} onClick={() => setFilter(item)} className={`rounded-md px-3 py-1.5 text-xs capitalize ${filter === item ? "bg-white text-black" : "text-white/40 hover:text-white"}`}>{item}</button>)}</div>
        </div>
        {visibleAlerts.length === 0 ? <div className="grid min-h-[190px] place-items-center p-6 text-center"><div><Clock3 className="mx-auto mb-3 h-6 w-6 text-white/20" /><p className="text-sm text-white/50">{filter === "all" ? "No price alerts yet" : `No ${filter} alerts`}</p><p className="mt-1 text-xs text-white/30">Create an alert above to track a price level.</p><Link to="/markets" className="mt-4 inline-flex text-xs text-white/70 underline underline-offset-4">Explore markets</Link></div></div> : <div className="divide-y divide-white/[0.06]">{visibleAlerts.map((alert) => <div key={alert.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div className="flex min-w-0 items-center gap-3"><div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${alert.status === "triggered" ? "bg-emerald-400/10 text-emerald-400" : "bg-white/[0.06] text-white/45"}`}>{alert.status === "triggered" ? <Check className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}</div><div className="min-w-0"><p className="text-sm font-medium">{alert.assetName} <span className="text-white/35">{alert.symbol}</span></p><p className="mt-1 text-xs text-white/40">Price {alert.direction} {formatMarketPrice(alert.targetPrice)}</p><p className="mt-1 text-[10px] text-white/25">{alert.status === "triggered" ? `Triggered at ${formatMarketPrice(alert.triggeredPrice ?? alert.targetPrice)} · ${alert.triggeredAt ? new Date(alert.triggeredAt).toLocaleString() : "Recently"}` : `Created ${new Date(alert.createdAt).toLocaleString()}`}</p></div></div><div className="flex items-center gap-3"><span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${alert.status === "triggered" ? "bg-emerald-400/10 text-emerald-400" : "bg-amber-400/10 text-amber-300"}`}>{alert.status}</span><button onClick={() => removeAlert(alert.id)} aria-label="Delete price alert" className="grid h-9 w-9 place-items-center rounded-lg text-white/30 transition hover:bg-red-400/10 hover:text-red-300"><Trash2 className="h-4 w-4" /></button></div></div>)}</div>}
      </section>
      <p className="mt-4 text-xs leading-5 text-white/25">Alerts are stored in this browser and checked while you are signed in to Kyven. They are not push notifications and may not trigger while the app is closed. Market data can be delayed. No trading order is placed when an alert triggers.</p>
    </main>
  </KyvenShell>;
}
