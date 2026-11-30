export type NotificationCategory = "deposit" | "account" | "trading" | "security" | "system";

export type KyvenNotification = {
  id: string;
  sourceId?: string;
  category: NotificationCategory;
  title: string;
  detail: string;
  createdAt: string;
  read: boolean;
};

const STORAGE_KEY = "kyven-notifications-v1";

export function getNotifications(): KyvenNotification[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value as KyvenNotification[] : [];
  } catch { return []; }
}

function saveNotifications(items: KyvenNotification[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("kyven-notifications-change"));
}

export function addNotification(input: Omit<KyvenNotification, "id" | "createdAt" | "read">) {
  const items = getNotifications();
  if (input.sourceId && items.some(item => item.sourceId === input.sourceId)) return;
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `notice-${Date.now()}`;
  items.unshift({ ...input, id, createdAt: new Date().toISOString(), read: false });
  saveNotifications(items.slice(0, 200));
}

export function markNotificationRead(id: string) {
  saveNotifications(getNotifications().map(item => item.id === id ? { ...item, read: true } : item));
}

export function markAllNotificationsRead() {
  saveNotifications(getNotifications().map(item => ({ ...item, read: true })));
}

export function deleteNotification(id: string) {
  saveNotifications(getNotifications().filter(item => item.id !== id));
}

export function getUnreadNotificationCount() {
  return getNotifications().filter(item => !item.read).length;
}
