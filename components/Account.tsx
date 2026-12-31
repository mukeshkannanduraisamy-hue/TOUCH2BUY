import Link from "next/link";
import { redirect } from "next/navigation";
import type { Customer } from "@/lib/accounts";
import { orderPictures } from "@/lib/catalogue";
import type { OrderRow } from "@/lib/accounts";
import { isTeam, me } from "@/lib/auth";
import { db } from "@/lib/db";
import { inr, plural, showDay } from "@/lib/format";
import type { Db } from "@/lib/orders";
import { Photo } from "./bits";
import { BackToBag } from "./OrderActions";
import { WishSync } from "./WishSync";

const PAGES = [["/account", "Overview"], ["/account/orders", "Orders"], ["/account/addresses", "Addresses"], ["/account/details", "Details"]] as const;

/** The signed-in shopper, or the sign-in page. */
export async function mustSignIn(here: string): Promise<{ db: Db; customer: Customer }> {
  const customer = await me();
  if (!db || !customer) redirect(here === "/account" ? "/account" : `/account?next=${here}`);
  return { db, customer };
}

export async function AccountFrame({ here, customer, children }: { here: string; customer: Customer; children: React.ReactNode }) {
  return (
    <div className="info">
      <nav className="info-nav" aria-label="Account"><ul>
        {PAGES.map(([href, name]) => <li key={href}><Link href={href} aria-current={href === here ? "page" : undefined}>{name}</Link></li>)}
        {(await isTeam(customer)) && <li><Link href="/admin">Store office</Link></li>}
      </ul></nav>
      <div className="account"><WishSync />{children}</div>
    </div>
  );
}

export const AccountBones = () => <div role="status"><span className="sr">Loading your account</span><div className="bone h-6 w-32" /><div className="bone mt-3 h-12" /><div className="bone mt-2 h-12" /></div>;

const SAYS: Record<OrderRow["status"], string> = { awaiting_payment: "Waiting for payment", placed: "Order placed", packed: "Packed", shipped: "On its way", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled", expired: "Not paid for" };
const COMING = ["placed", "packed", "shipped", "out_for_delivery"];

export async function OrderList({ orders }: { orders: OrderRow[] }) {
  const all = orders.flatMap((o) => o.items);
  const pictures = await orderPictures(all);
  const pictureOf = new Map(all.map((item, i) => [item, pictures[i]]));
  return (
    <ul className="my-orders">{orders.map((o) => (
      <li key={o.id}>
        <div className="my-order-head">
          <p><b>{SAYS[o.status]}</b>{COMING.includes(o.status) && <>, delivery by {showDay(o.deliverBy.getTime())}</>}<span className="note block">Order {o.number}, {showDay(o.createdAt.getTime())}. {plural(o.items.reduce((a, i) => a + i.qty, 0), "item", "items")}, {inr(o.total)}</span></p>
        </div>
        <ul className="my-order-photos">{o.items.slice(0, 5).map((i) => <li key={`${i.productId}${i.colour}${i.size}`}><Photo alt={`${i.name} in ${i.colour.toLowerCase()}`} label="Photo" photo={pictureOf.get(i)} sizes="72px" /></li>)}{o.items.length > 5 && <li className="note">and {o.items.length - 5} more</li>}</ul>
        <div className="actions">
          <Link className="btn btn-line" href={`/order/${o.number}`}>{COMING.includes(o.status) ? "Track order" : "See order"}<span className="sr"> {o.number}</span></Link>
          {(o.status === "delivered" || o.status === "cancelled" || o.status === "expired") && <BackToBag className="btn btn-line" items={o.items.map((i) => ({ id: i.productId, colour: i.colour, size: i.size, qty: i.qty }))}>Buy again</BackToBag>}
        </div>
      </li>
    ))}</ul>
  );
}
