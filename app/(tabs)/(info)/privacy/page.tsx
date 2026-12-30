import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy</h1>
      <p className="note draft">Draft. It describes how this store works today. The owner should have it checked before the store opens.</p>
      <section><h2>What we ask for</h2>
        <p>To deliver an order we ask for a name, mobile number, address and pincode. Email is optional. We use these to deliver the order and to contact you about it.</p>
      </section>
      <section><h2>What stays on your device</h2>
        <p>Your bag, wishlist, pincode, coupon code, last order number, the products you looked at and the measurements you give the size guide are kept in your browser, not on our servers. Clearing your browser’s site data removes them. One cookie lets this browser open your order page. There are no advertising or tracking cookies.</p>
      </section>
      <section><h2>Payments</h2>
        <p>Online payments are handled by Razorpay. Your card number, UPI PIN and bank login go to Razorpay and never reach us. We send Razorpay the amount, and your name, mobile number and email so you do not have to type them twice.</p>
      </section>
      <section><h2>Preventing misuse</h2>
        <p>With each order we keep a code made from your internet connection, to stop anyone placing large numbers of orders they never pay for. The internet address itself is not stored, and the code cannot be turned back into it.</p>
      </section>
      <section><h2>How long we keep it, and your choices</h2>
        <p>[How long order records are kept, and how customers can ask to see, correct or delete their details.] For anything about your data, <Link className="link" href="/help#contact">contact {store.name}</Link>.</p>
      </section>
    </>
  );
}
