import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ReturnForm } from "@/components/ReturnForms";
import { getLiveStock, orderPictures } from "@/lib/catalogue";
import { db } from "@/lib/db";
import { showDay } from "@/lib/format";
import { myOrder } from "@/lib/my-order";
import { refundFor, returnable } from "@/lib/returns";

export const metadata: Metadata = { title: "Return or exchange", robots: { index: false }, referrer: "no-referrer" };

export default function ReturnPage({ params }: PageProps<"/order/[number]/return">) {
  return (
    <div className="wrap page"><h1>Return or exchange</h1>
      <Suspense fallback={<div role="status"><span className="sr">Loading your order</span><div className="bone h-20" /></div>}><Return params={params} /></Suspense>
    </div>
  );
}

async function Return({ params }: Pick<PageProps<"/order/[number]/return">, "params">) {
  const { number } = await params;
  const mine = await myOrder(number);
  if (!db || !mine) return <div className="empty"><p>We can’t show this order here. Open it in the browser you ordered with, or sign in.</p><Link className="btn" href="/track">Track an order</Link></div>;
  const { order: o } = mine;
  const back = await returnable(db, o);
  if (!back.open) return <div className="empty"><p>{back.until === null ? "You can return or exchange an order once it has been delivered." : back.late ? `The time to return this order ended on ${showDay(back.until)}.` : "Everything in this order is already being returned or exchanged."}</p><Link className="btn" href={`/order/${o.number}`}>Back to the order</Link></div>;
  const items = back.items.filter((i) => i.left > 0);
  const [pictures, stock] = await Promise.all([orderPictures(items), getLiveStock(items.map((i) => i.productId))]);
  const before = back.asked.filter((r) => r.kind === "refund" && r.status !== "rejected" && r.status !== "withdrawn").flatMap((r) => r.items).reduce((a, x) => a + x.qty * back.items.find((i) => i.id === x.orderItemId)!.price, 0);
  return (
    <>
      <p className="count">Order {o.number}. You have until {showDay(back.until!)}.</p>
      <ReturnForm number={o.number} cod={o.paymentMethod === "cod"} itemsTotal={o.itemsTotal} discount={o.discount} before={before}
        items={items.map((i, n) => ({ id: i.id, name: i.name, colour: i.colour, size: i.size, left: i.left, price: i.price, paid: refundFor(o, 0, i.price), photo: pictures[n], sizes: Object.entries(stock[i.productId]?.[i.colour] ?? {}).filter(([s]) => s !== i.size) }))} />
    </>
  );
}
