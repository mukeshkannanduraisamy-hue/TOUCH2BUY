import type { NextRequest } from "next/server";
import { getProducts } from "@/lib/catalogue";
import { CATEGORIES } from "@/lib/config";
import { MAX_QUERY } from "@/lib/filters";
import { leadColour, slugify } from "@/lib/format";
import { pictureOf } from "@/lib/pictures";
import { searchProducts } from "@/lib/search";
import type { ProductPhoto } from "@/lib/types";

export type Suggestions = { categories: { name: string; href: string; count: number }[]; products: { name: string; href: string; price: number; photo?: ProductPhoto }[] };

/** Suggestions while typing. */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_QUERY);
  const all = await getProducts();
  const found = q.length < 2 ? [] : searchProducts(all, q);
  const start = q.toLowerCase().slice(0, 4);
  const categories = q.length < 2 ? [] : CATEGORIES.map((name) => ({ name, href: `/shop?category=${slugify(name)}`, count: found.filter((p) => p.category === name).length }))
    .filter((c) => c.count > 0 && (c.name.toLowerCase().startsWith(start) || c.count === all.filter((p) => p.category === c.name).length)).slice(0, 2);
  const body: Suggestions = { categories, products: found.slice(0, 5).map((p) => ({ name: p.name, href: `/product/${p.slug}`, price: p.price, photo: pictureOf(p, leadColour(p)) })) };
  return Response.json(body, { headers: { "Cache-Control": "public, max-age=60" } });
}
