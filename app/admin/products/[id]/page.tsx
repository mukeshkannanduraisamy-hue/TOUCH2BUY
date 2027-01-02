import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Office, PageHead } from "@/components/office/Office";
import { PhotoManager } from "@/components/office/PhotoManager";
import { ProductForm } from "@/components/office/ProductForm";
import { addDays, dayOf, startOf } from "@/lib/dates";
import { plural } from "@/lib/format";
import { productDetail } from "@/lib/office";
import { soldSince } from "@/lib/reports";
import { sampleIn } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Edit product" };
const text = (n: number | null) => (n === null ? "" : String(n));

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return <Office need="products">{async ({ db, may }) => {
    const { id } = await params;
    const [found, sold] = await Promise.all([productDetail(db, id), soldSince(db, startOf(addDays(dayOf(new Date()), -29)))]);
    if (!found) return <div className="empty"><h1>No such product</h1><Link className="btn" href="/admin/products">All products</Link></div>;
    const { product: p, variants, photos } = found;
    const on = variants.filter((v) => v.active);
    const colours = [...new Set(on.map((v) => v.colour))], sizes = [...new Set(on.map((v) => v.size))];
    const stock = on.reduce((a, v) => a + v.stock, 0);
    return (
      <>
        <PageHead title={p.name} back={{ href: "/admin/products", name: "All products" }} note={`${p.active ? "In the shop" : "Hidden from the shop"}. ${stock ? `${plural(stock, "piece", "pieces")} for sale` : "Nothing in stock"}, ${sold.get(id) ?? 0} sold in 30 days.`}>
          <Link className="btn btn-line" href={`/admin/stock?q=${p.id}`}><Icon name="boxes" />Change stock</Link>
          {p.active && <Link className="btn btn-line" href={`/product/${p.slug}`}><Icon name="external-link" />See it in the shop</Link>}
        </PageHead>
        <section className="office-part" aria-labelledby="photos"><h2 id="photos">Photos</h2><PhotoManager productId={p.id} name={p.name} colours={colours} photos={photos} sampled={sampleIn(p.id) ?? []} /></section>
        <section className="office-part" aria-labelledby="about"><h2 id="about">Details</h2>
          <ProductForm key={+p.updatedAt} id={p.id} sold={sold.get(id) ?? 0} start={{ name: p.name, category: p.category, fabric: p.fabric, brand: p.brand ?? "", hsn: p.hsn ?? "", price: text(p.price), mrp: text(p.mrp), ...(may("money") && { cost: text(p.cost) }), description: p.description ?? "", care: p.care ?? "", occasions: p.occasions, colours, sizes, active: p.active, isNew: p.newRank !== null, isBest: p.bestRank !== null }} />
        </section>
      </>
    );
  }}</Office>;
}
