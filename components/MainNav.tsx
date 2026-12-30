"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { OCCASIONS } from "@/lib/config";
import type { MenuItem } from "@/lib/menu";
import { Photo } from "./bits";
import { Icon } from "./Icon";

const FIRST = ["New in", "/shop?sort=new"];
const REST = [["Kurtas", "/shop?category=kurtas"], ["Sarees", "/shop?category=sarees"], ["Wedding", "/shop?occasion=wedding"], ["Sale", "/shop?discount=10"]];
const FABRICS = ["Cotton", "Linen", "Silk", "Georgette", "Organza"];

/** Desktop navigation. "Clothing" opens a panel with every category. It opens on click only, never by itself. */
export function MainNav({ menu }: { menu: MenuItem[] }) {
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    const outside = (e: Event) => { if (!nav.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); document.removeEventListener("focusin", outside); };
  }, [open]);

  const links = (at?: string) => {
    const item = ([label, href]: string[]) => <Link key={href} href={href} aria-current={at === href ? "page" : undefined} onClick={close}>{label}</Link>;
    return (
      <>
        {item(FIRST)}
        <button ref={button} type="button" data-menu aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>Clothing<Icon name="chevron-down" /></button>
        {REST.map(item)}
      </>
    );
  };

  return (
    <nav ref={nav} className="nav only-desktop" aria-label="Main">
      <Suspense fallback={links()}><Current>{links}</Current></Suspense>
      {open && (
        <div id="menu" className="menu"><div className="wrap menu-in">
          <ul className="menu-tiles">{menu.map((m) => (
            <li key={m.name}><Link href={m.href} onClick={close}><Photo label={m.name} alt="" photo={m.photo && { ...m.photo, alt: "" }} sizes="120px" /><b>{m.name}</b></Link></li>
          ))}</ul>
          <div><h2>By occasion</h2><ul>{OCCASIONS.map((o) => <li key={o}><Link href={`/shop?occasion=${o.toLowerCase()}`} onClick={close}>{o}</Link></li>)}</ul></div>
          <div><h2>By fabric</h2><ul>{FABRICS.map((f) => <li key={f}><Link href={`/shop?fabric=${f.toLowerCase()}`} onClick={close}>{f}</Link></li>)}</ul></div>
        </div></div>
      )}
    </nav>
  );
}

/* The address is only known in the browser or when the page is asked for, so this part waits for it. */
function Current({ children }: { children: (at: string) => React.ReactNode }) {
  const path = usePathname();
  const search = useSearchParams().toString();
  return children(search ? `${path}?${search}` : path);
}
