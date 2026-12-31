"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Icon } from "./Icon";

const KEY = "t2b_promo_dismissed";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

function getDismissed() {
  try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; }
}

function dismiss() {
  try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore storage errors */ }
  listeners.forEach((cb) => cb());
}

/** Dismissible promotional announcement bar persisted per tab session. */
export function AnnouncementBar({ freeOver }: { freeOver: string }) {
  const dismissed = useSyncExternalStore(subscribe, getDismissed, () => false);
  if (dismissed) return null;
  return (
    <div className="offer">
      <div className="offer-in">
        <p>Free shipping across India on orders over {freeOver}</p>
        <p className="offer-test">
          New demo codes: <b>WELCOME10</b> · <b>FESTIVE25</b>
        </p>
        <div className="offer-links only-desktop">
          <Link href="/help#track">Track order</Link>
          <Link href="/admin">Demo admin</Link>
          <Link href="/help">Help</Link>
        </div>
        <button
          type="button"
          className="offer-dismiss"
          aria-label="Dismiss announcement"
          onClick={dismiss}
        >
          <Icon name="x" />
        </button>
      </div>
    </div>
  );
}
