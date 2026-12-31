"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Need } from "@/lib/rights";
import { Brand } from "../Brand";
import { Icon } from "../Icon";
import { SignOutForm } from "../SignOutForm";
import type { IconName } from "../icons";
import { Sheet } from "../Sheet";

type Counts = { orders: number; returns: number; reviews: number };
type Page = { href: string; name: string; icon: IconName; need?: Need; count?: keyof Counts };
const PAGES: Page[] = [
  { href: "/admin", name: "Dashboard", icon: "layout-dashboard" },
  { href: "/admin/orders", name: "Orders", icon: "package", need: "orders", count: "orders" },
  { href: "/admin/products", name: "Products", icon: "shirt", need: "products" },
  { href: "/admin/stock", name: "Stock", icon: "boxes", need: "products" },
  { href: "/admin/returns", name: "Returns", icon: "rotate-ccw", need: "orders", count: "returns" },
  { href: "/admin/customers", name: "Customers", icon: "user", need: "orders" },
  { href: "/admin/reviews", name: "Reviews", icon: "star", need: "products", count: "reviews" },
  { href: "/admin/reports", name: "Reports", icon: "chart-column", need: "money" },
  { href: "/admin/expenses", name: "Expenses", icon: "receipt", need: "money" },
  { href: "/admin/coupons", name: "Coupons", icon: "ticket-percent", need: "money" },
  { href: "/admin/team", name: "Team", icon: "users", need: "owner" },
  { href: "/admin/settings", name: "Settings", icon: "settings", need: "owner" },
];

/** Beside the page on wide screens, and a bar at the bottom on phones. Shows only what this person can open. Without counts, nobody is signed in to the office. */
export function OfficeNav({ can = [], counts }: { can?: Need[]; counts?: Counts }) {
  const path = usePathname();
  const [more, setMore] = useState(false);
  const pages = PAGES.filter((p) => !p.need || can.includes(p.need)), first = pages.slice(0, 4), rest = pages.slice(4);
  const waiting = counts ? rest.reduce((a, p) => a + (p.count ? counts[p.count] : 0), 0) : 0;
  const on = (href: string) => (path === href || (href !== "/admin" && path.startsWith(`${href}/`)) ? "page" : undefined);
  const item = (p: Page, close?: () => void) => {
    const n = p.count && counts ? counts[p.count] : 0;
    return <Link key={p.href} href={p.href} onClick={close} aria-current={on(p.href)}><Icon name={p.icon} /><span>{p.name}</span>{n > 0 && <b className="num">{n}<span className="sr"> waiting</span></b>}</Link>;
  };
  const leave = <><Link href="/"><Icon name="external-link" /><span>See the shop</span></Link>{counts && <SignOutForm><button type="submit"><Icon name="log-out" /><span>Sign out</span></button></SignOutForm>}</>;
  return (
    <>
      <div className="office-side">
        <p className="logo"><Brand /></p>
        {counts && <nav aria-label="Office">{pages.map((p) => item(p))}</nav>}
        <div className="office-leave">{leave}</div>
      </div>
      {counts && (
        <nav className="bottom-bar tabs only-mobile" aria-label="Office, bottom">
          {first.map((p) => item(p))}
          <button type="button" aria-haspopup="dialog" aria-current={rest.some((p) => on(p.href)) ? "true" : undefined} onClick={() => setMore(true)}><Icon name="menu" /><span>More</span>{waiting > 0 && <b className="num">{waiting}<span className="sr"> waiting</span></b>}</button>
        </nav>
      )}
      {more && <Sheet title="More" titleId="more-title" onClose={() => setMore(false)}><div className="office-more">{rest.map((p) => item(p, () => setMore(false)))}{leave}</div></Sheet>}
    </>
  );
}
