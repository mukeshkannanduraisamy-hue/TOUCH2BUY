"use client";

import Link from "next/link";
import { bagStore, orderStore, recentlyViewedStore, useDeviceStore, wishStore } from "@/lib/device-store";
import { plural } from "@/lib/format";
import { Icon } from "./Icon";
import type { IconName } from "./icons";

/** Guest account hub showing device-stored shopping activity and honest auth status. */
export function AccountView() {
  const order = useDeviceStore(orderStore);
  const saved = useDeviceStore(wishStore).length;
  const viewed = useDeviceStore(recentlyViewedStore).length;
  const pieces = useDeviceStore(bagStore).reduce((a, l) => a + l.qty, 0);
  const rows: [IconName, string, string, string][] = [
    ["truck", "Your last order", order ? order : "No orders placed from this browser yet", order ? `/order/${order}` : "/help#track"],
    ["heart", "Wishlist", saved ? `${plural(saved, "item", "items")} saved on this device` : "Nothing saved yet", "/wishlist"],
    ["shopping-bag", "Shopping bag", pieces ? `${plural(pieces, "item", "items")} ready for checkout` : "Empty", "/bag"],
    ["eye", "Recently viewed", viewed ? `${plural(viewed, "product", "products")} viewed recently` : "Browse our collections", "/shop"],
    ["bar-chart-3", "Admin Dashboard (DEMO)", "Inspect simulated sales, orders, inventory & customers", "/admin"],
    ["rotate-ccw", "Returns and exchanges", "7-day doorstep pickup policy", "/returns"],
    ["circle-help", "Help & policies", "Delivery, payment, size guide and contact", "/help"],
  ];

  return (
    <>
      <p className="lead">
        Guest shopping is open on this device. Customer sign-in, OTP verification, saved addresses, and persistent cross-device order history are not yet connected to a backend auth service.
      </p>
      <ul className="rows">
        {rows.map(([icon, title, note, href]) => (
          <li key={title}>
            <Link href={href}>
              <Icon name={icon} />
              <span><b>{title}</b><span className="note">{note}</span></span>
              <Icon name="chevron-right" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
