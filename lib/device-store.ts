import { useSyncExternalStore } from "react";
import type { BagLine } from "./types";

function deviceStore<T>(key: string, empty: T, valid: (v: unknown) => v is T) {
  let cache: { raw: string | null; value: T } = { raw: null, value: empty };
  const listeners = new Set<() => void>();
  const get = () => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(key); } catch { return cache.value; }
    if (raw !== cache.raw) {
      let value = empty;
      try { const v: unknown = JSON.parse(raw ?? "null"); if (valid(v)) value = v; } catch { /* damaged entry: start empty */ }
      cache = { raw, value };
    }
    return cache.value;
  };
  return {
    get,
    set(value: T) {
      const raw = JSON.stringify(value);
      try { localStorage.setItem(key, raw); cache = { raw, value }; } catch { cache = { ...cache, value }; }
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      window.addEventListener("storage", l);
      return () => { listeners.delete(l); window.removeEventListener("storage", l); };
    },
    empty,
  };
}
type DeviceStore<T> = ReturnType<typeof deviceStore<T>>;

const isLine = (v: unknown): v is BagLine => typeof v === "object" && v !== null && typeof (v as BagLine).id === "string" && typeof (v as BagLine).colour === "string" && typeof (v as BagLine).size === "string" && Number.isInteger((v as BagLine).qty) && (v as BagLine).qty > 0;
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

export const bagStore = deviceStore<BagLine[]>("bag", [], (v): v is BagLine[] => Array.isArray(v) && v.every(isLine));
export const wishStore = deviceStore<string[]>("wishlist", [], isStringArray);
export const codeStore = deviceStore<string>("coupon", "", (v): v is string => typeof v === "string" && v.length <= 30);
/** Canonical order-number pattern matching lib/my-order.ts (excludes 0/O/1/I/L/U). */
export const ORDER_NUMBER_RE = /^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/;
export const orderStore = deviceStore<string>("order", "", (v): v is string => typeof v === "string" && ORDER_NUMBER_RE.test(v));
export const pinStore = deviceStore<string>("pincode", "", (v): v is string => typeof v === "string" && /^\d{6}$/.test(v));
export const recentSearchStore = deviceStore<string[]>("recent_searches", [], isStringArray);
export const recentlyViewedStore = deviceStore<string[]>("recently_viewed", [], isStringArray);

export const useDeviceStore = <T,>(s: DeviceStore<T>) => useSyncExternalStore(s.subscribe, s.get, () => s.empty);
export const useHydrated = () => useSyncExternalStore(() => () => {}, () => true, () => false);

export const sameLine = (a: Omit<BagLine, "qty">, b: Omit<BagLine, "qty">) => a.id === b.id && a.colour === b.colour && a.size === b.size;
export const setQty = (line: Omit<BagLine, "qty">, qty: number) => bagStore.set(bagStore.get().flatMap((l) => (!sameLine(l, line) ? [l] : qty > 0 ? [{ ...l, qty }] : [])));

export function rememberSearch(term: string) {
  const clean = term.trim();
  if (clean.length < 2) return;
  const next = [clean, ...recentSearchStore.get().filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
  recentSearchStore.set(next);
}

export function rememberViewed(id: string) {
  const next = [id, ...recentlyViewedStore.get().filter((x) => x !== id)].slice(0, 8);
  recentlyViewedStore.set(next);
}
