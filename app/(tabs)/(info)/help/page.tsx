import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { LastOrder } from "@/components/LastOrder";
import { SizeGuideButton } from "@/components/SizeGuide";
import { getProducts } from "@/lib/catalogue";
import { store } from "@/lib/config";
import { departmentsIn } from "@/lib/departments";
import { inr } from "@/lib/format";
import { known } from "@/lib/unwritten";

export const metadata: Metadata = { title: "Help" };

export default async function HelpPage() {
  /* The page must open even when the products cannot be read. */
  const guides = departmentsIn(await getProducts().catch(() => [])).map((d) => d.name);
  const b = store.business, name = known(b.name), address = known(b.address);
  const contact = ([["Phone", known(b.phone)], ["Email", known(b.email)], ["Address", name && address && `${name}, ${address.join(", ")}`], ["Grievance officer", known(b.grievance)?.join(". ")]] as const).filter(([, says]) => says);
  return (
    <>
      <h1>Help</h1>
      <section id="track"><h2>Track an order</h2>
        <p>Enter the order number and the mobile number you gave, on any phone or computer. The full order page, with the address, opens in the browser you ordered with, or from your account.</p>
        <p className="actions"><Link className="btn" href="/track">Track an order</Link><LastOrder /></p>
      </section>
      <section><h2>Questions and answers</h2>
        <Question q="When will it arrive?"><p>Enter your pincode on any product to see the delivery date. The date is shown again at checkout, before you pay. <Link className="link" href="/shipping">More about shipping</Link></p></Question>
        <Question q="How much is delivery?"><p>Free when the items in your bag cost more than {inr(store.freeDeliveryOver)}. Otherwise it is {inr(store.deliveryFee)}.</p></Question>
        <Question q="How can I pay?"><p>By UPI, card or net banking through Razorpay, or with Cash on Delivery for orders up to {inr(store.codLimit)} in most pincodes. We never see your card number or UPI PIN.</p></Question>
        <Question q="Which size should I take?"><p>The size guide lists body measurements. If you are between two sizes, take the larger one. <SizeGuideButton departments={guides.length ? guides : ["Women"]} /></p></Question>
        <Question q="Can I cancel my order?"><p>Yes, until we pack it. Open the order page and choose “Cancel order”. If you paid online, the full amount goes back to the account you paid from.</p></Question>
        <Question q="Can I return or exchange it?"><p>Yes, within {store.returnDays} days of delivery, unworn and with the tags on. Open the order page and choose what to send back. <Link className="link" href="/returns">How returns work</Link></p></Question>
        <Question q="Do I need an account?"><p>No. An account keeps your orders and addresses together, on any phone or computer. There is no password: we email you a 6-digit code each time you sign in. <Link className="link" href="/account">Your account</Link></p></Question>
        <Question q="My payment went through, but the order did not"><p>Open the order page again after a minute. It changes as soon as the bank confirms. If the items sold out before the payment reached us, we send the full amount back to the account you paid from.</p></Question>
      </section>
      <section id="contact"><h2>Contact us</h2>
        {contact.length > 0 && <dl className="info-dl">{contact.map(([what, says]) => <div key={what}><dt>{what}</dt><dd>{says}</dd></div>)}</dl>}
        {contact.length < 4 && <p className="later">{contact.length ? "The rest of our contact details are" : "Our phone number, email address and postal address are"} added here before the shop opens.</p>}
      </section>
    </>
  );
}

function Question({ q, children }: { q: string; children: React.ReactNode }) {
  return <details className="fgroup"><summary>{q}<Icon name="chevron-down" /></summary>{children}</details>;
}
