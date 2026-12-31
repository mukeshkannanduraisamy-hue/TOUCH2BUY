import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/bits";
import { getProducts } from "@/lib/catalogue";
import { plural, slugify } from "@/lib/format";
import { categoryMenu, fabricsOf, occasionsOf } from "@/lib/menu";
import { canBuild, slots } from "@/lib/outfit";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const products = await getProducts();
  const occasions = occasionsOf(products);
  const fabrics = fabricsOf(products);
  if (!products.length) return <div className="wrap page"><h1>Categories</h1><p>Nothing is for sale yet. The first pieces are on their way.</p></div>;
  return (
    <div className="wrap page">
      <h1>Categories</h1>
      <ul className="cat-grid">
        {categoryMenu(products).map((c) => (
          <li key={c.name}><Link href={c.href}><Photo label={c.name} alt="" photo={c.photo} sizes="(min-width: 1024px) 25vw, 50vw" /><h2>{c.name}</h2><p className="note">{plural(c.count, "style", "styles")} from {c.from}</p></Link></li>
        ))}
      </ul>
      {canBuild(slots(products)) && <p className="cat-outfit"><Link className="btn btn-line" href="/outfit">Build an outfit</Link><span>Try tops, trousers and dupattas together.</span></p>}
      <div className="cat-more">
        {occasions.length > 0 && <section aria-labelledby="by-occasion"><h2 id="by-occasion">By occasion</h2><ul>{occasions.map((o) => <li key={o.name}><Link href={`/shop?occasion=${slugify(o.name)}`}>{o.name}<span className="note">{o.count}</span></Link></li>)}</ul></section>}
        <section aria-labelledby="by-fabric"><h2 id="by-fabric">By fabric</h2><ul>{fabrics.map((f) => <li key={f.name}><Link href={`/shop?fabric=${slugify(f.name)}`}>{f.name}<span className="note">{f.count}</span></Link></li>)}</ul></section>
      </div>
    </div>
  );
}
