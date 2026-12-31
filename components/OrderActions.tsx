"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { confirmPayment, letGo, payAgain, payOnDelivery, recheckPayment } from "@/app/actions/checkout";
import { store } from "@/lib/config";
import { bagStore, codeStore, sameLine } from "@/lib/device-store";
import { openRazorpay } from "@/lib/open-razorpay";
import type { BagLine } from "@/lib/types";
import { Icon } from "./Icon";

/** Adds these to what is in the bag already. */
function putInBag(items: BagLine[]) {
  const bag = bagStore.get().slice();
  for (const { id, colour, size, qty } of items) {
    const i = bag.findIndex((l) => sameLine(l, { id, colour, size }));
    if (i < 0) bag.push({ id, colour, size, qty }); else bag[i] = { ...bag[i], qty: Math.min(bag[i].qty + qty, store.maxQty) };
  }
  bagStore.set(bag);
}

/** For an order that is still waiting for its payment. */
export function FinishPaying({ number, amount, cod, open, items, code }: { number: string; amount: string; cod: boolean; open: boolean; items: BagLine[]; code: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"pay" | "cod" | "stop" | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  /* The shopper may already have paid: banks can be slower than browsers. Look a few times. */
  const tries = useRef(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let live = true;
    tries.current = 0;
    const look = async () => {
      const r = await recheckPayment(number).catch(() => ({ paid: false }));
      if (!live) return;
      if (r.paid) return router.refresh();
      if (++tries.current < 4) timer = setTimeout(look, 4000);
    };
    look();
    return () => { live = false; clearTimeout(timer); };
  }, [number, router]);

  async function pay() {
    setBusy("pay"); setMessage(null);
    try {
      const r = await payAgain(number);
      if ("message" in r) setMessage(r.message);
      else {
        const done = await openRazorpay(r.pay);
        if (done) await confirmPayment({ orderId: done.razorpay_order_id, paymentId: done.razorpay_payment_id, signature: done.razorpay_signature });
      }
      router.refresh();
    } catch { setMessage("The payment window did not open. Check your connection and try again."); }
    setBusy(null);
  }
  async function cash() {
    setBusy("cod"); setMessage(null);
    const r = await payOnDelivery(number).catch(() => ({ ok: false, message: "We could not reach the store. Try again." }));
    if (r.ok) router.refresh(); else setMessage(r.message ?? null);
    setBusy(null);
  }
  /* Closing the payment window leaves the order waiting. This gives the shopper the bag back at once, without waiting for the time to run out. */
  async function stop() {
    setBusy("stop"); setMessage(null);
    const r = await letGo(number).catch(() => ({ ok: false, paid: false, message: "We could not reach the store. Try again." }));
    if (r.ok) { putInBag(items); if (code) codeStore.set(code); return router.push("/bag"); }
    if (r.paid) router.refresh(); else setMessage(r.message ?? null);
    setBusy(null);
  }
  if (!open) return null;
  return (
    <>
      <div className="actions">
        <button className="btn" type="button" aria-busy={busy === "pay"} disabled={busy !== null} onClick={pay}>Pay {amount}</button>
        {cod && <button className="btn btn-line" type="button" aria-busy={busy === "cod"} disabled={busy !== null} onClick={cash}>Pay cash on delivery instead</button>}
        <button className="link" type="button" aria-busy={busy === "stop"} disabled={busy !== null} onClick={stop}>Cancel and put it back in my bag</button>
      </div>
      {message && <p className="error" role="alert"><Icon name="circle-alert" />{message}</p>}
    </>
  );
}

export function BackToBag({ items, children = "Put these back in my bag", className = "btn" }: { items: BagLine[]; children?: React.ReactNode; className?: string }) {
  const router = useRouter();
  return (
    <button className={className} type="button" onClick={() => { putInBag(items); router.push("/bag"); }}>{children}</button>
  );
}
