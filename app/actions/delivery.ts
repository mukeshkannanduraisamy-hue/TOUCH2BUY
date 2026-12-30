"use server";

import { getProduct } from "@/lib/catalogue";
import { checkPincode, type DeliveryResult } from "@/lib/delivery";

/* Called from the browser, so nothing about the input is trusted. The price is looked up here. */
export async function checkDelivery(pincode: unknown, slug: unknown): Promise<DeliveryResult> {
  if (typeof pincode !== "string" || typeof slug !== "string") return { status: "invalid" };
  const product = await getProduct(slug);
  return product ? checkPincode(pincode.trim(), product.price) : { status: "invalid" };
}
