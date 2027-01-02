import Link from "next/link";
import { getProducts } from "@/lib/catalogue";
import { totalStock } from "@/lib/format";
import { ProductCard } from "./ProductCard";

/** Something to go on with, under a page that has nothing to show. If the products cannot be read it is simply not there. */
export async function Ideas() {
  const ready = (await getProducts().catch(() => [])).filter((p) => totalStock(p) > 0);
  const best = ready.filter((p) => p.bestRank).sort((a, b) => a.bestRank! - b.bestRank!);
  const list = (best.length > 3 ? best : ready).slice(0, 4);
  if (list.length < 2) return null;
  return (
    <section className="ideas" aria-labelledby="ideas-title">
      <div className="head-row"><h2 id="ideas-title">{best.length > 3 ? "Best sellers" : "In the shop now"}</h2><Link className="link" href="/categories">All categories</Link></div>
      <div className="best-grid">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </section>
  );
}
