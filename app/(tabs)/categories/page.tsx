import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/bits";
import { getProducts } from "@/lib/catalogue";
import { departmentOf } from "@/lib/departments";
import { plural, slugify } from "@/lib/format";
import { departmentMenu, fabricsOf, occasionsOf } from "@/lib/menu";
import { canBuild, slots } from "@/lib/outfit";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const products = await getProducts();
  const occasions = occasionsOf(products);
  const fabrics = fabricsOf(products.filter((p) => departmentOf(p.category)?.whose));
  const parts = departmentMenu(products);
  if (!products.length) return <div className="wrap page"><h1>Categories</h1><p>Nothing is for sale yet. The first pieces are on their way.</p></div>;
  return (
    <div className="wrap page cat-page">
      <h1>Categories</h1>
      {parts.length > 1 && <ul className="cat-jump">{parts.map((d) => <li key={d.name}><a href={`#${slugify(d.name)}`}>{d.name}</a></li>)}</ul>}
      <div className="cat-parts">{parts.map((d, n) => (
        <section key={d.name} id={slugify(d.name)} className={d.categories.length > 2 ? "cat-part" : "cat-part is-small"} aria-label={d.title}>
          {parts.length > 1 && <div className="head-row"><h2>{d.name}</h2><Link className="link" href={d.href}>All {d.title.toLowerCase()}</Link></div>}
          <ul className="cat-grid">
            {d.categories.map((c, i) => (
              <li key={c.name}><Link href={c.href}><Photo label={c.name} alt="" photo={c.photo} eager={n === 0 && i < 2} sizes="(min-width: 1024px) 25vw, 50vw" />{parts.length > 1 ? <h3>{c.name}</h3> : <h2>{c.name}</h2>}<p className="note">{plural(c.count, "style", "styles")} from {c.from}</p></Link></li>
            ))}
          </ul>
        </section>
      ))}</div>
      {canBuild(slots(products)) && <p className="cat-outfit"><Link className="btn btn-line" href="/outfit">Build an outfit</Link><span>Try tops, trousers and dupattas together.</span></p>}
      <div className="cat-more">
        {occasions.length > 0 && <section aria-labelledby="by-occasion"><h2 id="by-occasion">By occasion</h2><ul>{occasions.map((o) => <li key={o.name}><Link href={`/shop?occasion=${slugify(o.name)}`}>{o.name}<span className="note">{o.count}</span></Link></li>)}</ul></section>}
        {fabrics.length > 0 && <section aria-labelledby="by-fabric"><h2 id="by-fabric">By fabric</h2><ul>{fabrics.map((f) => <li key={f.name}><Link href={`/shop?fabric=${slugify(f.name)}`}>{f.name}<span className="note">{f.count}</span></Link></li>)}</ul></section>}
      </div>
    </div>
  );
}
