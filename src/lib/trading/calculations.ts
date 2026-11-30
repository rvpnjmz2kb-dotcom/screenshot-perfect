import { PAPER_TAKER_FEE_RATE } from "./constants";
import type { Position } from "./types";

export function calculateUnrealizedPnl(position: Position, markPrice: number): number {
  const direction = position.side === "long" ? 1 : -1;
  return roundCurrency((markPrice - position.entry_price) * position.quantity * direction);
}

export function calculatePositionValue(quantity: number, markPrice: number): number {
  return roundCurrency(quantity * markPrice);
}

export function calculateRequiredMargin(notional: number, leverage: number): number {
  if (!Number.isFinite(notional) || notional <= 0 || !Number.isFinite(leverage) || leverage < 1) {
    return 0;
  }
  return roundCurrency(notional / leverage);
}

export function calculatePaperFee(notional: number): number {
  if (!Number.isFinite(notional) || notional <= 0) return 0;
  return roundCurrency(notional * PAPER_TAKER_FEE_RATE);
}

export function calculateLiquidationPrice(position: Position): number {
  const multiplier = position.side === "long" ? 1 - 1 / position.leverage : 1 + 1 / position.leverage;
  return roundCurrency(position.entry_price * multiplier);
}

export function calculatePortfolioEquity(
  available: number,
  reserved: number,
  unrealizedPnl: number,
): number {
  return roundCurrency(available + reserved + unrealizedPnl);
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}