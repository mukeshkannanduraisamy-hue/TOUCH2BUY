"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { store } from "@/lib/config";
import type { MenuItem } from "@/lib/menu";
import { CountLink } from "./CountLink";
import { Icon } from "./Icon";
import { MainNav } from "./MainNav";
import { SearchForm } from "./SearchForm";

/* Pages seen in this tab, so Back returns to a filtered list instead of a fresh one. */
let pagesSeen = 0;

function BackLink() {
  const router = useRouter();
  const path = usePathname();
  useEffect(() => { pagesSeen += 1; }, [path]);
  return (
    <Link className="tap back only-mobile" aria-label="Back" href={path.startsWith("/product/") ? "/shop" : "/"} onClick={(e) => { if (pagesSeen > 1) { e.preventDefault(); router.back(); } }}>
      <Icon name="chevron-left" />
    </Link>
  );
}

/** `tabs`: the bottom bar is on this page, so the header shows a search field instead of Back and a search button. */
export function Header({ tabs, menu }: { tabs?: boolean; menu: MenuItem[] }) {
  const [searching, setSearching] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { if (searching) row.current?.querySelector("input")?.focus(); }, [searching]);
  const search = (tabs || searching) && <div ref={row} id="search-row" className="search-row only-mobile"><SearchForm id="q-mob" /></div>;
  return (
    <>
      <header className="header">
        <div className="header-in">
          {!tabs && <Suspense fallback={<Link className="tap back only-mobile" aria-label="Back" href="/"><Icon name="chevron-left" /></Link>}><BackLink /></Suspense>}
          <Link className="logo" href="/">{store.name}</Link>
          <MainNav menu={menu} />
          <div className="only-desktop search-desk"><SearchForm id="q-desk" /></div>
          <div className="tools">
            {!tabs && <button className="tap only-mobile" type="button" data-search aria-expanded={searching} aria-controls="search-row" aria-label="Search" onClick={() => setSearching(!searching)}><Icon name="search" /></button>}
            <Link className="tap only-desktop" href="/account" aria-label="Account"><Icon name="user" /></Link>
            <CountLink page="wishlist" name="Wishlist" icon="heart" />
            <CountLink page="bag" name="Bag" icon="shopping-bag" />
          </div>
        </div>
        {!tabs && search}
      </header>
      {tabs && search}
    </>
  );
}
