"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { track } from "@/app/actions/track";
import { orderStore, useDeviceStore } from "@/lib/device-store";
import { plural, sizeText } from "@/lib/format";
import { Photo } from "./bits";
import { Icon } from "./Icon";
import { OrderProgress } from "./OrderProgress";

const STOPPED: Record<string, string> = { awaiting_payment: "Waiting for payment", expired: "Not paid for, so it was not sent", cancelled: "Cancelled" };

export function TrackForm() {
  const [result, send, pending] = useActionState(track, null);
  const last = useDeviceStore(orderStore);
  const [mobile, setMobile] = useState("");
  const o = result?.order;
  return (
    <>
      <p>The order number is on your order page. It looks like QZQJ-2WSH.</p>
      <form action={send} className="track-form">
        <div className="field"><label htmlFor="t-number">Order number</label><input key={last} id="t-number" name="number" defaultValue={result?.number || last} maxLength={12} autoComplete="off" autoCapitalize="characters" spellCheck={false} required /></div>
        <div className="field"><label htmlFor="t-mobile">Mobile number on the order</label><input id="t-mobile" name="mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} required /></div>
        <button className="btn" type="submit" aria-busy={pending}>Track order</button>
      </form>
      <div role="status">
        {result?.problem && !pending && <p className="error"><Icon name="circle-alert" />{result.problem}</p>}
        {o && !pending && (
          <section className="tracked" aria-labelledby="tracked-title">
            <h2 id="tracked-title">Order {o.number}</h2>
            {STOPPED[o.status] ? <p>{STOPPED[o.status]}.</p> : <OrderProgress status={o.status} events={o.events} deliverBy={o.deliverBy} />}
            {o.courier && <p>Sent with {o.courier}{o.trackingNumber && `, parcel number ${o.trackingNumber}`}.</p>}
            <p className="note">{plural(o.items.reduce((a, i) => a + i.qty, 0), "item", "items")} going to {o.city}</p>
            <ul className="mini">{o.items.map((i) => <li key={`${i.productId}-${i.colour}-${i.size}`}><Photo alt="" photo={i.photo && { ...i.photo, alt: "" }} sizes="56px" /><div><p><Link className="hover:underline" href={`/product/${i.slug}`}>{i.name}</Link></p><p className="note">{i.colour}, {sizeText(i.size)}{i.qty > 1 && `, quantity ${i.qty}`}</p></div></li>)}</ul>
          </section>
        )}
      </div>
    </>
  );
}
