import Link from "next/link";
import { getProducts } from "@/lib/catalogue";
import { store } from "@/lib/config";
import { inr } from "@/lib/format";
import { menuOf, plainMenu, type Menu, type MenuItem } from "@/lib/menu";
import { Header } from "./Header";
import { SizeGuideButton } from "./SizeGuide";
import { TabBar } from "./TabBar";

/* The frame must appear even when the products cannot be read, so error pages still have a header. */
async function getMenu(): Promise<{ menu: Menu; samples: boolean }> {
  try {
    const products = await getProducts();
    return { menu: menuOf(products), samples: products.some((p) => p.drawn) };
  } catch { return { menu: plainMenu, samples: false }; }
}

export async function SiteFrame({ tabs, children }: { tabs?: boolean; children: React.ReactNode }) {
  const { menu, samples } = await getMenu();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="offer"><div className="offer-in">
        <p>Free delivery over {inr(store.freeDeliveryOver)}</p>
        <p className="offer-test">Test store{samples && <><span className="only-desktop">: products, prices and reviews are samples</span><span className="only-mobile">, sample products</span></>}</p>
        <p className="only-desktop offer-links"><Link href="/track">Track order</Link><Link href="/help">Help</Link></p>
      </div></div>
      <Header tabs={tabs} menu={menu} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer menu={menu.categories} />
      {tabs && <TabBar />}
    </>
  );
}

function Footer({ menu }: { menu: MenuItem[] }) {
  const b = store.business;
  return (
    <footer className="footer">
      <div className="wrap foot-grid">
        <nav aria-label="Shop" className="foot-nav-shop"><h2>Shop</h2><p className="only-mobile"><Link className="link" href="/categories">All categories</Link></p><ul className="foot-shop">{menu.map((m) => <li key={m.name}><Link href={m.href}>{m.name}</Link></li>)}</ul></nav>
        <nav aria-label="Help"><h2>Help</h2><ul>
          <li><Link href="/track">Track an order</Link></li>
          <li><SizeGuideButton className="" /></li>
          <li><Link href="/help">Questions and answers</Link></li>
          <li><Link href="/help#contact">Contact us</Link></li>
        </ul></nav>
        <nav aria-label="Policies"><h2>Policies</h2><ul>
          <li><Link href="/shipping">Shipping</Link></li>
          <li><Link href="/returns">Returns and exchanges</Link></li>
          <li><Link href="/privacy">Privacy</Link></li>
          <li><Link href="/terms">Terms</Link></li>
        </ul></nav>
        <div className="foot-id">
          <address>{[b.name, ...b.address, `Phone: ${b.phone}`, `Email: ${b.email}`].map((line) => <span key={line} className="block">{line}</span>)}</address>
          <p><b className="block">Grievance officer</b>{b.grievance.map((line) => <span key={line} className="block">{line}</span>)}</p>
        </div>
      </div>
      <div className="wrap foot-end"><p className="logo">{store.name}</p><p>© 2026 {store.name}. Text in [brackets] is a placeholder.</p><p>UPI, cards, net banking and Cash on Delivery</p></div>
    </footer>
  );
}
