import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Photo } from "@/components/bits";
import { BackToBag, FinishPaying } from "@/components/OrderActions";
import { AddressText } from "@/components/AddressForm";
import { OrderProgress } from "@/components/OrderProgress";
import { Totals } from "@/components/Summary";
import { orderPictures } from "@/lib/catalogue";
import { inr, plural, showDay, showTime, sizeText } from "@/lib/format";
import { myOrder } from "@/lib/my-order";
import { CancelOrder, WithdrawReturn } from "@/components/ReturnForms";
import { codBlockedFor, type FullOrder } from "@/lib/orders";
import { db } from "@/lib/db";
import { returnable, type ReturnOf } from "@/lib/returns";
import { reviewsOfOrder } from "@/lib/reviews";
import { ReviewRow } from "@/components/ReviewForm";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

export default function OrderPage({ params }: PageProps<"/order/[number]">) {
  return (
    <div className="wrap page">
      <Suspense fallback={<div role="status"><span className="sr">Loading your order</span><div className="bone h-6 w-32" /><div className="bone mt-2 h-20" /></div>}>
        <OrderContent params={params} />
      </Suspense>
    </div>
  );
}

async function OrderContent({ params }: Pick<PageProps<"/order/[number]">, "params">) {
  const mine = await myOrder((await params).number);
  if (!mine) return (
    <div className="empty">
      <h1>We can’t show this order here</h1>
      <p>To keep addresses private, the full order opens only in the browser that placed it. You can still see where it is with the order number and your mobile number.</p>
      <Link className="btn" href="/track">Track an order</Link>
    </div>
  );
  const { order: o, items, events, held } = mine;
  const pieces = items.reduce((a, i) => a + i.qty, 0);
  const [pictures, back, said] = await Promise.all([orderPictures(items), returnable(db!, o), o.status === "delivered" ? reviewsOfOrder(db!, o.id) : []]);
  return (
    <>
      <Heading {...mine} canReturn={back.open} until={back.until} />
      <OrderProgress status={o.status} events={events} deliverBy={o.deliverBy} />
      <div className="split">
        <div className="order-facts">
          <dl>
            <div><dt>Order number</dt><dd><b>{o.number}</b></dd></div>
            {held && <div><dt>Delivery by</dt><dd>{showDay(o.deliverBy.getTime())}</dd></div>}
            <div><dt>Deliver to</dt><dd><AddressText of={o} /></dd></div>
            <div><dt>Payment</dt><dd>{payment(o, held)}</dd></div>
            {o.courier && <div><dt>Courier</dt><dd>{o.courier}{o.trackingNumber && <><br />Parcel number {o.trackingNumber}</>}</dd></div>}
          </dl>
          {back.asked.length > 0 && <section className="returns" id="returns"><h2>Returns and exchanges</h2>{back.asked.map((r) => <Return key={r.id} of={r} items={items} number={o.number} cod={o.paymentMethod === "cod"} />)}</section>}
          {o.status === "delivered" && <section className="returns" id="review"><h2>Reviews</h2><p>Tell others how it fits and wears. Good or bad, both help.</p><ul className="to-review">{items.map((i, n) => {
            const r = said.find((x) => x.orderItemId === i.id);
            return <ReviewRow key={i.id} number={o.number} item={{ id: i.id, name: i.name, colour: i.colour, size: i.size, photo: pictures[n], ...(r && { review: { stars: r.stars, text: r.text, status: r.status, why: r.why } }) }} />;
          })}</ul></section>}
          {o.status === "placed" && <CancelOrder number={o.number} paid={o.paymentStatus === "paid" && o.total > 0} />}
        </div>
        <div><div className="side">
          <h2>{plural(pieces, "item", "items")}</h2>
          <ul className="mini">{items.map((i, n) => (
            <li key={i.id}><Photo alt="" photo={pictures[n]} sizes="56px" /><div><p><Link className="hover:underline" href={`/product/${i.slug}`}>{i.name}</Link></p><p className="note">{i.colour}, {sizeText(i.size)}{i.qty > 1 && `, quantity ${i.qty}`}</p></div><p>{inr(i.price * i.qty)}</p></li>
          ))}</ul>
          <Totals paid={o.paymentStatus === "paid"} of={{ itemsTotal: o.itemsTotal, coupon: o.couponCode ? { code: o.couponCode, discount: o.discount } : null, deliveryFee: o.deliveryFee, total: o.total }} />
        </div></div>
      </div>
    </>
  );
}

function payment(o: FullOrder["order"], held: boolean) {
  if (o.total === 0) return "Nothing to pay";
  switch (o.paymentStatus) {
    case "paid": return o.paymentMethod === "cod" ? "Paid in cash" : "Paid online";
    case "due": return o.status === "cancelled" ? "Nothing to pay" : `Cash on Delivery: ${inr(o.total)}`;
    case "refund_due": return `Refund of ${inr(o.total)} in progress`;
    case "refunded": return `${inr(o.total)} refunded`;
    case "pending": return held ? "Not paid yet" : "Not paid";
  }
}

const RETURN_SAYS: Record<ReturnOf["status"], string> = { requested: "We are looking at it", approved: "Approved. The courier will collect it", received: "We have it and are checking it", done: "Finished", rejected: "Not accepted", withdrawn: "You stopped this" };

function Return({ of: r, items, number, cod }: { of: ReturnOf; items: FullOrder["items"]; number: string; cod: boolean }) {
  return (
    <article className="return">
      <h3>{r.kind === "refund" ? `Refund of ${inr(r.refund)}` : "Exchange"}: {r.status === "done" ? (r.kind === "refund" ? "money sent" : "new size sent") : RETURN_SAYS[r.status].toLowerCase()}</h3>
      <ul>{r.items.map((x) => { const item = items.find((i) => i.id === x.orderItemId)!; return <li key={x.id}>{x.qty > 1 && `${x.qty} of `}{item.name}, {item.colour.toLowerCase()}, {sizeText(item.size)}{x.newSize && `, for ${sizeText(x.newSize)}`}</li>; })}</ul>
      <p className="note">Asked on {showDay(r.createdAt.getTime())}.{r.kind === "refund" && r.status !== "rejected" && r.status !== "withdrawn" && ` ${r.refundedAt ? `Sent on ${showDay(r.refundedAt.getTime())}` : "Goes"} to ${cod ? r.upi : "the account you paid from"}.${r.refundRef ? ` Reference ${r.refundRef}.` : ""}`}</p>
      {r.answer && <p>{r.answer}</p>}
      {r.status === "requested" && <WithdrawReturn number={number} id={r.id} />}
    </article>
  );
}

function Heading({ order: o, items, events, held, canReturn, until }: FullOrder & { canReturn: boolean; until: number | null }) {
  const lines = items.map((i) => ({ id: i.productId, colour: i.colour, size: i.size, qty: i.qty }));
  if (o.status === "awaiting_payment" || (o.status === "expired" && o.paymentStatus === "pending")) return (
    <div className="order-head">
      <h1>{held ? "Payment not finished" : "This order was not paid for"}</h1>
      {held ? <p>We are holding your items until {showTime(o.heldUntil!.getTime())}. Pay before then to complete the order.</p> : <p>The items are back on sale. If your bank shows that you paid, <Link className="link" href="/help#contact">contact us</Link> with the order number and we will sort it out.</p>}
      <FinishPaying number={o.number} amount={inr(o.total)} open={held} cod={!codBlockedFor(o)} items={lines} code={o.couponCode} />
      {!held && <div className="actions"><BackToBag items={lines} /></div>}
    </div>
  );
  const money = o.paymentStatus === "refunded" ? `We have sent ${inr(o.total)} back to the account you paid from.` : `We are returning ${inr(o.total)} to the account you paid from.`;
  if (o.status === "cancelled" && events.some((e) => e.status === "placed")) return (
    <div className="order-head"><h1>This order was cancelled</h1><p>{o.paymentStatus === "refund_due" || o.paymentStatus === "refunded" ? `${money} Banks can take a few days to show it.` : "There is nothing to pay."}</p>
      <div className="actions"><BackToBag className="btn btn-line" items={lines}>Buy these again</BackToBag></div></div>
  );
  if (o.paymentStatus === "refund_due" || o.paymentStatus === "refunded") return (
    <div className="order-head"><h1>We could not complete this order</h1><p>Your payment reached us after we had stopped holding the items, so the order could not go ahead. {money}</p></div>
  );
  if (o.status === "cancelled") return <div className="order-head"><h1>This order was cancelled</h1><p>Nothing was charged.</p></div>;
  const said: Partial<Record<typeof o.status, [string, string]>> = {
    placed: ["Order placed", o.total === 0 ? "Thank you. Your coupon covered everything, so there is nothing to pay." : o.paymentStatus === "paid" ? `Thank you. We have received your payment of ${inr(o.total)}.` : `Thank you. Keep ${inr(o.total)} ready to pay when it arrives.`],
    packed: ["Packed and ready to go", "The courier collects it next."],
    shipped: ["On its way", `It should reach you by ${showDay(o.deliverBy.getTime())}.`],
    out_for_delivery: ["Out for delivery today", o.paymentStatus === "due" ? `Keep ${inr(o.total)} ready.` : "The courier will call you when they are near."],
    delivered: ["Delivered", canReturn ? `You can return or exchange until ${showDay(until!)}.` : "Thank you for shopping with us."],
  };
  const [title, text] = said[o.status]!;
  return (
    <div className={o.status === "placed" ? "order-head is-placed" : "order-head"}>
      <h1>{title}</h1>
      <p>{text}</p>
      {o.status === "placed" && <p className="note">Test store: nothing will be sent. {o.customerId ? <>This order is kept in <Link className="link" href="/account/orders">your account</Link>, so you can open it on any phone or computer.</> : <>To see this order on another phone or computer, use <Link className="link" href="/track">Track an order</Link> with the number <b className="whitespace-nowrap">{o.number}</b> and your mobile number.</>}</p>}
      <div className="actions">
        {canReturn && <Link className="btn" href={`/order/${o.number}/return`}>Return or exchange</Link>}
        {o.status === "delivered" ? <BackToBag className="btn btn-line" items={lines}>Buy again</BackToBag> : <Link className="btn btn-line" href="/shop">Continue shopping</Link>}
      </div>
    </div>
  );
}
