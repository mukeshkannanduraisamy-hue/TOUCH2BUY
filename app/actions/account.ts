"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { addLoose, CODE_MINUTES, finishSignIn, readEmail, removeAddress, saveAddress, saveProfile, startSignIn } from "@/lib/accounts";
import { checkAddress, readMobile, type AddressErrors } from "@/lib/address";
import { accountsReady, askedKey, dropAsked, dropSession, keepAsked, keepKnown, keepSession, knownHere, me } from "@/lib/auth";
import { store } from "@/lib/config";
import { connectionId, scramble } from "@/lib/connection";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { allowed } from "@/lib/limits";

/* Each of these can be called by anyone on the internet, so each checks who is asking and everything it is given. */

const text = (form: FormData, key: string) => { const v = form.get(key); return typeof v === "string" ? v : ""; };
/** Where to go after signing in: only pages of this store, so a link cannot send someone elsewhere. */
/** Only pages of this shop that need a sign-in, with the choices in their address. Anything else could lead people to another site. */
const safeNext = (v: string) => (/^\/(checkout|account|admin)(\/[\w/-]*)?(\?[\w%=&.+*-]*)?$/.test(v) ? v : "/account");

export type SignInState = { step: "email" | "code"; email: string; problem?: string; note?: string };

export async function askCode(_: SignInState, form: FormData): Promise<SignInState> {
  const typed = text(form, "email").slice(0, 200);
  const email = readEmail(typed);
  if (!email) return { step: "email", email: typed, problem: "Enter an email like name@example.com" };
  if (!accountsReady || !db) return { step: "email", email, problem: "Signing in is not open yet." };
  const from = await connectionId();
  /* A stranger can ask for codes with anyone's email address. So the tight limit is on each connection, a browser that has signed in
     to this account before has an allowance of its own, and the limit on the address itself only stops a flood of email. */
  const to = scramble(email);
  const ok = await allowed(db, [
    ...((await knownHere(email)) ? [{ key: `code:known:${to}`, most: 10, minutes: 60 }] : [{ key: `code:to:${to}`, most: 30, minutes: 60 }, ...(from ? [{ key: `code:pair:${from}:${to}`, most: 5, minutes: 60 }] : [])]),
    ...(from ? [{ key: `code:from:${from}`, most: 20, minutes: 60 }] : []),
  ]);
  if (!ok) return { step: "email", email, problem: "Too many codes were asked for. Wait an hour and try again." };
  const { browserKey, code } = await startSignIn(db, email, scramble);
  try {
    await sendEmail({
      to: email, subject: `${code} is your ${store.name} code`,
      text: `Your code is ${code}. It works for ${CODE_MINUTES} minutes, in the browser that asked for it.\n\nIf you did not ask for it, ignore this email. Nobody can sign in without the code.`,
      html: `<p>Your ${store.name} code is</p><p style="font-size:28px;letter-spacing:4px"><b>${code}</b></p><p>It works for ${CODE_MINUTES} minutes, in the browser that asked for it.</p><p>If you did not ask for it, ignore this email. Nobody can sign in without the code.</p>`,
    });
  } catch (e) {
    console.error("Sign-in email failed:", e instanceof Error ? e.message : e);
    return { step: "email", email, problem: "We could not send the code. Check the address, or try again in a minute." };
  }
  await keepAsked(browserKey);
  return { step: "code", email, note: `We sent a 6-digit code to ${email}.` };
}

export async function enterCode(_: SignInState, form: FormData): Promise<SignInState> {
  const email = text(form, "email").slice(0, 120);
  const code = text(form, "code").replace(/\D/g, "");
  if (!db) return { step: "email", email };
  if (code.length !== 6) return { step: "code", email, problem: "Enter the 6 numbers from the email." };
  const key = await askedKey();
  const result = key ? await finishSignIn(db, key, code, scramble) : { ok: false as const, triesLeft: 0 };
  if (!result.ok) {
    if (result.triesLeft > 0) return { step: "code", email, problem: `That is not the code we sent. ${result.triesLeft === 1 ? "You have 1 try left." : `You have ${result.triesLeft} tries left.`}` };
    await dropAsked();
    return { step: "email", email, problem: "That code no longer works. Ask for a new one." };
  }
  await dropAsked();
  await keepSession(result.key);
  await keepKnown(result.customer.email);
  redirect(safeNext(text(form, "next")));
}

export async function signOut(form: FormData) {
  await dropSession(form.get("everywhere") === "yes");
  redirect("/account");
}

export async function saveMyAddress(raw: unknown, id?: unknown): Promise<{ ok: boolean; errors?: AddressErrors; message?: string }> {
  const customer = await me();
  if (!db || !customer) return { ok: false, message: "Sign in again to save this." };
  const { value, errors } = checkAddress(raw);
  if (errors) return { ok: false, errors };
  const r = await saveAddress(db, customer.id, value, typeof id === "number" && Number.isInteger(id) ? id : undefined);
  if (r.ok) refresh();
  return r.ok || r.message ? r : { ok: false, message: "This address was already removed." };
}

export async function removeMyAddress(id: unknown) {
  const customer = await me();
  if (!db || !customer || typeof id !== "number" || !Number.isInteger(id)) return;
  await removeAddress(db, customer.id, id);
  refresh();
}

export type FormState = { problem?: string; done?: string } | null;

export async function saveMyDetails(_: FormState, form: FormData): Promise<FormState> {
  const customer = await me();
  if (!db || !customer) return { problem: "Sign in again to save this." };
  const name = text(form, "name").replace(/\p{C}/gu, " ").replace(/\s+/g, " ").trim();
  const typed = text(form, "mobile").trim();
  const mobile = readMobile(typed);
  if (name.length > 80) return { problem: "Use 80 characters or fewer for the name." };
  if (typed && !mobile) return { problem: "Enter a 10-digit mobile number, or leave it empty." };
  await saveProfile(db, customer.id, { name: name || null, mobile });
  refresh();
  return { done: "Saved" };
}

/** Adds orders placed with this email before signing in. The mobile number proves they are the same person's. */
export async function addMyOrders(_: FormState, form: FormData): Promise<FormState> {
  const customer = await me();
  if (!db || !customer) return { problem: "Sign in again to do this." };
  const mobile = readMobile(text(form, "mobile"));
  if (!mobile) return { problem: "Enter the 10-digit mobile number you gave with the order." };
  if (!(await allowed(db, [{ key: `add:${customer.id}`, most: 10, minutes: 60 }]))) return { problem: "That was tried too many times. Wait an hour." };
  const n = await addLoose(db, customer, mobile);
  if (!n) return { problem: "No order with your email has that mobile number." };
  refresh();
  return { done: n === 1 ? "1 order added" : `${n} orders added` };
}
