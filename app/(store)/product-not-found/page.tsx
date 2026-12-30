import type { Metadata } from "next";
import { notFound } from "next/navigation";

/* proxy.ts shows this at the address the visitor asked for. Calling notFound() while the page is built gives it a 404 status. */
export const metadata: Metadata = { title: "Product not found" };

export default function MissingProduct() {
  notFound();
}
