"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Menu, MenuLink } from "@/lib/menu";
import { Photo } from "./bits";
import { Icon } from "./Icon";

/** Desktop navigation. Each department opens a panel with what is in it. Panels open on click only, never by themselves.
    A shop with one department calls it Clothing, and has room for two categories beside it. */
export function MainNav({ menu: { parts, sale } }: { menu: Menu }) {
  const nav = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const close = () => setOpen(null);
  const alone = parts.length === 1;
  const part = parts.find((p) => p.name === open);
  /* What most people come for, one click away where there is room */
  const sarees = parts[0]?.categories.find((c) => c.name === "Sarees");

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); nav.current?.querySelector<HTMLElement>(`[data-menu="${open}"]`)?.focus(); } };
    const outside = (e: Event) => { if (!nav.current?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); document.removeEventListener("focusin", outside); };
  }, [open]);

  const links = (at?: string) => {
    const item = ([label, href]: string[]) => <Link key={href} href={href} aria-current={at === href ? "page" : undefined} onClick={close}>{label}</Link>;
    return (
      <>
        {item(["New in", "/shop?sort=new"])}
        {parts.map((p) => <button key={p.name} type="button" data-menu={p.name} aria-expanded={open === p.name} aria-controls="menu" aria-current={at && [p.href, ...p.categories.map((c) => c.href)].includes(at) && !(alone && p.categories.slice(0, 2).some((c) => c.href === at)) ? "true" : undefined} onClick={() => setOpen(open === p.name ? null : p.name)}>{alone ? "Clothing" : p.name}<Icon name="chevron-down" /></button>)}
        {alone && parts[0].categories.slice(0, 2).map((m) => item([m.name, m.href]))}
        {alone && parts[0].outfits && item(["Outfits", "/outfit"])}
        {!alone && sarees && <Link className="nav-wide" href={sarees.href} aria-current={at === sarees.href ? "page" : undefined} onClick={close}>Sarees</Link>}
        {sale && item(["Sale", "/shop?discount=10"])}
      </>
    );
  };

  return (
    <nav ref={nav} className="nav only-desktop" aria-label="Main">
      <Suspense fallback={links()}><Current>{links}</Current></Suspense>
      {part && (
        <div id="menu" key={part.name} className="menu"><div className="wrap menu-in">
          <div>
            <ul className="menu-tiles">{part.categories.map((m) => (
              <li key={m.name}><Link href={m.href} onClick={close}><Photo label={m.name} alt="" photo={m.photo} sizes="120px" /><b>{m.name}</b></Link></li>
            ))}</ul>
            <p className="menu-more"><Link className="link" href={part.href} onClick={close}>All {part.title.toLowerCase()}</Link>{part.outfits && !alone && <Link className="link" href="/outfit" onClick={close}>Build an outfit</Link>}</p>
          </div>
          {[["By occasion", part.occasions], ["By fabric", part.fabrics]].map(([title, links]) => links.length > 0 && <div key={title as string}><h2>{title as string}</h2><ul>{(links as MenuLink[]).map((l) => <li key={l.name}><Link href={l.href} onClick={close}>{l.name}</Link></li>)}</ul></div>)}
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
