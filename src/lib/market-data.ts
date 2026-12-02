import { useEffect, useState } from "react";
import { formatAccountCurrency } from "@/lib/account-currency";

export type MarketAsset = {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  high_24h?: number | null;
  low_24h?: number | null;
  price_change_percentage_24h: number;
  total_volume: number;
  market_cap: number;
  image?: string;
  sparkline_in_7d?: { price: number[] };
};

const IDS = "bitcoin,ethereum,solana,dogecoin,pepe,ripple,binancecoin,avalanche-2,chainlink,cardano";
const FALLBACK: MarketAsset[] = [
  { id: "bitcoin", symbol: "btc", name: "Bitcoin", current_price: 91842.2, price_change_percentage_24h: 2.84, total_volume: 48200000000, market_cap: 1830000000000 },
  { id: "ethereum", symbol: "eth", name: "Ethereum", current_price: 3142.88, price_change_percentage_24h: 1.92, total_volume: 22700000000, market_cap: 378100000000 },
  { id: "solana", symbol: "sol", name: "Solana", current_price: 137.46, price_change_percentage_24h: 5.71, total_volume: 6840000000, market_cap: 78900000000 },
  { id: "dogecoin", symbol: "doge", name: "Dogecoin", current_price: 0.1684, price_change_percentage_24h: 8.42, total_volume: 3210000000, market_cap: 25100000000 },
  { id: "pepe", symbol: "pepe", name: "Pepe", current_price: 0.00000942, price_change_percentage_24h: 12.18, total_volume: 1480000000, market_cap: 3970000000 },
  { id: "ripple", symbol: "xrp", name: "XRP", current_price: 2.18, price_change_percentage_24h: -1.24, total_volume: 4920000000, market_cap: 125600000000 },
  { id: "binancecoin", symbol: "bnb", name: "BNB", current_price: 1021.4, price_change_percentage_24h: 0.84, total_volume: 1340000000, market_cap: 141800000000 },
  { id: "avalanche-2", symbol: "avax", name: "Avalanche", current_price: 29.84, price_change_percentage_24h: 3.17, total_volume: 612000000, market_cap: 12200000000 },
  { id: "chainlink", symbol: "link", name: "Chainlink", current_price: 18.42, price_change_percentage_24h: 2.13, total_volume: 780000000, market_cap: 10800000000 },
  { id: "cardano", symbol: "ada", name: "Cardano", current_price: 0.72, price_change_percentage_24h: -0.62, total_volume: 540000000, market_cap: 25200000000 },
];

export function useMarketData() {
  const [assets, setAssets] = useState<MarketAsset[]>(FALLBACK);
  const [isLive, setIsLive] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [, setCurrencyRevision] = useState(0);

  useEffect(() => {
    const refreshCurrencyDisplay = () => setCurrencyRevision((value) => value + 1);
    window.addEventListener("kyven-currency-change", refreshCurrencyDisplay);
    return () => window.removeEventListener("kyven-currency-change", refreshCurrencyDisplay);
  }, []);

  useEffect(() => {
    let active = true;
    let controller: AbortController | null = null;
    const refresh = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const response = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${IDS}&order=market_cap_desc&per_page=20&page=1&sparkline=true&price_change_percentage=24h`,
          { signal: controller.signal, headers: { accept: "application/json" } },
        );
        if (!response.ok) throw new Error(`Market feed returned ${response.status}`);
        const data = (await response.json()) as MarketAsset[];
        if (!active || !Array.isArray(data) || data.length === 0) return;
        setAssets(data);
        setIsLive(true);
        setUpdatedAt(new Date().toISOString());
      } catch {
        if (active) setIsLive(false);
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 60_000);
    return () => {
      active = false;
      controller?.abort();
      window.clearInterval(timer);
    };
  }, []);

  return { assets, isLive, updatedAt };
}


export type ChartPoint = { time: string; price: number };

export function useMarketChart(assetId: string, days: number) {
  const [points, setPoints] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartLive, setChartLive] = useState(false);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    fetch(`https://api.coingecko.com/api/v3/coins/${assetId}/market_chart?vs_currency=usd&days=${days}`, { signal: controller.signal, headers: { accept: "application/json" } })
      .then((response) => { if (!response.ok) throw new Error("Chart feed unavailable"); return response.json() as Promise<{ prices?: [number, number][] }>; })
      .then((data) => {
        if (!active || !Array.isArray(data.prices)) return;
        setPoints(data.prices.map(([time, price]) => ({ time: new Date(time).toLocaleString([], { month: days > 1 ? "short" : undefined, day: days > 1 ? "numeric" : undefined, hour: "2-digit", minute: "2-digit" }), price })));
        setChartLive(true);
      })
      .catch(() => { if (active) { setPoints([]); setChartLive(false); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [assetId, days]);
  return { points, loading, chartLive };
}

export function formatMarketPrice(value: number) {
  return formatAccountCurrency(value, { minimumFractionDigits: value < 1 ? 4 : 2, maximumFractionDigits: value < 1 ? 8 : 2 });
}

export function formatCompactUsd(value: number) {
  return formatAccountCurrency(value, { compact: true, maximumFractionDigits: 2 });
}
