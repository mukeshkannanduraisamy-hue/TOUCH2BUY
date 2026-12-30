import type { Metadata } from "next";
import { WishlistView } from "@/components/WishlistView";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return <div className="wrap page"><h1>Wishlist</h1><WishlistView /></div>;
}
