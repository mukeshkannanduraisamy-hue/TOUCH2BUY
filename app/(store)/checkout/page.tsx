import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSkeleton, CheckoutView } from "@/components/CheckoutView";
import { listAddresses } from "@/lib/accounts";
import { accountsReady, me } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return <div className="wrap page checkout-page"><Suspense fallback={<CheckoutSkeleton />}><MyCheckout /></Suspense></div>;
}

async function MyCheckout() {
  const customer = accountsReady ? await me() : null;
  const account = db && customer ? (await listAddresses(db, customer)).map((a) => ({ name: a.name, mobile: a.mobile, email: a.email, line1: a.line1, line2: a.line2, landmark: a.landmark, city: a.city, state: a.state, pincode: a.pincode })) : undefined;
  return <CheckoutView account={account} email={customer?.email} canSignIn={accountsReady} />;
}
