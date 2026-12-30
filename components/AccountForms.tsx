"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { addMyOrders, removeMyAddress, saveMyAddress, saveMyDetails } from "@/app/actions/account";
import type { SavedAddress } from "@/lib/accounts";
import type { AddressErrors } from "@/lib/address";
import { AddressForm, AddressText } from "./AddressForm";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";
import { useStore } from "./StoreProvider";

/** Orders placed with this email before signing in. Only their number is shown until the mobile number is right. */
export function AddOrders({ count }: { count: number }) {
  const [state, send, pending] = useActionState(addMyOrders, null);
  return (
    <form action={send} noValidate className="add-orders">
      <p><b>{count === 1 ? "1 earlier order has" : `${count} earlier orders have`} your email address.</b> Enter the mobile number you gave to add {count === 1 ? "it" : "them"} here.</p>
      <div className="pin-row"><input aria-label="Mobile number on the order" name="mobile" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} aria-invalid={Boolean(state?.problem)} aria-describedby="add-problem" /><button className="btn btn-line" type="submit" aria-busy={pending}>Add</button></div>
      <div id="add-problem" role="status">{state?.problem && !pending && <p className="error"><Icon name="circle-alert" />{state.problem}</p>}</div>
    </form>
  );
}

export function DetailsForm({ name, mobile, email }: { name: string; mobile: string; email: string }) {
  const [state, send, pending] = useActionState(saveMyDetails, null);
  return (
    <form action={send} noValidate className="details-form">
      <div className="field"><label htmlFor="d-email">Email</label><input id="d-email" value={email} readOnly aria-describedby="d-email-note" /><p className="note" id="d-email-note">You sign in with this. To change it, contact us.</p></div>
      <div className="field"><label htmlFor="d-name">Name</label><input id="d-name" name="name" key={name} defaultValue={name} autoComplete="name" maxLength={80} /></div>
      <div className="field"><label htmlFor="d-mobile">Mobile number</label><input id="d-mobile" name="mobile" key={mobile} defaultValue={mobile} type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} /></div>
      <div role="status">{!pending && state?.problem && <p className="error"><Icon name="circle-alert" />{state.problem}</p>}{!pending && state?.done && <p className="done"><Icon name="check" />{state.done}</p>}</div>
      <button className="btn" type="submit" aria-busy={pending}>Save</button>
    </form>
  );
}

export function AddressBook({ addresses }: { addresses: SavedAddress[] }) {
  const { say } = useStore();
  const [open, setOpen] = useState<SavedAddress | "new" | null>(null);
  const [removing, setRemoving] = useState<SavedAddress | null>(null);
  const [found, setFound] = useState<AddressErrors>();
  const [message, setMessage] = useState<string>();
  const [pending, start] = useTransition();
  const heading = useRef<HTMLParagraphElement>(null);
  const edit = (a: SavedAddress | "new") => { setFound(undefined); setMessage(undefined); setOpen(a); };
  const id = open !== null && open !== "new" ? open.id : undefined;
  return (
    <>
      <p className="count" ref={heading} tabIndex={-1}>{addresses.length ? "The one you used last comes first at checkout." : "You have no saved addresses. The address of your next order is kept here, or add one now."}</p>
      {addresses.length > 0 && <ul className="address-book">{addresses.map((a) => (
        <li key={a.id}><p><AddressText of={a} /></p><div className="actions"><button className="link" type="button" onClick={() => edit(a)}>Edit<span className="sr"> address of {a.name}, {a.city}</span></button><button className="link" type="button" onClick={() => setRemoving(a)}>Remove<span className="sr"> address of {a.name}, {a.city}</span></button></div></li>
      ))}</ul>}
      <p><button className="btn btn-line" type="button" onClick={() => edit("new")}>Add an address</button></p>

      {open && (
        <Sheet title={open === "new" ? "Add an address" : "Edit address"} titleId="address-title" className="sheet sheet-wide" onClose={() => setOpen(null)}>
          <AddressForm id="address" email={false} start={open === "new" ? null : open} found={found} disabled={pending} onDone={(a) => start(async () => {
            const r = await saveMyAddress(a, id).catch(() => ({ ok: false as const, message: "We could not reach the store. Try again.", errors: undefined }));
            if (r.ok) { setOpen(null); say("Address saved"); } else { setFound(r.errors); setMessage(r.message); }
          })} />
          {message && <p className="error" role="alert"><Icon name="circle-alert" />{message}</p>}
          <button className="btn btn-full mt-3" type="submit" form="address" aria-busy={pending}>Save address</button>
        </Sheet>
      )}
      {removing && (
        <Sheet title="Remove this address?" titleId="remove-title" onClose={() => setRemoving(null)}>
          <p className="py-2"><AddressText of={removing} /></p>
          <div className="actions"><button className="btn" type="button" aria-busy={pending} onClick={() => start(async () => { await removeMyAddress(removing.id); setRemoving(null); say("Address removed"); heading.current?.focus(); })}>Remove</button><button className="btn btn-line" type="button" onClick={() => setRemoving(null)}>Keep it</button></div>
        </Sheet>
      )}
    </>
  );
}
