import Link from "next/link";
import { getProducts, getTrending } from "@/lib/catalogue";
import { store } from "@/lib/config";
import { GUIDES } from "@/lib/sizes";
import { inr, plural } from "@/lib/format";
import { menuOf, plainMenu, type Menu } from "@/lib/menu";
import { offersIn } from "@/lib/similar";
import { known } from "@/lib/unwritten";
import { Brand } from "./Brand";
import { Header } from "./Header";
import { SizeGuideButton } from "./SizeGuide";
import { Strip, type Message } from "./Strip";
import { TabBar } from "./TabBar";

/* The frame must appear even when the products cannot be read, so error pages still have a header. */
async function getMenu(): Promise<{ menu: Menu; samples: boolean; messages: Message[] }> {
  const always: Message[] = [{ text: `Free delivery over ${inr(store.freeDeliveryOver)}`, href: "/shipping" }, { text: `${store.returnDays} days to return or exchange`, href: "/returns" }];
  try {
    const [products, ordered] = await Promise.all([getProducts(), getTrending()]);
    const { count, most } = offersIn(products), fresh = products.filter((p) => p.newRank).length;
    return { menu: menuOf(products, ordered.filter((id) => products.some((p) => p.id === id)).length > 3), samples: products.some((p) => p.sample), messages: [always[0], ...(count ? [{ text: `Up to ${most}% off ${plural(count, "piece", "pieces")}`, href: "/shop?discount=10" }] : []), ...(fresh ? [{ text: `${plural(fresh, "new piece", "new pieces")} to see`, href: "/shop?sort=new" }] : []), always[1]] };
  } catch { return { menu: plainMenu, samples: false, messages: always }; }
}

export async function SiteFrame({ tabs, children }: { tabs?: boolean; children: React.ReactNode }) {
  const { menu, samples, messages } = await getMenu();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="offer"><div className="offer-in">
        <Strip messages={messages} />
        <p className="offer-test">Test store{samples && <><span className="only-desktop">: products, pictures, prices and reviews are samples</span></>}</p>
        <p className="only-desktop offer-links"><Link href="/track">Track order</Link><Link href="/help">Help</Link></p>
      </div></div>
      <Header tabs={tabs} menu={menu} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer menu={menu} />
      {tabs && <TabBar />}
    </>
  );
}

function Footer({ menu: { parts, sale } }: { menu: Menu }) {
  const b = store.business, social = Object.entries(store.social).filter(([, href]) => href.startsWith("https://"));
  const phone = known(b.phone), email = known(b.email), officer = known(b.grievance);
  const lines = [known(b.name), ...(known(b.address) ?? []), phone && `Phone: ${phone}`, email && `Email: ${email}`].filter((line) => line !== null);
  /* A shop with one department lists its categories instead. */
  const shop = parts.length === 1 ? parts[0].categories : [...parts, { name: "New in", href: "/shop?sort=new" }, ...(sale ? [{ name: "Sale", href: "/shop?discount=10" }] : []), ...(parts.some((p) => p.outfits) ? [{ name: "Outfits", href: "/outfit" }] : [])];
  return (
    <footer className="footer">
      <div className="wrap foot-grid">
        <nav aria-label="Shop" className="foot-nav-shop"><h2>Shop</h2><p className="only-mobile"><Link className="link" href="/categories">All categories</Link></p><ul className="foot-shop">{shop.map((m) => <li key={m.name}><Link href={m.href}>{m.name}</Link></li>)}</ul></nav>
        <nav aria-label="Help"><h2>Help</h2><ul>
          <li><Link href="/track">Track an order</Link></li>
          {parts.some((p) => p.name in GUIDES) && <li><SizeGuideButton className="" departments={parts.map((p) => p.name)} /></li>}
          <li><Link href="/help">Questions and answers</Link></li>
          <li><Link href="/help#contact">Contact us</Link></li>
          <li><Link href="/about">About {store.name}</Link></li>
        </ul></nav>
        <nav aria-label="Policies"><h2>Policies</h2><ul>
          <li><Link href="/shipping">Shipping</Link></li>
          <li><Link href="/returns">Returns and exchanges</Link></li>
          <li><Link href="/privacy">Privacy</Link></li>
          <li><Link href="/terms">Terms</Link></li>
        </ul></nav>
        <div className="foot-id">
          {lines.length > 0 && <address>{lines.map((line) => <span key={line} className="block">{line}</span>)}</address>}
          {social.length > 0 && <ul className="foot-social" aria-label={`${store.name} elsewhere`}>{social.map(([name, href]) => <li key={name}><a href={href} rel="noopener">{name}</a></li>)}</ul>}
          {officer && <p><b className="block">Grievance officer</b>{officer.map((line) => <span key={line} className="block">{line}</span>)}</p>}
          {(!lines.length || !officer) && <p>{lines.length ? "The name of our grievance officer is" : "Our business name, address and contact details are"} added here before the shop opens.</p>}
        </div>
      </div>
      <div className="wrap foot-end"><p>© {store.name}</p><p>UPI, cards, net banking and Cash on Delivery</p></div>
      <p className="logo foot-logo"><Brand /></p>
    </footer>
  );
}
