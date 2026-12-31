import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountBones, AccountFrame, OrderList } from "@/components/Account";
import { AccountView } from "@/components/AccountView";
import { AddOrders } from "@/components/AccountForms";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/icons";
import { SignIn } from "@/components/SignIn";
import { countLoose, listAddresses, listOrders } from "@/lib/accounts";
import { accountsReady, me } from "@/lib/auth";
import { db } from "@/lib/db";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return <div className="wrap page"><h1>Account</h1><Suspense fallback={<AccountBones />}><Account /></Suspense></div>;
}

async function Account() {
  const customer = accountsReady ? await me() : null;
  if (!db || !customer) return accountsReady ? <div className="account-out"><SignIn /><section><h2>On this device</h2><AccountView /></section></div> : <><p className="lead">You can order without an account. Signing in, with all your orders and addresses in one place, is not open yet.</p><AccountView /></>;
  const [{ orders, total }, addresses, loose] = await Promise.all([listOrders(db, customer.id, 1, 2), listAddresses(db, customer), countLoose(db, customer.email)]);
  return (
    <AccountFrame here="/account" customer={customer}>
      <p className="lead">{customer.name ? `Hello, ${customer.name}.` : `Signed in as ${customer.email}.`}</p>
      {loose > 0 && <AddOrders count={loose} />}
      <section><div className="head-row m-0"><h2>Recent orders</h2>{total > 2 && <Link className="link" href="/account/orders">All {total} orders</Link>}</div>
        {orders.length ? <OrderList orders={orders} /> : <div className="empty"><p>You have not ordered yet. Orders you place while signed in appear here.</p><Link className="btn" href="/shop">See all products</Link></div>}
      </section>
      <section><h2>Saved for you</h2>
        <ul className="rows">
          <Row icon="house" href="/account/addresses" title="Addresses" note={addresses.length ? `${plural(addresses.length, "address", "addresses")}. The last used is in ${addresses[0].city}.` : "None yet. The address of your next order is kept here."} />
          <Row icon="heart" href="/wishlist" title="Wishlist" note="Kept in your account, on every phone and computer" />
          <Row icon="circle-help" href="/help" title="Help" note="Delivery, payment, sizes and contact" />
        </ul>
      </section>
    </AccountFrame>
  );
}
const Row = ({ icon, href, title, note }: { icon: IconName; href: string; title: string; note: string }) => <li><Link href={href}><Icon name={icon} /><span><b>{title}</b><span className="note">{note}</span></span><Icon name="chevron-right" /></Link></li>;
