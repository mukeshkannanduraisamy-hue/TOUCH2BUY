import type { Metadata } from "next";
import { BagView } from "@/components/BagView";
import { Ideas } from "@/components/Ideas";

export const metadata: Metadata = { title: "Bag" };

export default function BagPage() {
  return <div className="wrap page"><BagView ideas={<Ideas />} /></div>;
}
