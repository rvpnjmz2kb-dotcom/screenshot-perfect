const PROFILE_KEY = "kyven-profile-v1";
const RATES_KEY = "kyven-fx-rates-v1";
const CURRENCY_EVENT = "kyven-currency-change";

type RatesPayload = { rates?: Record<string, number>; time_last_update_utc?: string };

export function getAccountCurrency(): string {
  if (typeof window === "undefined") return "USD";
  try {
    const profile = JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? "{}") as { currency?: string };
    return typeof profile.currency === "string" && profile.currency.length === 3 ? profile.currency.toUpperCase() : "USD";
  } catch { return "USD"; }
}

export function getCurrencyRates(): Record<string, number> {
  if (typeof window === "undefined") return { USD: 1 };
  try {
    const saved = JSON.parse(window.localStorage.getItem(RATES_KEY) ?? "{}") as RatesPayload;
    return { USD: 1, ...(saved.rates ?? {}) };
  } catch { return { USD: 1 }; }
}

export function getUsdToAccountRate(): number {
  const rate = getCurrencyRates()[getAccountCurrency()];
  return typeof rate === "number" && Number.isFinite(rate) && rate > 0 ? rate : 1;
}

export function toAccountCurrency(value: number): number {
  return value * getUsdToAccountRate();
}

export function toUsd(value: number): number {
  return value / getUsdToAccountRate();
}

export function getCurrencySymbol(): string {
  const currency = getAccountCurrency();
  try { return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).formatToParts(0).find((part) => part.type === "currency")?.value ?? currency; }
  catch { return currency; }
}

export function formatAccountCurrency(value: number, options: { compact?: boolean; minimumFractionDigits?: number; maximumFractionDigits?: number } = {}): string {
  const preferredCurrency = getAccountCurrency();
  const hasRate = preferredCurrency in getCurrencyRates();
  const currency = hasRate ? preferredCurrency : "USD";
  const converted = value * (hasRate ? getUsdToAccountRate() : 1);
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      notation: options.compact ? "compact" : "standard",
      minimumFractionDigits: options.minimumFractionDigits ?? (options.compact ? 0 : 2),
      maximumFractionDigits: options.maximumFractionDigits ?? (options.compact ? 2 : 2),
    }).format(converted);
  } catch {
    return `${currency} ${converted.toLocaleString("en", { maximumFractionDigits: 2 })}`;
  }
}

export function saveAccountCurrency(currency: string) {
  if (typeof window === "undefined") return;
  let profile: Record<string, unknown> = {};
  try { profile = JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? "{}") as Record<string, unknown>; } catch { /* use empty profile */ }
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...profile, currency }));
  window.dispatchEvent(new Event(CURRENCY_EVENT));
}

export function notifyCurrencyChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CURRENCY_EVENT));
}

export async function refreshCurrencyRates() {
  if (typeof window === "undefined") return;
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/USD", { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error("Exchange-rate service unavailable");
    const data = await response.json() as RatesPayload & { result?: string };
    if (data.result !== "success" || !data.rates) throw new Error("Exchange-rate response invalid");
    window.localStorage.setItem(RATES_KEY, JSON.stringify({ rates: data.rates, updatedAt: data.time_last_update_utc ?? new Date().toISOString() }));
    window.dispatchEvent(new Event(CURRENCY_EVENT));
  } catch {
    // Keep the last successful rate table (or USD fallback) if the feed is unavailable.
  }
}

export function currencyRateAvailable(): boolean {
  return getAccountCurrency() in getCurrencyRates();
}
