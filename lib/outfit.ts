import { leadColour, slugify, totalStock } from "./format.ts";
import type { Product } from "./types.ts";

/* The outfit builder: a top, something to wear it with, and an optional dupatta. */
export type SlotKey = "top" | "bottom" | "dupatta";
export type Slot = { key: SlotKey; label: string; optional?: boolean; products: Product[] };

/** Where a product goes, or null when it is an outfit already. */
export function slotOf(p: Pick<Product, "name" | "category">): SlotKey | null {
  if (/ set\b|with (palazzo|dupatta)/i.test(p.name)) return null;
  return p.category === "Tops" || p.category === "Kurtas" ? "top" : p.category === "Trousers" || p.category === "Jeans" ? "bottom" : p.category === "Dupattas" ? "dupatta" : null;
}

export const slots = (products: Product[]): Slot[] => ([["top", "Top"], ["bottom", "Trousers"], ["dupatta", "Dupatta", true]] as [SlotKey, string, boolean?][])
  .map(([key, label, optional]) => ({ key, label, optional, products: products.filter((p) => slotOf(p) === key && totalStock(p) > 0) }));

/** An outfit needs at least a top and something to wear with it. */
export const canBuild = (all: Slot[]) => all.every((s) => s.optional || s.products.length > 0);

/** How a choice is written in the address: the product, then its colour. */
export const choiceText = (p: Pick<Product, "slug">, colour: string) => `${p.slug}.${slugify(colour)}`;

/** The builder, opened with this product already chosen. Null when the product does not go in it. */
export function outfitHref(p: Product, colour = leadColour(p)) {
  const slot = totalStock(p) > 0 ? slotOf(p) : null;
  return slot && `/outfit?${slot}=${choiceText(p, colour)}`;
}
