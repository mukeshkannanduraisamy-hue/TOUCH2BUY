"use client";

import { bagStore, useDeviceStore, wishStore } from "@/lib/device-store";
import { plural } from "@/lib/format";
import { Icon } from "./Icon";
import type { IconName } from "./icons";
import { useStore } from "./StoreProvider";

/* Stands in for pages that arrive in later steps, and says so. Remove each use as its page is built. */
export function SoonButton({ page, className, children }: { page: string; className?: string; children: React.ReactNode }) {
  const { say } = useStore();
  return <button type="button" className={className} data-soon={page} onClick={() => say(`The ${page} page is coming in a later step.`)}>{children}</button>;
}

export function CountButton({ page, name, icon }: { page: "bag" | "wishlist"; name: string; icon: IconName }) {
  const { say } = useStore();
  const lines = useDeviceStore(bagStore);
  const saved = useDeviceStore(wishStore);
  const n = page === "bag" ? lines.reduce((a, l) => a + l.qty, 0) : saved.length;
  const items = plural(n, "item", "items");
  return (
    <button type="button" className="tap" data-soon={page} aria-label={n ? `${name}, ${items}` : name} onClick={() => say(`${n ? `${items} in your ${page}. ` : ""}The ${page} page is coming in the next step.`)}>
      <Icon name={icon} />
      {n > 0 && <em data-count={page}>{n}</em>}
    </button>
  );
}
