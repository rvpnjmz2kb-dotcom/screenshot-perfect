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
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#92969e]">Portfolio</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-.05em] sm:text-5xl">See your whole portfolio at a glance.</h2>
            <p className="mt-5 max-w-[460px] text-sm leading-6 text-[#737780]">Track your balance, crypto holdings and performance in a clean portfolio view designed to keep your trading account easy to understand.</p>
            <Link to="/portfolio" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#111318] px-6 py-3.5 text-sm font-semibold text-white">View portfolio <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="relative">
            <div className="absolute -inset-8 rounded-[40px] bg-blue-100/70 blur-3xl" />
            <div className="relative overflow-hidden rounded-[30px] border border-[#dfe5f2] bg-white shadow-[0_35px_100px_rgba(20,30,50,.16)]">
              <div className="flex items-center justify-between border-b border-black/[.06] px-6 py-4"><div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f4f5f7]"><Wallet className="h-4 w-4" /></span><span className="text-sm font-semibold">Portfolio</span></div><div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-500" /><span className="text-[10px] font-medium text-[#858a93]">Live</span><span className="ml-2 rounded-full bg-[#f4f5f7] px-2.5 py-1 text-[10px] font-semibold text-[#666b74]">•••</span></div></div>
              <div className="px-6 pb-5 pt-6"><div className="flex items-end justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#9a9ea7]">Total balance</p><p className="mt-1 text-[30px] font-semibold tracking-[-.045em]">$24,862.40</p><p className="mt-1 text-xs font-medium text-emerald-600">+$1,931.40 <span className="text-[#a0a4ac]">today</span></p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600">+8.42%</span></div><div className="mt-6 grid grid-cols-4 gap-2">{[["↓","Deposit"],["↑","Withdraw"],["↗","Trade"],["⇄","Convert"]].map(([icon,label]) => <div key={label} className="flex flex-col items-center gap-2 rounded-2xl bg-[#f7f8fa] py-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-white text-xs font-bold shadow-sm">{icon}</span><span className="text-[9px] font-semibold text-[#676c75]">{label}</span></div>)}</div></div>
              <div className="mx-6 mt-5 flex items-center gap-1 rounded-2xl bg-[#f5f6f8] p-1"><span className="flex-1 rounded-xl bg-white px-3 py-2 text-center text-[10px] font-semibold shadow-sm">Top assets</span><span className="flex-1 px-3 py-2 text-center text-[10px] font-medium text-[#9a9ea7]">Overview</span><span className="flex-1 px-3 py-2 text-center text-[10px] font-medium text-[#9a9ea7]">Categories</span></div>
              <div className="px-6 pb-6 pt-5"><div className="flex items-center justify-between"><p className="text-xs font-semibold">Top assets</p><span className="text-[10px] font-semibold text-[#2563eb]">View all assets →</span></div><div className="mt-3 divide-y divide-black/[.06]">{[["BTC","Bitcoin","48.7%","$12,420"],["ETH","Ethereum","31.5%","$7,830"],["USDT","Tether","18.6%","$4,612"]].map(([symbol,name,pct,value]) => <div key={symbol} className="flex items-center justify-between py-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#eef2ff] text-[10px] font-bold text-[#3159e8]">{symbol}</span><div><p className="text-xs font-semibold">{name}</p><p className="mt-0.5 text-[9px] text-[#9b9fa8]">{symbol} · {pct}</p></div></div><div className="text-right"><p className="text-xs font-semibold">{value}</p><p className="mt-0.5 text-[9px] text-[#9b9fa8]">Available</p></div></div>)}</div></div>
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

      <section className="mx-auto max-w-[1100px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr]">
          <div className="relative overflow-hidden rounded-[28px] border border-black/[.08] bg-white p-5 shadow-[0_30px_80px_rgba(20,30,50,.12)] sm:p-7">
            <div className="flex items-center justify-between"><div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#969aa3]">Market chart</p><p className="mt-1 text-xl font-semibold">BTC / USDT</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600">{markets[0] ? (markets[0].price_change_percentage_24h >= 0 ? "+" : "") + markets[0].price_change_percentage_24h.toFixed(2) + "%" : "—"}</span></div>
            <div className="mt-6 h-[300px] rounded-[22px] bg-[#eef3fb] p-4"><svg viewBox="0 0 800 280" className="h-full w-full" preserveAspectRatio="none"><defs><linearGradient id="marketArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity=".18"/><stop offset="100%" stopColor="#2563eb" stopOpacity="0"/></linearGradient></defs><path d="M0 220 L50 205 L100 214 L150 180 L200 192 L250 150 L300 164 L350 126 L400 140 L450 104 L500 119 L550 82 L600 96 L650 58 L700 72 L750 40 L800 24 L800 280 L0 280 Z" fill="url(#marketArea)"/><path d="M0 220 L50 205 L100 214 L150 180 L200 192 L250 150 L300 164 L350 126 L400 140 L450 104 L500 119 L550 82 L600 96 L650 58 L700 72 L750 40 L800 24" fill="none" stroke="#2563eb" strokeWidth="3"/></svg></div>
            <div className="mt-5 grid grid-cols-3 gap-4 text-xs"><div><span className="text-[#9b9ea6]">24h High</span><p className="mt-1 font-medium">{markets[0] ? formatMarketPrice(markets[0].high_24h) : "—"}</p></div><div><span className="text-[#9b9ea6]">24h Low</span><p className="mt-1 font-medium">{markets[0] ? formatMarketPrice(markets[0].low_24h) : "—"}</p></div><div><span className="text-[#9b9ea6]">Market</span><p className="mt-1 font-medium">Crypto</p></div></div>
          </div>
          <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#92969e]">Live market intelligence</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.05em] sm:text-5xl">See the market before you trade it.</h2><p className="mt-5 max-w-[460px] text-sm leading-6 text-[#737780]">Follow live crypto prices, market movement and trends from a clean trading view built to help you make better decisions.</p><Link to="/markets" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#111318] px-6 py-3.5 text-sm font-semibold text-white">Explore markets <ArrowRight className="h-4 w-4"/></Link></div>
        </div>
      </section>

      <section className="bg-[#111318] text-white">
        <div className="mx-auto max-w-[1100px] px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-white/40">AI trading</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-[-.05em] sm:text-5xl">Trade with intelligence built into your workflow.</h2>
              <p className="mt-5 max-w-[480px] text-sm leading-6 text-white/55">Let Kyven AI analyze market conditions, identify potential setups and help you plan entries, stop-losses and take-profit levels before you trade.</p>
              <Link to="/trade" className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#111318]">Explore AI trading <ArrowRight className="h-4 w-4"/></Link>
            </div>
            <div className="relative">
              <div className="absolute -inset-8 rounded-[40px] bg-blue-500/15 blur-3xl"/>
              <div className="relative rounded-[28px] border border-white/10 bg-[#191c24] p-5 shadow-2xl sm:p-7">
                <div className="flex items-center justify-between border-b border-white/10 pb-5"><div><p className="text-[10px] uppercase tracking-[.16em] text-white/35">Kyven AI</p><p className="mt-1 text-lg font-semibold">BTC / USDT analysis</p></div><span className="rounded-full bg-emerald-400/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-400">Bullish setup</span></div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-white/[.05] p-4"><p className="text-[10px] text-white/35">Market sentiment</p><p className="mt-2 text-2xl font-semibold">72<span className="text-sm text-white/35">/100</span></p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[72%] rounded-full bg-emerald-400"/></div></div>
                  <div className="rounded-2xl bg-white/[.05] p-4"><p className="text-[10px] text-white/35">AI confidence</p><p className="mt-2 text-2xl font-semibold">84%</p><p className="mt-2 text-[10px] text-emerald-400">Strong momentum</p></div>
                </div>
                <div className="mt-3 rounded-2xl bg-white/[.05] p-4">
                  <div className="flex items-center justify-between"><p className="text-xs font-semibold">Suggested trade plan</p><span className="text-[10px] text-white/35">AI generated</span></div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-white/[.05] p-3"><p className="text-[9px] text-white/35">Entry</p><p className="mt-1 text-xs font-semibold">$92,480</p></div>
                    <div className="rounded-xl bg-white/[.05] p-3"><p className="text-[9px] text-white/35">Stop loss</p><p className="mt-1 text-xs font-semibold">$90,900</p></div>
                    <div className="rounded-xl bg-white/[.05] p-3"><p className="text-[9px] text-white/35">Take profit</p><p className="mt-1 text-xs font-semibold">$96,200</p></div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[10px]"><span className="text-white/35">Risk / reward</span><span className="font-semibold text-emerald-400">1 : 2.35</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-black/[.06] bg-white">
        <div className="mx-auto max-w-[1100px] px-5 py-20 sm:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#92969e]">Markets at a glance</p><h2 className="mt-4 text-4xl font-semibold tracking-[-.05em] sm:text-5xl">Know what’s moving.</h2><p className="mt-4 max-w-[520px] text-sm leading-6 text-[#737780]">Keep the assets you care about within reach with live prices and simple market signals.</p></div>
            <Link to="/markets" className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563eb]">View all markets <ArrowRight className="h-4 w-4"/></Link>
          </div>
          <div className="mt-10 overflow-hidden rounded-[26px] border border-[#e3e7ef] bg-[#f8f9fb]">
            <div className="grid grid-cols-[1.5fr_1fr_1fr] border-b border-black/[.06] px-5 py-3 text-[10px] font-semibold uppercase tracking-[.12em] text-[#969aa3] sm:grid-cols-[1.5fr_1fr_1fr_1fr]"><span>Asset</span><span>Price</span><span>24h</span><span className="hidden sm:block">Market</span></div>
            {markets.map((market) => <div key={market.id} className="grid grid-cols-[1.5fr_1fr_1fr] items-center border-b border-black/[.05] px-5 py-4 last:border-0 sm:grid-cols-[1.5fr_1fr_1fr_1fr]"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[10px] font-bold shadow-sm">{market.symbol.slice(0,4).toUpperCase()}</span><div><p className="text-xs font-semibold">{market.name}</p><p className="text-[9px] text-[#9b9fa8]">{market.symbol.toUpperCase()}</p></div></div><span className="text-xs font-semibold">{formatMarketPrice(market.current_price)}</span><span className={`text-xs font-semibold ${market.price_change_percentage_24h >= 0 ? "text-emerald-600" : "text-rose-500"}`}>{market.price_change_percentage_24h >= 0 ? "+" : ""}{market.price_change_percentage_24h.toFixed(2)}%</span><span className="hidden text-xs text-[#858992] sm:block">Crypto</span></div>)}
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
