import { useEffect, useState } from "react";
import { quoteBag, type BagQuote } from "@/app/actions/bag";
import { bagStore, codeStore, sameLine, useDeviceStore, useHydrated } from "./device-store";
import { plural, sizeText } from "./format";
import type { BagLine } from "./types";

/** Brings the bag in line with what is in stock, and says what changed. Sold-out items stay, for the shopper to deal with. */
function correct(bag: BagLine[], q: BagQuote): string[] {
  const less = q.lines.filter((l) => l.qty > 0 && l.qty < l.asked);
  if (!less.length && !q.gone) return [];
  bagStore.set(bag.flatMap((l) => { const now = q.lines.find((x) => sameLine(x, l)); return now ? [now.qty > 0 ? { ...l, qty: now.qty } : l] : []; }));
  return [
    ...less.map((l) => `Only ${l.available} left of ${l.name} in ${l.colour.toLowerCase()}, ${sizeText(l.size)}, so the quantity is now ${l.qty}.`),
    ...(q.gone ? [`${plural(q.gone, "item is", "items are")} no longer sold, so we took ${q.gone === 1 ? "it" : "them"} out.`] : []),
  ];
}

/** Keeps the bag priced by the server. While a new price is on its way, the last one stays on screen. */
export function useQuote(pincode = "") {
  const hydrated = useHydrated();
  const lines = useDeviceStore(bagStore);
  const code = useDeviceStore(codeStore);
  const [tries, setTries] = useState(0);
  const [notes, setNotes] = useState<string[]>([]);
  const [got, setGot] = useState<{ quote: BagQuote | null; failed: boolean; from: [BagLine[], string, string, number] | null }>({ quote: null, failed: false, from: null });

  useEffect(() => {
    if (!hydrated || !lines.length) return;
    let live = true;
    const from: [BagLine[], string, string, number] = [lines, code, pincode, tries];
    quoteBag(lines, code, pincode).then((quote) => {
      if (!live) return;
      const news = correct(lines, quote);
      if (news.length) setNotes(news);
      setGot({ quote, failed: false, from });
    }, () => { if (live) setGot((g) => ({ ...g, failed: true, from })); });
    return () => { live = false; };
  }, [hydrated, lines, code, pincode, tries]);

  const f = got.from;
  const pending = !f || f[0] !== lines || f[1] !== code || f[2] !== pincode || f[3] !== tries;
  return { hydrated, lines, code, quote: got.quote, notes, failed: got.failed && !pending, pending, reload: () => setTries((n) => n + 1) };
}
