"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { store as rules } from "@/lib/config";
import { bagStore, sameLine, wishStore } from "@/lib/device-store";
import { sizeText } from "@/lib/format";
import type { Product } from "@/lib/types";

type Store = {
  say: (text: string) => void;
  addToBag: (p: Pick<Product, "id" | "name" | "stock">, colour: string, size: string) => void;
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
    addToBag(p, colour, size) {
      const lines = bagStore.get();
      const line = { id: p.id, colour, size };
      const have = lines.find((l) => sameLine(l, line))?.qty ?? 0;
      const what = `${colour.toLowerCase()}, ${sizeText(size)}`;
      if (have >= p.stock[colour][size]) return say(`You already have all ${have} we have in ${what}.`);
      if (have >= rules.maxQty) return say(`${rules.maxQty} is the most of one item in one order.`);
      if (!have && lines.length >= rules.maxLines) return say(`Your bag is full. ${rules.maxLines} different items is the most in one order.`);
      bagStore.set(have ? lines.map((l) => (sameLine(l, line) ? { ...l, qty: have + 1 } : l)) : [...lines, { ...line, qty: 1 }]);
      say(`Added to bag: ${p.name}, ${what}`);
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
