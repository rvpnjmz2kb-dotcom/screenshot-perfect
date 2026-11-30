import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, ChevronDown, Copy, LineChart, ShieldCheck, Wallet, Zap } from "lucide-react";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kyven Markets | Trade With Ease" },
      { name: "description", content: "A modern crypto trading platform for discovering markets, managing risk and practicing trades." },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const { assets } = useMarketData();
  const markets = assets.slice(0, 6);

  return (
    <main className="min-h-screen bg-[#f7f8fa] text-[#111318]">
      <header className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="text-[22px] font-bold tracking-[-.04em]">kyven<span className="text-[#2563eb]">.</span></Link>
        <nav className="hidden items-center gap-9 text-[14px] font-medium text-[#737780] md:flex">
          <a href="#explore">Explore</a><a href="#company">Company</a><a href="#trade">Trade</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className="rounded-full px-4 py-2.5 text-[14px] font-medium text-[#555a64]">Log in</Link>
          <Link to="/signup" className="rounded-full bg-[#111318] px-5 py-2.5 text-[14px] font-semibold text-white">Get started</Link>
        </div>
      </header>

      <section className="mx-auto max-w-[1240px] px-5 pb-12 pt-14 text-center sm:px-8 sm:pt-20 lg:pt-28">
        <p className="text-[12px] font-semibold uppercase tracking-[.2em] text-[#8a8e97]">Trading Platform</p>
        <h1 className="mx-auto mt-5 max-w-[760px] text-[52px] font-semibold leading-[.98] tracking-[-.065em] sm:text-[72px] lg:text-[88px]">Upgrade the way<br className="hidden sm:block"/> you trade.</h1>
        <p className="mx-auto mt-7 max-w-[600px] text-[16px] leading-7 text-[#737780] sm:text-[18px]">Kyven Markets brings live crypto markets, AI-powered trading tools and a focused brokerage experience together in one simple platform.</p>
        <Link to="/signup" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#111318] px-7 py-3.5 text-[14px] font-semibold text-white">Get started <ArrowRight className="h-4 w-4"/></Link>

        <div className="relative mx-auto mt-16 max-w-[1080px]">
          <div className="absolute inset-x-16 -bottom-8 h-32 rounded-full bg-blue-200/50 blur-3xl"/>
          <div className="relative overflow-hidden rounded-[24px] border border-black/[.08] bg-white text-left shadow-[0_30px_80px_rgba(20,30,50,.12)]">
            <div className="flex items-center justify-between border-b border-black/[.06] px-5 py-4">
              <div className="flex items-center gap-3"><span className="font-semibold">BTC / USDT</span><span className="rounded-md bg-[#f1f2f4] px-2 py-1 text-[10px] text-[#777b84]">Spot</span></div>
              <div className="flex gap-2"><span className="rounded-lg bg-[#f4f5f7] px-3 py-2 text-[10px] text-[#777b84]">1H <ChevronDown className="ml-1 inline h-3 w-3"/></span><span className="rounded-lg bg-[#111318] px-3 py-2 text-[10px] font-semibold text-white">Trade</span></div>
            </div>
            <div className="grid lg:grid-cols-[1.5fr_.8fr]">
              <div className="p-5 sm:p-7">
                <div className="flex items-end justify-between"><div><p className="text-xs text-[#969aa3]">Bitcoin</p><p className="mt-1 text-3xl font-semibold tracking-tight">{markets[0] ? formatMarketPrice(markets[0].current_price) : "$—"}</p></div><p className={markets[0]?.price_change_percentage_24h >= 0 ? "text-sm text-emerald-600" : "text-sm text-red-500"}>{markets[0] ? (markets[0].price_change_percentage_24h >= 0 ? "+" : "") + markets[0].price_change_percentage_24h.toFixed(2) + "%" : "—"}</p></div>
                <div className="mt-7 h-[250px] rounded-2xl bg-[#f8f9fb] p-3">
                  <svg viewBox="0 0 800 280" className="h-full w-full" preserveAspectRatio="none"><defs><linearGradient id="kyvenArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity=".16"/><stop offset="100%" stopColor="#2563eb" stopOpacity="0"/></linearGradient></defs><path d="M0 220 L50 205 L100 214 L150 180 L200 192 L250 150 L300 164 L350 126 L400 140 L450 104 L500 119 L550 82 L600 96 L650 58 L700 72 L750 40 L800 24 L800 280 L0 280 Z" fill="url(#kyvenArea)"/><path d="M0 220 L50 205 L100 214 L150 180 L200 192 L250 150 L300 164 L350 126 L400 140 L450 104 L500 119 L550 82 L600 96 L650 58 L700 72 L750 40 L800 24" fill="none" stroke="#2563eb" strokeWidth="3"/></svg>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-4 text-xs"><div><span className="text-[#9b9ea6]">24h High</span><p className="mt-1 font-medium">{markets[0] ? formatMarketPrice(markets[0].high_24h) : "—"}</p></div><div><span className="text-[#9b9ea6]">24h Low</span><p className="mt-1 font-medium">{markets[0] ? formatMarketPrice(markets[0].low_24h) : "—"}</p></div><div><span className="text-[#9b9ea6]">Market</span><p className="mt-1 font-medium">Crypto</p></div></div>
              </div>
              <div className="border-t border-black/[.06] bg-[#fbfbfc] p-5 sm:p-7 lg:border-l lg:border-t-0">
                <div className="flex rounded-xl bg-[#f0f1f3] p-1 text-xs"><span className="flex-1 rounded-lg bg-white py-2.5 text-center font-semibold shadow-sm">Buy</span><span className="flex-1 py-2.5 text-center text-[#999da5]">Sell</span></div>
                <label className="mt-6 block text-xs text-[#999da5]">Order type</label><div className="mt-2 flex justify-between rounded-xl border border-black/[.07] bg-white px-3 py-3 text-xs">Market <ChevronDown className="h-3 w-3 text-[#aaa]"/></div>
                <label className="mt-5 block text-xs text-[#999da5]">Amount</label><div className="mt-2 flex justify-between rounded-xl border border-black/[.07] bg-white px-3 py-3 text-xs text-[#999da5]">0.00 <span>USDT</span></div>
                <button className="mt-5 w-full rounded-xl bg-[#111318] py-3.5 text-xs font-semibold text-white">Preview order</button>
                <p className="mt-3 text-center text-[10px] text-[#a3a6ad]">Demo trading interface</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="explore" className="mx-auto max-w-[1100px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="max-w-[600px]"><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#92969e]">Everything you need</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.045em] sm:text-5xl">All the tools you need to trade.</h2></div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-black/[.07] bg-black/[.07] sm:grid-cols-2 lg:grid-cols-3">
          {[
            [Wallet,"Wallet & assets","Manage your crypto balances and move between supported assets."],
            [Zap,"Real-time trading","Experience the thrill of real-time trading with seamless execution and tight spreads."],
            [LineChart,"Live markets","Track prices and market changes from one unified view."],
            [Zap,"AI trading","Use AI-powered trading tools to analyze markets and help shape your next trade."],
            [BarChart3,"Market discovery","Search, compare and explore crypto markets quickly."],
            [ShieldCheck,"Smart brokerage","Keep markets, trades, wallet and activity connected in one account."],
          ].map(([Icon,title,body]) => <div key={String(title)} className="bg-white p-7 sm:p-8"><Icon className="h-5 w-5 text-[#111318]"/><h3 className="mt-7 text-[17px] font-semibold">{String(title)}</h3><p className="mt-2 text-sm leading-6 text-[#7c8088]">{String(body)}</p></div>)}
        </div>
      </section>

<section className="mx-auto max-w-[1100px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#92969e]">Portfolio</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.05em] sm:text-5xl">See your whole portfolio at a glance.</h2><p className="mt-5 max-w-[460px] text-sm leading-6 text-[#737780]">Track your balance, crypto holdings and performance in a clean portfolio view designed to keep your trading account easy to understand.</p><Link to="/portfolio" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#111318] px-6 py-3.5 text-sm font-semibold text-white">View portfolio <ArrowRight className="h-4 w-4"/></Link></div>
          <div className="relative">
            <div className="absolute -inset-5 rounded-[36px] bg-blue-100/60 blur-2xl"/>
            <div className="relative overflow-hidden rounded-[26px] border border-black/[.08] bg-white shadow-[0_30px_80px_rgba(20,30,50,.14)]">
              <div className="flex items-center justify-between border-b border-black/[.06] px-6 py-5"><div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#969aa3]">Portfolio</p><p className="mt-1 text-2xl font-semibold tracking-tight">$24,862.40</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600">+8.42%</span></div>
              <div className="px-6 pt-5"><div className="flex items-end justify-between"><p className="text-xs text-[#969da7]">Portfolio value</p><p className="text-[10px] text-[#a0a4ac]">30D</p></div><div className="mt-3 h-36 rounded-2xl bg-[#f7f8fb] p-3"><svg viewBox="0 0 600 150" className="h-full w-full" preserveAspectRatio="none"><defs><linearGradient id="portfolioArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity=".18"/><stop offset="100%" stopColor="#2563eb" stopOpacity="0"/></linearGradient></defs><path d="M0 125 C55 118 70 105 110 111 C150 118 168 82 205 91 C250 101 270 58 310 70 C350 82 365 42 405 52 C445 63 468 26 505 39 C540 51 558 19 600 12 L600 150 L0 150 Z" fill="url(#portfolioArea)"/><path d="M0 125 C55 118 70 105 110 111 C150 118 168 82 205 91 C250 101 270 58 310 70 C350 82 365 42 405 52 C445 63 468 26 505 39 C540 51 558 19 600 12" fill="none" stroke="#2563eb" strokeWidth="3"/></svg></div></div>
              <div className="grid grid-cols-3 gap-3 px-6 py-5"><div className="rounded-2xl bg-[#f7f8fa] p-3"><p className="text-[10px] text-[#999da5]">BTC</p><p className="mt-1 text-sm font-semibold">$12,420</p></div><div className="rounded-2xl bg-[#f7f8fa] p-3"><p className="text-[10px] text-[#999da5]">ETH</p><p className="mt-1 text-sm font-semibold">$7,830</p></div><div className="rounded-2xl bg-[#f7f8fa] p-3"><p className="text-[10px] text-[#999da5]">USDT</p><p className="mt-1 text-sm font-semibold">$4,612</p></div></div>
            </div>
          </div>
        </div>
      </section>

      <section id="company" className="border-y border-black/[.06] bg-white">
        <div className="mx-auto max-w-[1100px] px-5 py-20 sm:px-8 lg:py-28">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#92969e]">Why choose Kyven?</p>
          <h2 className="mt-4 max-w-[700px] text-4xl font-semibold tracking-[-.045em] sm:text-5xl">Everything you need to trade, in one place.</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            <div><h3 className="font-semibold">Unified asset management</h3><p className="mt-3 text-sm leading-6 text-[#7c8088]">Manage your wallet, balances and trading activity from a single account.</p></div>
            <div><h3 className="font-semibold">Crypto market access</h3><p className="mt-3 text-sm leading-6 text-[#7c8088]">Discover crypto markets and move from research to your trading screen.</p></div>
            <div><h3 className="font-semibold">Risk-first trading</h3><p className="mt-3 text-sm leading-6 text-[#7c8088]">Build stop-loss and take-profit levels into your trading plan.</p></div>
          </div>
        </div>
      </section>

      <section id="trade" className="bg-[#eef1f7]">
        <div className="mx-auto max-w-[1100px] px-5 py-20 sm:px-8 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#6f7683]">Live markets</p><h2 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-5xl">Markets at a glance.</h2><p className="mt-4 max-w-[520px] text-sm leading-6 text-[#737a87]">Keep an eye on the assets moving now, then jump straight into a trade.</p></div>
            <Link to="/markets" className="rounded-full bg-white px-5 py-3 text-sm font-semibold shadow-sm ring-1 ring-black/[.06]">View all markets <ArrowRight className="ml-1 inline h-4 w-4"/></Link>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {markets.map((a,i)=><div key={a.id} className="group rounded-[24px] border border-black/[.06] bg-white p-5 shadow-[0_10px_30px_rgba(20,30,50,.05)] transition-transform hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef2ff] text-xs font-bold text-[#3159c9]">{a.symbol.slice(0,3).toUpperCase()}</div><div><p className="text-sm font-semibold">{a.name}</p><p className="mt-0.5 text-[10px] uppercase tracking-wide text-[#999da5]">{a.symbol}/USDT</p></div></div>
                <p className={a.price_change_percentage_24h >= 0 ? "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600" : "rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-500"}>{a.price_change_percentage_24h >= 0 ? "+" : ""}{a.price_change_percentage_24h.toFixed(2)}%</p>
              </div>
              <div className="mt-5 flex items-end justify-between"><div><p className="text-xl font-semibold tracking-tight">{formatMarketPrice(a.current_price)}</p><p className="mt-1 text-[10px] text-[#9da1aa]">24h market price</p></div>
                <svg viewBox="0 0 110 38" className="h-10 w-28"><path d={i%2===0 ? "M2 31 L18 27 L30 29 L45 20 L58 24 L72 13 L87 17 L108 5" : "M2 8 L18 12 L31 9 L45 19 L58 14 L72 25 L88 21 L108 32"} fill="none" stroke={a.price_change_percentage_24h >= 0 ? "#39a36f" : "#e45b64"} strokeWidth="2.5" strokeLinecap="round"/></svg>
              </div>
              <Link to="/trade" className="mt-5 flex w-full items-center justify-center rounded-xl bg-[#f1f2f4] py-3 text-xs font-semibold transition-colors group-hover:bg-[#111318] group-hover:text-white">Trade {a.symbol.toUpperCase()} <ArrowRight className="ml-1.5 h-3.5 w-3.5"/></Link>
            </div>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 pb-20 sm:px-8 lg:pb-28">
        <div className="rounded-[28px] bg-[#111318] px-7 py-14 text-center text-white sm:px-12"><p className="text-xs font-semibold uppercase tracking-[.18em] text-white/40">Kyven Markets</p><h2 className="mx-auto mt-4 max-w-[650px] text-4xl font-semibold tracking-[-.045em] sm:text-5xl">Start building your trading routine.</h2><p className="mx-auto mt-5 max-w-[540px] text-sm leading-6 text-white/50">Create your account and explore the Kyven trading platform with demo tools designed for focused decision-making.</p><Link to="/signup" className="mt-8 inline-flex rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#111318]">Get started</Link></div>
      </section>

      <footer className="border-t border-black/[.06] bg-white"><div className="mx-auto grid max-w-[1100px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-4"><div><p className="text-xl font-bold">kyven<span className="text-[#2563eb]">.</span></p><p className="mt-3 max-w-[220px] text-xs leading-5 text-[#8b8f97]">A modern crypto trading platform for market discovery and demo trading.</p></div><div><p className="text-xs font-semibold">Explore</p><div className="mt-4 space-y-2 text-xs text-[#858992]"><Link className="block" to="/markets">Markets</Link><Link className="block" to="/discover">Discover</Link></div></div><div><p className="text-xs font-semibold">Company</p><div className="mt-4 space-y-2 text-xs text-[#858992]"><Link className="block" to="/settings">Settings</Link><Link className="block" to="/activity">Activity</Link></div></div><div><p className="text-xs font-semibold">Trade</p><div className="mt-4 space-y-2 text-xs text-[#858992]"><Link className="block" to="/trade">Crypto</Link><Link className="block" to="/portfolio">Wallet</Link></div></div></div><div className="border-t border-black/[.06] px-5 py-5 text-center text-[10px] text-[#9a9da4]">© {new Date().getFullYear()} Kyven Markets. Demo trading environment; no real exchange execution.</div></footer>
    </main>
  );
}
