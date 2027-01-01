import Link from "next/link";
import { Suspense } from "react";
import { accountsReady, officeEntry, type Team } from "@/lib/auth";
import type { Need } from "@/lib/rights";
import { SignIn } from "../SignIn";
import { SignOutForm } from "../SignOutForm";

type Props = { /** What someone must be allowed to do to see this page. Absent when it is for the whole team. */ need?: Need; children: (team: Team) => Promise<React.ReactNode> };

/** Every office page goes through here. Nothing of the page is read or sent until we know who is asking, and that they may see it. */
export function Office(props: Props) {
  return <Suspense fallback={<OfficeBones />}><Gate {...props} /></Suspense>;
}

async function Gate({ need, children }: Props) {
  if (!accountsReady) return (
    <div className="empty"><h1>The store office is not open yet</h1>
      <p>It opens once the store has a database and can send sign-in codes by email. The settings it needs are listed in the file .env.example.</p>
      <Link className="btn" href="/">Go to the shop</Link></div>
  );
  const entry = await officeEntry();
  if (entry === "no") return (
    <div className="empty"><h1>This account cannot open the store office</h1>
      <p>Sign out and use a team email address. The owner decides which addresses are on the team.</p>
      <div className="actions"><SignOutForm><button className="btn" type="submit">Sign out</button></SignOutForm><Link className="btn btn-line" href="/">Go to the shop</Link></div></div>
  );
  if (typeof entry === "string") return (
    <div className="office-door"><h1>Store office</h1><SignIn intro={entry === "again" ? "It has been a week since you last signed in here. We email you a new code, to keep the shop safe if a phone is lost." : "For the shop’s team. We email you a 6-digit code."} /></div>
  );
  if (need && !entry.may(need)) return (
    <div className="empty"><h1>This page is not part of your work</h1>
      <p>The owner decides what each person on the team can open. Ask them if you need it.</p>
      <Link className="btn" href="/admin">Go to the dashboard</Link></div>
  );
  return children(entry);
}

export function PageHead({ title, note, back, children }: { title: React.ReactNode; note?: React.ReactNode; back?: { href: string; name: string }; children?: React.ReactNode }) {
  return (
    <header className="office-head">
      {back && <p className="office-back"><Link className="link" href={back.href}>{back.name}</Link></p>}
      <div><h1>{title}</h1>{note && <p className="office-note">{note}</p>}</div>
      {children && <div className="actions">{children}</div>}
    </header>
  );
}

export const OfficeBones = () => <div role="status"><span className="sr">Loading</span><div className="bone h-6 w-32" /><div className="bone mt-4 h-8" /><div className="bone mt-2 h-20" /></div>;

/** Links that change what a list shows. */
export function Tabs({ label, tabs, now }: { label: string; tabs: { key: string; name: string; href: string; count?: number }[]; now: string }) {
  return (
    <nav className="office-tabs" aria-label={label}><ul>{tabs.map((x) => (
      <li key={x.key}><Link href={x.href} scroll={false} aria-current={x.key === now ? "page" : undefined}>{x.name}{x.count !== undefined && <span className="num"> {x.count}</span>}</Link></li>
    ))}</ul></nav>
  );
}

/** An address with these search values, leaving out empty ones and page 1. */
export function hrefWith(path: string, values: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(values)) if (v !== undefined && v !== "" && !(k === "page" && v === 1)) q.set(k, String(v));
  return q.size ? `${path}?${q}` : path;
}
/** One value from the address, as text. */
export const one = (v: string | string[] | undefined, most = 80) => (typeof v === "string" ? v.trim().slice(0, most) : "");
export const pageOf = (v: string | string[] | undefined) => Math.min(10_000, Math.max(1, Math.floor(Number(one(v))) || 1));
export const pick = <T extends { key: string }>(list: readonly T[], v: string | string[] | undefined): T["key"] => (list.find((x) => x.key === v) ?? list[0]).key;
