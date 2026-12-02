import { useSyncExternalStore } from "react";
import { formatAccountCurrency, getAccountCurrency, getUsdToAccountRate } from "@/lib/account-currency";

export type DemoPosition = {
  id: string;
  symbol: string;
  side: "Buy" | "Sell";
  quantity: number;
  entryPrice: number;
  leverage: number;
  margin: number;
  openedAt: string;
  stopLoss?: number | null;
  takeProfit?: number | null;
};

export type DemoHolding = { symbol: string; quantity: number; averageBuyPrice: number; updatedAt: string; };

export type PendingDemoOrder = { id: string; symbol: string; side: "Buy" | "Sell"; quantity: number; limitPrice: number; leverage: number; margin: number; createdAt: string; stopLoss?: number | null; takeProfit?: number | null; };

export type DemoEvent = {
  id: string;
  type: "trade" | "position" | "deposit" | "withdraw";
  title: string;
  detail: string;
  amount: number;
  status: "Completed" | "Pending";
  createdAt: string;
};

export type DemoAccount = {
  balance: number;
  positions: DemoPosition[];
  events: DemoEvent[];
  holdings: DemoHolding[];
  pendingOrders: PendingDemoOrder[];
};

const KEY = "kyven-demo-account-v1";
const initial: DemoAccount = { balance: 25000, positions: [], events: [], holdings: [], pendingOrders: [] };
const listeners = new Set<() => void>();
let cached: DemoAccount | null = null;

function read(): DemoAccount {
  if (typeof window === "undefined") return initial;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<DemoAccount>;
    return {
      balance: typeof parsed.balance === "number" ? parsed.balance : initial.balance,
      positions: Array.isArray(parsed.positions) ? parsed.positions : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      holdings: Array.isArray(parsed.holdings) ? parsed.holdings : [],
      pendingOrders: Array.isArray(parsed.pendingOrders) ? parsed.pendingOrders : [],
    };
  } catch {
    return initial;
  }
}

export function getDemoAccount(): DemoAccount {
  if (!cached) cached = read();
  return cached;
}

function publish(next: DemoAccount) {
  cached = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("kyven-demo-account-change"));
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("kyven-demo-account-change", listener);
    window.addEventListener("kyven-currency-change", listener);
    window.addEventListener("storage", listener);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("kyven-demo-account-change", listener);
      window.removeEventListener("kyven-currency-change", listener);
      window.removeEventListener("storage", listener);
    }
  };
}

function subscribeCurrency(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("kyven-currency-change", listener);
  return () => window.removeEventListener("kyven-currency-change", listener);
}

function getCurrencySnapshot() {
  return getAccountCurrency() + ":" + getUsdToAccountRate();
}

export function useDemoAccount() {
  useSyncExternalStore(subscribeCurrency, getCurrencySnapshot, () => "USD:1");
  return useSyncExternalStore(subscribe, getDemoAccount, () => initial);
}

export function placeDemoOrder(side: "Buy" | "Sell", quantity: number, leverage: number, symbol = "BTC/USDT", price = 91842.2, stopLoss: number | null = null, takeProfit: number | null = null) {
  const account = getDemoAccount();
  if (!Number.isFinite(price) || price <= 0) return "Market price is unavailable. Try again shortly.";
  if (!Number.isFinite(quantity) || quantity <= 0) return "Enter a valid order size.";
  if (stopLoss !== null && (!Number.isFinite(stopLoss) || stopLoss <= 0)) return "Enter a valid stop-loss price.";
  if (takeProfit !== null && (!Number.isFinite(takeProfit) || takeProfit <= 0)) return "Enter a valid take-profit price.";
  if (side === "Buy" && ((stopLoss !== null && stopLoss >= price) || (takeProfit !== null && takeProfit <= price))) return "For a long trade, stop loss must be below entry and take profit above entry.";
  if (side === "Sell" && ((stopLoss !== null && stopLoss <= price) || (takeProfit !== null && takeProfit >= price))) return "For a short trade, stop loss must be above entry and take profit below entry.";
  if (quantity > 100000000) return "Demo order size is too large.";
  const notional = quantity * price;
  const margin = notional / leverage;
  if (margin > account.balance) return "Insufficient demo balance for this order.";
  const now = new Date().toISOString();
  const id = `pos-${Date.now()}`;
  const position: DemoPosition = { id, symbol, side, quantity, entryPrice: price, leverage, margin, openedAt: now, stopLoss, takeProfit };
  const event: DemoEvent = {
    id: `evt-${Date.now()}`, type: "position",
    title: `${side === "Buy" ? "Opened long" : "Opened short"} ${quantity} ${symbol.split("/")[0]} ${symbol}`,
    detail: `${symbol} · Market · ${leverage}x leverage`,
    amount: -margin, status: "Completed", createdAt: now,
  };
  publish({ ...account, balance: account.balance - margin, positions: [position, ...account.positions], events: [event, ...account.events] });
  return null;
}


export function placeDemoLimitOrder(side: "Buy" | "Sell", quantity: number, leverage: number, symbol: string, limitPrice: number, stopLoss: number | null = null, takeProfit: number | null = null) {
  const account = getDemoAccount();
  if (!Number.isFinite(limitPrice) || limitPrice <= 0) return "Enter a valid limit price.";
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100000000) return "Enter a valid order size.";
  if (stopLoss !== null && (!Number.isFinite(stopLoss) || stopLoss <= 0)) return "Enter a valid stop-loss price.";
  if (takeProfit !== null && (!Number.isFinite(takeProfit) || takeProfit <= 0)) return "Enter a valid take-profit price.";
  if (side === "Buy" && ((stopLoss !== null && stopLoss >= limitPrice) || (takeProfit !== null && takeProfit <= limitPrice))) return "For a long limit order, stop loss must be below limit price and take profit above it.";
  if (side === "Sell" && ((stopLoss !== null && stopLoss <= limitPrice) || (takeProfit !== null && takeProfit >= limitPrice))) return "For a short limit order, stop loss must be above limit price and take profit below it.";
  if (!Number.isFinite(leverage) || leverage < 1 || leverage > 100) return "Choose valid leverage.";
  const margin = quantity * limitPrice / leverage;
  if (margin > account.balance) return "Insufficient demo balance for this limit order.";
  const now = new Date().toISOString();
  const order: PendingDemoOrder = { id: `limit-${Date.now()}`, symbol, side, quantity, limitPrice, leverage, margin, createdAt: now, stopLoss, takeProfit };
  const event: DemoEvent = { id: `evt-${Date.now()}`, type: "position", title: `Placed ${side.toLowerCase()} limit order ${symbol}`, detail: `${quantity} ${symbol.split("/")[0]} at ${formatUsd(limitPrice)} · ${leverage}x · Demo pending`, amount: 0, status: "Pending", createdAt: now };
  publish({ ...account, balance: account.balance - margin, pendingOrders: [order, ...account.pendingOrders], events: [event, ...account.events] });
  return null;
}

/** Fill paper limit orders when the latest market quote reaches the requested price. */
export function evaluateDemoLimitOrders(prices: Record<string, number>) {
  const account = getDemoAccount();
  const filled = account.pendingOrders.flatMap((order) => {
    const base = order.symbol.split("/")[0]?.toUpperCase();
    if (!base) return [];
    const price = prices[base];
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) return [];
    const reached = order.side === "Buy" ? price <= order.limitPrice : price >= order.limitPrice;
    return reached ? [{ order, price }] : [];
  });
  if (filled.length === 0) return 0;
  const filledIds = new Set(filled.map(({ order }) => order.id));
  const now = new Date().toISOString();
  const positions: DemoPosition[] = filled.map(({ order, price }) => ({
    id: `pos-${order.id}`,
    symbol: order.symbol,
    side: order.side,
    quantity: order.quantity,
    entryPrice: price,
    leverage: order.leverage,
    margin: order.margin,
    openedAt: now,
    stopLoss: order.stopLoss ?? null,
    takeProfit: order.takeProfit ?? null,
  }));
  const events: DemoEvent[] = filled.map(({ order, price }) => ({
    id: `evt-fill-${order.id}`,
    type: "position",
    title: `Filled ${order.side.toLowerCase()} limit order ${order.symbol}`,
    detail: `${order.quantity} ${order.symbol.split("/")[0]} at ${formatUsd(price)} · ${order.leverage}x · Demo fill`,
    amount: 0,
    status: "Completed",
    createdAt: now,
  }));
  publish({
    ...account,
    pendingOrders: account.pendingOrders.filter((order) => !filledIds.has(order.id)),
    positions: [...positions, ...account.positions],
    events: [...events, ...account.events],
  });
  return filled.length;
}

export function cancelDemoLimitOrder(id: string) {
  const account = getDemoAccount();
  const order = account.pendingOrders.find((item) => item.id === id);
  if (!order) return;
  const now = new Date().toISOString();
  const event: DemoEvent = { id: `evt-${Date.now()}`, type: "trade", title: `Cancelled limit order ${order.symbol}`, detail: `${order.side} ${order.quantity} at ${formatUsd(order.limitPrice)} · Demo order`, amount: 0, status: "Completed", createdAt: now };
  publish({ ...account, balance: account.balance + order.margin, pendingOrders: account.pendingOrders.filter((item) => item.id !== id), events: [event, ...account.events] });
}

export function updateDemoPositionRisk(id: string, stopLoss: number | null, takeProfit: number | null) {
  const account = getDemoAccount();
  const position = account.positions.find((item) => item.id === id);
  if (!position) return "Position not found.";
  if (stopLoss !== null && (!Number.isFinite(stopLoss) || stopLoss <= 0)) return "Enter a valid stop-loss price.";
  if (takeProfit !== null && (!Number.isFinite(takeProfit) || takeProfit <= 0)) return "Enter a valid take-profit price.";
  if (position.side === "Buy" && stopLoss !== null && takeProfit !== null && stopLoss >= takeProfit) return "For a long position, stop loss must be below take profit.";
  if (position.side === "Sell" && stopLoss !== null && takeProfit !== null && stopLoss <= takeProfit) return "For a short position, stop loss must be above take profit.";
  publish({ ...account, positions: account.positions.map((item) => item.id === id ? { ...item, stopLoss, takeProfit } : item) });
  return null;
}

export function closeDemoPosition(id: string, markPrice?: number, reason: "manual" | "stop-loss" | "take-profit" = "manual") {
  const account = getDemoAccount();
  const position = account.positions.find((item) => item.id === id);
  if (!position) return;
  const exitPrice = typeof markPrice === "number" && Number.isFinite(markPrice) && markPrice > 0 ? markPrice : position.entryPrice;
  const direction = position.side === "Buy" ? 1 : -1;
  const pnl = (exitPrice - position.entryPrice) * position.quantity * direction;
  const now = new Date().toISOString();
  const reasonLabel = reason === "stop-loss" ? "Stop loss triggered" : reason === "take-profit" ? "Take profit reached" : "Closed";
  const event: DemoEvent = {
    id: `evt-${Date.now()}`, type: "trade",
    title: `${reasonLabel}: ${position.side === "Buy" ? "long" : "short"} ${position.symbol}`,
    detail: `${position.quantity} ${position.symbol.split("/")[0]} · Exit ${formatUsd(exitPrice)} · Realized P&L`,
    amount: pnl, status: "Completed", createdAt: now,
  };
  publish({
    ...account,
    balance: account.balance + position.margin + pnl,
    positions: account.positions.filter((item) => item.id !== id),
    events: [event, ...account.events],
  });
}

/** Evaluate every open demo position against the latest available market quotes. */
export function evaluateDemoRiskLevels(prices: Record<string, number>) {
  const account = getDemoAccount();
  const triggered = account.positions.flatMap((position): { id: string; price: number; reason: "stop-loss" | "take-profit" }[] => {
    const base = position.symbol.split("/")[0]?.toUpperCase();
    if (!base) return [];
    const price = prices[base];
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) return [];
    const stopHit = position.stopLoss != null && (position.side === "Buy" ? price <= position.stopLoss : price >= position.stopLoss);
    const targetHit = position.takeProfit != null && (position.side === "Buy" ? price >= position.takeProfit : price <= position.takeProfit);
    if (stopHit) return [{ id: position.id, price, reason: "stop-loss" as const }];
    if (targetHit) return [{ id: position.id, price, reason: "take-profit" as const }];
    return [];
  });
  triggered.forEach((item) => closeDemoPosition(item.id, item.price, item.reason));
  return triggered.length;
}

export function formatUsd(value: number) {
  return formatAccountCurrency(value);
}

export function formatEventTime(value: string) {
  return new Date(value).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function addDemoFunds(amount: number) {
  const account = getDemoAccount();
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) return "Enter an amount between $1 and $1,000,000.";
  const now = new Date().toISOString();
  const event: DemoEvent = { id: `evt-${Date.now()}`, type: "deposit", title: "Added demo funds", detail: "Simulated USDT balance credit", amount, status: "Completed", createdAt: now };
  publish({ ...account, balance: account.balance + amount, events: [event, ...account.events] });
  return null;
}

export function requestDemoWithdrawal(amount: number, destination: string) {
  const account = getDemoAccount();
  if (!Number.isFinite(amount) || amount <= 0) return "Enter a valid amount.";
  if (amount > account.balance) return "Insufficient available demo balance.";
  const now = new Date().toISOString();
  const event: DemoEvent = { id: `evt-${Date.now()}`, type: "withdraw", title: "Demo withdrawal request", detail: destination || "Demo request · no funds transferred", amount: -amount, status: "Pending", createdAt: now };
  publish({ ...account, balance: account.balance - amount, events: [event, ...account.events] });
  return null;
}

export function convertDemoAsset(fromSymbol: string, toSymbol: string, amount: number, fromPrice: number, toPrice: number) {
  const account = getDemoAccount();
  const from = fromSymbol.trim().toUpperCase();
  const to = toSymbol.trim().toUpperCase();
  if (!from || !to || from === to) return "Choose two different assets.";
  if (!Number.isFinite(amount) || amount <= 0) return "Enter a valid amount to convert.";
  if (!Number.isFinite(fromPrice) || fromPrice <= 0 || !Number.isFinite(toPrice) || toPrice <= 0) return "A conversion price is unavailable. Try again shortly.";
  const sourceHolding = account.holdings.find((item) => item.symbol === from);
  const available = from === "USDT" ? account.balance : sourceHolding?.quantity ?? 0;
  if (amount > available) return `Insufficient ${from} balance.`;
  const usdValue = amount * fromPrice;
  const received = usdValue / toPrice;
  let holdings = [...account.holdings];
  let balance = account.balance;
  if (from === "USDT") balance -= usdValue;
  else holdings = holdings.map((item) => item.symbol === from ? { ...item, quantity: item.quantity - amount, updatedAt: new Date().toISOString() } : item).filter((item) => item.quantity > 1e-12);
  if (to === "USDT") balance += received;
  else {
    const existing = holdings.find((item) => item.symbol === to);
    const now = new Date().toISOString();
    holdings = existing
      ? holdings.map((item) => item.symbol !== to ? item : { ...item, averageBuyPrice: ((item.quantity * item.averageBuyPrice) + usdValue) / (item.quantity + received), quantity: item.quantity + received, updatedAt: now })
      : [...holdings, { symbol: to, quantity: received, averageBuyPrice: toPrice, updatedAt: now }];
  }
  const now = new Date().toISOString();
  const event: DemoEvent = { id: `evt-${Date.now()}`, type: "trade", title: `Converted ${from} to ${to}`, detail: `${amount.toLocaleString("en-US", { maximumFractionDigits: 8 })} ${from} → ${received.toLocaleString("en-US", { maximumFractionDigits: 8 })} ${to} · Demo conversion`, amount: 0, status: "Completed", createdAt: now };
  publish({ ...account, balance, holdings, events: [event, ...account.events] });
  return null;
}


const WALLET_SEEDED_KEY = "kyven-demo-wallet-seeded-v3";

const DEMO_WALLET_TARGETS = [
  { symbol: "BTC", weight: 0.24, fallbackPrice: 91842.2 },
  { symbol: "ETH", weight: 0.18, fallbackPrice: 3142.88 },
  { symbol: "SOL", weight: 0.13, fallbackPrice: 137.46 },
  { symbol: "XRP", weight: 0.10, fallbackPrice: 2.18 },
  { symbol: "DOGE", weight: 0.08, fallbackPrice: 0.1684 },
  { symbol: "PEPE", weight: 0.07, fallbackPrice: 0.00000942 },
  { symbol: "BNB", weight: 0.07, fallbackPrice: 1021.4 },
  { symbol: "AVAX", weight: 0.05, fallbackPrice: 29.84 },
  { symbol: "LINK", weight: 0.04, fallbackPrice: 18.42 },
  { symbol: "ADA", weight: 0.04, fallbackPrice: 0.72 },
];

/** Ensure the demo wallet contains the expanded crypto allocation, including wallets created before the 10-asset update. */
export function seedDemoWallet(prices: Record<string, number>) {
  if (typeof window === "undefined") return false;
  const account = getDemoAccount();
  const existingSymbols = new Set(account.holdings.map((item) => item.symbol.toUpperCase()));
  const missing = DEMO_WALLET_TARGETS.filter((item) => !existingSymbols.has(item.symbol));
  if (missing.length === 0) {
    window.localStorage.setItem(WALLET_SEEDED_KEY, "1");
    return false;
  }

  // Existing demo wallets may already have their cash balance allocated.
  // Add a small simulated allocation for the newly introduced assets without requiring cash.
  const allocation = Math.max(2500, Math.min(Math.max(account.balance, 0) * 0.2, 10000));
  const weightTotal = missing.reduce((sum, item) => sum + item.weight, 0);
  const now = new Date().toISOString();
  const additions: DemoHolding[] = missing.map((item) => {
    const livePrice = prices[item.symbol];
    const price = typeof livePrice === "number" && Number.isFinite(livePrice) && livePrice > 0 ? livePrice : item.fallbackPrice;
    const usdAmount = allocation * item.weight / weightTotal;
    return {
      symbol: item.symbol,
      quantity: usdAmount / price,
      averageBuyPrice: price,
      updatedAt: now,
    };
  });

  const event: DemoEvent = {
    id: `evt-wallet-expand-${Date.now()}`,
    type: "trade",
    title: "Expanded demo crypto allocation",
    detail: `Added ${missing.map((item) => item.symbol).join(", ")} to the simulated wallet`,
    amount: -allocation,
    status: "Completed",
    createdAt: now,
  };

  publish({
    ...account,
    holdings: [...account.holdings, ...additions],
    events: [event, ...account.events],
  });
  window.localStorage.setItem(WALLET_SEEDED_KEY, "1");
  return true;
}

export function addDemoHolding(symbol: string, quantity: number, averageBuyPrice: number) {
  const account = getDemoAccount();
  const cleanSymbol = symbol.trim().toUpperCase();
  if (!cleanSymbol) return "Choose a crypto asset.";
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 1e15) return "Enter a valid quantity.";
  if (!Number.isFinite(averageBuyPrice) || averageBuyPrice <= 0 || averageBuyPrice > 1e15) return "Enter a valid average buy price.";
  const existing = account.holdings.find((item) => item.symbol === cleanSymbol);
  const now = new Date().toISOString();
  const holdings = existing
    ? account.holdings.map((item) => item.symbol !== cleanSymbol ? item : {
        ...item,
        averageBuyPrice: ((item.quantity * item.averageBuyPrice) + (quantity * averageBuyPrice)) / (item.quantity + quantity),
        quantity: item.quantity + quantity,
        updatedAt: now,
      })
    : [...account.holdings, { symbol: cleanSymbol, quantity, averageBuyPrice, updatedAt: now }];
  publish({ ...account, holdings });
  return null;
}

export function removeDemoHolding(symbol: string) {
  const account = getDemoAccount();
  publish({ ...account, holdings: account.holdings.filter((item) => item.symbol !== symbol) });
}
