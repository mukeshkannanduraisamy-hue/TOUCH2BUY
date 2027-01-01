import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { Office } from "@/components/office/Office";
import { PrintButton } from "@/components/office/PrintButton";
import { store } from "@/lib/config";
import { dayOf, longDay } from "@/lib/dates";
import { inr } from "@/lib/format";
import { orderDetail } from "@/lib/office";
import { skuOf } from "@/lib/stock-code";

export const metadata: Metadata = { title: "Packing slip" };

export default function SlipPage({ params }: PageProps<"/admin/orders/[number]/slip">) {
  return <Office need="orders">{async ({ db }) => {
    const found = await orderDetail(db, (await params).number);
    if (!found) return <div className="empty"><h1>No such order</h1><Link className="btn" href="/admin/orders">All orders</Link></div>;
    const { order: o, items } = found, b = store.business;
    return (
      <>
        <p className="actions no-print"><PrintButton /><Link className="btn btn-line" href={`/admin/orders/${o.number}`}>Back to the order</Link></p>
        <article className="slip">
          <header><p className="logo"><Brand /></p><h1>Order <span className="code-in">{o.number}</span></h1><p>{longDay(dayOf(o.createdAt))}</p></header>
          <div className="slip-to">
            <section><h2>To</h2><p className="slip-address"><b>{o.name}</b>{o.line1}<br />{o.line2}<br />{o.landmark && <>Near {o.landmark}<br /></>}{o.city}, {o.state} {o.pincode}<br />Mobile {o.mobile}</p></section>
            <section><h2>From</h2><p>{b.name}{b.address.map((x) => <span key={x} className="block">{x}</span>)}<span className="block">{b.phone}</span></p></section>
          </div>
          <p className="slip-pay">{o.paymentStatus === "due" ? <>Cash on Delivery. Collect <b>{inr(o.total)}</b></> : "Already paid. Collect nothing."}</p>
          <table><thead><tr><th scope="col">Piece</th><th scope="col">Code</th><th scope="col">Colour</th><th scope="col">Size</th><th scope="col" className="r">How many</th></tr></thead><tbody>{items.map((i) => <tr key={i.id}><th scope="row">{i.name}</th><td>{skuOf(i)}</td><td>{i.colour}</td><td>{i.size}</td><td className="r"><b>{i.qty}</b></td></tr>)}</tbody></table>
          <p>Something wrong? You can return or exchange within {store.returnDays} days of delivery. Open your order on our website, or contact us at {b.email}.</p>
        </article>
      </>
    );
  }}</Office>;
}
