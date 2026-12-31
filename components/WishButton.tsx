"use client";

import { useState } from "react";
import { useDeviceStore, wishStore } from "@/lib/device-store";
import { Icon } from "./Icon";
import { useStore } from "./StoreProvider";

export function WishButton({ id, name }: { id: string; name: string }) {
  const { toggleWish } = useStore();
  const saved = useDeviceStore(wishStore).includes(id);
  /* It beats when it is pressed, not when a saved one appears. */
  const [beat, setBeat] = useState(false);
  return (
    <button className="tap heart" type="button" data-wish={id} aria-pressed={saved} aria-label={`Save ${name} to wishlist`} onClick={() => { setBeat(!saved); toggleWish(id); }}>
      <b className={beat ? "is-beat" : undefined} onAnimationEnd={() => setBeat(false)}><Icon name="heart" /></b>
    </button>
  );
}
