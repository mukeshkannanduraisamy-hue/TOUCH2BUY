import { useSyncExternalStore } from "react";
import { departmentOf } from "./departments";
import { ORDER_NUMBER } from "./order-number";
import { sizeFor, type Fit } from "./sizes";
import type { BagLine } from "./types";

/* Bag, wishlist and pincode, kept on this device so shopping needs no login.
   Only choices are kept here. Prices and stock always come from the server. */

export function deviceStore<T>(key: string, empty: T, valid: (v: unknown) => v is T) {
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
      /* If storage is blocked, the value still lasts until the tab closes. */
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

export const bagStore = deviceStore<BagLine[]>("bag", [], (v): v is BagLine[] => Array.isArray(v) && v.every(isLine));
export const wishStore = deviceStore<string[]>("wishlist", [], (v): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string"));
export const codeStore = deviceStore<string>("coupon", "", (v): v is string => typeof v === "string" && v.length <= 30);
/** The last order placed here, so it can be found again if the page is closed before paying. */
export const orderStore = deviceStore<string>("order", "", (v): v is string => typeof v === "string" && ORDER_NUMBER.test(v));
export const pinStore = deviceStore<string>("pincode", "", (v): v is string => typeof v === "string" && /^\d{6}$/.test(v));

/** Words searched for on this device, newest first. They never leave it. */
export const searchStore = deviceStore<string[]>("searches", [], (v): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string" && x.length <= 100));

/** Products opened on this device, oldest first. */
export const recentStore = deviceStore<string[]>("recent", [], (v): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string"));
/** The shopper’s own measurements in inches, from the size guide. They never leave this device. */
export const fitStore = deviceStore<Fit | null>("fit", null, (v): v is Fit | null => v === null || (typeof v === "object" && ["bust", "waist", "hip"].every((k) => typeof (v as Record<string, unknown>)[k] === "number")));

export const useDeviceStore = <T,>(s: DeviceStore<T>) => useSyncExternalStore(s.subscribe, s.get, () => s.empty);

/** False on the server and for the first moment in the browser, when saved things have not been read yet. */
export const useHydrated = () => useSyncExternalStore(() => () => {}, () => true, () => false);

export const sameLine = (a: Omit<BagLine, "qty">, b: Omit<BagLine, "qty">) => a.id === b.id && a.colour === b.colour && a.size === b.size;
/** Changes the quantity of one line. 0 takes it out. */
export const setQty = (line: Omit<BagLine, "qty">, qty: number) => bagStore.set(bagStore.get().flatMap((l) => (!sameLine(l, line) ? [l] : qty > 0 ? [{ ...l, qty }] : [])));

/** The size the size guide worked out on this device, or null. The size finder is for women’s sizes, so it says nothing about anything else. */
export function useMySize(category: string) {
  const fit = useDeviceStore(fitStore);
  return fit && departmentOf(category)?.name === "Women" ? sizeFor(fit).size : null;
}
