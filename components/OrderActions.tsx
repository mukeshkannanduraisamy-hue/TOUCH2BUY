"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { confirmPayment, payAgain, payOnDelivery, recheckPayment } from "@/app/actions/checkout";
import { store } from "@/lib/config";
import { bagStore, sameLine } from "@/lib/device-store";
import { openRazorpay } from "@/lib/open-razorpay";
import type { BagLine } from "@/lib/types";
import { Icon } from "./Icon";

/** For an order that is still waiting for its payment. */
export function FinishPaying({ number, amount, cod, open }: { number: string; amount: string; cod: boolean; open: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"pay" | "cod" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const tries = useRef(0);

  /* Only poll while order is still held for payment, resetting retry count per order number (P2-21). */
  useEffect(() => {
    if (!open) return;
    tries.current = 0;
    let timer: ReturnType<typeof setTimeout>;
    let live = true;
    const look = async () => {
      const r = await recheckPayment(number).catch(() => ({ paid: false }));
      if (!live) return;
      if (r.paid) return router.refresh();
      if (++tries.current < 4) timer = setTimeout(look, 4000);
    };
    look();
    return () => { live = false; clearTimeout(timer); };
  }, [number, open, router]);

  async function pay() {
    setBusy("pay"); setMessage(null);
    try {
      const r = await payAgain(number);
      if ("message" in r) setMessage(r.message);
      else {
        const done = await openRazorpay(r.pay);
        if (done) {
          await confirmPayment({
            orderId: done.razorpay_order_id,
            paymentId: done.razorpay_payment_id,
            signature: done.razorpay_signature,
          });
        }
      }
      router.refresh();
    } catch {
      setMessage("The payment window did not open. Check your connection and try again.");
    }
    setBusy(null);
  }

  async function cash() {
    setBusy("cod"); setMessage(null);
    const r = await payOnDelivery(number).catch(() => ({ ok: false, message: "We could not reach the store. Try again." }));
    if (r.ok) router.refresh();
    else setMessage(r.message ?? null);
    setBusy(null);
  }

  if (!open) return null;
  return (
    <>
      <div className="actions">
        <button className="btn" type="button" aria-busy={busy === "pay"} disabled={busy !== null} onClick={pay}>Pay {amount}</button>
        {cod && <button className="btn btn-line" type="button" aria-busy={busy === "cod"} disabled={busy !== null} onClick={cash}>Pay cash on delivery instead</button>}
      </div>
      {message && <p className="error" role="alert"><Icon name="circle-alert" />{message}</p>}
    </>
  );
}

export function BackToBag({ items }: { items: BagLine[] }) {
  const router = useRouter();
  return (
    <button
      className="btn"
      type="button"
      onClick={() => {
        const bag = bagStore.get().slice();
        for (const { id, colour, size, qty } of items) {
          const i = bag.findIndex((l) => sameLine(l, { id, colour, size }));
          if (i < 0) bag.push({ id, colour, size, qty });
          else bag[i] = { ...bag[i], qty: Math.min(bag[i].qty + qty, store.maxQty) };
        }
        bagStore.set(bag);
        router.push("/bag");
      }}
    >
      Put these back in my bag
    </button>
  );
}
