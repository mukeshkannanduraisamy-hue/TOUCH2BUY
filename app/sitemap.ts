import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalogue";
import { departmentMenu } from "@/lib/menu";
import { siteUrl } from "@/lib/site";

const PAGES = ["/", "/shop", "/shop?sort=new", "/categories", "/about", "/help", "/shipping", "/returns", "/privacy", "/terms"];

/** Every page worth finding. The samples are not among them, nor a category that holds nothing else. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = (await getProducts()).filter((p) => !p.sample);
  const lists = departmentMenu(products).flatMap((d) => [d.href, ...d.categories.map((c) => c.href)]);
  return [...new Set([...PAGES, ...lists, ...products.map((p) => `/product/${p.slug}`)])].map((path) => ({ url: `${siteUrl}${path === "/" ? "" : path}`.replaceAll("&", "&amp;") }));
}
