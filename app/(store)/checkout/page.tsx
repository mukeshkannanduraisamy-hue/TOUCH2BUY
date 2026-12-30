import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSkeleton, CheckoutView } from "@/components/CheckoutView";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return <div className="wrap page checkout-page"><Suspense fallback={<CheckoutSkeleton />}><CheckoutView /></Suspense></div>;
}
