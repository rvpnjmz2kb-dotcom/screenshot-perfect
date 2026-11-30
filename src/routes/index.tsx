import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, CheckCircle2, ChevronDown, LineChart, ShieldCheck, TrendingUp, Zap } from "lucide-react";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kyven Markets | Crypto Trading Brokerage" },
      { name: "description", content: "Trade crypto markets with Kyven Markets. Built for focused charting, risk management and disciplined execution." },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const { assets, isLive } = useMarketData();
  const featured = assets.slice(0, 4);
  const btc = assets.find((a) => a.symbol.toLowerCase() === "btc") ?? featured[0];
  const btcChange = btc?.price_change_percentage_24h ?? 0;
  const btcPrice = btc ? formatMarketPrice(btc.current_price) : "$—";

  return (
    <main className="min-h-screen overflow-hidden bg-[#06080c] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_55%_0%,rgba(37,99,235,.18),transparent_45%)]" />
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-lg font-black text-black">K</span><span className="text-xl font-semibold tracking-tight">kyven<span className="text-blue-400">.</span></span></Link>
        <nav className="hidden items-center gap-8 text-sm text-white/55 md:flex"><a href="#markets" className="hover:text-white">Markets</a><a href="#platform" className="hover:text-white">Platform</a><a href="#why-kyven" className="hover:text-white">Why Kyven</a></nav>
        <div className="flex items-center gap-1 sm:gap-3"><Link to="/login" className="rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 hover:text-white">Log in</Link><Link to="/signup" className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 hover:bg-blue-400">Open account</Link></div>
      </header>

      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:pb-28 lg:pt-24">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.07] px-3 py-1.5 text-xs font-medium text-blue-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Markets are live</div>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-[4.8rem]">Trade smarter.<br/><span className="bg-gradient-to-r from-blue-300 via-cyan-200 to-white bg-clip-text text-transparent">Trade with confidence.</span></h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-white/50 sm:text-lg">A modern crypto brokerage built to help you follow the market, plan your trades and manage risk from one focused trading workspace.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row"><Link to="/signup" className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-6 py-3.5 text-sm font-semibold shadow-lg shadow-blue-950/40 hover:bg-blue-400">Open your account <ArrowRight className="h-4 w-4"/></Link><Link to="/markets" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-6 py-3.5 text-sm font-semibold text-white/75 hover:border-white/25 hover:text-white">Explore markets <BarChart3 className="h-4 w-4"/></Link></div>
          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/35"><span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300"/> Risk-focused tools</span><span className="inline-flex items-center gap-2"><Zap className="h-4 w-4 text-blue-300"/> Live market data</span><span className="inline-flex items-center gap-2"><LineChart className="h-4 w-4 text-cyan-300"/> Advanced charts</span></div>
        </div>

        <div className="relative mx-auto w-full max-w-2xl">
          <div className="absolute -inset-10 rounded-[4rem] bg-blue-500/10 blur-3xl"/>
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0c1017] shadow-2xl shadow-black/60">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2"><span className="text-sm font-semibold">BTC / USDT</span><span className="rounded bg-white/[0.06] px-2 py-1 text-[10px] text-white/45">Spot</span><span className="text-[10px] text-emerald-300">● {isLive ? "Live" : "Preview"}</span></div>
              <button className="flex items-center gap-1 rounded-lg border border-white/[0.07] px-2.5 py-1.5 text-[10px] text-white/50">1H <ChevronDown className="h-3 w-3"/></button>
            </div>
            <div className="grid md:grid-cols-[1fr_180px]">
              <div className="border-b border-white/[0.07] p-4 md:border-b-0 md:border-r sm:p-5">
                <div className="flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-wider text-white/30">Bitcoin</p><p className="mt-1 text-2xl font-semibold tabular-nums">{btcPrice}</p></div><p className={`text-xs font-medium ${btcChange >= 0 ? "text-emerald-300" : "text-red-300"}`}>{btcChange >= 0 ? "+" : ""}{btcChange.toFixed(2)}%</p></div>
                <div className="relative mt-6 h-48 overflow-hidden rounded-xl border border-white/[0.05] bg-[#080b10]">
                  <div className="absolute inset-0 opacity-40" style={{backgroundImage:"linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px)",backgroundSize:"25% 25%"}}/>
                  <svg viewBox="0 0 600 220" className="absolute inset-0 h-full w-full" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#60a5fa" stopOpacity=".28"/><stop offset="100%" stopColor="#60a5fa" stopOpacity="0"/></linearGradient></defs><path d="M0 178 L35 165 L70 172 L105 145 L140 153 L175 125 L210 137 L245 105 L280 116 L315 92 L350 105 L385 72 L420 83 L455 56 L490 66 L525 39 L560 52 L600 24 L600 220 L0 220 Z" fill="url(#area)"/><path d="M0 178 L35 165 L70 172 L105 145 L140 153 L175 125 L210 137 L245 105 L280 116 L315 92 L350 105 L385 72 L420 83 L455 56 L490 66 L525 39 L560 52 L600 24" fill="none" stroke="#7dd3fc" strokeWidth="3"/></svg>
                  <div className="absolute bottom-2 left-3 right-3 flex justify-between text-[9px] text-white/20"><span>08:00</span><span>12:00</span><span>16:00</span><span>20:00</span></div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-[10px]"><div><span className="text-white/25">24h High</span><p className="mt-1 text-white/65">{btc ? formatMarketPrice(btc.high_24h) : "—"}</p></div><div><span className="text-white/25">24h Low</span><p className="mt-1 text-white/65">{btc ? formatMarketPrice(btc.low_24h) : "—"}</p></div><div><span className="text-white/25">24h Change</span><p className="mt-1 text-emerald-300">{btcChange >= 0 ? "+" : ""}{btcChange.toFixed(2)}%</p></div></div>
              </div>
              <div className="bg-[#0a0d13] p-4 sm:p-5"><div className="flex rounded-lg bg-white/[0.04] p-0.5 text-[10px]"><span className="flex-1 rounded-md bg-blue-500 px-2 py-2 text-center font-semibold">Buy</span><span className="flex-1 px-2 py-2 text-center text-white/40">Sell</span></div><p className="mt-5 text-[10px] uppercase tracking-wider text-white/25">Order type</p><div className="mt-2 flex items-center justify-between rounded-lg border border-white/[0.07] px-3 py-2.5 text-xs text-white/65">Market <ChevronDown className="h-3 w-3 text-white/30"/></div><p className="mt-4 text-[10px] uppercase tracking-wider text-white/25">Amount</p><div className="mt-2 flex items-center justify-between rounded-lg border border-white/[0.07] px-3 py-2.5 text-xs text-white/35">0.00 <span>USDT</span></div><div className="mt-4 grid grid-cols-2 gap-2"><div className="rounded-lg border border-white/[0.06] p-2.5"><p className="text-[9px] text-white/25">Available</p><p className="mt-1 text-[10px] text-white/55">25,000 USDT</p></div><div className="rounded-lg border border-white/[0.06] p-2.5"><p className="text-[9px] text-white/25">Fee</p><p className="mt-1 text-[10px] text-white/55">—</p></div></div><button className="mt-4 w-full rounded-lg bg-blue-500 py-3 text-xs font-semibold text-white">Preview order</button><p className="mt-3 text-center text-[9px] text-white/20">Demo trading interface</p></div>
            </div>
          </div>
        </div>
      </section>

      <section id="markets" className="relative z-10 border-y border-white/[0.06] bg-white/[0.015]"><div className="mx-auto max-w-7xl px-5 py-14 sm:px-8"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-300">Market board</p><h2 className="mt-2 text-3xl font-semibold tracking-tight">Markets at a glance</h2></div><Link to="/markets" className="text-sm text-blue-300 hover:text-blue-200">View all markets →</Link></div><div className="mt-7 overflow-hidden rounded-2xl border border-white/[0.07]"><div className="hidden grid-cols-4 border-b border-white/[0.06] px-5 py-3 text-[10px] uppercase tracking-wider text-white/25 sm:grid"><span>Asset</span><span>Last price</span><span>24h</span><span className="text-right">Action</span></div>{featured.map((asset)=><div key={asset.id} className="grid grid-cols-[1fr_auto] gap-4 border-b border-white/[0.05] px-4 py-4 last:border-0 sm:grid-cols-4 sm:items-center sm:px-5"><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-white/[0.07] text-xs font-bold">{asset.image?<img src={asset.image} alt="" className="h-full w-full object-cover"/>:asset.symbol.slice(0,1).toUpperCase()}</div><div><p className="text-sm font-medium">{asset.name}</p><p className="text-[10px] text-white/30">{asset.symbol.toUpperCase()}/USDT</p></div></div><p className="text-right text-sm tabular-nums sm:text-left">{formatMarketPrice(asset.current_price)}</p><p className={`text-right text-xs sm:text-left ${asset.price_change_percentage_24h>=0?"text-emerald-300":"text-red-300"}`}>{asset.price_change_percentage_24h>=0?"+":""}{asset.price_change_percentage_24h.toFixed(2)}%</p><Link to="/trade" className="hidden justify-self-end rounded-lg border border-white/[0.08] px-3 py-1.5 text-[10px] text-white/55 hover:bg-white/[0.05] sm:inline-flex">Trade</Link></div>)}</div></div></section>

      <section className="relative z-10 mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-300">Built for traders</p>
            <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">Everything you need to make a move with confidence.</h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/45">Kyven brings market discovery, charting, execution controls, risk management and account tools into one trading-focused workspace.</p>
            <Link to="/signup" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-blue-200">Explore the platform <ArrowRight className="h-4 w-4"/></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><LineChart className="h-5 w-5 text-cyan-300"/><h3 className="mt-4 font-semibold">Advanced market view</h3><p className="mt-2 text-sm leading-6 text-white/40">Follow price action, 24h statistics and market trends without leaving your workspace.</p></div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><ShieldCheck className="h-5 w-5 text-emerald-300"/><h3 className="mt-4 font-semibold">Risk controls</h3><p className="mt-2 text-sm leading-6 text-white/40">Set stop-loss and take-profit levels as part of your trade plan.</p></div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><TrendingUp className="h-5 w-5 text-blue-300"/><h3 className="mt-4 font-semibold">Market discovery</h3><p className="mt-2 text-sm leading-6 text-white/40">Browse crypto markets and quickly move from an idea to the trading screen.</p></div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5"><CheckCircle2 className="h-5 w-5 text-violet-300"/><h3 className="mt-4 font-semibold">Account control</h3><p className="mt-2 text-sm leading-6 text-white/40">Manage your wallet, activity and demo balance from one secure account.</p></div>
          </div>
        </div>
      </section>

      <section className="relative z-10 border-y border-white/[0.06] bg-white/[0.015]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.07] bg-[#0b0f15] p-6"><p className="text-xs font-semibold uppercase tracking-wider text-white/25">01</p><h3 className="mt-5 text-lg font-semibold">Discover</h3><p className="mt-2 text-sm leading-6 text-white/40">Scan live crypto markets and find the assets you want to watch.</p></div>
            <div className="rounded-2xl border border-white/[0.07] bg-[#0b0f15] p-6"><p className="text-xs font-semibold uppercase tracking-wider text-white/25">02</p><h3 className="mt-5 text-lg font-semibold">Plan</h3><p className="mt-2 text-sm leading-6 text-white/40">Use charts and predefined risk levels to build a clear trade setup.</p></div>
            <div className="rounded-2xl border border-white/[0.07] bg-[#0b0f15] p-6"><p className="text-xs font-semibold uppercase tracking-wider text-white/25">03</p><h3 className="mt-5 text-lg font-semibold">Execute</h3><p className="mt-2 text-sm leading-6 text-white/40">Place demo trades, monitor positions and review your activity in one place.</p></div>
          </div>
        </div>
      </section>

      <section id="platform" className="relative z-10 mx-auto max-w-7xl px-5 py-16 sm:px-8"><div className="grid gap-5 md:grid-cols-3"><div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6"><TrendingUp className="h-5 w-5 text-blue-300"/><h3 className="mt-5 font-semibold">Trade with a clear view</h3><p className="mt-2 text-sm leading-6 text-white/40">Charts, market data and order controls come together in one focused trading workspace.</p></div><div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6"><ShieldCheck className="h-5 w-5 text-emerald-300"/><h3 className="mt-5 font-semibold">Build risk into every trade</h3><p className="mt-2 text-sm leading-6 text-white/40">Use stop-loss and take-profit controls to define your plan before you enter a position.</p></div><div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6"><CheckCircle2 className="h-5 w-5 text-cyan-300"/><h3 className="mt-5 font-semibold">One professional workspace</h3><p className="mt-2 text-sm leading-6 text-white/40">Move between markets, trading, wallet and activity without losing your context.</p></div></div></section>

      <section id="why-kyven" className="relative z-10 mx-auto max-w-7xl px-5 pb-20 sm:px-8"><div className="rounded-3xl border border-blue-300/15 bg-gradient-to-br from-blue-500/[0.14] to-white/[0.025] p-7 sm:p-10 md:flex md:items-center md:justify-between md:gap-10"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-300">Kyven Markets</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">Your trading workspace starts here.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-white/45">Create an account and explore the platform with demo trading tools built for disciplined decision-making.</p></div><Link to="/signup" className="mt-7 inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-blue-100 md:mt-0">Open an account <ArrowRight className="h-4 w-4"/></Link></div></section>
      <footer className="relative z-10 border-t border-white/[0.06] px-5 py-7 text-center text-xs text-white/30">© {new Date().getFullYear()} Kyven Markets. Demo trading environment; no real exchange execution.</footer>
    </main>
  );
}
