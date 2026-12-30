"use client";

import Link from "next/link";
import { Icon } from "./Icon";
import { SoonButton } from "./SoonButton";

export function TabBar() {
  return (
    <nav className="bottom-bar tabs only-mobile" aria-label="Bottom">
      <Link href="/" aria-current="page"><Icon name="house" />Home</Link>
      <a href="#categories"><Icon name="layout-grid" />Categories</a>
      <button type="button" data-focus-search onClick={() => { window.scrollTo(0, 0); document.getElementById("q-mob")?.focus(); }}><Icon name="search" />Search</button>
      <SoonButton page="wishlist"><Icon name="heart" />Wishlist</SoonButton>
      <SoonButton page="account"><Icon name="user" />Account</SoonButton>
    </nav>
  );
}
