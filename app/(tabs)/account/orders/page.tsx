import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountBones, AccountFrame, mustSignIn, OrderList } from "@/components/Account";
import { AddOrders } from "@/components/AccountForms";
import { Pages } from "@/components/Pages";
import { countLoose, listOrders } from "@/lib/accounts";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Your orders" };
const SIZE = 10;

export default function OrdersPage({ searchParams }: PageProps<"/account/orders">) {
  return <div className="wrap page"><h1>Orders</h1><Suspense fallback={<AccountBones />}><Orders searchParams={searchParams} /></Suspense></div>;
}

async function Orders({ searchParams }: Pick<PageProps<"/account/orders">, "searchParams">) {
  const { db, customer } = await mustSignIn("/account/orders");
  const page = Math.max(1, Math.min(1000, Number((await searchParams).page) || 1));
  const [{ orders, total }, loose] = await Promise.all([listOrders(db, customer.id, page, SIZE), countLoose(db, customer.email)]);
  return (
    <AccountFrame here="/account/orders" customer={customer}>
      {loose > 0 && <AddOrders count={loose} />}
      {orders.length ? <section><p className="count">{plural(total, "order", "orders")}, newest first</p><OrderList orders={orders} /><Pages page={page} pages={Math.ceil(total / SIZE)} href={(n) => `/account/orders?page=${n}`} /></section>
        : <div className="empty"><p>You have not ordered yet. Orders you place while signed in appear here.</p><Link className="btn" href="/shop">See all products</Link></div>}
    </AccountFrame>
  );
}
