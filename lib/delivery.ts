import { delivery } from "./sample-data";
import { store } from "./config";

export type DeliveryResult =
  | { status: "invalid" }
  | { status: "not-served"; to: string }
  | { status: "ok"; to: string; by: string; cod: boolean };

const DAY = 86_400_000;
const part = (t: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(t);

/** For example "Sat, 9 Jan". There are no Sunday deliveries. */
export function deliveryDate(now: number, days: number) {
  let t = now + days * DAY;
  if (part(t, { weekday: "short" }) === "Sun") t += DAY;
  return `${part(t, { weekday: "short" })}, ${part(t, { day: "numeric" })} ${part(t, { month: "short" })}`;
}

export function checkPincode(pincode: string, orderValue: number, now = Date.now()): DeliveryResult {
  if (!/^[1-9]\d{5}$/.test(pincode)) return { status: "invalid" };
  const place = delivery.places[pincode.slice(0, 3)];
  const to = place ? `${place} ${pincode}` : pincode;
  const days = delivery.zoneDays[pincode[0]];
  if (!days || delivery.notServed.some((prefix) => pincode.startsWith(prefix))) return { status: "not-served", to };
  return { status: "ok", to, by: deliveryDate(now, days), cod: !delivery.noCodZones.includes(pincode[0]) && orderValue <= store.codLimit };
}
