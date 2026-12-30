"use client";

import { useState, useTransition } from "react";
import { cancelMyOrder, requestReturn, withdrawReturn } from "@/app/actions/returns";
import { inr, sizeText } from "@/lib/format";
import { refundFor, RETURN_REASONS } from "@/lib/return-rules";
import type { ProductPhoto } from "@/lib/types";
import { Photo } from "./bits";
import { Icon } from "./Icon";
import { Qty } from "./Qty";
import { Sheet } from "./Sheet";

type Item = { id: number; name: string; colour: string; size: string; left: number; price: number; paid: number; photo?: ProductPhoto; /** Other sizes in this colour, with how many are left. */ sizes: [string, number][] };

export function ReturnForm({ number, cod, itemsTotal, discount, before, items }: { number: string; cod: boolean; itemsTotal: number; discount: number; before: number; items: Item[] }) {
  const [chosen, setChosen] = useState<Record<number, { qty: number; size?: string }>>(items.length === 1 ? { [items[0].id]: { qty: 1 } } : {});
  const [kind, setKind] = useState<"refund" | "exchange">("refund");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const picked = items.filter((i) => chosen[i.id]);
  const refund = refundFor({ itemsTotal, discount }, before, picked.reduce((a, i) => a + i.price * chosen[i.id].qty, 0));
  const set = (id: number, next: { qty: number; size?: string } | null) => setChosen((old) => { const all = { ...old }; if (next) all[id] = next; else delete all[id]; return all; });

  return (
    <form className="return-form" noValidate onChange={() => setMessage(null)} onSubmit={(e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      setMessage(null);
      if (!picked.length) return setMessage("Choose what you want to send back.");
      if (!form.get("reason")) { e.currentTarget.querySelector("select")?.focus(); return setMessage("Choose the reason."); }
      if (kind === "exchange" && picked.some((i) => !chosen[i.id].size)) return setMessage("Choose the new size for each piece.");
      start(async () => {
        const r = await requestReturn(number, { kind, reason: form.get("reason"), comment: form.get("comment"), upi: form.get("upi"), items: picked.map((i) => ({ id: i.id, ...chosen[i.id] })) }).catch((e) => { if (e?.digest?.startsWith?.("NEXT_REDIRECT")) throw e; return { message: "We could not reach the store. Check your connection and try again." }; });
        if (r?.message) setMessage(r.message);
      });
    }}>
      <fieldset disabled={pending}><legend>What would you like instead?</legend>
        <label className="pay-row"><input type="radio" name="kind" checked={kind === "refund"} onChange={() => setKind("refund")} /><span><b>A refund</b><small>{cod ? "To your UPI ID, once we have checked the piece" : "To the account you paid from, once we have checked the piece"}</small></span></label>
        <label className="pay-row"><input type="radio" name="kind" checked={kind === "exchange"} onChange={() => setKind("exchange")} disabled={!items.some((i) => i.sizes.length)} /><span><b>Another size</b><small>We keep the new size aside for you from today</small></span></label>
      </fieldset>
      <fieldset disabled={pending}><legend>What are you sending back?</legend>
        <ul className="return-items">{items.map((i) => {
          const c = chosen[i.id];
          return (
            <li key={i.id}>
              <label><input type="checkbox" checked={Boolean(c)} onChange={(e) => set(i.id, e.target.checked ? { qty: 1 } : null)} /><Photo alt="" photo={i.photo && { ...i.photo, alt: "" }} sizes="56px" /><span><b>{i.name}</b><span className="note block">{i.colour}, {sizeText(i.size)}. You paid {inr(i.paid)}{i.left > 1 && " each"}</span></span></label>
              {c && i.left > 1 && <div className="return-more"><span>How many?</span><Qty value={c.qty} most={i.left} label={i.name} onChange={(qty) => set(i.id, { ...c, qty })} /></div>}
              {c && kind === "exchange" && (i.sizes.length ? <div className="return-more"><span id={`new-${i.id}`}>New size</span><div className="sizes" role="group" aria-labelledby={`new-${i.id}`}>{i.sizes.map(([s, n]) => <button key={s} type="button" className="size" data-size={s} aria-pressed={c.size === s} disabled={n < c.qty} onClick={() => { setMessage(null); set(i.id, { ...c, size: s }); }}>{s}</button>)}</div></div> : <p className="error"><Icon name="circle-alert" />This comes in one size only. Choose a refund instead.</p>)}
            </li>
          );
        })}</ul>
      </fieldset>
      <fieldset disabled={pending} className="grid gap-2"><legend>Why?</legend>
        <div className="field"><label className="sr" htmlFor="r-reason">Reason</label><select id="r-reason" name="reason" defaultValue=""><option value="" disabled>Choose the reason</option>{RETURN_REASONS.map((r) => <option key={r}>{r}</option>)}</select></div>
        <div className="field"><label htmlFor="r-comment">Anything we should know (optional)</label><textarea id="r-comment" name="comment" rows={3} maxLength={500} /></div>
        {kind === "refund" && cod && <div className="field"><label htmlFor="r-upi">UPI ID for the refund</label><input id="r-upi" name="upi" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="name@bank" maxLength={100} /></div>}
      </fieldset>
      {picked.length > 0 && <p className="return-sum">{kind === "refund" ? <>You get back <b>{inr(refund)}</b>{discount > 0 && <span className="note block">After sharing the coupon over the order. The delivery charge is not returned.</span>}</> : "An exchange costs nothing."}</p>}
      {message && <p className="error" role="alert"><Icon name="circle-alert" />{message}</p>}
      <button className="btn" type="submit" aria-busy={pending}>{pending ? "Sending" : kind === "refund" ? "Ask for a refund" : "Ask for the exchange"}</button>
    </form>
  );
}

export function CancelOrder({ number, paid }: { number: string; paid: boolean }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <>
      <p className="cancel"><button className="link" type="button" onClick={() => setOpen(true)}>Cancel this order</button></p>
      {open && (
        <Sheet title="Cancel this order?" titleId="cancel-title" onClose={() => setOpen(false)}>
          <p className="py-2">{paid ? "We send the full amount back to the account you paid from." : "Nothing has been charged."} This cannot be undone.</p>
          {message && <p className="error pb-2" role="alert"><Icon name="circle-alert" />{message}</p>}
          <div className="actions"><button className="btn" type="button" aria-busy={pending} onClick={() => start(async () => { const r = await cancelMyOrder(number).catch(() => ({ ok: false, message: "We could not reach the store. Try again." })); if (r.ok) setOpen(false); else setMessage(r.message); })}>Cancel the order</button><button className="btn btn-line" type="button" onClick={() => setOpen(false)}>Keep it</button></div>
        </Sheet>
      )}
    </>
  );
}

export function WithdrawReturn({ number, id }: { number: string; id: number }) {
  const [message, setMessage] = useState<string>();
  const [pending, start] = useTransition();
  return <p><button className="link" type="button" aria-busy={pending} onClick={() => start(async () => { const r = await withdrawReturn(number, id).catch(() => ({ ok: false, message: "We could not reach the store. Try again." })); if (!r.ok) setMessage(r.message); })}>I changed my mind, keep my order as it is</button>{message && <span className="error" role="alert"><Icon name="circle-alert" />{message}</span>}</p>;
}
