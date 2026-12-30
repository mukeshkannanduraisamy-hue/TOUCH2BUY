import type { Metadata } from "next";
import { AccountView } from "@/components/AccountView";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return <div className="wrap page"><h1>Account</h1><AccountView /></div>;
}
