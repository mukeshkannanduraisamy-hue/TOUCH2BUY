"use client";

import Link from "next/link";
import { orderStore, useDeviceStore } from "@/lib/device-store";

/** A way back to the last order placed in this browser, when there is one. */
export function LastOrder() {
  const order = useDeviceStore(orderStore);
  return order ? <Link className="btn btn-line" href={`/order/${order}`}>Open order {order}</Link> : null;
}
