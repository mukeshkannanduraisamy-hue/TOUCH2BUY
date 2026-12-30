"use client";

import Link from "next/link";
import { orderStore, useDeviceStore } from "@/lib/device-store";

export function LastOrder() {
  const order = useDeviceStore(orderStore);
  return order
    ? <p><Link className="btn btn-line" href={`/order/${order}`}>Open order {order}</Link></p>
    : <p>No order has been placed from this browser. If you ordered on another phone or computer, open the store there, or contact us with your order number.</p>;
}
