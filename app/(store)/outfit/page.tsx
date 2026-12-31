import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OutfitBuilder } from "@/components/OutfitBuilder";
import { getProducts } from "@/lib/catalogue";
import { canBuild, slots } from "@/lib/outfit";
import OutfitSkeleton from "./skeleton";

export const metadata: Metadata = { title: "Build an outfit", description: "Try tops, trousers and dupattas together, then add the whole outfit to your bag." };

export default async function OutfitPage() {
  const pieces = slots(await getProducts());
  if (!canBuild(pieces)) return <div className="wrap page"><div className="empty"><h1>Build an outfit</h1><p>This needs a top and trousers that are in stock. There is nothing to put together right now.</p><Link className="btn" href="/shop">See all clothing</Link></div></div>;
  return <div className="wrap page outfit-page"><Suspense fallback={<OutfitSkeleton />}><OutfitBuilder slots={pieces} /></Suspense></div>;
}
