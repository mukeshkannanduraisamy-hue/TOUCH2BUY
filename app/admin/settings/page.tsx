import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { hrefWith, Office, PageHead } from "@/components/office/Office";
import { sampleIn, getProducts } from "@/lib/catalogue";
import { DEPARTMENTS, store } from "@/lib/config";
import { departmentOf } from "@/lib/departments";
import { inr, plural } from "@/lib/format";
import { connections, missingDetails } from "@/lib/setup";
import { UNWRITTEN } from "@/lib/unwritten";

export const metadata: Metadata = { title: "Settings" };

/** Only to look at. Connections and rules are set where the shop is hosted and in its code, so nobody changes them by a slip of the finger. */
export default function SettingsPage() {
  return <Office need="owner">{async () => {
    const products = await getProducts(), samples = products.filter((p) => sampleIn(p.id)).length, missing = missingDetails();
    const links = Object.entries(store.social).filter(([, href]) => href);
    const rules: [string, string][] = [
      ["Free delivery", `Over ${inr(store.freeDeliveryOver)}. Below that it costs ${inr(store.deliveryFee)}`], ["Cash on Delivery", `Up to ${inr(store.codLimit)} an order`], ["Returns and exchanges", `Within ${store.returnDays} days of delivery`],
      ["Stock while someone pays", `Kept for ${store.holdMinutes} minutes`], ["Most in one order", `${store.maxQty} of one item, ${store.piecesPerOrder} pieces in all`], ["Stock counts as low", `At ${store.lowStock} or fewer`],
      ["GST", `${store.gst.low}% up to ${inr(store.gst.upTo)} a piece, ${store.gst.high}% above. ${Object.entries(store.gst.fixed).map(([k, v]) => `${k} ${v}%`).join(", ")}`], ["Festival on the home page", store.season],
      ["Links to other sites", links.length ? links.map(([name]) => name).join(", ") : "None yet"],
    ];
    return (
      <>
        <PageHead title="Settings" note="What the shop is connected to, what it still needs from you, and the rules it follows." />
        <section className="office-part" aria-labelledby="set-on"><h2 id="set-on">Connections</h2>
          <ul className="setup">{[...connections(), ...(samples ? [{ name: "Products", ok: false, says: `${samples} of ${plural(products.length, "product is a sample", "products are samples")}, with made-up prices and pictures. Replace them before the shop opens.` }] : [])].map((c) => (
            <li key={c.name} className={c.ok ? undefined : "is-open"}><Icon name={c.ok ? "check" : "circle-alert"} /><div><b>{c.name}<span className="sr">{c.ok ? ": ready" : ": needs you"}</span></b><p>{c.says}</p></div></li>
          ))}</ul>
          <p className="note">Keys and passwords are set where the shop is hosted. They are never shown here.</p>
        </section>
        <div className="office-two">
          <section className="office-part" aria-labelledby="set-write"><h2 id="set-write">Still to fill in</h2>
            {missing.length > 0 && <><p>Shoppers are told that these come before the shop opens. Write them in lib/config.ts, in place of the [brackets]:</p><ul className="setup-list">{missing.map((m) => <li key={m}>{m}</li>)}</ul></>}
            <p>These pages each wait for a sentence only you can write. Until then they say what will be there:</p>
            <ul className="setup-list">{UNWRITTEN.map((u) => <li key={u.href}><Link className="link" href={u.href}>{u.name}</Link><span className="note block">{u.what}</span></li>)}</ul>
            <p className="note">Have someone who knows the law read the privacy, returns and terms pages before the shop opens, and an accountant confirm the GST rates.</p>
          </section>
          <section className="office-part" aria-labelledby="set-rules"><h2 id="set-rules">Rules</h2>
            <dl className="setup-rules">{rules.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <p className="note">Set in lib/config.ts. A change there reaches every page that mentions it.</p>
          </section>
        </div>
        <section className="office-part" aria-labelledby="set-cat"><h2 id="set-cat">Departments and categories</h2>
          <div className="setup-cats">{DEPARTMENTS.map((d) => { const all = products.filter((p) => departmentOf(p.category)?.name === d.name); return (
            <div key={d.name}><h3>{d.name}<span className="note"> {plural(all.length, "product", "products")}</span></h3>
              <ul>{d.categories.map((c) => { const n = all.filter((p) => p.category === c).length; return <li key={c}><Link className="link" href={hrefWith("/admin/products", { category: c })}>{c}</Link><span className="num">{n}</span></li>; })}</ul></div>
          ); })}</div>
          <p className="note">A category with nothing in it is not shown to shoppers. New ones are added in lib/config.ts, so that sizes and measurements go with them.</p>
        </section>
      </>
    );
  }}</Office>;
}
