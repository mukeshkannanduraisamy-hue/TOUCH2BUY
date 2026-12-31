import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Photo } from "@/components/bits";
import { BackToBag, FinishPaying } from "@/components/OrderActions";
import { Totals } from "@/components/Summary";
import { isDrawn } from "@/lib/catalogue";
import { store } from "@/lib/config";
import { inr, plural, showDay, showTime, sizeText } from "@/lib/format";
import { myOrder } from "@/lib/my-order";
import { pictureOf } from "@/lib/pictures";
import { codBlockedFor, type FullOrder } from "@/lib/orders";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

export default function OrderPage({ params }: PageProps<"/order/[number]">) {
  return (
    <div className="wrap page">
      <nav className="steps" aria-label="Checkout progress">
        <span><Link href="/bag"><i>1</i>Bag</Link></span>
        <span><i>2</i>Delivery &amp; payment</span>
        <span className="is-on"><i>3</i>Confirmation</span>
      </nav>
      <Suspense fallback={<div role="status"><span className="sr">Loading your order</span><div className="bone h-6 w-32" /><div className="bone mt-2 h-20" /></div>}>
        <OrderContent params={params} />
      </Suspense>
    </div>
  );
}

async function OrderContent({ params }: Pick<PageProps<"/order/[number]">, "params">) {
  const mine = await myOrder((await params).number);
  if (!mine) {
    return (
      <div className="empty">
        <h1>We can’t show this order here</h1>
        <p>To keep addresses private, an order opens only in the browser that placed it. Check the order number, or open the link on the device you used.</p>
        <div className="actions">
          <Link className="btn" href="/shop">See all clothing</Link>
          <Link className="btn btn-line" href="/admin">View Demo Orders</Link>
        </div>
      </div>
    );
  }
  const { order: o, items, held } = mine;
  const coming = held || (o.status !== "awaiting_payment" && o.status !== "expired" && o.status !== "cancelled");
  const pieces = items.reduce((a, i) => a + i.qty, 0);
  return (
    <>
      <Heading {...mine} />
      <div className="split">
        <div className="order-facts">
          <dl>
            <div><dt>Order number</dt><dd><b>{o.number}</b></dd></div>
            {coming && <div><dt>Delivery by</dt><dd>{showDay(o.deliverBy.getTime())}</dd></div>}
            <div><dt>Deliver to</dt><dd>{o.name}<br />{o.line1}, {o.line2}<br />{o.landmark && <>{o.landmark}<br /></>}{o.city}, {o.state} {o.pincode}<br />{o.mobile}</dd></div>
            <div><dt>Payment</dt><dd>{payment(o, held)}</dd></div>
          </dl>
        </div>
        <div>
          <div className="side">
            <h2>{plural(pieces, "item", "items")}</h2>
            <ul className="mini">
              {items.map((i) => (
                <li key={i.id}>
                  <Photo alt={`${i.name} in ${i.colour.toLowerCase()}`} photo={pictureOf({ id: i.productId, name: i.name, category: "", drawn: isDrawn(i.productId, i.colour) }, i.colour)} sizes="52px" />
                  <div>
                    <p><Link className="link" style={{ color: "var(--ink)" }} href={`/product/${i.slug}`}>{i.name}</Link></p>
                    <p className="note">{i.colour}, {sizeText(i.size)}{i.qty > 1 && ` × ${i.qty}`}</p>
                  </div>
                  <p>{inr(i.price * i.qty)}</p>
                </li>
              ))}
            </ul>
            <Totals paid={o.paymentStatus === "paid"} of={{ itemsTotal: o.itemsTotal, coupon: o.couponCode ? { code: o.couponCode, discount: o.discount } : null, deliveryFee: o.deliveryFee, total: o.total }} />
          </div>
        </div>
      </div>
    </>
  );
}

function payment(o: FullOrder["order"], held: boolean) {
  switch (o.paymentStatus) {
    case "paid": return "Paid online";
    case "due": return `Cash on Delivery: ${inr(o.total)}`;
    case "refund_due": return `Refund of ${inr(o.total)} in progress`;
    case "refunded": return `${inr(o.total)} refunded`;
    case "pending": return held ? "Not paid yet" : "Not paid";
  }
}

function Heading({ order: o, items, held }: FullOrder) {
  if (o.status === "awaiting_payment" || (o.status === "expired" && o.paymentStatus === "pending")) {
    return (
      <div className="order-head">
        <h1>{held ? "Payment not finished" : "This order was not paid for"}</h1>
        {held ? (
          <p>We are holding your items until {showTime(o.heldUntil!.getTime())}. Pay before then to complete the order.</p>
        ) : (
          <p>The items are back on sale. If your bank shows that you paid, <Link className="link" href="/help#contact">contact us</Link> with the order number and we will sort it out.</p>
        )}
        <FinishPaying number={o.number} amount={inr(o.total)} open={held} cod={!codBlockedFor(o)} />
        {!held && <div className="actions"><BackToBag items={items.map((i) => ({ id: i.productId, colour: i.colour, size: i.size, qty: i.qty }))} /></div>}
      </div>
    );
  }
  if (o.paymentStatus === "refund_due" || o.paymentStatus === "refunded") {
    return (
      <div className="order-head">
        <h1>We could not complete this order</h1>
        <p>Your payment reached us after we had stopped holding the items, and they were no longer available at the same price. {o.paymentStatus === "refunded" ? `We have sent ${inr(o.total)} back to the account you paid from.` : `We are returning ${inr(o.total)} to the account you paid from.`}</p>
      </div>
    );
  }
  if (o.status === "cancelled") {
    return <div className="order-head"><h1>This order was cancelled</h1><p>Nothing was charged.</p></div>;
  }
  return (
    <div className="order-head">
      <h1>Order placed</h1>
      <p>{o.paymentStatus === "paid" ? `We have received your payment of ${inr(o.total)}.` : `Keep ${inr(o.total)} ready to pay when it arrives.`} You have {store.returnDays} days after delivery to return or exchange.</p>
      <p className="note">Test store: nothing will be shipped. Keep your order number for reference.</p>
    </div>
  );
}
