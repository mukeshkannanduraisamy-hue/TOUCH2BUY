"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { store } from "@/lib/config";
import { PINCODE } from "@/lib/delivery";
import { orderStore, pinStore, sameLine, setQty, useDeviceStore, wishStore } from "@/lib/device-store";
import { wishesChanged } from "@/lib/wish-sync";
import { inr, plural, sizeText } from "@/lib/format";
import type { Quote, QuoteLine } from "@/lib/pricing";
import { useQuote } from "@/lib/use-quote";
import { stickyColumn } from "@/lib/sticky-column";
import { Photo, Price } from "./bits";
import { Icon } from "./Icon";
import { Qty } from "./Qty";
import { Recent } from "./Recent";
import { CouponBox, FreeDeliveryHint, Notes, Totals } from "./Summary";
import { useStore } from "./StoreProvider";

/** `ideas`: what to show under an empty bag. */
export function BagView({ ideas }: { ideas: React.ReactNode }) {
  const pincode = useDeviceStore(pinStore);
  const { hydrated, lines, code, quote: q, notes, failed, pending, reload } = useQuote(pincode);
  const lastOrder = useDeviceStore(orderStore);
  const heading = useRef<HTMLHeadingElement>(null);
  const pieces = lines.reduce((a, l) => a + l.qty, 0);
  const head = <h1 ref={heading} tabIndex={-1}>Bag</h1>;

  if (hydrated && !lines.length) return <>{head}<Notes notes={notes} /><div className="empty"><p>Your bag is empty</p>{lastOrder && <p>Your last order was <Link className="link" href={`/order/${lastOrder}`}>{lastOrder}</Link>.</p>}<Link className="btn" href="/shop">See all products</Link></div><Recent />{ideas}</>;
  if (failed && !q) return <>{head}<div className="empty" role="alert"><p>Your bag did not load. Everything in it is safe.</p><button className="btn" type="button" onClick={reload}>Try again</button></div></>;
  if (!q) return <>{head}<BagSkeleton /></>;

  const shown = q.lines.filter((l) => lines.some((x) => sameLine(x, l)));
  const soldOut = shown.filter((l) => l.qty === 0);
  const after = () => heading.current?.focus();
  const action = soldOut.length
    ? <button className="btn btn-full" type="button" onClick={() => { soldOut.forEach((l) => setQty(l, 0)); after(); }}>Remove sold-out {soldOut.length === 1 ? "item" : "items"}</button>
    : <Link className="btn btn-full" href="/checkout">Checkout</Link>;

  return (
    <>
      {head}
      <p className="count" role="status">{plural(pieces, "item", "items")}</p>
      {failed && <p className="error" role="alert"><Icon name="circle-alert" />Prices did not update. <button className="link" type="button" onClick={reload}>Try again</button></p>}
      <Notes notes={notes} />
      <div className="split" aria-busy={pending}>
        <ul className="lines">{shown.map((l) => <Line key={`${l.id}-${l.colour}-${l.size}`} line={l} asked={lines.find((x) => sameLine(x, l))?.qty ?? l.qty} after={after} />)}</ul>
        <div><div ref={stickyColumn} className="side">
          <h2>Summary</h2>
          <Totals of={q} />
          <Saved lines={shown} quote={q} />
          <FreeDeliveryHint quote={q} />
          <CouponBox quote={q} code={code} pending={pending} />
          <BagPinCheck pincode={pincode} quote={q} pending={pending} />
          <div className="only-desktop">{action}</div>
          <ul className="short">
            <li><Icon name="rotate-ccw" /><span>Return or exchange within {store.returnDays} days of delivery</span></li>
          </ul>
        </div></div>
      </div>
      <Recent without={lines.map((l) => l.id)} />
      <div className="bottom-bar buy only-mobile"><p><span className="sr">Total </span><b>{inr(q.total)}</b></p>{action}</div>
    </>
  );
}

/** `asked` is the quantity on this device. It changes with each tap, before the server has priced it. */
function Line({ line: l, asked, after }: { line: QuoteLine; asked: number; after: () => void }) {
  const { say } = useStore();
  const most = Math.min(l.available, store.maxQty);
  const remove = (message: string) => { setQty(l, 0); say(message); after(); };
  const keep = () => { const w = wishStore.get(); if (!w.includes(l.id)) { wishStore.set([...w, l.id]); wishesChanged(); } remove("Moved to wishlist"); };
  return (
    <li className="line" data-line={l.id}>
      <Link href={`/product/${l.slug}`} tabIndex={-1} aria-hidden="true"><Photo label="Photo" alt="" photo={l.photo} sizes="96px" /></Link>
      <div>
        <h2><Link href={`/product/${l.slug}`}>{l.name}</Link></h2>
        <p className="note">{l.colour}, {sizeText(l.size)}</p>
        <Price product={l} />
        {l.qty === 0 ? <p className="error"><Icon name="circle-alert" />Sold out</p>
          : l.available <= 2 && <p className="note only-left">Only {l.available} left</p>}
        <div className="line-tools">
          {l.qty > 0 && (
            <Qty value={Math.min(asked, most)} most={most} label={l.name} onChange={(n) => setQty(l, n)} />
          )}
          <div className="line-links">
            <button className="link" type="button" onClick={keep}>Move to wishlist<span className="sr">: {l.name}</span></button>
            <button className="link" type="button" data-remove onClick={() => remove("Removed from bag")}>Remove<span className="sr"> {l.name}</span></button>
          </div>
        </div>
      </div>
      {l.qty > 1 && <p className="line-total">{inr(l.price * l.qty)} for {l.qty}</p>}
    </li>
  );
}

/** What the sale prices and the coupon take off. Shown only when there is something to show. */
function Saved({ lines, quote: q }: { lines: QuoteLine[]; quote: { coupon: { discount: number } | null } }) {
  const saved = lines.reduce((a, l) => a + ((l.mrp ?? l.price) - l.price) * l.qty, 0) + (q.coupon?.discount ?? 0);
  return saved > 0 ? <p className="saving">You save {inr(saved)} on this order</p> : null;
}

/** The pincode is kept on the device, and the bag is priced again with it. So the date and Cash on Delivery are about the whole bag, not about one item. */
function BagPinCheck({ pincode, quote: q, pending }: { pincode: string; quote: Quote; pending: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"kept" | "typing" | "wrong">("kept");
  const d = state === "kept" ? q.delivery : null;
  useEffect(() => { if (input.current && !input.current.value) input.current.value = pincode; }, [pincode]);
  const check = () => {
    const pin = input.current?.value.trim() ?? "";
    if (!PINCODE.test(pin)) return setState("wrong");
    setState("kept"); pinStore.set(pin);
  };
  return (
    <form className="pin-bag" noValidate onSubmit={(e) => { e.preventDefault(); check(); }}>
      <label htmlFor="bag-pincode">Check delivery date</label>
      <div className="pin-row">
        <input ref={input} id="bag-pincode" name="pincode" defaultValue={pincode} inputMode="numeric" autoComplete="postal-code" maxLength={6} placeholder="6-digit pincode" aria-describedby="bag-pin-result" aria-invalid={state === "wrong"} onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, ""); setState("typing"); }} />
        <button className="btn btn-line" type="submit" aria-busy={pending}>Check</button>
      </div>
      <div id="bag-pin-result" role="status" aria-busy={pending}>
        {state === "wrong" && <p className="error"><Icon name="circle-alert" />Enter a 6-digit pincode, such as 600001</p>}
        {d?.status === "not-served" && <p><b>Not delivered here yet</b><br />We do not reach {d.to}. Try another pincode.</p>}
        {d?.status === "ok" && <p><b>Delivery by {d.by}</b> to {d.to}<br />{q.codBlocked ? "Cash on Delivery not available for this order" : "Cash on Delivery available"}</p>}
      </div>
    </form>
  );
}

function BagSkeleton() {
  return (
    <div role="status" className="grid gap-2"><span className="sr">Loading your bag</span>
      <div className="bone h-3 w-8" aria-hidden="true" />
      <div className="split" aria-hidden="true">
        <div className="lines">{[0, 1].map((i) => <div key={i} className="line"><div className="bone aspect-3/4" /><div className="grid content-start gap-1"><div className="bone h-3" /><div className="bone h-3 w-16" /></div></div>)}</div>
        <div className="side"><div className="bone h-4 w-16" /><div className="bone h-16" /></div>
      </div>
    </div>
  );
}
