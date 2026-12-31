"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { store as rules } from "@/lib/config";
import { bagStore, sameLine, wishStore } from "@/lib/device-store";
import { plural, sizeText } from "@/lib/format";
import { flyToBag } from "@/lib/motion";
import { pictureOf } from "@/lib/pictures";
import type { Product, ProductPhoto } from "@/lib/types";
import { accountWishes, syncWishlist, wishesChanged } from "@/lib/wish-sync";
import { Photo } from "./bits";

export type Choice = { product: Product; colour: string; size: string; qty?: number };
type Message = { text: string; /** Set when something went into the bag. */ added?: { photos: ProductPhoto[]; pieces: number } };
type Store = {
  say: (text: string) => void;
  /** False when it could not be added. `from` holds the picture that flies to the bag. */
  addToBag: (p: Product, colour: string, size: string, qty?: number, from?: Element | null) => boolean;
  /** Puts it in the bag if it is not there yet, without a message. False when that is not possible. */
  ensureInBag: (choice: Choice) => boolean;
  addAll: (choices: Choice[]) => void;
  toggleWish: (id: string) => void;
};
const Ctx = createContext<Store | null>(null);

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore needs StoreProvider");
  return s;
}

/** Puts pieces in the bag. Returns why not when it cannot. */
function put({ product: p, colour, size, qty = 1 }: Choice): string | null {
  const lines = bagStore.get();
  const line = { id: p.id, colour, size };
  const have = lines.find((l) => sameLine(l, line))?.qty ?? 0;
  const what = `${colour.toLowerCase()}, ${sizeText(size)}`;
  const left = p.stock[colour][size];
  if (have >= left) return `You already have all ${have} we have in ${what}.`;
  if (have + qty > left) return `We have ${left} in ${what}${have ? `, and ${have} ${have === 1 ? "is" : "are"} in your bag` : ""}.`;
  if (have + qty > rules.maxQty) return `${rules.maxQty} is the most of one item in one order.`;
  if (!have && lines.length >= rules.maxLines) return `Your bag is full. ${rules.maxLines} different items is the most in one order.`;
  bagStore.set(have ? lines.map((l) => (sameLine(l, line) ? { ...l, qty: have + qty } : l)) : [...lines, { ...line, qty }]);
  return null;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<Message>({ text: "" });
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const hideIn = useCallback((ms: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOn(false), ms); }, []);
  const show = useCallback((m: Message) => {
    /* Reopening moves the message to the front, above any open dialog. */
    const el = box.current;
    if (el?.showPopover) { if (el.matches(":popover-open")) el.hidePopover(); el.showPopover(); }
    setMessage(m);
    setOn(true);
    hideIn(m.added ? 6000 : 3500);
  }, [hideIn]);

  const store = useMemo<Store>(() => {
    const addAll = (choices: Choice[]) => {
      const results = choices.map((c) => ({ c, problem: put(c) }));
      const done = results.filter((r) => !r.problem).map((r) => r.c);
      const problem = results.find((r) => r.problem)?.problem;
      if (!done.length) { show({ text: problem ?? "" }); return false; }
      const [one] = done;
      const text = done.length > 1 ? `Added to bag: ${done.length} pieces` : `Added to bag: ${one.qty && one.qty > 1 ? `${one.qty} of ` : ""}${one.product.name}, ${one.colour.toLowerCase()}, ${sizeText(one.size)}`;
      show({ text: problem ? `${text}. ${problem}` : text, added: { photos: done.flatMap((c) => pictureOf(c.product, c.colour) ?? []), pieces: bagStore.get().reduce((a, l) => a + l.qty, 0) } });
      return true;
    };
    return {
      say: (text) => show({ text }),
      addAll,
      addToBag(product, colour, size, qty, from) { const done = addAll([{ product, colour, size, qty }]); if (done) flyToBag(from); return done; },
      ensureInBag(choice) {
        if (bagStore.get().some((l) => sameLine(l, { id: choice.product.id, colour: choice.colour, size: choice.size }))) return true;
        const problem = put(choice);
        if (problem) show({ text: problem });
        return !problem;
      },
      toggleWish(id) {
        const w = wishStore.get();
        const saved = w.includes(id);
        wishStore.set(saved ? w.filter((x) => x !== id) : [...w, id]);
        wishesChanged();
        show({ text: saved ? "Removed from wishlist" : "Saved to wishlist" });
      },
    };
  }, [show]);

  /* Hearts from this person's other devices */
  useEffect(() => { if (accountWishes.get()) void syncWishlist(); }, []);

  const { text, added } = message;
  /* The message waits while someone is pointing at it or has tabbed into it. */
  const hold = () => clearTimeout(timer.current);
  const release = () => hideIn(2500);
  return (
    <Ctx value={store}>
      {children}
      <div ref={box} className={`toast${on ? " is-on" : ""}${added ? " has-item" : ""}`} popover="manual" onPointerEnter={hold} onPointerLeave={release} onFocus={hold} onBlur={release}>
        {added && added.photos.length > 0 && <div className="toast-photos">{added.photos.map((photo) => <Photo key={photo.src} alt="" photo={photo} sizes="48px" />)}</div>}
        <p role="status">{text}</p>
        {added && <Link href="/bag" onClick={() => setOn(false)}>View bag ({plural(added.pieces, "item", "items")})</Link>}
      </div>
    </Ctx>
  );
}
