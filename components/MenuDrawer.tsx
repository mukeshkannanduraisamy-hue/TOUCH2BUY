"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { bagStore, useDeviceStore, wishStore } from "@/lib/device-store";
import type { Menu } from "@/lib/menu";
import { calm } from "@/lib/motion";
import { Photo } from "./bits";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

/** The whole shop on phones and tablets, from any page. */
export function MenuDrawer({ menu: { parts, quick, sale } }: { menu: Menu }) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const saved = useDeviceStore(wishStore).length, bag = useDeviceStore(bagStore).reduce((a, l) => a + l.qty, 0);
  const gone = () => setOpen(false);
  /* It leaves the way it came. A link closes it at once, because the page changes. */
  const leave = () => {
    const box = document.querySelector("dialog.drawer");
    if (!box || calm()) return gone();
    box.animate([{ transform: "none" }, { transform: "translateX(100%)" }], { duration: 180, easing: "ease-in", fill: "forwards" }).onfinish = gone;
  };
  const row = (name: string, href: string, count = 0) => <li key={name}><Link href={href} onClick={gone}>{name}{count > 0 && <span className="drawer-count">{count}</span>}<Icon name="chevron-right" /></Link></li>;
  return (
    <>
      <button className="tap only-mobile" type="button" data-drawer aria-haspopup="dialog" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(true)}><Icon name="menu" /></button>
      {open && (
        <Sheet title="Menu" titleId={titleId} className="drawer" closeLabel="Close menu" onClose={leave}>
          <nav aria-label="All departments">
            <ul className="drawer-list">{row("New in", "/shop?sort=new")}</ul>
            {parts.map((p, i) => (
              <details key={p.name} name="drawer" open={i === 0 && parts.length === 1}>
                <summary>{p.name}<Icon name="chevron-down" /></summary>
                <ul className="drawer-tiles">{p.categories.map((c) => <li key={c.name}><Link href={c.href} onClick={gone}><Photo label="" alt="" photo={c.photo} sizes="96px" /><span>{c.name}</span></Link></li>)}</ul>
                <p><Link className="link" href={p.href} onClick={gone}>All {p.title.toLowerCase()}</Link></p>
              </details>
            ))}
            <ul className="drawer-list">
              {quick.map((l) => row(l.name, l.href))}
              {parts.some((p) => p.outfits) && row("Build an outfit", "/outfit")}
              {sale && row("Sale", "/shop?discount=10")}
            </ul>
          </nav>
          <nav aria-label="Yours">
            <ul className="drawer-list drawer-small">{row("Account and orders", "/account")}{row("Wishlist", "/wishlist", saved)}{row("Bag", "/bag", bag)}{row("Track an order", "/track")}{row("Help", "/help")}</ul>
          </nav>
        </Sheet>
      )}
    </>
  );
}
