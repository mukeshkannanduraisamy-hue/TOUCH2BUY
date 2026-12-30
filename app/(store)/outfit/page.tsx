import type { Metadata } from "next";
import { Suspense } from "react";
import { OutfitBuilder } from "@/components/OutfitBuilder";
import { getProducts } from "@/lib/catalogue";
import { slots } from "@/lib/outfit";
import OutfitSkeleton from "./skeleton";

export const metadata: Metadata = { title: "Build an outfit", description: "Try tops, trousers and dupattas together, then add the whole outfit to your bag." };

export default async function OutfitPage() {
  return <div className="wrap page outfit-page"><Suspense fallback={<OutfitSkeleton />}><OutfitBuilder slots={slots(await getProducts())} /></Suspense></div>;
}
