import { store } from "./config.ts";
import { showDay } from "./format.ts";
import { delivery } from "./sample-data.ts";

export type DeliveryResult =
  | { status: "invalid" }
  | { status: "not-served"; to: string }
  | { status: "ok"; to: string; by: string; day: number; cod: boolean };

export const PINCODE = /^[1-9]\d{5}$/;

const DAY = 86_400_000;

/** There are no Sunday deliveries. */
export function deliveryDay(now: number, days: number) {
  const t = now + days * DAY;
  return showDay(t).startsWith("Sun") ? t + DAY : t;
}

export function checkPincode(pincode: string, orderValue: number, now = Date.now()): DeliveryResult {
  if (!PINCODE.test(pincode)) return { status: "invalid" };
  const place = delivery.places[pincode.slice(0, 3)];
  const to = place ? `${place} ${pincode}` : pincode;
  const days = delivery.zoneDays[pincode[0]];
  if (!days || delivery.notServed.some((prefix) => pincode.startsWith(prefix))) return { status: "not-served", to };
  const day = deliveryDay(now, days);
  return { status: "ok", to, by: showDay(day), day, cod: !delivery.noCodZones.includes(pincode[0]) && orderValue <= store.codLimit };
}
