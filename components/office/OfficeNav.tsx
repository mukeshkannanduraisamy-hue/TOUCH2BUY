"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/actions/account";
import { store } from "@/lib/config";
import { Icon } from "../Icon";
import type { IconName } from "../icons";
import { Sheet } from "../Sheet";

type Page = { href: string; name: string; icon: IconName; count?: "orders" | "returns" };
const PAGES: Page[] = [
  { href: "/admin", name: "Dashboard", icon: "layout-dashboard" },
  { href: "/admin/orders", name: "Orders", icon: "package", count: "orders" },
  { href: "/admin/products", name: "Products", icon: "shirt" },
  { href: "/admin/stock", name: "Stock", icon: "boxes" },
  { href: "/admin/returns", name: "Returns", icon: "rotate-ccw", count: "returns" },
  { href: "/admin/reports", name: "Reports", icon: "chart-column" },
  { href: "/admin/expenses", name: "Expenses", icon: "receipt" },
];

/** Beside the page on wide screens, and a bar at the bottom on phones. Without counts, nobody is signed in to the office. */
export function OfficeNav({ counts }: { counts?: { orders: number; returns: number } }) {
  const path = usePathname();
  const [more, setMore] = useState(false);
  const on = (href: string) => (path === href || (href !== "/admin" && path.startsWith(`${href}/`)) ? "page" : undefined);
  const item = (p: Page, close?: () => void) => {
    const n = p.count && counts ? counts[p.count] : 0;
    return <Link key={p.href} href={p.href} onClick={close} aria-current={on(p.href)}><Icon name={p.icon} /><span>{p.name}</span>{n > 0 && <b className="num">{n}<span className="sr"> waiting</span></b>}</Link>;
  };
  const leave = <><Link href="/"><Icon name="external-link" /><span>See the shop</span></Link>{counts && <form action={signOut}><button type="submit"><Icon name="log-out" /><span>Sign out</span></button></form>}</>;
  return (
    <>
      <div className="office-side">
        <p className="logo">{store.name}</p>
        {counts && <nav aria-label="Office">{PAGES.map((p) => item(p))}</nav>}
        <div className="office-leave">{leave}</div>
      </div>
      {counts && (
        <nav className="bottom-bar tabs only-mobile" aria-label="Office, bottom">
          {PAGES.slice(0, 4).map((p) => item(p))}
          <button type="button" aria-haspopup="dialog" aria-current={PAGES.slice(4).some((p) => on(p.href)) ? "true" : undefined} onClick={() => setMore(true)}><Icon name="menu" /><span>More</span>{counts.returns > 0 && <b className="num">{counts.returns}<span className="sr"> waiting</span></b>}</button>
        </nav>
      )}
      {more && <Sheet title="More" titleId="more-title" onClose={() => setMore(false)}><div className="office-more">{PAGES.slice(4).map((p) => item(p, () => setMore(false)))}{leave}</div></Sheet>}
    </>
  );
}
