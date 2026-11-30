import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, BarChart3, ChevronDown, Flame, Search, Star, TrendingUp } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route = createFileRoute("/markets")({ component: Markets });

const assets = [
  { symbol: "BTC", name: "Bitcoin", category: "Crypto", price: "$91,842.20", change: "+2.84%", volume: "$48.2B", cap: "$1.83T", hot: true },
  { symbol: "ETH", name: "Ethereum", category: "Crypto", price: "$3,142.88", change: "+1.92%", volume: "$22.7B", cap: "$378.1B" },
  { symbol: "SOL", name: "Solana", category: "Crypto", price: "$137.46", change: "+5.71%", volume: "$6.84B", cap: "$78.9B", hot: true },
  { symbol: "DOGE", name: "Dogecoin", category: "Memecoins", price: "$0.1684", change: "+8.42%", volume: "$3.21B", cap: "$25.1B", hot: true },
  { symbol: "PEPE", name: "Pepe", category: "Memecoins", price: "$0.00000942", change: "+12.18%", volume: "$1.48B", cap: "$3.97B", hot: true },
  { symbol: "XRP", name: "XRP", category: "Crypto", price: "$2.18", change: "-1.24%", volume: "$4.92B", cap: "$125.6B" },
  { symbol: "BNB", name: "BNB", category: "Crypto", price: "$1,021.40", change: "+0.84%", volume: "$1.34B", cap: "$141.8B" },
  { symbol: "AVAX", name: "Avalanche", category: "Crypto", price: "$29.84", change: "+3.17%", volume: "$612M", cap: "$12.2B" },
];

const tabs = ["All", "Crypto", "Perpetuals", "Forex", "Commodities", "Memecoins"];

function Markets() {
  return (
    <KyvenShell>
      <div className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-white/35">Discover</p>
            <h1 className="text-3xl font-semibold tracking-tight">Markets</h1>
            <p className="mt-1 text-sm text-white/40">Track crypto, perpetuals, forex and commodities in one place.</p>
          </div>
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/25" />
            <input className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pl-10 pr-4 text-sm outline-none placeholder:text-white/25 focus:border-white/20" placeholder="Search assets, pairs..." />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-white/40">Total crypto market cap</span><BarChart3 className="h-4 w-4 text-white/25" /></div>
            <p className="mt-3 text-2xl font-semibold">$3.42T</p>
            <p className="mt-1 text-xs text-emerald-400">+2.16% today</p>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-white/40">24h trading volume</span><TrendingUp className="h-4 w-4 text-white/25" /></div>
            <p className="mt-3 text-2xl font-semibold">$142.8B</p>
            <p className="mt-1 text-xs text-emerald-400">+14.8% vs yesterday</p>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-white/40">Market sentiment</span><Flame className="h-4 w-4 text-orange-400" /></div>
            <p className="mt-3 text-2xl font-semibold">Bullish</p>
            <p className="mt-1 text-xs text-white/35">72 / 100 fear & greed</p>
          </div>
        </div>

        <div className="mt-7 flex items-center gap-2 overflow-x-auto border-b border-white/[0.07] pb-3">
          {tabs.map((tab, i) => (
            <button key={tab} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${i === 0 ? "bg-white text-black font-medium" : "text-white/40 hover:bg-white/[0.05] hover:text-white"}`}>{tab}</button>
          ))}
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]">
          <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] gap-4 border-b border-white/[0.07] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/25 md:grid">
            <span>Asset</span><span>Price</span><span>24h</span><span>Volume</span><span>Market cap</span><span />
          </div>
          <div className="divide-y divide-white/[0.06]">
            {assets.map((asset) => {
              const positive = !asset.change.startsWith("-");
              return (
                <Link key={asset.symbol} to="/trade" className="grid grid-cols-2 gap-3 px-4 py-4 transition hover:bg-white/[0.025] md:grid-cols-[2fr_1fr_1fr_1fr_1fr_80px] md:items-center md:gap-4 md:px-5">
                  <div className="flex items-center gap-3">
                    <button onClick={(e) => e.preventDefault()} className="text-white/20 hover:text-yellow-400"><Star className="h-4 w-4" /></button>
                    <div className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.07] text-[11px] font-bold">{asset.symbol.slice(0, 1)}</div>
                    <div><div className="flex items-center gap-2"><span className="text-sm font-medium">{asset.symbol}</span>{asset.hot && <span className="rounded bg-orange-400/10 px-1.5 py-0.5 text-[9px] font-medium text-orange-300">HOT</span>}</div><p className="text-xs text-white/30">{asset.name}</p></div>
                  </div>
                  <div className="text-right md:text-left"><p className="text-sm font-medium">{asset.price}</p><p className="text-[10px] text-white/25 md:hidden">{asset.category}</p></div>
                  <div className={`text-right text-sm font-medium md:text-left ${positive ? "text-emerald-400" : "text-red-400"}`}>{positive ? <ArrowUp className="mr-1 inline h-3 w-3" /> : <ArrowDown className="mr-1 inline h-3 w-3" />}{asset.change}</div>
                  <div className="hidden text-sm text-white/55 md:block">{asset.volume}</div>
                  <div className="hidden text-sm text-white/55 md:block">{asset.cap}</div>
                  <div className="hidden md:block"><span className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs text-white/55">Trade</span></div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div className="flex items-center justify-between"><div><h2 className="font-medium">Top gainers</h2><p className="mt-1 text-xs text-white/35">Strongest moves in the last 24h</p></div><ArrowUp className="h-4 w-4 text-emerald-400" /></div>
            <div className="mt-4 space-y-1">{assets.filter(a => !a.change.startsWith("-")).slice(0,4).map(a => <div key={a.symbol} className="flex items-center justify-between rounded-xl p-3 hover:bg-white/[0.03]"><span className="text-sm">{a.symbol}/USDT</span><span className="text-sm font-medium text-emerald-400">{a.change}</span></div>)}</div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
            <div className="flex items-center justify-between"><div><h2 className="font-medium">Market filters</h2><p className="mt-1 text-xs text-white/35">Sort and narrow down opportunities</p></div><ChevronDown className="h-4 w-4 text-white/30" /></div>
            <div className="mt-4 flex flex-wrap gap-2">{["High volume","Biggest movers","New listings","Whale activity","Low fees"].map(x => <button key={x} className="rounded-lg border border-white/[0.08] px-3 py-2 text-xs text-white/50 hover:border-white/15 hover:text-white">{x}</button>)}</div>
          </div>
        </div>
      </div>
    </KyvenShell>
  );
}
