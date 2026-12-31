import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/bits";
import { getProducts } from "@/lib/catalogue";
import { OCCASIONS } from "@/lib/config";
import { plural, slugify } from "@/lib/format";
import { categoryMenu, departmentMenu, fabricMenu } from "@/lib/menu";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const products = await getProducts();
  const categories = categoryMenu(products);
  const departments = departmentMenu(products);
  const occasions = OCCASIONS.map((name) => ({
    name,
    count: products.filter((p) => p.occasions.includes(name)).length,
  })).filter((o) => o.count);
  const fabrics = fabricMenu(products);

  return (
    <div className="wrap page">
      <div className="list-head" style={{ border: 0, paddingTop: 0 }}>
        <h1>Shop by category</h1>
        <p className="list-desc">Browse all {categories.length} Indian fashion collections across women, men, kids and accessories.</p>
      </div>

      <ul className="cat-grid">
        {categories.map((c) => (
          <li key={c.name}>
            <Link href={c.href}>
              <Photo label={c.name} alt="" photo={c.photo && { ...c.photo, alt: "" }} sizes="(min-width: 1024px) 25vw, 50vw" />
              <h2>{c.name}</h2>
              <p className="note">{plural(c.count, "style", "styles")} from {c.from}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="cat-more">
        <section aria-labelledby="by-dept">
          <h2 id="by-dept">By department</h2>
          <ul>
            {departments.map((d) => (
              <li key={d.name}>
                <Link href={d.href}>
                  <span>{d.name}</span>
                  <span className="note">{d.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="by-occasion">
          <h2 id="by-occasion">By occasion</h2>
          <ul>
            {occasions.map((o) => (
              <li key={o.name}>
                <Link href={`/shop?occasion=${slugify(o.name)}`}>
                  <span>{o.name}</span>
                  <span className="note">{o.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="by-fabric">
          <h2 id="by-fabric">By fabric</h2>
          <ul>
            {fabrics.map((f) => (
              <li key={f.name}>
                <Link href={f.href}>
                  <span>{f.name}</span>
                  <span className="note">{f.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
