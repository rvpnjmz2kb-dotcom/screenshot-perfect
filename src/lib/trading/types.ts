import type { Database } from "@/integrations/supabase/types";

export type MarketAsset = Database["public"]["Tables"]["assets"]["Row"];
export type AccountProfile = Database["public"]["Tables"]["profiles"]["Row"];
export type AccountBalance = Database["public"]["Tables"]["balances"]["Row"];
export type Portfolio = Database["public"]["Tables"]["portfolios"]["Row"];
export type Position = Database["public"]["Tables"]["positions"]["Row"];
export type PaperOrder = Database["public"]["Tables"]["orders"]["Row"];
export type PaperTrade = Database["public"]["Tables"]["trades"]["Row"];
export type WatchlistItem = Database["public"]["Tables"]["watchlists"]["Row"];
export type Strategy = Database["public"]["Tables"]["strategies"]["Row"];
export type StrategyCondition = Database["public"]["Tables"]["strategy_conditions"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];

export type AccountSnapshot = {
  profile: AccountProfile | null;
  portfolio: Portfolio | null;
  balance: AccountBalance | null;
  positions: Position[];
  orders: PaperOrder[];
  trades: PaperTrade[];
  watchlist: WatchlistItem[];
  strategies: Strategy[];
  strategyConditions: StrategyCondition[];
  notifications: Notification[];
};

export type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type Timeframe = "1m" | "5m" | "15m" | "1H" | "4H" | "1D";
export type OrderSide = "buy" | "sell";
export type OrderType = "market" | "limit";

export type PaperOrderInput = {
  assetSymbol: string;
  side: OrderSide;
  orderType: OrderType;
  notional: number;
  limitPrice?: number | null;
  leverage: number;
  stopLoss?: number | null;
  takeProfit?: number | null;
};

export type PaperExecutionResult = {
  status: "filled" | "pending" | "closed" | "canceled";
  order_id?: string;
  position_id?: string;
  price?: number;
  quantity?: number;
  fee?: number;
  margin?: number;
  realized_pnl?: number;
};

export type MockBookLevel = { price: number; size: number; total: number };

export type MockRecentTrade = {
  id: string;
  price: number;
  size: number;
  side: OrderSide;
  time: string;
};