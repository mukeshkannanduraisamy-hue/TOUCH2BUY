"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { bagStore, wishStore } from "@/lib/device-store";
import { sizeText } from "@/lib/format";
import type { Product } from "@/lib/types";

type Store = {
  say: (text: string) => void;
  addToBag: (p: Pick<Product, "id" | "name" | "sizes">, size: string) => void;
  toggleWish: (id: string) => void;
};
const Ctx = createContext<Store | null>(null);

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore needs StoreProvider");
  return s;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState("");
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const say = useCallback((text: string) => {
    /* Reopening moves the message to the front, above any open dialog. */
    const el = box.current;
    if (el?.showPopover) { if (el.matches(":popover-open")) el.hidePopover(); el.showPopover(); }
    setMessage(text);
    setOn(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOn(false), 3500);
  }, []);

  const store = useMemo<Store>(() => ({
    say,
    addToBag(p, size) {
      const lines = bagStore.get();
      const have = lines.find((l) => l.id === p.id && l.size === size)?.qty ?? 0;
      if (have >= p.sizes[size]) return say(`You already have all ${have} we have in ${sizeText(size)}.`);
      bagStore.set(have ? lines.map((l) => (l.id === p.id && l.size === size ? { ...l, qty: have + 1 } : l)) : [...lines, { id: p.id, size, qty: 1 }]);
      say(`Added to bag: ${p.name}, ${sizeText(size)}`);
    },
    toggleWish(id) {
      const w = wishStore.get();
      const saved = w.includes(id);
      wishStore.set(saved ? w.filter((x) => x !== id) : [...w, id]);
      say(saved ? "Removed from wishlist" : "Saved to wishlist");
    },
  }), [say]);

  return (
    <Ctx value={store}>
      {children}
      <div ref={box} className={on ? "toast is-on" : "toast"} role="status" popover="manual">{message}</div>
    </Ctx>
  );
}
