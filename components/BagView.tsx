"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { store } from "@/lib/config";
import { orderStore, pinStore, setQty, useDeviceStore, wishStore } from "@/lib/device-store";
import { inr, plural, sizeText } from "@/lib/format";
import type { QuoteLine } from "@/lib/pricing";
import { useQuote } from "@/lib/use-quote";
import { useStickyColumn } from "@/lib/use-sticky-column";
import { Photo, Price } from "./bits";
import { Icon } from "./Icon";
import { CouponBox, FreeDeliveryMeter, Notes, Totals } from "./Summary";
import { useStore } from "./StoreProvider";

export function BagView() {
  const pincode = useDeviceStore(pinStore);
  const { hydrated, lines, code, quote: q, notes, failed, pending, reload } = useQuote(pincode);
  const lastOrder = useDeviceStore(orderStore);
  const heading = useRef<HTMLHeadingElement>(null);
  const stickRef = useStickyColumn();
  const [pinInput, setPinInput] = useState<string | null>(null);
  const [pinErr, setPinErr] = useState(false);
  const pinDraft = pinInput ?? pincode;

  const pieces = lines.reduce((a, l) => a + l.qty, 0);
  const head = (
    <>
      <nav className="steps" aria-label="Checkout progress">
        <span className="is-on"><i>1</i>Bag</span>
        <span><i>2</i>Delivery &amp; payment</span>
        <span><i>3</i>Confirmation</span>
      </nav>
      <h1 ref={heading} tabIndex={-1}>Shopping Bag</h1>
    </>
  );

  if (hydrated && !lines.length) {
    return (
      <>
        {head}
        <Notes notes={notes} />
        <div className="empty">
          <h2>Your bag is empty</h2>
          <p>Explore handloom sarees, festive kurtas, men’s shirts, kids’ ethnic sets and accessories.</p>
          {lastOrder && <p className="note">Your last order was <Link className="link" href={`/order/${lastOrder}`}>{lastOrder}</Link>.</p>}
          <Link className="btn" href="/shop">Start shopping</Link>
        </div>
      </>
    );
  }
  if (failed && !q) {
    return (
      <>
        {head}
        <div className="empty" role="alert">
          <p>Your bag did not load. Everything in it is safe.</p>
          <button className="btn" type="button" onClick={reload}>Try again</button>
        </div>
      </>
    );
  }
  if (!q) return <>{head}<BagSkeleton /></>;

  const shown = q.lines.filter((l) => lines.some((x) => x.id === l.id && x.colour === l.colour && x.size === l.size));
  const soldOut = shown.filter((l) => l.qty === 0);
  const after = () => heading.current?.focus();
  const action = soldOut.length ? (
    <button className="btn btn-full" type="button" onClick={() => { soldOut.forEach((l) => setQty(l, 0)); after(); }}>
      Remove sold-out {soldOut.length === 1 ? "item" : "items"}
    </button>
  ) : (
    <Link className="btn btn-full" href="/checkout">Proceed to checkout</Link>
  );

  const checkBagPin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinDraft.replace(/\D/g, "");
    if (cleaned.length !== 6 || cleaned.startsWith("0")) {
      setPinErr(true);
      return;
    }
    setPinErr(false);
    pinStore.set(cleaned);
  };

  return (
    <>
      {head}
      <p className="note" role="status" style={{ marginBottom: 14 }}>{plural(pieces, "item", "items")} in your bag</p>
      {failed && (
        <p className="error" role="alert" style={{ marginBottom: 10 }}>
          <Icon name="circle-alert" />Prices did not update. <button className="link" type="button" onClick={reload}>Try again</button>
        </p>
      )}
      <Notes notes={notes} />

      <div className="split" aria-busy={pending}>
        <div>
          <FreeDeliveryMeter quote={q} />
          <ul className="lines">{shown.map((l) => <Line key={`${l.id}-${l.colour}-${l.size}`} line={l} after={after} />)}</ul>
        </div>
        <div>
          <div ref={stickRef} className="side">
            <h2>Order summary</h2>

            <form className="field" noValidate onSubmit={checkBagPin}>
              <label htmlFor="bag-pin">Delivery pincode</label>
              <div className="pin-row">
                <input
                  id="bag-pin"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6-digit pincode"
                  value={pinDraft}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "");
                    setPinInput(v);
                    setPinErr(false);
                    if (v.length < 6 && pincode) pinStore.set("");
                  }}
                />
                <button className="btn btn-line btn-sm" type="submit" aria-busy={pending}>Check</button>
              </div>
              {pinErr && <p className="error"><Icon name="circle-alert" />Enter a valid 6-digit pincode.</p>}
              {!pinErr && q.delivery?.status === "not-served" && <p className="error"><Icon name="circle-alert" />Not delivered to {q.delivery.to} yet.</p>}
              {!pinErr && q.delivery?.status === "ok" && (
                <p className="ok-note">
                  <Icon name="truck" />
                  <span>Delivery by <b>{q.delivery.by}</b> to {q.delivery.to}. {q.delivery.cod ? "COD available." : "Prepaid only."}</span>
                </p>
              )}
            </form>

            <CouponBox quote={q} code={code} pending={pending} />
            <Totals of={q} />
            <div className="only-desktop">{action}</div>
          </div>
        </div>
      </div>

      <div className="bottom-bar only-mobile">
        <div>
          <span className="sr">Total </span>
          <b>{inr(q.total)}</b>
          {q.coupon && <span className="block note" style={{ color: "var(--success)" }}>Saved {inr(q.coupon.discount)}</span>}
        </div>
        {action}
      </div>
    </>
  );
}

function Line({ line: l, after }: { line: QuoteLine; after: () => void }) {
  const { say } = useStore();
  const id = `qty-${l.id}-${l.colour}-${l.size}`.replace(/\s/g, "-");
  const most = Math.min(l.available, store.maxQty);
  const remove = (message: string) => { setQty(l, 0); say(message); after(); };
  const keep = () => {
    const w = wishStore.get();
    if (!w.includes(l.id)) wishStore.set([...w, l.id]);
    remove("Moved to wishlist");
  };
  return (
    <li className="line" data-line={l.id}>
      <Link href={`/product/${l.slug}`} tabIndex={-1} aria-hidden="true">
        <Photo label="Photo" alt="" photo={l.photo} sizes="88px" />
      </Link>
      <div>
        <h2><Link href={`/product/${l.slug}`}>{l.name}</Link></h2>
        <p className="note">{l.colour}, {sizeText(l.size)}</p>
        <Price product={l} />
        {l.qty === 0 ? (
          <p className="error"><Icon name="circle-alert" />Sold out</p>
        ) : (
          l.available <= 2 && <p className="note only-left">Only {l.available} left</p>
        )}
        <div className="line-tools">
          {l.qty > 0 && (
            <span className="qty">
              <label htmlFor={id}>Qty<span className="sr"> of {l.name}</span></label>
              <select id={id} value={l.qty} onChange={(e) => setQty(l, Number(e.target.value))}>
                {Array.from({ length: most }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
              </select>
            </span>
          )}
          <button className="link" type="button" onClick={keep}>Move to wishlist<span className="sr">: {l.name}</span></button>
          <button className="link" type="button" data-remove onClick={() => remove("Removed from bag")}>Remove<span className="sr"> {l.name}</span></button>
        </div>
      </div>
      <div className="line-total">{inr(l.price * Math.max(1, l.qty))}</div>
    </li>
  );
}

function BagSkeleton() {
  return (
    <div role="status" className="grid gap-2">
      <span className="sr">Loading your bag</span>
      <div className="split" aria-hidden="true">
        <div className="lines">
          {[0, 1].map((i) => (
            <div key={i} className="line">
              <div className="bone aspect-3/4" />
              <div className="grid content-start gap-2"><div className="bone h-4" /><div className="bone h-3 w-24" /></div>
            </div>
          ))}
        </div>
        <div className="side"><div className="bone h-5 w-24" /><div className="bone h-20" /></div>
      </div>
    </div>
  );
}
