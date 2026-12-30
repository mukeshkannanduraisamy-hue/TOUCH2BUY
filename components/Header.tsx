"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { store } from "@/lib/config";
import { Icon } from "./Icon";
import { SearchForm } from "./SearchForm";
import { CountButton, SoonButton } from "./SoonButton";

const NAV = [
  ["New in", "/shop?sort=new"],
  ["Kurtas", "/shop?category=kurtas"],
  ["Sarees", "/shop?category=sarees"],
  ["Dresses", "/shop?category=dresses"],
  ["Wedding", "/shop?occasion=wedding"],
  ["Sale", "/shop?discount=10"],
];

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

export function Header({ home }: { home?: boolean }) {
  const [searching, setSearching] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { if (searching) row.current?.querySelector("input")?.focus(); }, [searching]);
  const search = (home || searching) && <div ref={row} id="search-row" className="search-row only-mobile"><SearchForm id="q-mob" /></div>;
  return (
    <>
      <header className="header">
        <div className="header-in">
          {!home && <BackLink />}
          <Link className="logo" href="/">{store.name}</Link>
          <nav className="nav only-desktop" aria-label="Main">{NAV.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
          <div className="only-desktop search-desk"><SearchForm id="q-desk" /></div>
          <div className="tools">
            {!home && <button className="tap only-mobile" type="button" data-search aria-expanded={searching} aria-controls="search-row" aria-label="Search" onClick={() => setSearching(!searching)}><Icon name="search" /></button>}
            <SoonButton page="account" className="tap only-desktop"><Icon name="user" /><span className="sr">Account</span></SoonButton>
            <CountButton page="wishlist" name="Wishlist" icon="heart" />
            <CountButton page="bag" name="Bag" icon="shopping-bag" />
          </div>
        </div>
        {!home && search}
      </header>
      {home && search}
    </>
  );
}
