import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowLeft, ArrowUpRight, Clock3 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatUsd, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketChart, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/asset/$symbol")({
  head: ({ params }) => {
    const title = `${params.symbol.toUpperCase()} Market Details | Kyven Markets`;
    const description = `View the ${params.symbol.toUpperCase()} market price, chart, and demo balance in Kyven Markets.`;
    return { meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ] };
  },
  component: AssetDetails,
});

const periods = [{ label: "1D", days: 1 }, { label: "7D", days: 7 }, { label: "30D", days: 30 }, { label: "90D", days: 90 }, { label: "1Y", days: 365 }];

function AssetDetails() {
  const { symbol: routeSymbol } = Route.useParams();
  const symbol = routeSymbol.toUpperCase();
  const { assets, isLive } = useMarketData();
  const account = useDemoAccount();
  const asset = assets.find((item) => item.symbol.toUpperCase() === symbol);
  const holding = account.holdings.find((item) => item.symbol.toUpperCase() === symbol);
  const price = symbol === "USDT" ? 1 : asset?.current_price ?? 0;
  const quantity = symbol === "USDT" ? account.balance : holding?.quantity ?? 0;
  const balanceValue = quantity * price;
  const [period, setPeriod] = useState(1);
  const selectedPeriod = periods.find((_, index) => index === period) ?? { label: "1D", days: 1 };
  const { points, loading, chartLive } = useMarketChart(asset?.id ?? (symbol === "BTC" ? "bitcoin" : symbol.toLowerCase()), selectedPeriod.days);
  const firstPrice = points[0]?.price ?? price;
  const lastPrice = points[points.length - 1]?.price ?? price;
  const chartUp = lastPrice >= firstPrice;
  const change = asset?.price_change_percentage_24h ?? 0;
  const changeValue = balanceValue * change / 100;
  const title = asset?.name ?? (symbol === "USDT" ? "Tether" : symbol);
  const stats = useMemo(() => [
    { label: "Market cap", value: asset?.market_cap ? formatUsd(asset.market_cap) : "—" },
    { label: "24h volume", value: asset?.total_volume ? formatUsd(asset.total_volume) : "—" },
    { label: "Your quantity", value: `${quantity.toLocaleString("en-US", { maximumFractionDigits: 8 })} ${symbol}` },
  ], [asset, quantity, symbol]);

  return <KyvenShell><main className="mx-auto max-w-[1200px] p-4 sm:p-6 lg:p-8">
    <Link to="/markets" className="mb-6 inline-flex items-center gap-2 text-sm text-white/45 transition hover:text-white"><ArrowLeft className="h-4 w-4" />Back to markets</Link>
    <section className="mb-5 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-7">
      <div className="flex items-center gap-4">{asset?.image ? <img src={asset.image} alt="" className="h-14 w-14 rounded-full bg-white" /> : <div className="grid h-14 w-14 place-items-center rounded-full bg-white/10 text-xl font-semibold">{symbol.slice(0,1)}</div>}<div><h1 className="text-2xl font-semibold">{title}</h1><p className="mt-1 text-sm text-white/40">{symbol} · Cryptocurrency</p></div></div>
      <div className="sm:text-right"><p className="text-2xl font-semibold tabular-nums">{formatMarketPrice(price)}</p><p className={`mt-1 text-sm font-medium ${change >= 0 ? "text-emerald-400" : "text-red-400"}`}>{change >= 0 ? "+" : ""}{change.toFixed(2)}% <span className="font-normal text-white/35">24h</span></p></div>
    </section>

    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-5">
        <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-5"><div><h2 className="font-medium">Price chart</h2><p className="mt-1 text-xs text-white/35">{chartLive ? "Historical market data" : "Market chart"}</p></div><div className="flex gap-1">{periods.map((item,index)=><button key={item.label} onClick={()=>setPeriod(index)} className={`rounded-lg px-3 py-2 text-xs font-medium ${period===index?"bg-white text-black":"text-white/40 hover:bg-white/5 hover:text-white"}`}>{item.label}</button>)}</div></div>
          <div className="h-[320px] p-3 sm:h-[390px]">
            {loading ? <div className="grid h-full place-items-center text-sm text-white/35">Loading price history…</div> : points.length > 1 ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={points} margin={{top:12,right:8,left:0,bottom:0}}><defs><linearGradient id="assetPriceFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={chartUp?"#34d399":"#f87171"} stopOpacity={0.24}/><stop offset="95%" stopColor={chartUp?"#34d399":"#f87171"} stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="rgba(255,255,255,0.07)" vertical={false}/><XAxis dataKey="time" tick={{fill:"rgba(255,255,255,.35)",fontSize:10}} axisLine={false} tickLine={false} minTickGap={32}/><YAxis domain={["auto","auto"]} orientation="right" tick={{fill:"rgba(255,255,255,.35)",fontSize:10}} axisLine={false} tickLine={false} tickFormatter={(value:number)=>formatMarketPrice(value)}/><Tooltip contentStyle={{background:"#111",border:"1px solid rgba(255,255,255,.12)",borderRadius:12,fontSize:12}} formatter={(value:number)=>[formatMarketPrice(value),"Price"]}/><Area type="monotone" dataKey="price" stroke={chartUp?"#34d399":"#f87171"} strokeWidth={2} fill="url(#assetPriceFill)" dot={false} activeDot={{r:4}}/></AreaChart></ResponsiveContainer> : <div className="grid h-full place-items-center text-center"><div><p className="text-sm text-white/45">Chart data is temporarily unavailable</p><p className="mt-1 text-xs text-white/25">Try another time range later.</p></div></div>}
          </div>
          <div className="flex items-center gap-2 border-t border-white/[0.06] px-4 py-3 text-[10px] text-white/30"><span className={`h-1.5 w-1.5 rounded-full ${chartLive ? "bg-emerald-400" : "bg-amber-400"}`} />{chartLive ? "Historical data loaded" : "Chart feed unavailable"} · {isLive ? "Market quote live" : "Indicative market quote"}</div>
        </section>
        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"><h2 className="font-medium">Market information</h2><div className="mt-4 grid gap-4 sm:grid-cols-3">{stats.map((item)=><div key={item.label} className="rounded-xl bg-white/[0.035] p-4"><p className="text-xs text-white/40">{item.label}</p><p className="mt-2 break-words text-sm font-semibold">{item.value}</p></div>)}</div></section>
      </div>

      <aside className="space-y-5">
        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"><p className="text-sm text-white/45">Your {symbol} balance</p><p className="mt-2 text-3xl font-semibold tabular-nums">{formatUsd(balanceValue)}</p><p className="mt-1 text-sm text-white/40">{quantity.toLocaleString("en-US", { maximumFractionDigits: 8 })} {symbol}</p><div className="mt-5 border-t border-white/[0.07] pt-4"><div className="flex justify-between text-xs"><span className="text-white/40">Estimated 24h change</span><span className={change >= 0 ? "text-emerald-400" : "text-red-400"}>{change >= 0 ? "+" : ""}{formatUsd(changeValue)}</span></div></div>
          <div className="mt-5 grid grid-cols-2 gap-2"><Link to="/trade" search={{symbol:`${symbol}/USDT`}} className="flex items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300">Buy / Long <ArrowUpRight className="h-4 w-4"/></Link><Link to="/trade" search={{symbol:`${symbol}/USDT`}} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm font-semibold transition hover:bg-white/5">Sell / Short</Link></div>
        </section>
        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"><div className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-white/35"/><h2 className="text-sm font-medium">About this market</h2></div><p className="mt-3 text-xs leading-6 text-white/40">Prices and market statistics are supplied by a public market data feed and may be delayed. Trading actions open Kyven's simulated trading screen; no real orders are sent to an exchange.</p></section>
      </aside>
    </div>
  </main></KyvenShell>;
}
