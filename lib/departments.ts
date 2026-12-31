import { DEPARTMENTS, type Department } from "./config.ts";
import { slugify } from "./format.ts";
import type { Product } from "./types.ts";

const BY_CATEGORY = new Map(DEPARTMENTS.flatMap((d) => d.categories.map((c) => [c, d] as const)));

/** The department a category is in. Undefined only for a category that is no longer in the settings. */
export const departmentOf = (category: string): Department | undefined => BY_CATEGORY.get(category);
/** The departments that have something in them, in the order of the settings. */
export const departmentsIn = (products: Pick<Product, "category">[]) => DEPARTMENTS.filter((d) => products.some((p) => departmentOf(p.category) === d));
export const departmentTitle = (d: Department) => (d.whose ? `${d.whose} clothing` : d.name);
export const departmentHref = (d: Department) => `/shop?department=${slugify(d.name)}`;
