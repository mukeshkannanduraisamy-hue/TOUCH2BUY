import { useSyncExternalStore } from "react";

/* Bag and wishlist, kept on this device for now. Step 2 moves them to the database. */
export type BagLine = { id: string; size: string; qty: number };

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

const isLine = (v: unknown): v is BagLine => typeof v === "object" && v !== null && typeof (v as BagLine).id === "string" && typeof (v as BagLine).size === "string" && Number.isInteger((v as BagLine).qty) && (v as BagLine).qty > 0;

export const bagStore = deviceStore<BagLine[]>("bag", [], (v): v is BagLine[] => Array.isArray(v) && v.every(isLine));
export const wishStore = deviceStore<string[]>("wishlist", [], (v): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string"));
export const pinStore = deviceStore<string>("pincode", "", (v): v is string => typeof v === "string" && /^\d{6}$/.test(v));

export const useDeviceStore = <T,>(s: DeviceStore<T>) => useSyncExternalStore(s.subscribe, s.get, () => s.empty);
