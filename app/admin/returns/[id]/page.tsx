import type { Metadata } from "next";
import Link from "next/link";
import { approveReturn, finishReturn, receiveReturn, rejectReturn } from "@/app/actions/admin";
import { AddressText } from "@/components/AddressForm";
import { Photo } from "@/components/bits";
import { Ask, Do } from "@/components/office/Ask";
import { Office, PageHead } from "@/components/office/Office";
import { orderPictures } from "@/lib/catalogue";
import { inr, plural, showDay, showTime, sizeText } from "@/lib/format";
import { returnDetail } from "@/lib/office";
import { RETURN_WORD } from "@/lib/office-words";
import { skuOf } from "@/lib/stock-code";

export const metadata: Metadata = { title: "Return" };
const STEP: Record<string, string> = { requested: "Asked for by the shopper", approved: "Approved", received: "Received and checked", done: "Finished", rejected: "Turned down", withdrawn: "Stopped by the shopper", refund_failed: "The bank turned down the refund. Send it again" };

export default function ReturnPage({ params }: PageProps<"/admin/returns/[id]">) {
  return <Office need="orders">{async ({ db }) => {
    const { id } = await params;
    const found = /^\d{1,9}$/.test(id) ? await returnDetail(db, Number(id)) : null;
    if (!found) return <div className="empty"><h1>No such return</h1><Link className="btn" href="/admin/returns">All returns</Link></div>;
    const { order: o, back: r } = found;
    const pieces = r.items.map((x) => ({ ...x, item: found.items.find((i) => i.id === x.orderItemId)! }));
    const pictures = await orderPictures(pieces.map((x) => x.item));
    const refund = r.kind === "refund", cod = o.paymentMethod === "cod";
    return (
      <>
        <PageHead title={refund ? `Return for ${inr(r.refund)}` : "Exchange for a new size"} back={{ href: "/admin/returns", name: "All returns" }} note={<>{RETURN_WORD[r.status]}. From order <Link className="link" href={`/admin/orders/${o.number}`}>{o.number}</Link>, asked for on {showDay(r.createdAt.getTime())}.</>}>
          {r.status === "requested" && <Do action={approveReturn.bind(null, r.id)} done="Approved. Book the pickup with your courier">Approve</Do>}
          {r.status === "approved" && (
            <Ask className="btn" label="It has arrived" title="Check what came back" submit="Save" done="Saved" action={receiveReturn.bind(null, r.id)} text={<p>Tick each piece that is fit to sell. Ticked pieces go back on sale at once. The rest are written off as damaged.</p>}>
              <fieldset className="ticks"><legend className="sr">Fit to sell again</legend>{pieces.map((x) => <label key={x.id} className="tick-row"><input type="checkbox" name="good" value={x.id} /><span>{x.item.name}<small>{x.qty > 1 && `${x.qty} pieces, `}{x.item.colour.toLowerCase()}, {sizeText(x.item.size)}</small></span></label>)}</fieldset>
            </Ask>
          )}
          {r.status === "received" && (refund ? (
            <Ask className="btn" label={cod ? "Refund by UPI" : "Send the refund"} title={`Refund ${inr(r.refund)}`} submit={cod ? "I have sent it" : `Send ${inr(r.refund)}`} done="Refund sent" action={finishReturn.bind(null, r.id)}
              text={cod ? <p>This order was paid in cash. Send {inr(r.refund)} from your UPI app to <b className="break-all">{r.upi}</b>, then enter the reference number the app shows.</p> : <p>Razorpay sends {inr(r.refund)} to the account the shopper paid from. This cannot be undone.</p>}>
              {cod && <div className="field"><label htmlFor="ref">UPI reference number</label><input id="ref" name="ref" autoComplete="off" maxLength={60} /></div>}
            </Ask>
          ) : <Ask className="btn" label="Mark new size as sent" title="Has the new size left?" text={<p>{plural(r.items.reduce((a, i) => a + i.qty, 0), "piece was", "pieces were")} kept for this exchange. Stock does not change again.</p>} submit="Yes, it is on the way" done="Exchange finished" action={finishReturn.bind(null, r.id)}><input type="hidden" name="kind" value="exchange" /></Ask>)}
          {(r.status === "requested" || r.status === "approved") && <Ask className={r.status === "requested" ? "btn btn-line" : "link"} label="Turn down" title="Turn down this return?" text={<p>{refund ? "No money is sent." : "The size kept for the shopper goes back on sale."} This cannot be undone.</p>} submit="Turn down" done="Turned down" action={rejectReturn.bind(null, r.id)}><div className="field"><label htmlFor="answer">Tell the shopper why</label><textarea id="answer" name="answer" rows={3} maxLength={400} /><p className="note">They read this on their order page.</p></div></Ask>}
        </PageHead>
        <div className="office-main-side">
          <div>
            <section className="office-part" aria-labelledby="pieces"><h2 id="pieces">Coming back</h2>
              <ul className="order-items">{pieces.map((x, n) => <li key={x.id}><Photo alt="" photo={pictures[n]} sizes="64px" /><div><b>{x.item.name}</b><span className="block">{x.item.colour}, {sizeText(x.item.size)}{x.newSize && <>, wants <b>{sizeText(x.newSize)}</b></>}</span><span className="note">{skuOf(x.item)}{x.restocked !== null && `. ${x.restocked ? "Back on sale" : "Written off as damaged"}`}</span></div><p className="r">{x.qty > 1 && <b>{x.qty} x </b>}{inr(x.item.price)}</p></li>)}</ul>
              <dl className="told"><div><dt>Reason</dt><dd>{r.reason}</dd></div>{r.comment && <div><dt>The shopper wrote</dt><dd>{r.comment}</dd></div>}{r.answer && <div><dt>We answered</dt><dd>{r.answer}</dd></div>}
                {refund && <div><dt>Refund</dt><dd>{inr(r.refund)}{o.discount > 0 && ", after sharing the coupon over the order"}. {r.refundedAt ? `Sent on ${showDay(r.refundedAt.getTime())}` : cod ? `To UPI ID ${r.upi}` : "To the account they paid from"}{r.refundRef && `. Reference ${r.refundRef}`}</dd></div>}</dl>
            </section>
          </div>
          <div className="office-aside">
            <section><h2>Shopper</h2><p><AddressText of={o} /></p><p className="reach-out"><a className="link" href={`tel:+91${o.mobile}`}>Call this number</a>{o.email && <a className="link" href={`mailto:${o.email}`}>{o.email}</a>}</p></section>
            <section><h2>What happened</h2><ol className="story">{r.steps.toReversed().map((s) => <li key={s.at + s.status}><b>{STEP[s.status]}</b><span className="note">{showDay(Date.parse(s.at))}, {showTime(Date.parse(s.at))}{s.by && ` by ${s.by}`}</span></li>)}</ol></section>
          </div>
        </div>
      </>
    );
  }}</Office>;
}
