import Link from "next/link";
import { getProducts } from "@/lib/catalogue";
import { CATEGORIES, store } from "@/lib/config";
import { db } from "@/lib/db";
import { inr, slugify } from "@/lib/format";
import { categoryMenu, departmentMenu, fabricMenu, type MenuItem } from "@/lib/menu";
import { AnnouncementBar } from "./AnnouncementBar";
import { Header } from "./Header";
import { SizeGuideButton } from "./SizeGuide";
import { TabBar } from "./TabBar";
import { Touch2BuyLogo } from "./Touch2BuyLogo";

async function loadChromeData(): Promise<{
  menu: MenuItem[];
  departments: MenuItem[];
  fabrics: { name: string; count: number; href: string }[];
}> {
  try {
    const products = await getProducts();
    return {
      menu: categoryMenu(products),
      departments: departmentMenu(products),
      fabrics: fabricMenu(products),
    };
  } catch {
    return {
      menu: CATEGORIES.map((name) => ({ name, href: `/shop?category=${slugify(name)}`, count: 0, from: "" })),
      departments: [],
      fabrics: [],
    };
  }
}

export async function SiteFrame({ tabs, children }: { tabs?: boolean; children: React.ReactNode }) {
  const { menu, departments, fabrics } = await loadChromeData();
  const isDemo = db === null;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <AnnouncementBar freeOver={inr(store.freeDeliveryOver)} />
      {isDemo && (
        <div className="demo-ribbon" role="note">
          DEMO DATA MODE — Products, reviews, coupons, customers &amp; orders shown here are simulated and isolated from production.
        </div>
      )}
      <Header tabs={tabs} menu={menu} departments={departments} fabrics={fabrics} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer menu={menu} />
      {tabs && <TabBar />}
    </>
  );
}

function Footer({ menu }: { menu: MenuItem[] }) {
  const b = store.business;
  return (
    <footer className="footer">
      <div className="wrap foot-grid">
        <div>
          <Touch2BuyLogo variant="primary" theme="light" showTagline height={42} />
          <p className="note" style={{ marginTop: 14, maxWidth: 280 }}>
            Curated Indian weaves and contemporary silhouettes across women, men, kids and accessories.
          </p>
        </div>
        <nav aria-label="Shop">
          <h2>Shop</h2>
          <ul>
            {menu.map((m) => (
              <li key={m.name}><Link href={m.href}>{m.name}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Help and policies">
          <h2>Customer care</h2>
          <ul>
            <li><Link href="/help#track">Track an order</Link></li>
            <li><SizeGuideButton className="link" /></li>
            <li><Link href="/shipping">Shipping</Link></li>
            <li><Link href="/returns">Returns and exchanges</Link></li>
            <li><Link href="/privacy">Privacy policy</Link></li>
            <li><Link href="/terms">Terms &amp; conditions</Link></li>
            <li><Link href="/help">Help &amp; FAQ</Link></li>
            <li><Link href="/admin">Admin Dashboard (DEMO)</Link></li>
          </ul>
        </nav>
        <div className="foot-id">
          <h2>Business details</h2>
          <address>
            {[b.name, ...b.address, `Phone: ${b.phone}`, `Email: ${b.email}`].map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </address>
          <p>
            <b className="block">Grievance officer</b>
            {b.grievance.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </p>
        </div>
      </div>
      <div className="wrap foot-end">
        <p>© 2026 {store.name}. Text in [brackets] is a placeholder until verified business details are supplied.</p>
        <p>UPI · Cards · Net banking · Cash on Delivery</p>
      </div>
    </footer>
  );
}
