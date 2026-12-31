import type { Metadata } from "next";
import { Suspense } from "react";
import { Brand } from "@/components/Brand";
import { OfficeNav } from "@/components/office/OfficeNav";
import { accountsReady, officeEntry } from "@/lib/auth";
import { store } from "@/lib/config";
import { toDo } from "@/lib/office";
import "./office.css";

export const metadata: Metadata = { title: { default: "Store office", template: `%s | ${store.name} office` }, robots: { index: false, follow: false } };

export default function OfficeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="office">
      <a className="skip" href="#main">Skip to content</a>
      <Suspense fallback={<div className="office-side"><p className="logo"><Brand /></p></div>}><Nav /></Suspense>
      <main id="main" tabIndex={-1}>{children}</main>
    </div>
  );
}

/* Shows what is waiting. It protects nothing: each page checks for itself who is asking. */
async function Nav() {
  const entry = accountsReady ? await officeEntry() : "no";
  if (typeof entry === "string") return <OfficeNav />;
  const n = await toDo(entry.db);
  return <OfficeNav can={entry.can} counts={{ orders: n.pack + n.send, returns: n.ask + n.finish, reviews: n.read }} />;
}
