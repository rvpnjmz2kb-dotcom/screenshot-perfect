export type PriceAlertDirection = "above" | "below";
export type PriceAlertStatus = "active" | "triggered";

export type PriceAlert = {
  id: string;
  symbol: string;
  assetName: string;
  direction: PriceAlertDirection;
  targetPrice: number;
  createdAt: string;
  status: PriceAlertStatus;
  triggeredAt?: string;
  triggeredPrice?: number;
};

const STORAGE_KEY = "kyven-price-alerts-v1";

export function getPriceAlerts(): PriceAlert[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value as PriceAlert[] : [];
  } catch {
    return [];
  }
}

function savePriceAlerts(alerts: PriceAlert[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
  window.dispatchEvent(new Event("kyven-alerts-change"));
}

export function createPriceAlert(input: Omit<PriceAlert, "id" | "createdAt" | "status">) {
  if (!Number.isFinite(input.targetPrice) || input.targetPrice <= 0) return "Enter a valid target price.";
  const alerts = getPriceAlerts();
  alerts.unshift({
    ...input,
    id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `alert-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: "active",
  });
  savePriceAlerts(alerts);
  return null;
}

export function deletePriceAlert(id: string) {
  savePriceAlerts(getPriceAlerts().filter((alert) => alert.id !== id));
}

export function evaluatePriceAlerts(prices: Record<string, number>) {
  const alerts = getPriceAlerts();
  let changed = false;
  const updated = alerts.map((alert) => {
    if (alert.status !== "active") return alert;
    const price = prices[alert.symbol];
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) return alert;
    const reached = alert.direction === "above" ? price >= alert.targetPrice : price <= alert.targetPrice;
    if (!reached) return alert;
    changed = true;
    return { ...alert, status: "triggered" as const, triggeredAt: new Date().toISOString(), triggeredPrice: price };
  });
  if (changed) savePriceAlerts(updated);
  return changed;
}
