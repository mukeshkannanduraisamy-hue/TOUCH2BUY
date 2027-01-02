import type { Metadata } from "next";
import Link from "next/link";
import { Later } from "@/components/Later";
import { store } from "@/lib/config";
import { inr } from "@/lib/format";
import { known } from "@/lib/unwritten";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  const name = known(store.business.name), address = known(store.business.address);
  return (
    <>
      <h1>Terms</h1>
      <p className="note draft">Draft. It describes how this store works today. The owner should have it checked before the store opens.</p>
      <section><h2>Who you are buying from</h2>{name && address && <p>{name}, {address.join(", ")}.</p>}<Later>{name && address ? "our GSTIN" : "our registered business name, our address and our GSTIN"}</Later></section>
      <section><h2>Prices</h2><p>All prices are in Indian rupees and include all taxes. Delivery is added in your bag when it applies. You pay the price shown when you place the order, even if it changes later.</p></section>
      <section><h2>Orders</h2>
        <p>If you pay online, we hold your items for {store.holdMinutes} minutes while you pay. If the payment does not arrive in time, they go back on sale. If a late payment reaches us after an item has sold out, or its price has changed, we refund the full amount.</p>
        <p>One order can have up to {store.piecesPerOrder} pieces, and up to {store.maxQty} of the same one. One mobile number can place up to {store.ordersPerDay} orders a day. Cash on Delivery is for orders up to {inr(store.codLimit)}.</p>
      </section>
      <section><h2>Coupons</h2><p>One coupon can be used on each order. Its conditions are checked when you apply it and again when you order.</p></section>
      <section><h2>Cancelling and returns</h2><p>You can cancel an order until we pack it. After delivery, see <Link className="link" href="/returns">returns and exchanges</Link>.</p></section>
      <section><h2>Law and disputes</h2><Later>which law applies, which courts decide, and how we handle a complaint</Later></section>
    </>
  );
}
