import type {
  AccountSnapshot,
  Candle,
  MarketAsset,
  MockBookLevel,
  MockRecentTrade,
  OrderType,
  PaperExecutionResult,
  PaperOrderInput,
  Timeframe,
} from "@/lib/trading/types";

export interface MarketDataProvider {
  listAssets(): Promise<MarketAsset[]>;
  getCandles(asset: MarketAsset, timeframe: Timeframe, count?: number): Promise<Candle[]>;
  getOrderBook(asset: MarketAsset, depth?: number): MockBookLevel[];
  getRecentTrades(asset: MarketAsset, count?: number): MockRecentTrade[];
}

export interface ExecutionProvider {
  placeOrder(input: PaperOrderInput): Promise<PaperExecutionResult>;
  closePosition(positionId: string): Promise<PaperExecutionResult>;
  cancelOrder(orderId: string): Promise<PaperExecutionResult>;
}

export interface WalletProvider {
  getSnapshot(): Promise<AccountSnapshot>;
}

export type PlacePaperOrder = (input: PaperOrderInput) => Promise<PaperExecutionResult>;
export type PositionAction = (positionId: string) => Promise<PaperExecutionResult>;
export type OrderAction = (orderId: string) => Promise<PaperExecutionResult>;
export type SnapshotReader = () => Promise<AccountSnapshot>;
export type ProviderOrderType = OrderType;