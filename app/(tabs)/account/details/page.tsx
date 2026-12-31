import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountBones, AccountFrame, mustSignIn } from "@/components/Account";
import { DetailsForm } from "@/components/AccountForms";
import { SignOutForm } from "@/components/SignOutForm";

export const metadata: Metadata = { title: "Your details" };

export default function DetailsPage() {
  return <div className="wrap page"><h1>Your details</h1><Suspense fallback={<AccountBones />}><Details /></Suspense></div>;
}

async function Details() {
  const { customer } = await mustSignIn("/account/details");
  return (
    <AccountFrame here="/account/details" customer={customer}>
      <DetailsForm name={customer.name ?? ""} mobile={customer.mobile ?? ""} email={customer.email} />
      <section><h2>Signing out</h2>
        <p>Sign out everywhere if you used a phone or computer that is not yours, or lost one.</p>
        <SignOutForm className="actions"><button className="btn btn-line" type="submit">Sign out</button><button className="btn btn-line" type="submit" name="everywhere" value="yes">Sign out everywhere</button></SignOutForm>
      </section>
    </AccountFrame>
  );
}
