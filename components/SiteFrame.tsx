import Link from "next/link";
import { store } from "@/lib/config";
import { inr } from "@/lib/format";
import { Header } from "./Header";
import { SizeGuideButton } from "./SizeGuide";
import { SoonButton } from "./SoonButton";
import { TabBar } from "./TabBar";

export function SiteFrame({ home, children }: { home?: boolean; children: React.ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <p className="mock-note">Test store. Prices and reviews are sample data.</p>
      <div className="offer">
        <p>Free delivery on orders over {inr(store.freeDeliveryOver)}</p>
        <p className="offer-links"><SoonButton page="order tracking">Track order</SoonButton><SoonButton page="help">Help</SoonButton></p>
      </div>
      <Header home={home} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      {home && <TabBar />}
    </>
  );
}

function Footer() {
  const b = store.business;
  return (
    <footer className="footer">
      <div className="wrap foot-grid">
        <div className="foot-id">
          <p className="logo">{store.name}</p>
          <address>{[b.name, ...b.address, `Phone: ${b.phone}`, `Email: ${b.email}`].map((line) => <span key={line} className="block">{line}</span>)}</address>
          <p><b className="block">Grievance officer</b>{b.grievance.map((line) => <span key={line} className="block">{line}</span>)}</p>
        </div>
        <nav aria-label="Shop"><h2>Shop</h2><ul>{["Kurtas", "Sarees", "Dresses", "Trousers"].map((c) => <li key={c}><Link href={`/shop?category=${c.toLowerCase()}`}>{c}</Link></li>)}</ul></nav>
        <nav aria-label="Help"><h2>Help</h2><ul>
          <li><SoonButton page="order tracking">Track order</SoonButton></li>
          <li><SoonButton page="returns">Returns and exchanges</SoonButton></li>
          <li><SizeGuideButton className="" /></li>
          <li><SoonButton page="contact">Contact us</SoonButton></li>
        </ul></nav>
        <nav aria-label="Policies"><h2>Policies</h2><ul>
          <li><SoonButton page="shipping policy">Shipping</SoonButton></li>
          <li><SoonButton page="returns policy">Returns</SoonButton></li>
          <li><SoonButton page="privacy policy">Privacy</SoonButton></li>
          <li><SoonButton page="terms">Terms</SoonButton></li>
        </ul></nav>
      </div>
      <div className="wrap foot-end"><p>Text in [brackets] is a placeholder. © 2026 {store.name}</p><p>UPI, cards, net banking and Cash on Delivery</p></div>
    </footer>
  );
}
