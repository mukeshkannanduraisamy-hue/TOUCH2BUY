import type { Metadata } from "next";
import { Later } from "@/components/Later";
import { store } from "@/lib/config";
import { inr } from "@/lib/format";

export const metadata: Metadata = { title: "Shipping" };

export default function ShippingPage() {
  return (
    <>
      <h1>Shipping</h1>
      <section><h2>Charges</h2>
        <table><caption className="sr">Delivery charges</caption><thead><tr><th scope="col">Items in your bag</th><th scope="col">Delivery</th></tr></thead>
          <tbody><tr><td>Up to {inr(store.freeDeliveryOver)}</td><td>{inr(store.deliveryFee)}</td></tr><tr><td>More than {inr(store.freeDeliveryOver)}</td><td>Free</td></tr></tbody></table>
        <p>The charge goes by the price of the items before any coupon, so using a coupon never adds a delivery charge. It is shown in your bag before you pay.</p>
      </section>
      <section><h2>Delivery dates</h2>
        <p>Enter your 6-digit pincode on any product, or at checkout, to see the date for your address. We do not deliver on Sundays. If we do not deliver to a pincode yet, we say so before you order.</p>
      </section>
      <section><h2>Cash on Delivery</h2>
        <p>Available for orders up to {inr(store.codLimit)} in most pincodes. The delivery check tells you whether yours is one of them.</p>
      </section>
      <section><h2>Courier and packing</h2>
        <Later>which couriers we use, how many working days pass before a parcel leaves, and what to do when one arrives open or damaged</Later>
      </section>
    </>
  );
}
