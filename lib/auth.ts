import "server-only";
import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { endAllSessions, endSession, findSession, CODE_MINUTES, type Customer } from "./accounts.ts";
import { store } from "./config.ts";
import { scramble } from "./connection.ts";
import { db } from "./db/index.ts";
import { emailReady } from "./email.ts";
import type { Db } from "./orders.ts";
import { RIGHTS, type Need } from "./rights.ts";
import { rightsIn } from "./staff.ts";

/* Who is asking. Pages and Server Actions each check for themselves: a page that hides a button does not protect what the button does. */

/** Signing in needs somewhere to keep accounts and a way to send codes. */
export const accountsReady = db !== null && emailReady;

const SESSION = "session";
const ASKED = "sign_in";
const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" } as const;

const session = cache(async () => {
  /* Whether a session has ended depends on the time now, so never work it out ahead of the request. */
  await connection();
  const key = (await cookies()).get(SESSION)?.value;
  return db && key ? findSession(db, key) : null;
});
export const me = async (): Promise<Customer | null> => (await session())?.customer ?? null;

export const keepSession = async (key: string) => { (await cookies()).set({ name: SESSION, value: key, ...options, maxAge: store.signedInDays * 86_400 }); };
export async function dropSession(everywhere: boolean) {
  const jar = await cookies();
  const key = jar.get(SESSION)?.value;
  const who = await me();
  if (db && key) await (everywhere && who ? endAllSessions(db, who.id) : endSession(db, key));
  jar.delete(SESSION);
}

/** Ties a code to the browser that asked for it. */
export const askedKey = async () => (await cookies()).get(ASKED)?.value ?? null;
export const keepAsked = async (key: string) => { (await cookies()).set({ name: ASKED, value: key, ...options, maxAge: CODE_MINUTES * 60 }); };
export const dropAsked = async () => { (await cookies()).delete(ASKED); };

/** Marks a browser that has signed in to this account before. It has its own allowance of codes, so a stranger asking for codes
    with someone's email address cannot use up the owner's. It signs nobody in. */
const KNOWN = "known";
const knownKey = (email: string) => scramble(`known:${email}`);
export async function knownHere(email: string) {
  const got = Buffer.from((await cookies()).get(KNOWN)?.value ?? ""), want = Buffer.from(knownKey(email));
  return got.length === want.length && timingSafeEqual(got, want);
}
export const keepKnown = async (email: string) => { (await cookies()).set({ name: KNOWN, value: knownKey(email), ...options, maxAge: 365 * 86_400 }); };

/* The owners are the email addresses in ADMIN_EMAILS, separated by commas. They may do everything, and let others in on the office's Team page. */
const OWNERS = new Set((process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((x) => x.trim()).filter(Boolean));
export const owners = () => [...OWNERS];
/** What this person may do in the office, or null when they are not on the team. Read again for every page and every change, so taking someone off works at once. */
const mayDo = cache(async (email: string): Promise<Need[] | null> => (OWNERS.has(email) ? [...RIGHTS.map((r) => r.key), "owner"] : db ? rightsIn(db, email) : null));
export const isTeam = async (c: Pick<Customer, "email">) => (await mayDo(c.email)) !== null;

export type Team = { db: Db; by: string; can: Need[]; may: (need: Need) => boolean };
export type Entry = Team | "sign-in" | "again" | "no";

/** May this person use the office? Team members sign in again after a few days, because a lost phone should not keep the shop open. */
export async function officeEntry(): Promise<Entry> {
  const s = await session();
  if (!db || !s) return "sign-in";
  const can = await mayDo(s.customer.email);
  if (!can) return "no";
  if (Date.now() - s.since.getTime() > store.teamDays * 86_400_000) return "again";
  return { db, by: s.customer.email, can, may: (need) => can.includes(need) };
}
/** For Server Actions: stops anyone who is not on the team, or on it without this right. */
export async function team(need: Need): Promise<Team> {
  const entry = await officeEntry();
  if (typeof entry === "string" || !entry.may(need)) throw new Error("Not signed in as a team member who may do this");
  return entry;
}
