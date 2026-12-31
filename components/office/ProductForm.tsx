"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveOneProduct } from "@/app/actions/admin";
import { COLOURS, DEPARTMENTS, OCCASIONS, SIZES, sizesOf } from "@/lib/config";
import { departmentOf } from "@/lib/departments";
import { plural } from "@/lib/format";
import type { ProductErrors } from "@/lib/products-office";
import { Dot } from "../bits";
import { Icon } from "../Icon";
import { useStore } from "../StoreProvider";
import { Problem } from "./Ask";

export type ProductStart = { name: string; category: string; fabric: string; brand: string; hsn: string; price: string; mrp: string; /** Absent for someone who may not see it. */ cost?: string; description: string; care: string; occasions: string[]; colours: string[]; sizes: string[]; active: boolean; isNew: boolean; isBest: boolean };

export function ProductForm({ id, start, sold }: { id: string | null; start: ProductStart; sold: number }) {
  const router = useRouter();
  const { say } = useStore();
  const [f, setF] = useState(start);
  const [errors, setErrors] = useState<ProductErrors>({});
  const [problem, setProblem] = useState<string>();
  const [pending, run] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const changed = JSON.stringify(f) !== JSON.stringify(start);
  /* Leaving with unsaved changes asks first, in the browser's own words. */
  useEffect(() => {
    if (!changed || pending) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", stay);
    return () => window.removeEventListener("beforeunload", stay);
  }, [changed, pending]);

  type Key = keyof ProductStart & keyof ProductErrors;
  const set = <K extends keyof ProductStart>(k: K, v: ProductStart[K]) => setF((old) => ({ ...old, [k]: v }));
  const error = (k: Key) => errors[k] && <p className="error" id={`p-${k}-error`}><Icon name="circle-alert" />{errors[k]}</p>;
  const describe = (k: Key, note?: boolean) => ({ "aria-invalid": Boolean(errors[k]), "aria-describedby": [errors[k] && `p-${k}-error`, note && `p-${k}-note`].filter(Boolean).join(" ") || undefined });
  const field = (k: "name" | "fabric" | "brand" | "hsn" | "price" | "mrp" | "cost", label: string, note?: string, digits?: boolean) => (
    <div className="field"><label htmlFor={`p-${k}`}>{label}</label><input id={`p-${k}`} value={f[k]} onChange={(e) => set(k, e.target.value)} maxLength={digits ? 10 : k === "brand" ? 40 : 80} inputMode={digits ? "numeric" : undefined} autoComplete="off" {...describe(k, Boolean(note))} />{note && <p className="note" id={`p-${k}-note`}>{note}</p>}{error(k)}</div>
  );
  useEffect(() => { if (Object.keys(errors).length) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]:is(input, select, textarea), [aria-invalid="true"] input')?.focus(); }, [errors]);

  const many = (k: "occasions" | "colours" | "sizes", label: string, all: string[], note?: string) => (
    <fieldset className="choices" {...describe(k, Boolean(note))}><legend>{label}</legend>{note && <p className="note" id={`p-${k}-note`}>{note}</p>}
      <div>{all.map((x) => <label key={x}><input type="checkbox" checked={f[k].includes(x)} onChange={(e) => set(k, e.target.checked ? [...f[k], x] : f[k].filter((y) => y !== x))} />{k === "colours" && <Dot colour={x} />}{x}</label>)}</div>{error(k)}</fieldset>
  );
  /* Children’s ages for children’s clothes, letters for the rest. Sizes already ticked stay in view, so they can be taken off. */
  const fits = sizesOf(departmentOf(f.category)?.name);
  const tick = (k: "active" | "isNew" | "isBest", label: string, note: string) => <label className="tick-row"><input type="checkbox" checked={f[k]} onChange={(e) => set(k, e.target.checked)} /><span>{label}<small>{note}</small></span></label>;
  const off = id ? start.colours.filter((c) => !f.colours.includes(c)).length + start.sizes.filter((s) => !f.sizes.includes(s)).length : 0;

  return (
    <form ref={form} className="product-form" noValidate onSubmit={(e) => {
      e.preventDefault();
      if (pending) return;
      run(async () => {
        const r = await saveOneProduct(id, f).catch(() => ({ ok: false as const, errors: undefined, message: "We could not reach the store. Nothing was saved. Try again." }));
        if (r.ok) { setErrors({}); setProblem(undefined); say(r.message); if (!id) router.push(`/admin/products/${r.id}`); return; }
        const n = Object.keys(r.errors ?? {}).length;
        setErrors(r.errors ?? {}); setProblem(r.message ?? `${plural(n, "thing needs", "things need")} your attention above. Nothing was saved yet.`);
      });
    }}>
      <div className="product-cols">
        <div>
          {field("name", "Name", "Say what it is, for example “Block-print cotton kurta”.")}
          <div className="pair"><div className="field"><label htmlFor="p-category">Category</label><select id="p-category" value={f.category} onChange={(e) => set("category", e.target.value)} {...describe("category")}><option value="" disabled>Choose one</option>{DEPARTMENTS.map((d) => <optgroup key={d.name} label={d.name}>{d.categories.map((c) => <option key={c}>{c}</option>)}</optgroup>)}</select>{error("category")}</div>{field("fabric", "Fabric")}</div>
          <div className="pair">{field("brand", "Brand (optional)", "Leave it empty if it has none of its own.")}{field("hsn", "HSN code", "For GST. It is on your supplier’s bill, or ask your accountant.", true)}</div>
          <div className="trio">{field("price", "Price in ₹", "What shoppers pay, taxes included.", true)}{field("mrp", "Price before the sale", "Only during a sale.", true)}{f.cost !== undefined && field("cost", "What it costs you", "Never shown. Needed for profit.", true)}</div>
          <div className="field"><label htmlFor="p-description">Description (optional)</label><textarea id="p-description" rows={5} maxLength={1500} value={f.description} onChange={(e) => set("description", e.target.value)} {...describe("description", true)} /><p className="note" id="p-description-note">Fit, length, lining, and what makes it different.</p>{error("description")}</div>
          <div className="field"><label htmlFor="p-care">Washing and care (optional)</label><textarea id="p-care" rows={2} maxLength={500} value={f.care} onChange={(e) => set("care", e.target.value)} {...describe("care", true)} /><p className="note" id="p-care-note">Left empty, the page shows the usual advice for the fabric.</p>{error("care")}</div>
        </div>
        <div>
          {many("colours", "Colours", COLOURS)}
          {many("sizes", "Sizes", SIZES.filter((s) => fits.includes(s) || f.sizes.includes(s)))}
          {off > 0 && <p className="note">Colours and sizes you take off are no longer sold. Their stock is kept, so you can put them back.</p>}
          {many("occasions", "Occasions", OCCASIONS)}
          <fieldset className="ticks"><legend>Where it shows</legend>
            {tick("active", "In the shop", "Shoppers can see it and buy it.")}
            {tick("isNew", "New", "Marked as new, and first under New arrivals.")}
            {tick("isBest", "Best seller", `First under Best sellers. ${id ? `Sold in the last 30 days: ${sold}.` : ""} Shoppers trust this, so tick it only for what really sells.`)}
          </fieldset>
        </div>
      </div>
      <Problem>{problem}</Problem>
      <div className="save-bar"><button className="btn" type="submit" aria-busy={pending}>{pending ? "Saving" : id ? "Save changes" : "Save product"}</button>{changed && !pending && id && <button className="link" type="button" onClick={() => { setF(start); setErrors({}); setProblem(undefined); }}>Undo changes</button>}</div>
    </form>
  );
}
