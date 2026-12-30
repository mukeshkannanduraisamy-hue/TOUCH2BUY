"use client";

import Link from "next/link";
import { bagStore, useDeviceStore, wishStore } from "@/lib/device-store";
import { plural } from "@/lib/format";
import { Icon } from "./Icon";
import type { IconName } from "./icons";

export function CountLink({ page, name, icon }: { page: "bag" | "wishlist"; name: string; icon: IconName }) {
  const lines = useDeviceStore(bagStore);
  const saved = useDeviceStore(wishStore);
  const n = page === "bag" ? lines.reduce((a, l) => a + l.qty, 0) : saved.length;
  return (
    <Link className="tap" href={`/${page}`} aria-label={n ? `${name}, ${plural(n, "item", "items")}` : name}>
      <Icon name={icon} />
      {n > 0 && <em key={n} data-count={page}>{n}</em>}
    </Link>
  );
}
