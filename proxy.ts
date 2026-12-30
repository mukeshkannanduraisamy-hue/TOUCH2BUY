import { NextResponse, type NextRequest } from "next/server";
import { products } from "@/lib/sample-data";

/* Pages stream, so by the time a page finds that a product is missing, "200 OK" has already been sent.
   Checking here first gives search engines an honest 404. Step 2 swaps the list for a database lookup. */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (!products.some((p) => p.slug === slug)) return NextResponse.rewrite(new URL("/product-not-found", request.url));
}

export const config = { matcher: "/product/:slug" };
