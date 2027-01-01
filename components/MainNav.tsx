"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Menu, MenuLink, MenuPart } from "@/lib/menu";
import { Photo } from "./bits";
import { Icon } from "./Icon";

/** Desktop navigation. Each department opens a panel with what is in it. Panels open on click only, never by themselves.
    A mark slides to the link under the mouse, and rests under the page that is open. */
export function MainNav({ menu: { parts, quick, sale } }: { menu: Menu }) {
  const nav = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const close = () => setOpen(null);
  const alone = parts.length === 1;
  const part = parts.find((p) => p.name === open);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); nav.current?.querySelector<HTMLElement>(`[data-menu="${open}"]`)?.focus(); } };
    const outside = (e: Event) => { if (!nav.current?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); document.removeEventListener("focusin", outside); };
  }, [open]);

  const point = (at?: Element | null) => {
    const row = nav.current, to = at ?? row?.querySelector('.nav-row > [aria-expanded="true"]') ?? row?.querySelector(".nav-row > [aria-current]");
    if (!row) return;
    row.classList.toggle("is-marked", Boolean(to));
    if (to instanceof HTMLElement) { row.style.setProperty("--x", `${to.offsetLeft}px`); row.style.setProperty("--w", String(to.offsetWidth)); }
  };
  useEffect(() => point(), [open]);

  const links = (at?: string) => {
    const item = ({ name, href, wide }: MenuLink & { wide?: boolean }) => <Link key={href} href={href} className={wide ? "nav-wide" : undefined} aria-current={at === href ? "page" : undefined} onClick={close}>{name}</Link>;
    return (
      <>
        {item({ name: "New in", href: "/shop?sort=new" })}
        {parts.map((p) => <button key={p.name} type="button" data-menu={p.name} aria-expanded={open === p.name} aria-controls="menu" aria-current={at && [p.href, ...p.categories.map((c) => c.href)].includes(at) && ![...quick, ...(alone ? p.categories.slice(0, 2) : [])].some((c) => c.href === at) ? "true" : undefined} onClick={() => setOpen(open === p.name ? null : p.name)}>{alone ? "Clothing" : p.name}<Icon name="chevron-down" /></button>)}
        {alone && parts[0].categories.slice(0, 2).map(item)}
        {alone && parts[0].outfits && item({ name: "Outfits", href: "/outfit" })}
        {quick.map(item)}
        {sale && item({ name: "Sale", href: "/shop?discount=10" })}
      </>
    );
  };

  return (
    <nav ref={nav} className="nav only-desktop" aria-label="Main">
      <div className="nav-row" onPointerOver={(e) => point((e.target as Element).closest(".nav-row > *:not(i)"))} onPointerLeave={() => point()}>
        <Suspense fallback={links()}><Current moved={point}>{links}</Current></Suspense>
        <i className="nav-mark" />
      </div>
      {part && <Panel key={part.name} part={part} outfits={part.outfits && !alone} close={close} />}
    </nav>
  );
}

/** Everything in one department: large names, and a picture of the one that is pointed at. */
function Panel({ part, outfits, close }: { part: MenuPart; outfits: boolean; close: () => void }) {
  const [on, setOn] = useState(0);
  return (
    <div id="menu" className="menu"><div className="wrap menu-in">
      <div>
        <ul className="menu-names">{part.categories.map((m, i) => (
          <li key={m.name}><Link href={m.href} className={i === on ? "is-on" : undefined} onClick={close} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)}>{m.name}</Link></li>
        ))}</ul>
        <p className="menu-more"><Link className="link" href={part.href} onClick={close}>All {part.title.toLowerCase()}</Link>{outfits && <Link className="link" href="/outfit" onClick={close}>Build an outfit</Link>}</p>
      </div>
      {[["By occasion", part.occasions], ["By fabric", part.fabrics]].map(([title, links]) => links.length > 0 && <div key={title as string}><h2>{title as string}</h2><ul>{(links as MenuLink[]).map((l) => <li key={l.name}><Link href={l.href} onClick={close}>{l.name}</Link></li>)}</ul></div>)}
      <div className="menu-face" aria-hidden="true">{part.categories.map((m, i) => <Photo key={m.name} label={m.name} alt="" photo={m.photo} sizes="300px" className={i === on ? "is-on" : ""} />)}</div>
    </div></div>
  );
}

/* The address is only known in the browser or when the page is asked for, so this part waits for it. */
function Current({ children, moved }: { children: (at: string) => React.ReactNode; moved: () => void }) {
  const path = usePathname();
  const search = useSearchParams().toString();
  const at = search ? `${path}?${search}` : path;
  useEffect(() => { moved(); }, [at, moved]);
  return children(at);
}
