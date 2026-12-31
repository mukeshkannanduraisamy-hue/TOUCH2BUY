"use client";

import { useEffect, useRef, useState } from "react";
import { checkAddress, LIMITS, type Address, type AddressErrors } from "@/lib/address";
import { STATES } from "@/lib/config";
import { stateOf } from "@/lib/pincodes";
import { Icon } from "./Icon";

type Props = { id: string; start?: Partial<Address> | null; /** Problems the server found. */ found?: AddressErrors; city?: string; /** Shown under the pincode. */ children?: React.ReactNode; onPincode?: (pincode: string) => void; onDone: (address: Address) => void; disabled?: boolean; extra?: React.ReactNode; /** False leaves out the email field. */ email?: boolean };

/** Address fields. Used at checkout and in the account, so both ask for the same things and check them the same way. */
export function AddressForm({ id, start, found, city, children, onPincode, onDone, disabled, extra, email = true }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<AddressErrors>(found ?? {});
  /* What is said about a pincode goes away while it is being changed. */
  const [whole, setWhole] = useState(true);
  const input = (name: string) => form.current?.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;

  const focusFirst = (e: AddressErrors) => requestAnimationFrame(() => ([...(form.current?.elements ?? [])].find((el) => (el as HTMLInputElement).name in e) as HTMLElement | undefined)?.focus());
  useEffect(() => { if (found) focusFirst(found); }, [found]);

  const read = () => checkAddress(Object.fromEntries(new FormData(form.current!)));
  /* While someone fixes a mistake, take its message away as soon as it is right. */
  const recheck = (...keys: string[]) => {
    const wrong = keys.filter((k) => errors[k as keyof Address]);
    if (!wrong.length) return;
    const now = read().errors ?? {};
    setErrors((old) => { const next = { ...old }; for (const k of wrong as (keyof Address)[]) if (now[k]) next[k] = now[k]; else delete next[k]; return next; });
  };
  /* The pincode already says which state it is, and often which city. Only empty fields are filled in. */
  const fill = (name: "city" | "state", value: string | undefined) => { const el = input(name); if (el && value && !el.value) { el.value = value; recheck(name); } };
  const typed = (e: React.FormEvent) => {
    const el = e.target as HTMLInputElement;
    if (el.name === "pincode") { el.value = el.value.replace(/\D/g, ""); setWhole(el.value.length === 6); if (el.value.length === 6) { fill("state", stateOf(el.value)); onPincode?.(el.value); } }
    recheck(el.name);
  };
  const latest = useRef(fill);
  useEffect(() => { latest.current = fill; });
  useEffect(() => latest.current("city", city), [city]);

  const field = (key: keyof Address, label: string, props: React.InputHTMLAttributes<HTMLInputElement> & { hint?: string } = {}) => {
    const { hint, ...rest } = props;
    const wrong = errors[key];
    return (
      <div className="field">
        <label htmlFor={`f-${key}`}>{label}</label>
        {hint && <p className="note" id={`h-${key}`}>{hint}</p>}
        <input id={`f-${key}`} name={key} defaultValue={start?.[key] ?? ""} aria-required={!label.endsWith("(optional)") || undefined} aria-invalid={Boolean(wrong)} aria-describedby={[hint && `h-${key}`, wrong && `e-${key}`].filter(Boolean).join(" ") || undefined} maxLength={LIMITS[key as keyof typeof LIMITS]} {...rest} />
        {wrong && <p className="error" id={`e-${key}`}><Icon name="circle-alert" />{wrong}</p>}
      </div>
    );
  };
  const count = Object.keys(errors).length;

  return (
    <form id={id} ref={form} noValidate onInput={typed} onSubmit={(e) => { e.preventDefault(); const { value, errors: wrong } = read(); setErrors(wrong ?? {}); if (wrong) focusFirst(wrong); else onDone(value); }}>
      <fieldset disabled={disabled} className="address-form"><legend className="sr">Delivery address</legend>
        {count > 0 && <p className="error" role="alert"><Icon name="circle-alert" />{count === 1 ? "One detail needs" : `${count} details need`} fixing before you can go on.</p>}
        <div className="pair">
          {field("name", "Full name", { autoComplete: "name" })}
          {field("mobile", "Mobile number", { type: "tel", inputMode: "tel", autoComplete: "tel-national", maxLength: 16, placeholder: "The courier will call it" })}
        </div>
        <div className="pair">
          <div className="field">
            {field("pincode", "Pincode", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 6 })}
            <div role="status">{whole && children}</div>
          </div>
          {email && field("email", "Email (optional)", { type: "email", inputMode: "email", autoComplete: "email" })}
        </div>
        <div className="pair">
          {field("line1", "Flat, house or building", { autoComplete: "address-line1" })}
          {field("line2", "Street and area", { autoComplete: "address-line2" })}
        </div>
        {field("landmark", "Landmark (optional)", { autoComplete: "address-line3" })}
        <div className="pair">
          {field("city", "City or town", { autoComplete: "address-level2" })}
          <div className="field">
            <label htmlFor="f-state">State</label>
            <select id="f-state" name="state" aria-required autoComplete="address-level1" defaultValue={start?.state ?? stateOf(start?.pincode ?? "")} aria-invalid={Boolean(errors.state)} aria-describedby={errors.state ? "e-state" : undefined}><option value="" disabled>Choose state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
            {errors.state && <p className="error" id="e-state"><Icon name="circle-alert" />{errors.state}</p>}
          </div>
        </div>
        {extra}
      </fieldset>
    </form>
  );
}

export function AddressText({ of: a }: { of: Pick<Address, "name" | "mobile" | "line1" | "line2" | "landmark" | "city" | "state" | "pincode"> }) {
  return <><b className="block">{a.name}</b>{a.line1}, {a.line2}<br />{a.landmark && <>{a.landmark}<br /></>}{a.city}, {a.state} {a.pincode}<br />{a.mobile}</>;
}
