"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { plural } from "@/lib/format";
import type { Menu } from "@/lib/menu";
import { Brand } from "./Brand";
import { CountLink } from "./CountLink";
import { Icon } from "./Icon";
import { MainNav } from "./MainNav";
import { MenuDrawer } from "./MenuDrawer";
import { SearchForm } from "./SearchForm";

/* Pages opened in this tab, so Back returns to a filtered list instead of a fresh one. */
let seen = 0, last = "";
/** Counts every page, on the ones without a Back button too. */
function CountPages() {
  const path = usePathname();
  useEffect(() => { if (path !== last) { last = path; seen += 1; } }, [path]);
  return null;
}
/** Newer browsers know whether the page before this one was ours. In the others, the count has to do. */
const cameFromHere = () => (window as { navigation?: { canGoBack?: boolean } }).navigation?.canGoBack ?? seen > 1;

function BackLink() {
  const router = useRouter();
  const path = usePathname();
  return (
    <Link className="tap back only-mobile" aria-label="Back" href={path.startsWith("/product/") ? "/shop" : "/"} onClick={(e) => { if (cameFromHere()) { e.preventDefault(); router.back(); } }}>
      <Icon name="chevron-left" />
    </Link>
  );
}

/** `tabs`: the bottom bar is on this page, so the header shows a search field instead of Back and a search button. */
export function Header({ tabs, menu }: { tabs?: boolean; menu: Menu }) {
  const [searching, setSearching] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { if (searching) row.current?.querySelector("input")?.focus(); }, [searching]);
  /* On a computer the row of departments makes way while someone reads on, and is back at the first move up. styles/base.css */
  useEffect(() => {
    const root = document.documentElement;
    let was = scrollY;
    const check = () => { const now = scrollY, far = now > 480; if (far && Math.abs(now - was) < 8) return; root.toggleAttribute("data-less", far && now > was); was = now; };
    addEventListener("scroll", check, { passive: true });
    return () => { removeEventListener("scroll", check); root.removeAttribute("data-less"); };
  }, []);
  /* The first department's categories, then the other departments: enough to start from, and it fits above a phone's keyboard */
  const [first, ...others] = menu.parts;
  const shortcuts = (first ? [...first.categories.slice(0, others.length ? 3 : 5), ...others] : []).map(({ href, name, count, photo }) => ({ href, name, note: count ? plural(count, "style", "styles") : "", photo }));
  const search = (tabs || searching) && <div ref={row} id="search-row" className="search-row only-mobile"><SearchForm id="q-mob" shortcuts={shortcuts} /></div>;
  return (
    <>
      <Suspense fallback={null}><CountPages /></Suspense>
      <header className="header">
        <div className="header-in">
          {!tabs && <Suspense fallback={<Link className="tap back only-mobile" aria-label="Back" href="/"><Icon name="chevron-left" /></Link>}><BackLink /></Suspense>}
          <div className="only-desktop search-desk"><SearchForm id="q-desk" shortcuts={shortcuts} /></div>
          <Link className="logo" href="/"><Brand /></Link>
          <div className="tools">
            {!tabs && <button className="tap only-mobile" type="button" data-search aria-expanded={searching} aria-controls="search-row" aria-label="Search" onClick={() => setSearching(!searching)}><Icon name="search" /></button>}
            <Link className="tap only-desktop" href="/account" aria-label="Account"><Icon name="user" /></Link>
            <CountLink page="wishlist" name="Wishlist" icon="heart" />
            <CountLink page="bag" name="Bag" icon="shopping-bag" />
            <MenuDrawer menu={menu} />
          </div>
          <MainNav menu={menu} />
        </div>
        {!tabs && search}
      </header>
      {tabs && search}
    </>
  );
}
