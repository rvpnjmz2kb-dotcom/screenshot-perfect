import { supabase } from "@/integrations/supabase/client";
import type { Candle, MarketAsset, MockBookLevel, MockRecentTrade, Timeframe } from "@/lib/trading/types";
import type { MarketDataProvider } from "./contracts";

const timeframeMinutes: Record<Timeframe, number> = {
  "1m": 1,
  "5m": 5,
  "15m": 15,
  "1H": 60,
  "4H": 240,
  "1D": 1440,
};

export class MockMarketDataProvider implements MarketDataProvider {
  async listAssets(): Promise<MarketAsset[]> {
    const { data, error } = await supabase
      .from("assets")
      .select("*")
      .order("volume_24h", { ascending: false });

    if (error) throw new Error("Market data is unavailable right now.");
    return data ?? [];
  }

  async getCandles(asset: MarketAsset, timeframe: Timeframe, count = 48): Promise<Candle[]> {
    if (timeframe === "1H") {
      const { data, error } = await supabase
        .from("price_history")
        .select("candle_time, open, high, low, close, volume")
        .eq("asset_symbol", asset.symbol)
        .eq("timeframe", timeframe)
        .order("candle_time", { ascending: true })
        .limit(count);

      if (error) throw new Error("Simulated chart history is unavailable.");
      if (data && data.length >= 5) {
        return data.map((candle) => ({
          time: new Date(candle.candle_time).getTime(),
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
          volume: candle.volume,
        }));
      }
    }

    return generateCandles(asset, timeframe, count);
  }

  getOrderBook(asset: MarketAsset, depth = 6): MockBookLevel[] {
    const step = Math.max(asset.price * 0.00018, 0.00000001);
    return Array.from({ length: depth }, (_, index) => {
      const level = index + 1;
      const size = Number((0.2 + ((level * 17) % 13) / 10).toFixed(3));
      return {
        price: asset.price + step * level,
        size,
        total: size * level,
      };
    }).reverse().concat(
      Array.from({ length: depth }, (_, index) => {
        const level = index + 1;
        const size = Number((0.24 + ((level * 11) % 17) / 10).toFixed(3));
        return {
          price: Math.max(asset.price - step * level, asset.price * 0.0001),
          size,
          total: size * level,
        };
      }),
    );
  }

  getRecentTrades(asset: MarketAsset, count = 8): MockRecentTrade[] {
    return Array.from({ length: count }, (_, index) => {
      const variance = Math.sin((index + 2) * 1.17) * 0.0008;
      const time = new Intl.DateTimeFormat("en", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(Date.now() - index * 4_200);
      return {
        id: `${asset.symbol}-${index}`,
        price: asset.price * (1 + variance),
        size: Number((0.04 + ((index * 7) % 19) / 10).toFixed(3)),
        side: index % 3 === 0 ? "sell" : "buy",
        time,
      };
    });
  }
}

export function generateCandles(asset: MarketAsset, timeframe: Timeframe, count = 48): Candle[] {
  const safeCount = Math.max(2, Math.min(count, 120));
  const changeFactor = asset.change_24h / 100;
  const startPrice = Math.max(asset.price / (1 + changeFactor), asset.price * 0.2);
  const volatility = Math.max(0.0007, Math.min(0.008, Math.abs(asset.change_24h) / 1_000 + 0.0007));
  const seed = [...asset.symbol].reduce((total, character) => total + character.charCodeAt(0), 0);
  const step = timeframeMinutes[timeframe] * 60_000;
  const now = Date.now();
  const drift = (asset.price - startPrice) / (safeCount - 1);
  let priorClose = startPrice;

  return Array.from({ length: safeCount }, (_, index) => {
    const open = priorClose;
    const wave =
      Math.sin((index + seed) * 0.73) * volatility +
      Math.cos((index + seed * 0.3) * 0.41) * volatility * 0.38;
    const rawClose = index === safeCount - 1 ? asset.price : startPrice + drift * index + asset.price * wave;
    const close = Math.max(asset.price * 0.0001, rawClose);
    const wick = Math.max(Math.abs(close - open) * 0.48, asset.price * volatility * 0.22);
    const volumeBase = Math.max(asset.volume_24h / 1_440, 1);
    const candle = {
      time: now - (safeCount - index - 1) * step,
      open,
      high: Math.max(open, close) + wick,
      low: Math.max(asset.price * 0.0001, Math.min(open, close) - wick),
      close,
      volume: volumeBase * (0.56 + Math.abs(Math.sin(index + seed)) * 0.9),
    };
    priorClose = close;
    return candle;
  });
}