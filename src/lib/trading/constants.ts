import type { Timeframe } from "./types";

export const DEMO_STARTING_BALANCE = 10_000;
export const PAPER_TAKER_FEE_RATE = 0.0006;
export const PAPER_MAX_LEVERAGE = 20;

export const TIMEFRAMES: Timeframe[] = ["1m", "5m", "15m", "1H", "4H", "1D"];

export const MARKET_FILTERS = [
  { label: "All", value: "all" },
  { label: "Crypto", value: "crypto" },
  { label: "Memecoins", value: "memecoin" },
  { label: "Perpetuals", value: "perpetual" },
  { label: "Forex", value: "forex" },
  { label: "Commodities", value: "commodity" },
] as const;

export type MarketFilter = (typeof MARKET_FILTERS)[number]["value"];