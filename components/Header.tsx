"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { OCCASIONS } from "@/lib/config";
import type { MenuItem } from "@/lib/menu";
import { CountLink } from "./CountLink";
import { Icon } from "./Icon";
import { MainNav } from "./MainNav";
import { SearchForm } from "./SearchForm";
import { Sheet } from "./Sheet";
import { useStore } from "./StoreProvider";
import { Touch2BuyLogo } from "./Touch2BuyLogo";

type FabricItem = { name: string; count: number; href: string };

function BackLink() {
  const router = useRouter();
  const path = usePathname();
  const { canGoBack } = useStore();
  return (
    <Link
      className="tap only-mobile"
      aria-label="Back"
      href={path.startsWith("/product/") ? "/shop" : "/"}
      onClick={(e) => {
        if (canGoBack) {
          e.preventDefault();
          router.back();
        }
      }}
    >
      <Icon name="chevron-left" />
    </Link>
  );
}

/** Sticky header with TOUCH2BUY logo, desktop mega-menu nav, live search, and mobile drawer. */
export function Header({
  tabs,
  menu,
  departments,
  fabrics,
}: {
  tabs?: boolean;
  menu: MenuItem[];
  departments: MenuItem[];
  fabrics: FabricItem[];
}) {
  const [searching, setSearching] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searching) row.current?.querySelector("input")?.focus();
  }, [searching]);

  const search = (tabs || searching) && (
    <div ref={row} id="search-row" className="mob-search only-mobile">
      <SearchForm id="q-mob" popular={menu.slice(0, 5)} />
    </div>
  );

  return (
    <>
      <header className="header">
        <div className="header-in">
          <button
            className="tap only-mobile"
            type="button"
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Icon name="menu" />
          </button>
          {!tabs && (
            <Suspense
              fallback={
                <Link className="tap only-mobile" aria-label="Back" href="/">
                  <Icon name="chevron-left" />
                </Link>
              }
            >
              <BackLink />
            </Suspense>
          )}
          <Link className="logo-link" href="/" aria-label="TOUCH2BUY home">
            <Touch2BuyLogo variant="primary" theme="light" height={34} />
          </Link>
          <MainNav menu={menu} fabrics={fabrics} />
          <div className="only-desktop search-box">
            <SearchForm id="q-desk" popular={menu.slice(0, 5)} />
          </div>
          <div className="tools">
            {!tabs && (
              <button
                className="tap only-mobile"
                type="button"
                data-search
                aria-expanded={searching}
                aria-controls="search-row"
                aria-label="Search"
                onClick={() => setSearching(!searching)}
              >
                <Icon name="search" />
              </button>
            )}
            <Link className="tap only-desktop" href="/account" aria-label="Account">
              <Icon name="user" />
            </Link>
            <CountLink page="wishlist" name="Wishlist" icon="heart" />
            <CountLink page="bag" name="Bag" icon="shopping-bag" />
          </div>
        </div>
        {!tabs && search}
      </header>
      {tabs && search}

      {drawerOpen && (
        <Sheet
          title="Menu"
          titleId="mob-nav-title"
          className="drawer-left"
          closeLabel="Close menu"
          onClose={() => setDrawerOpen(false)}
        >
          <nav aria-label="Mobile navigation" className="grid gap-6">
            <div>
              <h3 className="kicker">Quick links</h3>
              <ul className="rows">
                <li><Link href="/shop?sort=new" onClick={() => setDrawerOpen(false)}><span><b>New Arrivals</b></span><Icon name="chevron-right" /></Link></li>
                <li><Link href="/shop?sort=trending" onClick={() => setDrawerOpen(false)}><span><b>Trending Now</b></span><Icon name="chevron-right" /></Link></li>
                <li><Link href="/shop?discount=10" onClick={() => setDrawerOpen(false)}><span><b>Special Offers</b></span><Icon name="chevron-right" /></Link></li>
              </ul>
            </div>
            {departments.length > 0 && (
              <div>
                <h3 className="kicker">Departments</h3>
                <ul className="rows">
                  {departments.map((d) => (
                    <li key={d.name}>
                      <Link href={d.href} onClick={() => setDrawerOpen(false)}>
                        <span><b>{d.name}</b><span className="note">{d.count} styles</span></span>
                        <Icon name="chevron-right" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <h3 className="kicker">Categories</h3>
              <ul className="rows">
                {menu.map((m) => (
                  <li key={m.name}>
                    <Link href={m.href} onClick={() => setDrawerOpen(false)}>
                      <span><b>{m.name}</b><span className="note">{m.from ? `From ${m.from}` : `${m.count} styles`}</span></span>
                      <Icon name="chevron-right" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="kicker">Occasions</h3>
              <div className="chips">
                {OCCASIONS.map((o) => (
                  <Link key={o} className="chip" href={`/shop?occasion=${o.toLowerCase()}`} onClick={() => setDrawerOpen(false)}>
                    {o}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h3 className="kicker">More</h3>
              <ul className="rows">
                <li><Link href="/admin" onClick={() => setDrawerOpen(false)}><span><b>Admin Dashboard (DEMO)</b></span><Icon name="chevron-right" /></Link></li>
                <li><Link href="/help" onClick={() => setDrawerOpen(false)}><span><b>Help &amp; Policies</b></span><Icon name="chevron-right" /></Link></li>
              </ul>
            </div>
          </nav>
        </Sheet>
      )}
    </>
  );
}
