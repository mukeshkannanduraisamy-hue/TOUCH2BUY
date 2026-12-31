import type { NextRequest } from "next/server";
import { getProducts } from "@/lib/catalogue";
import { CATEGORIES } from "@/lib/config";
import { MAX_QUERY } from "@/lib/filters";
import { leadColour, slugify } from "@/lib/format";
import { pictureOf } from "@/lib/pictures";
import { searchProducts, wordsOf } from "@/lib/search";
import type { ProductPhoto } from "@/lib/types";

export type Suggestions = {
  categories: { name: string; href: string; count: number }[];
  products: { name: string; href: string; price: number; mrp?: number; photo?: ProductPhoto }[];
};

/** Live search suggestions from the real catalogue (synonyms + typo handling). */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY);
  const all = await getProducts();
  const found = q.length < 2 ? [] : searchProducts(all, q);

  const catTotals = new Map<string, number>();
  for (const p of all) catTotals.set(p.category, (catTotals.get(p.category) ?? 0) + 1);
  const catFound = new Map<string, number>();
  for (const p of found) catFound.set(p.category, (catFound.get(p.category) ?? 0) + 1);

  const normalized = wordsOf(q)[0] ?? q.toLowerCase().slice(0, 4);
  const categories = q.length < 2 ? [] : CATEGORIES.map((name) => ({
    name,
    href: `/shop?category=${slugify(name)}`,
    count: catFound.get(name) ?? 0,
  }))
    .filter((c) => c.count > 0 && (c.name.toLowerCase().includes(normalized.slice(0, 4)) || c.count === (catTotals.get(c.name) ?? 0)))
    .slice(0, 3);

  const body: Suggestions = {
    categories,
    products: found.slice(0, 5).map((p) => ({
      name: p.name,
      href: `/product/${p.slug}`,
      price: p.price,
      mrp: p.mrp,
      photo: pictureOf(p, leadColour(p)),
    })),
  };
  return Response.json(body, { headers: { "Cache-Control": "public, max-age=60" } });
}
