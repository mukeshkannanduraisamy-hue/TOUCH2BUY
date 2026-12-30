import type { Metadata } from "next";
import { TrackForm } from "@/components/TrackForm";

export const metadata: Metadata = { title: "Track an order", referrer: "no-referrer" };

export default function TrackPage() {
  return <div className="wrap page track"><h1>Track an order</h1><TrackForm /></div>;
}
