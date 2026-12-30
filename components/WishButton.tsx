"use client";

import { useDeviceStore, wishStore } from "@/lib/device-store";
import { Icon } from "./Icon";
import { useStore } from "./StoreProvider";

export function WishButton({ id, name }: { id: string; name: string }) {
  const { toggleWish } = useStore();
  const saved = useDeviceStore(wishStore).includes(id);
  return (
    <button className="tap heart" type="button" data-wish={id} aria-pressed={saved} aria-label={`Save ${name} to wishlist`} onClick={() => toggleWish(id)}>
      <b><Icon name="heart" /></b>
    </button>
  );
}
