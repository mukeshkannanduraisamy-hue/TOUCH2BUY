"use client";

import { bagStore, orderStore, useDeviceStore, wishStore } from "@/lib/device-store";
import { plural } from "@/lib/format";
import type { IconName } from "./icons";
import { Row } from "./Row";

/** What is kept on this device, for someone who is not signed in. */
export function AccountView() {
  const order = useDeviceStore(orderStore);
  const saved = useDeviceStore(wishStore).length;
  const pieces = useDeviceStore(bagStore).reduce((a, l) => a + l.qty, 0);
  const rows: [IconName, string, string, string][] = [
    ["truck", "Your last order", order ? order : "Track one with its number", order ? `/order/${order}` : "/track"],
    ["heart", "Wishlist", saved ? `${plural(saved, "item", "items")} saved on this device` : "Nothing saved yet", "/wishlist"],
    ["shopping-bag", "Bag", pieces ? plural(pieces, "item", "items") : "Empty", "/bag"],
    ["rotate-ccw", "Returns and exchanges", "How to send something back", "/returns"],
    ["circle-help", "Help", "Delivery, payment, sizes and contact", "/help"],
  ];
  return <ul className="rows is-wide">{rows.map(([icon, title, note, href]) => <Row key={title} icon={icon} title={title} note={note} href={href} />)}</ul>;
}
