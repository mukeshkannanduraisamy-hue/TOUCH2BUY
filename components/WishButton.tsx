"use client";

import { useDeviceStore, wishStore } from "@/lib/device-store";
import { Icon } from "./Icon";
import { useStore } from "./StoreProvider";

export function WishButton({ id, name, className = "wish" }: { id: string; name: string; className?: string }) {
  const { toggleWish } = useStore();
  const saved = useDeviceStore(wishStore).includes(id);
  return (
    <button
      className={className}
      type="button"
      data-wish={id}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={() => toggleWish(id)}
    >
      <Icon name="heart" />
    </button>
  );
}
