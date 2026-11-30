import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftRight, ArrowUpRight, ChevronRight, Download, History, Plus, Send, Wallet, X } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { addDemoHolding, formatUsd, removeDemoHolding, useDemoAccount } from "@/lib/demo-account";
import { useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/portfolio")({ component: WalletPage });

type WalletTab = "Top Assets" | "Overview" | "Categories";


function WalletPage() {
  const account = useDemoAccount();
  const { assets, isLive, updatedAt } = useMarketData();

  const marketMap = useMemo(() => new Map(assets.map((asset) => [asset.symbol.toUpperCase(), asset])), [assets]);
  const holdings = useMemo(() => account.holdings.map((holding) => {
    const asset = marketMap.get(holding.symbol.toUpperCase());
    const price = asset?.current_price ?? holding.averageBuyPrice;
    return { ...holding, name: asset?.name ?? holding.symbol, image: asset?.image, price, value: holding.quantity * price, change: asset?.price_change_percentage_24h ?? 0 };
  }).filter((holding) => holding.quantity > 0).sort((a, b) => b.value - a.value), [account.holdings, marketMap]);

  const totalCryptoValue = holdings.reduce((sum, holding) => sum + holding.value, 0);
  const totalValue = account.balance + totalCryptoValue;
  const topAssets = holdings.slice(0, 6);

  const assetIcon = (image: string | undefined, symbol: string) =>
    image ? <img src={image} alt="" className="h-10 w-10 rounded-full object-cover" /> :
    <div className="grid h-10 w-10 place-items-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700 dark:bg-white/[0.07] dark:text-foreground">{symbol.slice(0, 1)}</div>;

  return <KyvenShell>
    <div className="min-h-full bg-[#f7f8fa] text-[#111827] dark:bg-[#08090c] dark:text-foreground">
      <div className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div><p className="text-xs font-medium text-gray-500 dark:text-muted-foreground">Wallet</p><h1 className="mt-1 text-2xl font-semibold tracking-tight">Your assets</h1></div>
          <Link to="/markets" className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-800 transition hover:bg-gray-50 dark:border-border dark:bg-[#101116] dark:text-foreground dark:hover:bg-accent">Explore markets</Link>
        </div>

        <section className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-border dark:bg-[#101116]">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-sm text-gray-500 dark:text-muted-foreground">Total wallet balance</p><p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums">{formatUsd(totalValue)}</p><p className="mt-2 text-xs text-gray-400 dark:text-muted-foreground/60">{isLive ? "Live market valuations" : "Indicative market valuations"}</p></div>
              <Wallet className="h-5 w-5 text-gray-400 dark:text-muted-foreground/70" />
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5 dark:border-border sm:grid-cols-3">
              <div><p className="text-[11px] text-gray-400 dark:text-muted-foreground/70">Available</p><p className="mt-1 text-sm font-semibold tabular-nums">{formatUsd(account.balance)}</p></div>
              <div><p className="text-[11px] text-gray-400 dark:text-muted-foreground/70">Crypto value</p><p className="mt-1 text-sm font-semibold tabular-nums">{formatUsd(totalCryptoValue)}</p></div>
              <div><p className="text-[11px] text-gray-400 dark:text-muted-foreground/70">Assets held</p><p className="mt-1 text-sm font-semibold">{holdings.length}</p></div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-border dark:bg-[#101116]">
            <div><p className="font-semibold">Wallet actions</p><p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground/70">Manage your funds</p></div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link to="/deposit" className="rounded-xl border border-gray-200 p-4 text-xs font-medium transition hover:bg-gray-50 dark:border-border dark:hover:bg-muted/40"><Plus className="mb-3 h-4 w-4" />Deposit</Link>
              <Link to="/withdraw" className="rounded-xl border border-gray-200 p-4 text-xs font-medium transition hover:bg-gray-50 dark:border-border dark:hover:bg-muted/40"><Send className="mb-3 h-4 w-4" />Withdraw</Link>
              <Link to="/convert" className="rounded-xl border border-gray-200 p-4 text-xs font-medium transition hover:bg-gray-50 dark:border-border dark:hover:bg-muted/40"><ArrowLeftRight className="mb-3 h-4 w-4" />Swap</Link>
              <Link to="/activity" className="rounded-xl border border-gray-200 p-4 text-xs font-medium transition hover:bg-gray-50 dark:border-border dark:hover:bg-muted/40"><History className="mb-3 h-4 w-4" />Activity</Link>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-border dark:bg-[#101116]">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-border"><div><h2 className="font-semibold">Holdings</h2><p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground/70">Crypto assets currently held in your Kyven account</p></div><span className="text-xs text-gray-400 dark:text-muted-foreground/70">{holdings.length} assets</span></div>
          {topAssets.length ? <div className="divide-y divide-gray-100 dark:divide-white/[0.06]">
            {topAssets.map((holding) => <Link key={holding.symbol} to="/asset/$symbol" params={{ symbol: holding.symbol.toLowerCase() }} className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-gray-50 dark:hover:bg-card/60">
              <div className="flex min-w-0 items-center gap-3">{assetIcon(holding.image, holding.symbol)}<div className="min-w-0"><p className="truncate text-sm font-semibold">{holding.name}</p><p className="mt-0.5 text-[11px] text-gray-400 dark:text-muted-foreground/60">{holding.quantity.toLocaleString("en-US", { maximumFractionDigits: 8 })} {holding.symbol}</p></div></div>
              <div className="text-right"><p className="text-sm font-semibold tabular-nums">{formatUsd(holding.value)}</p><p className={holding.change >= 0 ? "mt-0.5 text-[11px] text-emerald-500" : "mt-0.5 text-[11px] text-red-500"}>{holding.change >= 0 ? "+" : ""}{holding.change.toFixed(2)}%</p></div>
            </Link>)}
          </div> : <div className="px-5 py-14 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gray-100 dark:bg-accent"><Wallet className="h-5 w-5 text-gray-400" /></div><p className="mt-4 text-sm font-semibold">No crypto holdings yet</p><p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-gray-400 dark:text-muted-foreground/70">Your wallet will show crypto balances here after funds are added or assets are swapped.</p><Link to="/deposit" className="mt-5 inline-flex rounded-xl bg-[#111827] px-4 py-2.5 text-xs font-semibold text-foreground dark:bg-white dark:text-black">Deposit crypto</Link></div>}
        </section>

        <section className="mt-5 rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-border dark:bg-[#101116]">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-border"><div><h2 className="font-semibold">Cash balance</h2><p className="mt-1 text-xs text-gray-400 dark:text-muted-foreground/70">Available account balance</p></div><p className="text-lg font-semibold tabular-nums">{formatUsd(account.balance)}</p></div>
          <div className="flex items-center justify-between px-5 py-4"><div><p className="text-sm font-medium">USDT</p><p className="mt-1 text-[11px] text-gray-400 dark:text-muted-foreground/60">Tether · 1 USDT ≈ $1.00</p></div><p className="text-sm font-semibold tabular-nums">{account.balance.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT</p></div>
        </section>

        <div className="mt-4 flex items-center justify-between gap-4 px-1"><p className="text-[11px] text-gray-400 dark:text-muted-foreground/50">{updatedAt ? "Market data updated " + new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Market data"} · Wallet balances are currently demo/simulated.</p><Link to="/activity" className="shrink-0 text-xs font-medium text-gray-500 hover:text-black dark:text-foreground/45 dark:hover:text-foreground">View activity</Link></div>
      </div>
    </div>
  </KyvenShell>;
}
