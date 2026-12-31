import { syncMyWishes } from "@/app/actions/wishlist";
import { deviceStore, wishStore } from "./device-store";

/* The wishlist lives on the device, so it works for everyone. For someone who is signed in it is also kept in their account, and both are brought together. */

/** What the account had when this device last asked, or null when the list is only on this device. What changed since then is what the account does not know yet. */
export const accountWishes = deviceStore<string[] | null>("wishlist-account", null, (v): v is string[] | null => v === null || (Array.isArray(v) && v.every((x) => typeof x === "string")));

const without = (a: string[], b: string[]) => a.filter((x) => !b.includes(x));

/** Goes up when someone signs out, so that an answer still on its way is not written over the empty list. */
let left = 0;

async function bring() {
  const start = left;
  /* Again while someone keeps tapping hearts, but never for ever */
  for (let i = 0; i < 5; i++) {
    const had = accountWishes.get(), before = wishStore.get();
    const theirs = await syncMyWishes(without(before, had ?? []), had ? without(had, before) : []);
    if (left !== start || (had && !accountWishes.get())) return;
    if (!theirs) { if (had) forget(had); return; }
    const now = wishStore.get(), added = without(now, before), removed = without(before, now);
    accountWishes.set(theirs);
    wishStore.set([...without(theirs, [...removed, ...added]), ...added]);
    if (!added.length && !removed.length) return;
  }
}

/** What came from the account leaves the device. Pieces the account never heard of stay, so nothing is lost. */
function forget(had: string[]) { accountWishes.set(null); wishStore.set(without(wishStore.get(), had)); }

let running: Promise<void> | null = null;
/** Brings the two together. Without a connection nothing is lost: it is tried again with the next change or the next page. */
export function syncWishlist() { running ??= bring().catch(() => {}).finally(() => { running = null; }); return running; }

/** Call after every change. For someone who is not signed in it does nothing. */
export function wishesChanged() {
  if (!accountWishes.get()) return;
  /* One that is on its way may have read the list before this change */
  if (running) void running.then(() => { const had = accountWishes.get(), now = wishStore.get(); if (had && (without(now, had).length || without(had, now).length)) void syncWishlist(); });
  else void syncWishlist();
}

/** Signing out: the account keeps the list, and the next person on this device does not find it here. The same happens with the next page when the session was ended elsewhere, or by time. */
export function leaveWishlist() { left += 1; if (accountWishes.get()) { accountWishes.set(null); wishStore.set([]); } }
