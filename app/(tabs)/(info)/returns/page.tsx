import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/bits";
import { store } from "@/lib/config";
import { MAKING } from "@/lib/scenes";

export const metadata: Metadata = { title: "Returns and exchanges" };

export default function ReturnsPage() {
  return (
    <>
      <h1>Returns and exchanges</h1>
      <p className="lead">You have {store.returnDays} days from delivery to return or exchange anything unworn, with its tags on. We collect it from your address.</p>
      <Photo alt={MAKING.family.alt} photo={MAKING.family} className="info-photo" sizes="(min-width: 1024px) 720px, 100vw" eager />
      <section><h2>How to send something back</h2>
        <ol className="info-steps">
          <li><b>Tell us.</b> Open the order from <Link className="link" href="/account/orders">your account</Link>, or in the browser you ordered with, and choose “Return or exchange”. You have {store.returnDays} days from delivery. If you cannot open it, <Link className="link" href="/help#contact">contact us</Link> with your order number.</li>
          <li><b>Pack it.</b> Fold it into the bag it came in, with the tags still on.</li>
          <li><b>Hand it over.</b> The courier collects it from the address we delivered to.</li>
          <li><b>Get your refund or new size.</b> We check the piece when it reaches us, then send the money or the new size. We keep the new size aside for you from the day you ask. The order page shows each step.</li>
        </ol>
      </section>
      <section><h2>Refunds</h2>
        <p>If you paid online, the money goes back to the account or card you paid with. If you paid in cash, we send it to the UPI ID you give us. You get back what you paid for the pieces you return, with any coupon shared across the order. The delivery charge is not refunded. [Number of working days a refund takes]</p>
      </section>
      <section><h2>What cannot be returned</h2>
        <p>Anything worn, washed or altered, or without its tags. [Other items you do not take back, such as stitched blouses]</p>
      </section>
      <section><h2>Wrong or damaged item</h2>
        <p>[What to send you, and how quickly you replace or refund it]</p>
      </section>
    </>
  );
}
