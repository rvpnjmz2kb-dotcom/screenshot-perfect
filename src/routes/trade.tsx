import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, MessageCircle } from "lucide-react";
import { KyvenShell } from "@/components/kyven/kyven-shell";
import { formatUsd, placeDemoOrder, useDemoAccount } from "@/lib/demo-account";
import { formatMarketPrice, useMarketData } from "@/lib/market-data";

export const Route = createFileRoute("/trade")({ component: Trade });

function Trade() {
  const account = useDemoAccount();
  const { assets, isLive } = useMarketData();
  const btc = assets.find((asset) => asset.symbol.toUpperCase() === "BTC") ?? assets[0];
  const [tradeType, setTradeType] = useState("Crypto");
  const [asset, setAsset] = useState("BTC");
  const [amount, setAmount] = useState("100");
  const [leverage, setLeverage] = useState(5);
  const [duration, setDuration] = useState("2 minutes");
  const [useRisk, setUseRisk] = useState(false);
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [message, setMessage] = useState("");
  const [accountMode, setAccountMode] = useState<"demo" | "real">("demo");

  const price = btc?.current_price ?? 0;
  const balance = account.balance;
  const insufficient = Number(amount) > balance;
  const leverageMarks = useMemo(() => Array.from({ length: 41 }, (_, index) => index * 2.5), []);

  useEffect(() => {
    const sync = () => setAccountMode(window.localStorage.getItem("kyven-account-mode-v1") === "real" ? "real" : "demo");
    sync();
    window.addEventListener("kyven-account-mode-change", sync);
    return () => window.removeEventListener("kyven-account-mode-change", sync);
  }, []);

  function submit() {
    if (accountMode !== "demo") {
      setMessage("Real account trading is not connected yet. Switch to Demo to place a simulated trade.");
      return;
    }
    const quantity = price > 0 ? Number(amount) / price : 0;
    const error = placeDemoOrder("Buy", quantity, leverage, `${asset}/USDT`, price);
    setMessage(error ?? `Demo buy order placed for $${Number(amount).toFixed(2)}.`);
  }

  return <KyvenShell>
    <div className="mx-auto w-full max-w-[820px] px-4 pb-24 pt-4 sm:px-6 sm:pt-6">
      <section className="overflow-hidden rounded-[28px] border border-border bg-card">
        <div className="px-4 pb-4 pt-5 sm:px-7">
          <div className="grid gap-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-muted-foreground">Trade type:</span>
              <div className="relative">
                <select value={tradeType} onChange={(e)=>setTradeType(e.target.value)} className="h-20 w-full appearance-none rounded-2xl border border-border bg-background px-5 text-xl font-bold text-foreground outline-none focus:border-primary">
                  <option>Crypto</option>
                  <option>Stocks</option>
                  <option>Forex</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2"/>
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-muted-foreground">Amount:</span>
              <div className="relative">
                <input inputMode="decimal" value={amount} onChange={(e)=>setAmount(e.target.value.replace(/[^0-9.]/g,""))} className="h-20 w-full rounded-2xl border border-border bg-background px-5 pr-40 text-xl font-semibold text-foreground outline-none focus:border-primary" aria-label="Trade amount in USD"/>
                <div className="absolute right-2 top-2 bottom-2 flex min-w-[150px] items-center justify-between rounded-xl bg-muted px-3">
                  <span className="flex items-center gap-2 font-bold"><span className="grid h-8 w-8 place-items-center rounded-full bg-orange-500 text-lg text-white">₿</span>{asset}</span>
                  <ChevronDown className="h-5 w-5"/>
                </div>
              </div>
            </label>

            <div className="space-y-4 pt-1">
              <div className="flex items-end gap-3">
                <span className="shrink-0 text-sm font-semibold text-muted-foreground">Current USD balance:</span>
                <span className="mb-1 h-px flex-1 border-t-2 border-dashed border-border"/>
                <strong className="shrink-0 text-lg">{formatUsd(balance)} USD</strong>
              </div>
              <div className="flex items-end gap-3">
                <span className="shrink-0 text-sm font-semibold text-muted-foreground">Current BTC price</span>
                <span className="mb-1 h-px flex-1 border-t-2 border-dashed border-border"/>
                <strong className={`shrink-0 text-lg ${isLive ? "text-emerald-400" : "text-foreground"}`}>{price ? formatMarketPrice(price) : "—"}</strong>
              </div>
            </div>

            <div>
              <p className="mb-3 text-base font-semibold text-muted-foreground sm:text-lg">Leverage:</p>
              <div className="flex items-center gap-3 sm:gap-5">
                <div className="min-w-0 flex-1">
                  <div className="relative h-7">
                    <div className="pointer-events-none absolute inset-x-1 top-1/2 flex h-8 -translate-y-1/2 items-center justify-between">
                      {leverageMarks.map((mark) => (
                        <span key={mark} className={mark % 25 === 0 ? "h-8 w-px rounded-full bg-muted-foreground/80" : "h-4 w-px rounded-full bg-muted-foreground/60"} />
                      ))}
                    </div>
                    <input
                      aria-label="Leverage"
                      type="range"
                      min="0"
                      max="100"
                      step="2.5"
                      value={leverage}
                      onChange={(e)=>setLeverage(Number(e.target.value))}
                      className="relative z-10 h-7 w-full cursor-pointer appearance-none bg-transparent accent-primary"
                    />
                  </div>
                  <div className="mt-1 flex justify-between text-xs font-bold text-muted-foreground sm:text-sm">
                    <span>0x</span><span>25x</span><span>50x</span><span>75x</span><span>100x</span>
                  </div>
                </div>
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-border bg-background text-sm font-bold sm:h-14 sm:w-14 sm:text-base">{leverage}x</div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 py-1">
              <span className="text-lg font-bold sm:text-xl">Use TP/SL</span>
              <label className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-muted" aria-label="Toggle TP/SL">
                <input type="checkbox" checked={useRisk} onChange={(e)=>setUseRisk(e.target.checked)} className="peer sr-only"/>
                <span className="h-5 w-5 translate-x-1 rounded-full bg-foreground transition peer-checked:translate-x-6 peer-checked:bg-primary"/>
              </label>
            </div>
            {useRisk && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-muted-foreground">Stop Loss:</span>
                  <div className="flex h-16 items-center rounded-2xl border border-border bg-background px-4">
                    <input inputMode="decimal" value={stopLoss} onChange={(e)=>setStopLoss(e.target.value.replace(/[^0-9.]/g,""))} placeholder={price ? price.toFixed(3) : "0.000"} className="min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none"/>
                    <span className="rounded-xl bg-muted px-3 py-2 text-sm font-bold">BTC</span>
                  </div>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-muted-foreground">Take Profit:</span>
                  <div className="flex h-16 items-center rounded-2xl border border-border bg-background px-4">
                    <input inputMode="decimal" value={takeProfit} onChange={(e)=>setTakeProfit(e.target.value.replace(/[^0-9.]/g,""))} placeholder={price ? price.toFixed(3) : "0.000"} className="min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none"/>
                    <span className="rounded-xl bg-muted px-3 py-2 text-sm font-bold">BTC</span>
                  </div>
                </label>
              </div>
            )}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-muted-foreground">Duration:</span>
              <div className="relative">
                <select value={duration} onChange={(e)=>setDuration(e.target.value)} className="h-20 w-full appearance-none rounded-2xl border border-border bg-background px-5 text-xl font-bold text-foreground outline-none focus:border-primary">
                  <option>2 minutes</option><option>5 minutes</option><option>15 minutes</option><option>30 minutes</option><option>1 hour</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2"/>
              </div>
            </label>

            {message && <p role="status" className="rounded-xl border border-border bg-background px-4 py-3 text-sm text-muted-foreground">{message}</p>}
            <button onClick={submit} disabled={insufficient || !price} className="h-20 w-full rounded-2xl bg-primary text-xl font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">{accountMode === "demo" ? "Buy" : "Real account unavailable"}</button>
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-[28px] border border-border bg-card p-4 sm:p-7">
        <h2 className="text-2xl font-bold">My trades</h2>
        <div className="mt-6 grid grid-cols-3 gap-3">
          {["All","Swaps","Auto"].map((tab,index)=><button key={tab} className={index===0 ? "h-16 rounded-xl bg-primary text-lg font-bold text-primary-foreground" : "h-16 rounded-xl bg-muted text-lg font-bold text-muted-foreground"}>{tab}</button>)}
        </div>
        <div className="mt-5 min-h-24 rounded-xl bg-muted/50 p-4">
          {account.positions.length === 0 ? <p className="text-sm text-muted-foreground">No trades yet.</p> : <div className="space-y-3">{account.positions.map((position)=><div key={position.id} className="flex items-center justify-between rounded-xl bg-background p-3 text-sm"><span>{position.side} {position.symbol}</span><span>{position.leverage}x</span></div>)}</div>}
        </div>
      </section>

      <Link to="/alerts" aria-label="Open trade messages" className="fixed bottom-20 right-5 z-30 grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-2xl lg:bottom-6 lg:right-8"><MessageCircle className="h-7 w-7"/></Link>
    </div>
  </KyvenShell>;
}
