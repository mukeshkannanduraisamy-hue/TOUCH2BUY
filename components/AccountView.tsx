"use client";

import Link from "next/link";
import { bagStore, orderStore, useDeviceStore, wishStore } from "@/lib/device-store";
import { plural } from "@/lib/format";
import { Icon } from "./Icon";
import type { IconName } from "./icons";

/** Until sign-in is built, this shows what is kept on this device. */
export function AccountView() {
  const order = useDeviceStore(orderStore);
  const saved = useDeviceStore(wishStore).length;
  const pieces = useDeviceStore(bagStore).reduce((a, l) => a + l.qty, 0);
  const rows: [IconName, string, string, string][] = [
    ["truck", "Your last order", order ? order : "No orders from this device yet", order ? `/order/${order}` : "/help#track"],
    ["heart", "Wishlist", saved ? `${plural(saved, "item", "items")} saved on this device` : "Nothing saved yet", "/wishlist"],
    ["shopping-bag", "Bag", pieces ? plural(pieces, "item", "items") : "Empty", "/bag"],
    ["rotate-ccw", "Returns and exchanges", "How to send something back", "/returns"],
    ["circle-help", "Help", "Delivery, payment, sizes and contact", "/help"],
  ];
  return (
    <>
      <p className="lead">You can order without an account. Signing in, with all your orders and addresses in one place, is not open yet.</p>
      <ul className="rows">{rows.map(([icon, title, note, href]) => (
        <li key={title}><Link href={href}><Icon name={icon} /><span><b>{title}</b><span className="note">{note}</span></span><Icon name="chevron-right" /></Link></li>
      ))}</ul>
    </>
  );
}
