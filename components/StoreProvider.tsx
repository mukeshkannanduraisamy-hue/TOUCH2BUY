"use client";

import { usePathname } from "next/navigation";
import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { store as rules } from "@/lib/config";
import { bagStore, sameLine, wishStore } from "@/lib/device-store";
import { sizeText } from "@/lib/format";
import type { Product } from "@/lib/types";

type Store = {
  say: (text: string) => void;
  addToBag: (p: Pick<Product, "id" | "name" | "stock">, colour: string, size: string, qty?: number) => boolean;
  toggleWish: (id: string) => void;
  canGoBack: boolean;
};

const Ctx = createContext<Store | null>(null);

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore needs StoreProvider");
  return s;
}

/** Tracks client-side path history inside Suspense so Next.js 16 prerendering stays non-blocking. */
function RouteTracker({ onPath }: { onPath: (pathname: string) => void }) {
  const pathname = usePathname();
  useEffect(() => { onPath(pathname); }, [pathname, onPath]);
  return null;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const seenRef = useRef<string[]>([]);
  const [canGoBack, setCanGoBack] = useState(false);
  const [message, setMessage] = useState("");
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const trackPath = useCallback((pathname: string) => {
    const prev = seenRef.current;
    if (prev[prev.length - 1] !== pathname) {
      prev.push(pathname);
      if (prev.length > 20) prev.shift();
      setCanGoBack(prev.length > 1);
    }
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const say = useCallback((text: string) => {
    const el = box.current;
    if (el?.showPopover) {
      if (el.matches(":popover-open")) el.hidePopover();
      el.showPopover();
    }
    setMessage(text);
    setOn(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOn(false), 3500);
  }, []);

  const store = useMemo<Store>(() => ({
    say,
    canGoBack,
    addToBag(p, colour, size, qty = 1) {
      const avail = p.stock[colour]?.[size] ?? 0;
      const what = `${colour.toLowerCase()}, ${sizeText(size)}`;
      if (avail <= 0) {
        say(`Sorry, ${p.name} in ${what} is sold out.`);
        return false;
      }
      const lines = bagStore.get();
      const line = { id: p.id, colour, size };
      const have = lines.find((l) => sameLine(l, line))?.qty ?? 0;
      if (have >= avail) {
        say(`You already have all ${have} we have in ${what}.`);
        return false;
      }
      if (have >= rules.maxQty) {
        say(`${rules.maxQty} is the most of one item in one order.`);
        return false;
      }
      if (!have && lines.length >= rules.maxLines) {
        say(`Your bag is full. ${rules.maxLines} different items is the most in one order.`);
        return false;
      }
      const add = Math.max(1, Math.min(qty, avail - have, rules.maxQty - have));
      bagStore.set(
        have
          ? lines.map((l) => (sameLine(l, line) ? { ...l, qty: have + add } : l))
          : [...lines, { ...line, qty: add }],
      );
      say(`Added to bag: ${p.name}${add > 1 ? ` × ${add}` : ""}, ${what}`);
      return true;
    },
    toggleWish(id) {
      const w = wishStore.get();
      const saved = w.includes(id);
      wishStore.set(saved ? w.filter((x) => x !== id) : [...w, id]);
      say(saved ? "Removed from wishlist" : "Saved to wishlist");
    },
  }), [say, canGoBack]);

  return (
    <Ctx value={store}>
      <Suspense fallback={null}><RouteTracker onPath={trackPath} /></Suspense>
      {children}
      <div ref={box} className={on ? "toast is-on" : "toast"} role="status" aria-live="polite" popover="manual">{message}</div>
    </Ctx>
  );
}
