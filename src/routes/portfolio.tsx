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
  const [tab, setTab] = useState<WalletTab>("Top Assets");
  const [showAll, setShowAll] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [symbol, setSymbol] = useState("BTC");
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const marketMap = useMemo(() => new Map(assets.map((asset) => [asset.symbol.toUpperCase(), asset])), [assets]);
  const holdingsMap = useMemo(() => new Map(account.holdings.map((holding) => [holding.symbol.toUpperCase(), holding])), [account.holdings]);
  const rows = useMemo(() => {
    const symbols = [...assets.map((asset) => asset.symbol.toUpperCase())];
    for (const holding of account.holdings) if (!symbols.includes(holding.symbol.toUpperCase())) symbols.push(holding.symbol.toUpperCase());
    if (!symbols.includes("USDT")) symbols.push("USDT");
    return symbols.map((ticker) => {
      const asset = marketMap.get(ticker);
      const holding = holdingsMap.get(ticker);
      const price = ticker === "USDT" ? 1 : asset?.current_price ?? 0;
      const amount = ticker === "USDT" ? account.balance : holding?.quantity ?? 0;
      return {
        symbol: ticker,
        name: ticker === "USDT" ? "Tether" : asset?.name ?? ticker,
        image: asset?.image,
        quantity: amount,
        price,
        value: amount * price,
        change: asset?.price_change_percentage_24h ?? 0,
        averageBuyPrice: holding?.averageBuyPrice ?? 0,
      };
    });
  }, [assets, account.balance, account.holdings, holdingsMap, marketMap]);

  const visibleRows = showAll ? rows : rows.slice(0, 10);
  const totalValue = rows.reduce((sum, row) => sum + row.value, 0);
  const heldRows = rows.filter((row) => row.quantity > 0);
  const categoryGroups = [
    { name: "Major cryptocurrencies", description: "Established, high-market-cap assets", symbols: ["BTC", "ETH", "BNB", "XRP"] },
    { name: "Layer 1 & networks", description: "Blockchain network tokens", symbols: ["SOL", "ADA", "AVAX", "DOT", "TRX"] },
    { name: "Meme coins", description: "Community-driven crypto assets", symbols: ["DOGE", "SHIB", "PEPE"] },
    { name: "Stablecoins", description: "Tokens designed to track fiat currencies", symbols: ["USDT", "USDC", "DAI"] },
  ];

  function saveHolding() {
    const selected = assets.find((asset) => asset.symbol.toUpperCase() === symbol);
    const result = addDemoHolding(symbol, Number(quantity), Number(buyPrice));
    if (result) { setError(result); return; }
    setError("");
    setNotice(`${selected?.name ?? symbol} added to your demo wallet.`);
    setQuantity("");
    setBuyPrice("");
    setAddOpen(false);
  }

  function assetRow(row: typeof rows[number]) {
    return <Link to="/asset/$symbol" params={{ symbol: row.symbol.toLowerCase() }} key={row.symbol} className="flex min-h-[92px] items-center justify-between gap-4 border-b border-white/[0.055] px-4 py-4 last:border-0 transition hover:bg-white/[0.025] sm:px-6">
      <div className="flex min-w-0 items-center gap-4">
        {row.image ? <img src={row.image} alt="" className="h-11 w-11 shrink-0 rounded-full bg-white" /> : <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#2856bd]/35 text-base font-semibold text-[#69a8ff]">{row.symbol === "USDT" ? "$" : row.symbol.slice(0, 1)}</div>}
        <div className="min-w-0"><p className="truncate text-[16px] font-semibold text-white sm:text-lg">{row.name}</p><p className="mt-0.5 text-sm font-medium uppercase text-white/45">{row.symbol}</p></div>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-right">
        <div><p className="text-base font-semibold tabular-nums text-white sm:text-lg">{formatUsd(row.value)}</p><p className="mt-0.5 text-sm font-medium tabular-nums text-white/45">{row.quantity.toLocaleString("en-US", { maximumFractionDigits: 8 })} {row.symbol}</p></div>
      </div>
    </Link>;
  }

  return <KyvenShell><main className="mx-auto min-h-[calc(100vh-80px)] max-w-[1050px] overflow-hidden bg-[#08051f] px-0 pb-10 pt-2 sm:px-5 sm:pt-6">
    <div className="mb-5 flex items-center justify-between px-5 sm:px-2">
      <div><p className="text-xs font-medium uppercase tracking-[0.18em] text-white/35">Kyven account</p><h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Wallet</h1></div>
      <button onClick={() => { setError(""); setAddOpen(true); }} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"><Plus className="h-4 w-4" />Add asset</button>
    </div>

    <section className="overflow-hidden border border-white/[0.06] bg-[#100c2d] shadow-[0_30px_80px_rgba(0,0,0,.28)] sm:rounded-[28px]">
      <div className="flex flex-col items-start gap-3 border-b border-white/[0.06] px-5 pb-7 pt-7 sm:px-8 sm:pt-9">
        <div><p className="text-sm font-medium text-white/45">Total Balance</p><p className="mt-1 text-[40px] font-semibold tracking-[-.04em] tabular-nums text-white sm:text-5xl">{formatUsd(totalValue)}</p></div>
        <div className="mt-5 grid w-full max-w-[620px] grid-cols-4 gap-2 sm:gap-5">{[[Send,"Deposit","/app"],[ArrowLeftRight,"Transfer","/app"],[Download,"Withdraw","/app"],[History,"History","/activity"]].map(([Icon,label,to]) => <Link key={String(label)} to={String(to)} className="group flex flex-col items-center gap-2.5 text-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-[#17123d] text-white/90 transition group-hover:bg-[#211a4f]"><Icon className="h-5 w-5" /></span><span className="text-xs font-medium text-white/70 sm:text-sm">{String(label)}</span></Link>)}</div>
      </div>

      <div className="mx-4 mb-4 flex items-center gap-1 overflow-x-auto rounded-[22px] bg-[#17133d] p-1 sm:mx-6">
        {(["Top Assets", "Overview", "Categories"] as WalletTab[]).map((item) => <button key={item} onClick={() => setTab(item)} className={`relative min-w-[110px] flex-1 rounded-[18px] px-4 py-3 text-sm font-semibold transition sm:text-base ${tab === item ? "bg-[#211b4f] text-white shadow-sm" : "text-white/40 hover:text-white/75"}`}>{item}{tab === item && }</button>)}
      </div>

      {tab === "Top Assets" && <div>
        <div className="flex items-center justify-between px-2 pb-4 pt-4 sm:px-2"><div><h2 className="text-lg font-semibold text-white">Top Assets</h2><p className="mt-1 text-xs text-white/35">Your largest wallet positions</p></div><button onClick={() => setShowAll((value) => !value)} className="inline-flex items-center gap-1 text-sm font-semibold text-[#22a9df] hover:text-cyan-300">{showAll ? "Show top assets" : "View all assets"} <ChevronRight className="h-4 w-4" /></button></div>
        {visibleRows.length ? visibleRows.map(assetRow) : <p className="px-7 py-12 text-center text-sm text-white/40">Loading crypto assets…</p>}
        <div className="flex items-center justify-between px-5 py-4 text-[11px] text-white/30 sm:px-7"><span><span className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle ${isLive ? "bg-emerald-400" : "bg-amber-400"}`} />{isLive ? "Live market data" : "Indicative market data"}</span><span>{updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Market feed"}</span></div>
      </div>}

      {tab === "Overview" && <div className="p-5 sm:p-7">
        <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-white/[0.035] p-5"><p className="text-xs text-white/40">Total wallet value</p><p className="mt-2 text-2xl font-semibold tabular-nums">{formatUsd(totalValue)}</p></div><div className="rounded-2xl bg-white/[0.035] p-5"><p className="text-xs text-white/40">Assets with a balance</p><p className="mt-2 text-2xl font-semibold tabular-nums">{heldRows.length}</p></div></div>
        <h2 className="mb-2 mt-7 text-base font-semibold">Your holdings</h2>
        {heldRows.length ? heldRows.sort((a,b) => b.value-a.value).map(assetRow) : <p className="py-10 text-center text-sm text-white/40">You don't have any crypto balances yet. Add an asset to start tracking your wallet.</p>}
      </div>}

      {tab === "Categories" && <div className="space-y-3 p-5 sm:p-7">
        {categoryGroups.map((group) => {
          const groupRows = group.symbols.map((ticker) => rows.find((row) => row.symbol === ticker)).filter((row): row is typeof rows[number] => Boolean(row));
          return <div key={group.name} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5"><div className="mb-3"><h3 className="font-semibold">{group.name}</h3><p className="mt-1 text-xs text-white/40">{group.description}</p></div>{groupRows.length ? groupRows.map(assetRow) : <p className="py-3 text-sm text-white/35">No assets in this category are currently available.</p>}</div>;
        })}
      </div>}
    </section>

    {notice && <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-300"><span>{notice}</span><button onClick={() => setNotice("")}><X className="h-4 w-4" /></button></div>}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1"><p className="text-[11px] leading-5 text-white/30">Demo wallet only. Balances are simulated and saved on this device. No blockchain wallet or exchange is connected.</p><Link to="/markets" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300">Explore markets <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>

    {addOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4" onClick={() => setAddOpen(false)}><div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111] p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold">Add wallet asset</h2><p className="mt-1 text-xs text-white/40">Enter the amount you hold and your average entry cost.</p></div><button onClick={() => setAddOpen(false)} className="rounded-lg p-1 text-white/40 hover:bg-white/5"><X className="h-4 w-4" /></button></div>
      {error && <p className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-xs text-red-300">{error}</p>}
      <label className="mt-5 block text-xs text-white/50">Cryptocurrency<select value={symbol} onChange={(event) => setSymbol(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-[#1b1b1b] px-3 text-sm text-white outline-none focus:border-white/30"><option value="USDT">Tether (USDT)</option>{assets.map((asset) => <option key={asset.id} value={asset.symbol.toUpperCase()}>{asset.name} ({asset.symbol.toUpperCase()})</option>)}</select></label>
      <label className="mt-4 block text-xs text-white/50">Quantity held<input type="number" min="0" step="any" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="e.g. 0.25" className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none focus:border-white/30" /></label>
      <label className="mt-4 block text-xs text-white/50">Average buy price (USD)<input type="number" min="0" step="any" value={buyPrice} onChange={(event) => setBuyPrice(event.target.value)} placeholder="e.g. 65000" className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none focus:border-white/30" /></label>
      <p className="mt-3 text-[11px] leading-5 text-white/30">Adding the same asset again combines the quantity and recalculates its weighted average buy price.</p>
      <button onClick={saveHolding} className="mt-5 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-500">Save holding</button>
    </div></div>}
  </main></KyvenShell>;
}
