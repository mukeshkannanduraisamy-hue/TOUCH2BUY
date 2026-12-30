import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { products as sample } from "@/lib/sample-data";

/* Pages stream, so by the time a page finds that a product is missing, "200 OK" has already been sent.
   Checking here first gives search engines an honest 404. */

const MINUTE = 60_000;
let known: { slugs: Set<string>; at: number } | null = null;

async function exists(slug: string) {
  if (!db) return sample.some((p) => p.slug === slug);
  if (!known || Date.now() - known.at > MINUTE) {
    const rows = await db.query.products.findMany({ columns: { slug: true }, where: (p, { eq }) => eq(p.active, true) });
    known = { slugs: new Set(rows.map((r) => r.slug)), at: Date.now() };
  }
  if (known.slugs.has(slug)) return true;
  /* It may have been added a moment ago. */
  const [added] = slug.length > 200 ? [] : await db.query.products.findMany({ columns: { slug: true }, where: (p, { and, eq }) => and(eq(p.slug, slug), eq(p.active, true)), limit: 1 });
  if (added) known.slugs.add(slug);
  return Boolean(added);
}

export async function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  try {
    if (!(await exists(slug))) return NextResponse.rewrite(new URL("/product-not-found", request.url));
  } catch (e) {
    /* The page has its own error message, so let it answer. */
    console.error("Product check failed:", e instanceof Error ? e.message : e);
  }
}

export const config = { matcher: "/product/:slug" };
