"use client";

import { useEffect } from "react";
import { syncWishlist } from "@/lib/wish-sync";

/** Stands on the pages of someone who is signed in. */
export function WishSync() {
  useEffect(() => { void syncWishlist(); }, []);
  return null;
}
