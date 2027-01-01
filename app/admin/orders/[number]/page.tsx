import type { Metadata } from "next";
import Link from "next/link";
import { endOrder, noteOrder, retryRefund, sendParcel, stepOrder } from "@/app/actions/admin";
import { AddressText } from "@/components/AddressForm";
import { Photo } from "@/components/bits";
import { Icon } from "@/components/Icon";
import { Ask, Do } from "@/components/office/Ask";
import { Office, PageHead } from "@/components/office/Office";
import { NoteForm } from "@/components/office/NoteForm";
import { Payment, Status } from "@/components/office/Status";
import { orderPictures } from "@/lib/catalogue";
import { dayOf, startOf } from "@/lib/dates";
import { inr, plural, showDay, showTime, sizeText } from "@/lib/format";
import { orderDetail } from "@/lib/office";
import { ORDER_WORD, RETURN_WORD } from "@/lib/office-words";
import type { Order } from "@/lib/orders";
import { skuOf } from "@/lib/stock-code";

export async function generateMetadata({ params }: PageProps<"/admin/orders/[number]">): Promise<Metadata> { return { title: `Order ${(await params).number.slice(0, 12)}` }; }

export default function OrderPage({ params }: PageProps<"/admin/orders/[number]">) {
  return <Office need="orders">{async ({ db, may }) => {
    const found = await orderDetail(db, (await params).number);
    if (!found) return <div className="empty"><h1>No such order</h1><p>Check the number, or search for the shopper’s name or mobile number.</p><Link className="btn" href="/admin/orders">All orders</Link></div>;
    const { order: o, items, events, returns, past } = found;
    const pictures = await orderPictures(items);
    const open = ["placed", "packed", "shipped", "out_for_delivery"].includes(o.status);
    const late = open && o.deliverBy < startOf(dayOf(new Date()));
    const when = (d: Date) => `${showDay(d.getTime())}, ${showTime(d.getTime())}`;
    return (
      <>
        <PageHead title={<>Order <span className="code-in">{o.number}</span></>} back={{ href: "/admin/orders", name: "All orders" }} note={<><Status order={{ ...o, late }} payment />. Placed {when(o.createdAt)}{open && <>, promised by {showDay(o.deliverBy.getTime())}</>}.</>}>
          <Steps o={o} />
        </PageHead>
        <div className="office-main-side">
          <div>
            <section className="office-part" aria-labelledby="items"><h2 id="items">{plural(items.reduce((a, i) => a + i.qty, 0), "piece", "pieces")}</h2>
              <ul className="order-items">{items.map((i, n) => (
                <li key={i.id}><Photo alt="" photo={pictures[n]} sizes="64px" /><div><Link className="row-link-plain" href={may("products") ? `/admin/products/${i.productId}` : `/product/${i.slug}`}>{i.name}</Link><span className="block">{i.colour}, {sizeText(i.size)}</span><span className="note">{skuOf(i)}</span></div><p className="r">{i.qty > 1 && <b>{i.qty} x </b>}{inr(i.price)}</p></li>
              ))}</ul>
              <dl className="sums"><div><dt>Pieces</dt><dd>{inr(o.itemsTotal)}</dd></div>{o.discount > 0 && <div><dt>Coupon {o.couponCode}</dt><dd>−{inr(o.discount)}</dd></div>}<div><dt>Delivery</dt><dd>{o.deliveryFee ? inr(o.deliveryFee) : "Free"}</dd></div><div className="grand"><dt>Total</dt><dd>{inr(o.total)}</dd></div></dl>
            </section>
            {returns.length > 0 && <section className="office-part" aria-labelledby="back"><h2 id="back">Returns and exchanges</h2><ul className="plain-rows">{returns.map((r) => <li key={r.id}><Link className="link" href={`/admin/returns/${r.id}`}>{r.kind === "refund" ? `Refund of ${inr(r.refund)}` : "Exchange"}</Link><span>{RETURN_WORD[r.status]}</span></li>)}</ul></section>}
            <section className="office-part" aria-labelledby="story"><h2 id="story">What happened</h2>
              <ol className="story">{events.toReversed().map((e) => <li key={e.id}><b>{did(e)}</b>{e.status && e.note && e.note !== did(e) && <span>{e.note}</span>}<span className="note">{when(e.at)}{e.by && ` by ${e.by}`}</span></li>)}</ol>
            </section>
          </div>
          <div className="office-aside">
            <section><h2>Shopper</h2><p><AddressText of={o} /></p>
              <p className="reach-out"><a className="link" href={`tel:+91${o.mobile}`}>Call this number</a>{o.email && <a className="link" href={`mailto:${o.email}`}>{o.email}</a>}</p>
              <p className="note">{past.all <= 1 ? "The first order from this mobile number." : `${past.all} orders from this mobile number${past.cancelled ? `, ${past.cancelled} cancelled` : ""}.`} {past.all > 1 && <Link className="link" href={`/admin/orders?q=${o.mobile}`}>See them</Link>}</p>
            </section>
            <section><h2>Payment</h2><p><Payment order={o} />{o.paymentStatus === "due" && open && <>: collect <b>{inr(o.total)}</b></>}</p>{o.razorpayPaymentId && <p className="note break-all">Razorpay payment {o.razorpayPaymentId}</p>}
              {o.paymentStatus === "refund_due" && <Ask className="btn" label="Send the refund" title="Send the refund again?" text={<p>Razorpay sends {inr(o.total)} back to the account the shopper paid from. If an earlier try did go through, nothing is sent twice.</p>} submit={`Send ${inr(o.total)}`} done="Refund sent" action={retryRefund.bind(null, o.id)} />}
            </section>
            {o.courier && <section><h2>Parcel</h2><p>{o.courier}{o.trackingNumber && <span className="block break-all">Parcel number {o.trackingNumber}</span>}</p></section>}
            <section><h2>Note for the team</h2><NoteForm key={o.teamNote} note={o.teamNote ?? ""} action={noteOrder.bind(null, o.id)} /></section>
          </div>
        </div>
      </>
    );
  }}</Office>;
}

/** What can be done next, with the usual next step first. */
function Steps({ o }: { o: Order }) {
  const to = (s: Order["status"]) => stepOrder.bind(null, o.id, s);
  const slip = <Link className="btn btn-line" href={`/admin/orders/${o.number}/slip`}><Icon name="printer" />Packing slip</Link>;
  const back = (s: Order["status"], name: string) => <Do className="link" action={to(s)} done={`Moved back to “${name}”`}>Move back to “{name}”</Do>;
  const cash = o.paymentStatus === "due";
  const delivered = cash ? <Ask className={o.status === "shipped" ? "btn btn-line" : "btn"} label="Mark as delivered" title={`Was ${inr(o.total)} collected?`} text={<p>This order is Cash on Delivery. Mark it as delivered once the courier has the money. The shopper can then ask for a return.</p>} submit="Yes, delivered and paid" done="Marked as delivered" action={to("delivered")} />
    : <Do className={o.status === "shipped" ? "btn btn-line" : "btn"} action={to("delivered")} done="Marked as delivered">Mark as delivered</Do>;
  const courier = (
    <Ask className="btn" label="Send parcel" title="Send this parcel" submit="Mark as sent" done="Marked as sent" action={sendParcel.bind(null, o.id)}>
      <div className="field"><label htmlFor="courier">Courier</label><input id="courier" name="courier" maxLength={60} defaultValue={o.courier ?? ""} autoComplete="on" /></div>
      <div className="field"><label htmlFor="tracking">Parcel number (optional)</label><input id="tracking" name="tracking" maxLength={60} defaultValue={o.trackingNumber ?? ""} autoComplete="off" autoCapitalize="characters" spellCheck={false} /><p className="note">The shopper sees both on the order page.</p></div>
    </Ask>
  );
  const cancel = <Ask className="link" label="Cancel order" title={`Cancel order ${o.number}?`} text={<p>{cancelText(o)}</p>} submit="Cancel the order" done="Order cancelled" action={endOrder.bind(null, o.id)}><div className="field"><label htmlFor="why">Why?</label><input id="why" name="why" maxLength={200} autoComplete="off" /><p className="note">Only the team sees this.</p></div></Ask>;
  switch (o.status) {
    case "placed": return <><Do action={to("packed")} done="Marked as packed">Mark as packed</Do>{slip}{cancel}</>;
    case "packed": return <>{courier}{slip}{back("placed", ORDER_WORD.placed)}{cancel}</>;
    case "shipped": return <><Do action={to("out_for_delivery")} done="Marked as out for delivery">Mark as out for delivery</Do>{delivered}{back("packed", ORDER_WORD.packed)}{cancel}</>;
    case "out_for_delivery": return <>{delivered}{back("shipped", ORDER_WORD.shipped)}{cancel}</>;
    default: return null;
  }
}

/** An event in words. The store's own first note already says what happened. Without a status, the note is all there is. */
const did = (e: { status: Order["status"] | null; note: string | null; by: string | null }) => (!e.status ? e.note : e.status === "placed" ? (!e.by && e.note) || "Moved back to “To pack”" : e.status === "packed" ? "Packed" : e.status === "shipped" ? "Sent" : ORDER_WORD[e.status]);

/** What cancelling will do, said before it is done. */
function cancelText(o: Order) {
  const stock = o.status === "placed" || o.status === "packed" ? "The pieces go back on sale." : "Do this only once the parcel is back with you, because the pieces go on sale again at once.";
  return `${stock} ${o.paymentStatus === "paid" && o.total > 0 ? `${inr(o.total)} is sent back to the account the shopper paid from.` : "Nothing was paid, so there is nothing to refund."} This cannot be undone.`;
}
