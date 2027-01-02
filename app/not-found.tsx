import type { Metadata } from "next";
import Link from "next/link";
import { Ideas } from "@/components/Ideas";
import { SiteFrame } from "@/components/SiteFrame";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteFrame>
      <div className="wrap page"><div className="empty">
        <h1>We can’t find that page</h1>
        <p>The link may be old, or the page may have moved.</p>
        <Link className="btn" href="/shop">See all products</Link>
      </div><Ideas /></div>
    </SiteFrame>
  );
}
