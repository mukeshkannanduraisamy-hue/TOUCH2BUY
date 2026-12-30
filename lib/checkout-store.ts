import type { Address } from "./address";
import { checkAddress } from "./address";
import { deviceStore } from "./device-store";

/** The address kept on this device, only when the shopper asked for that. */
export const addressStore = deviceStore<Address | null>("address", null, (v): v is Address | null => v === null || checkAddress(v).value !== null);

/** What was typed on this visit, so a look at the bag does not lose it. Gone when the tab closes. */
let typed: Address | null = null;
export const typedAddress = { get: () => typed, set: (a: Address | null) => { typed = a; } };
