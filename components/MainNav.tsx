"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { OCCASIONS } from "@/lib/config";
import type { MenuItem } from "@/lib/menu";
import { Photo } from "./bits";
import { Icon } from "./Icon";

const NAV_LINKS: [string, string][] = [
  ["Women", "/shop?department=women"],
  ["Men", "/shop?department=men"],
  ["Kids", "/shop?department=kids"],
  ["New", "/shop?sort=new"],
  ["Trending", "/shop?sort=trending"],
  ["Sale", "/shop?discount=10"],
];

type FabricItem = { name: string; count: number; href: string };

/** Desktop navigation with click-activated mega-menu showing all categories, occasions, and dynamic fabrics. */
export function MainNav({ menu, fabrics }: { menu: MenuItem[]; fabrics: FabricItem[] }) {
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const outside = (e: Event) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  const links = (at?: string) => (
    <>
      {NAV_LINKS.slice(0, 3).map(([label, href]) => (
        <Link key={href} href={href} aria-current={at === href ? "page" : undefined} onClick={close}>
          {label}
        </Link>
      ))}
      <button
        ref={button}
        type="button"
        data-menu
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
      >
        Categories
        <Icon name="chevron-down" />
      </button>
      {NAV_LINKS.slice(3).map(([label, href]) => (
        <Link key={href} href={href} aria-current={at === href ? "page" : undefined} onClick={close}>
          {label}
        </Link>
      ))}
    </>
  );

  return (
    <>
      <nav ref={nav} className="nav only-desktop" aria-label="Main">
        <Suspense fallback={links()}>
          <Current>{links}</Current>
        </Suspense>
        {open && (
          <div id="menu" className="menu">
            <div className="wrap menu-in">
              <div>
                <h2>Shop by category</h2>
                <ul className="menu-tiles">
                  {menu.map((m) => (
                    <li key={m.name}>
                      <Link href={m.href} onClick={close}>
                        <Photo label={m.name} alt="" photo={m.photo && { ...m.photo, alt: "" }} sizes="96px" />
                        <div>
                          <b>{m.name}</b>
                          {m.from && <span>From {m.from}</span>}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2>By occasion</h2>
                <ul className="menu-links">
                  {OCCASIONS.map((o) => (
                    <li key={o}>
                      <Link href={`/shop?occasion=${o.toLowerCase()}`} onClick={close}>
                        {o}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2>By fabric</h2>
                <ul className="menu-links menu-fabrics">
                  {fabrics.map((f) => (
                    <li key={f.name}>
                      <Link href={f.href} onClick={close}>
                        <span>{f.name}</span>
                        <span className="note">{f.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </nav>
      {open && <div className="menu-backdrop only-desktop" aria-hidden="true" onClick={close} />}
    </>
  );
}

function Current({ children }: { children: (at: string) => React.ReactNode }) {
  const path = usePathname();
  const search = useSearchParams().toString();
  return children(search ? `${path}?${search}` : path);
}
