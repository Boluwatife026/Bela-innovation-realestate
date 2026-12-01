import {
  AuditLogEntry,
  ChatThread,
  Property,
  StoredAccount,
  UserSession,
} from "./types";
import {
  DEFAULT_ACCOUNTS,
  SEED_AUDIT_LOGS,
  SEED_PROPERTIES,
  SEED_THREADS,
} from "./data";

export type AppSkin = "white" | "black";

export const STORAGE_KEYS = {
  properties: "bela_next_properties_v1",
  audit: "bela_next_audit_v1",
  saved: "bela_next_saved_v1",
  session: "bela_next_session_v1",
  accounts: "bela_next_accounts_v1",
  threads: "bela_next_threads_v1",
  skin: "bela_next_skin_v1",
};

export function safeLoad<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeSave<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadProperties(): Property[] {
  const stored = safeLoad<Property[] | null>(STORAGE_KEYS.properties, null);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    safeSave(STORAGE_KEYS.properties, SEED_PROPERTIES);
    return SEED_PROPERTIES;
  }
  return stored;
}

export function loadAuditLogs(): AuditLogEntry[] {
  const stored = safeLoad<AuditLogEntry[] | null>(STORAGE_KEYS.audit, null);
  if (!stored || !Array.isArray(stored)) {
    safeSave(STORAGE_KEYS.audit, SEED_AUDIT_LOGS);
    return SEED_AUDIT_LOGS;
  }
  return stored;
}

export function loadAccounts(): StoredAccount[] {
  const stored = safeLoad<StoredAccount[] | null>(STORAGE_KEYS.accounts, null);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    safeSave(STORAGE_KEYS.accounts, DEFAULT_ACCOUNTS);
    return DEFAULT_ACCOUNTS;
  }
  return stored;
}

export function loadThreads(): ChatThread[] {
  const stored = safeLoad<ChatThread[] | null>(STORAGE_KEYS.threads, null);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    safeSave(STORAGE_KEYS.threads, SEED_THREADS);
    return SEED_THREADS;
  }
  return stored;
}

export function loadSavedIds(): string[] {
  return safeLoad<string[]>(STORAGE_KEYS.saved, ["BH-102"]);
}

export function loadSession(): UserSession | null {
  return safeLoad<UserSession | null>(STORAGE_KEYS.session, null);
}

export function loadSkin(): AppSkin {
  if (typeof window === "undefined") return "white";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.skin);
    if (raw === "black" || raw === '"black"') return "black";
    return "white";
  } catch {
    return "white";
  }
}

export function saveSkin(skin: AppSkin): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.skin, skin);
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-NG")}`;
}

export function formatCompactNaira(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `₦${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  }
  if (amount >= 1_000_000) {
    return `₦${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (amount >= 1_000) {
    return `₦${Math.round(amount / 1_000)}K`;
  }
  return `₦${amount}`;
}

export function formatPeriodLabel(period: Property["pricePeriod"]): string {
  if (period === "year") return "/yr";
  if (period === "month") return "/mo";
  if (period === "night") return "/night";
  return "";
}

export function getDirectionsLinks(prop: Pick<Property, "lat" | "lng">) {
  const lat = Number(prop.lat).toFixed(6);
  const lng = Number(prop.lng).toFixed(6);
  return {
    googleDirections: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    openStreetMap: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`,
    coordsText: `${lat}, ${lng}`,
  };
}

export function getPropertyShareUrl(propertyId: string): string {
  if (typeof window === "undefined") return `?property=${propertyId}`;
  const url = new URL(window.location.href);
  url.searchParams.set("property", propertyId);
  return url.toString();
}
