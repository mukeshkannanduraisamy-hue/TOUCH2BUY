import type { Metadata } from "next";
import Link from "next/link";
import { Later } from "@/components/Later";
import { getProducts } from "@/lib/catalogue";
import { store } from "@/lib/config";
import { inr } from "@/lib/format";
import { departmentMenu } from "@/lib/menu";

export const metadata: Metadata = { title: `About ${store.name}` };

/* Only what the shop itself can show to be true. Who runs it, since when and where is for the owner to write. */
export default async function AboutPage() {
  /* The page must open even when the products cannot be read. */
  const products = await getProducts().catch(() => []), parts = departmentMenu(products);
  return (
    <>
      <h1>About {store.name}</h1>
      <p className="lead">Indian clothing for the days that matter and the days in between, sold with the price, the fabric and the delivery date in plain sight.</p>
      <section><h2>Who we are</h2>
        <Later>who started {store.name}, when and why, and who makes the pieces</Later>
      </section>
      {parts.length > 0 && <section><h2>What we sell</h2>
        <ul className="about-parts">{parts.map((d) => <li key={d.name}><Link className="link" href={d.href}>{d.title}</Link><p>{d.categories.map((c) => c.name.replace(/^(Men|Kids)’s? /, "")).join(", ").replace(/^./, (l) => l.toUpperCase())}. From {d.from}.</p></li>)}</ul>
        {products.some((p) => p.sample) && <p className="note">This is a test store. The products, pictures, prices and reviews are samples until the real ones take their place.</p>}
      </section>}
      <section><h2>How we work</h2>
        <ul className="about-ways">
          <li><p><b>One price.</b> It includes all taxes, and delivery is shown before you pay. It is free over {inr(store.freeDeliveryOver)}.</p></li>
          <li><p><b>Real stock.</b> “Only 2 left” is counted, never invented. What is sold out says so.</p></li>
          <li><p><b>Honest reviews.</b> Only people who bought a piece can review it, and criticism is shown too.</p></li>
          <li><p><b>Your data stays yours.</b> You can shop without an account. What you searched for, opened and measured stays on your device. <Link className="link" href="/privacy">Privacy</Link></p></li>
        </ul>
      </section>
      <section><h2>The name</h2>
        <p>The 2 in our logo is a length of cloth. Fold it twice and it makes the number. The corner at the top is turned, the way you turn a cloth to feel it before you buy.</p>
      </section>
      <p className="actions"><Link className="btn" href="/shop">See all products</Link><Link className="link" href="/help#contact">Contact us</Link></p>
    </>
  );
}
