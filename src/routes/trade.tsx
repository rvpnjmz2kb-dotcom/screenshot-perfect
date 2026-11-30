import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, BarChart3, ChevronDown, Clock3, Maximize2, Settings2 } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";

export const Route = createFileRoute("/trade")({ component: Trade });

const candles = [38,42,39,47,45,53,49,57,54,61,58,66,63,70,67,74,72,79,76,83,81,88,85,91];
const book = [["91,842.90","0.42"],["91,840.50","0.18"],["91,838.20","1.07"],["91,835.80","0.31"],["91,832.40","0.76"],["91,829.10","0.22"]];

function Trade() {
  return <KyvenShell><div className="mx-auto max-w-[1600px] p-3 sm:p-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.08] font-bold">₿</div><div><div className="flex items-center gap-2"><h1 className="text-lg font-semibold">BTC/USDT</h1><span className="rounded bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-400">PERP</span></div><p className="text-xs text-white/35">Bitcoin Perpetual · Demo</p></div></div>
      <div className="flex items-center gap-5"><div><p className="text-xs text-white/35">Mark price</p><p className="font-medium">$91,842.20</p></div><div><p className="text-xs text-white/35">24h change</p><p className="text-sm text-emerald-400">+2.84%</p></div></div>
    </div>

    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3"><div className="flex gap-1">{["1m","5m","15m","1H","4H","1D"].map((x,i)=><button key={x} className={`rounded px-2.5 py-1 text-xs ${i===3?"bg-white/[0.1] text-white":"text-white/35 hover:text-white"}`}>{x}</button>)}</div><div className="flex gap-2 text-white/35"><BarChart3 className="h-4 w-4"/><Maximize2 className="h-4 w-4"/></div></div>
          <div className="relative h-[390px] overflow-hidden p-4"><div className="absolute inset-0 opacity-20" style={{backgroundImage:"linear-gradient(to right,rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.08) 1px,transparent 1px)",backgroundSize:"64px 48px"}}/><div className="absolute inset-x-8 bottom-10 top-8 flex items-end gap-1">{candles.map((h,i)=><div key={i} className="relative flex-1" style={{height:`${h}%`}}><div className={`absolute inset-x-1 top-1/2 h-[2px] ${i%3===0?"bg-red-400/60":"bg-emerald-400/60"}`}/><div className={`absolute inset-x-0 top-[15%] bottom-[15%] rounded-sm ${i%3===0?"bg-red-400/55":"bg-emerald-400/55"}`}/></div>)}</div><div className="absolute right-3 top-[28%] rounded bg-white px-2 py-1 text-[10px] font-semibold text-black">$91,842</div><div className="absolute bottom-3 left-8 right-8 flex justify-between text-[9px] text-white/20"><span>09:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span></div></div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]"><div className="border-b border-white/[0.07] px-4 py-3 text-sm font-medium">Positions & Orders</div><div className="grid min-h-[150px] place-items-center p-6 text-center"><Clock3 className="mb-2 h-5 w-5 text-white/20"/><p className="text-sm text-white/45">No open positions</p><p className="mt-1 text-xs text-white/25">Your demo positions will appear here.</p></div></div>
      </div>

      <aside className="space-y-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025]"><div className="flex items-center justify-between border-b border-white/[0.07] p-4"><span className="text-sm font-medium">Order book</span><Settings2 className="h-4 w-4 text-white/30"/></div><div className="grid grid-cols-2 px-4 py-2 text-[10px] text-white/25"><span>Price (USDT)</span><span className="text-right">Size (BTC)</span></div><div className="space-y-1 px-4 pb-2">{book.map(([p,s])=><div key={p} className="grid grid-cols-2 text-xs"><span className="text-red-400/80">{p}</span><span className="text-right text-white/45">{s}</span></div>)}</div><div className="border-y border-white/[0.06] px-4 py-2 text-sm font-medium">$91,842.20</div><div className="space-y-1 p-4 pt-2">{book.slice(0,5).reverse().map(([p,s])=><div key={p+"b"} className="grid grid-cols-2 text-xs"><span className="text-emerald-400/80">{p}</span><span className="text-right text-white/45">{s}</span></div>)}</div></div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"><div className="mb-3 flex rounded-lg bg-white/[0.04] p-1"><button className="flex-1 rounded-md bg-emerald-400/15 py-2 text-xs font-semibold text-emerald-400">Buy</button><button className="flex-1 rounded-md py-2 text-xs font-semibold text-white/35">Sell</button></div><div className="mb-3 flex items-center justify-between"><span className="text-xs text-white/35">Order type</span><button className="flex items-center gap-1 text-xs">Market <ChevronDown className="h-3 w-3"/></button></div><div className="space-y-3"><label className="block"><span className="mb-1.5 block text-xs text-white/35">Size</span><div className="flex h-10 items-center rounded-lg border border-white/[0.08] bg-black/20 px-3"><input className="w-full bg-transparent text-sm outline-none" placeholder="0.00 BTC"/><span className="text-xs text-white/25">BTC</span></div></label><label className="block"><span className="mb-1.5 block text-xs text-white/35">Leverage</span><div className="grid grid-cols-5 gap-1">{["1x","2x","5x","10x","20x"].map((x,i)=><button key={x} className={`rounded-md border py-2 text-[10px] ${i===2?"border-white/20 bg-white/[0.08]":"border-white/[0.06] text-white/35"}`}>{x}</button>)}</div></label><div className="flex gap-2"><button className="flex-1 rounded-lg border border-white/[0.08] py-2 text-[10px] text-white/40">TP</button><button className="flex-1 rounded-lg border border-white/[0.08] py-2 text-[10px] text-white/40">SL</button></div><button className="w-full rounded-lg bg-emerald-400 py-3 text-sm font-semibold text-black hover:bg-emerald-300">Place demo order</button></div><div className="mt-4 flex justify-between text-[10px] text-white/25"><span>Available</span><span>$25,000.00</span></div></div>
      </aside>
    </div>
  </div></KyvenShell>;
}