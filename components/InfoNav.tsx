"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [["/help", "Help"], ["/shipping", "Shipping"], ["/returns", "Returns"], ["/privacy", "Privacy"], ["/terms", "Terms"], ["/about", "About us"]];

export function InfoNav() {
  const path = usePathname();
  return <nav className="info-nav" aria-label="Help and policies"><ul>{PAGES.map(([href, name]) => <li key={href}><Link href={href} aria-current={path === href ? "page" : undefined}>{name}</Link></li>)}</ul></nav>;
}
