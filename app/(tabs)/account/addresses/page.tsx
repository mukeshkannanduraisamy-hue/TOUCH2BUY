import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountBones, AccountFrame, mustSignIn } from "@/components/Account";
import { AddressBook } from "@/components/AccountForms";
import { listAddresses } from "@/lib/accounts";

export const metadata: Metadata = { title: "Your addresses" };

export default function AddressesPage() {
  return <div className="wrap page"><h1>Addresses</h1><Suspense fallback={<AccountBones />}><Addresses /></Suspense></div>;
}

async function Addresses() {
  const { db, customer } = await mustSignIn("/account/addresses");
  return <AccountFrame here="/account/addresses" customer={customer}><AddressBook addresses={await listAddresses(db, customer)} /></AccountFrame>;
}
