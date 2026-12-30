"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

export function TabBar() {
  const path = usePathname();
  const on = (to: string) => (path === to || (to !== "/" && path.startsWith(`${to}/`)) ? "page" : undefined);
  return (
    <nav className="bottom-bar tabs only-mobile" aria-label="Bottom">
      <Link href="/" aria-current={on("/")}><Icon name="house" />Home</Link>
      <Link href="/categories" aria-current={on("/categories")}><Icon name="layout-grid" />Categories</Link>
      <button type="button" data-focus-search onClick={() => { window.scrollTo(0, 0); document.getElementById("q-mob")?.focus(); }}><Icon name="search" />Search</button>
      <Link href="/wishlist" aria-current={on("/wishlist")}><Icon name="heart" />Wishlist</Link>
      <Link href="/account" aria-current={on("/account")}><Icon name="user" />Account</Link>
    </nav>
  );
}
