import type { Metadata } from "next";
import Link from "next/link";
import { Later } from "@/components/Later";
import { store } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy</h1>
      <p className="note draft">Draft. It describes how this store works today. The owner should have it checked before the store opens.</p>
      <section><h2>What we ask for</h2>
        <p>To deliver an order we ask for a name, mobile number, address and pincode. Email is optional. We use these to deliver the order and to contact you about it. If you return something you paid for in cash, we ask for a UPI ID to send the money to.</p>
        <p>You can shop without an account. If you make one, we keep your email address, and the name, mobile number, addresses and wishlist you save. You can change or remove the saved details in your account.</p>
      </section>
      <section><h2>What stays on your device</h2>
        <p>Your bag, pincode, coupon code, last order number, the products you looked at, the last words you searched for and the measurements you give the size guide are kept in your browser, not on our servers. So is your wishlist, unless you sign in: then it is kept in your account too, and signing out takes it off the device. Clearing your browser’s site data removes them. One cookie lets this browser open your order page. If you sign in, another keeps you signed in for {store.signedInDays} days, and a third remembers for a year that this browser has signed in before, which stops strangers from using up your sign-in codes. There are no advertising or tracking cookies.</p>
      </section>
      <section><h2>Payments</h2>
        <p>Online payments are handled by Razorpay. Your card number, UPI PIN and bank login go to Razorpay and never reach us. We send Razorpay the amount, and your name, mobile number and email so you do not have to type them twice.</p>
      </section>
      <section><h2>Emails</h2>
        <p>Sign-in codes are sent through Resend, an email company, which receives your email address and the code. We send no advertising.</p>
      </section>
      <section><h2>Preventing misuse</h2>
        <p>With each order and each sign-in code we keep a code made from your internet connection, to stop anyone placing large numbers of orders they never pay for, or asking for codes again and again. The internet address itself is not stored, and the code cannot be turned back into it.</p>
      </section>
      <section><h2>How long we keep it, and your choices</h2>
        <Later>how long order records are kept, and how you can see, correct or delete your details</Later>
        <p>For anything about your data, <Link className="link" href="/help#contact">contact {store.name}</Link>.</p>
      </section>
    </>
  );
}
