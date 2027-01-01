import { and, eq, inArray, isNotNull, max, ne, sql } from "drizzle-orm";
import { CATEGORIES, COLOURS, FREE_SIZE, OCCASIONS, SIZES, sizesOf } from "./config.ts";
import { departmentOf } from "./departments.ts";
import * as t from "./db/schema.ts";
import { products as samples } from "./sample-data.ts";
import { plural, slugify } from "./format.ts";
import { promised } from "./office.ts";
import type { Db, Tx } from "./orders.ts";
import { moveStock } from "./stock.ts";

/* What the team can change about products and stock. Every value is checked here, whatever the form sent. */

export type ProductErrors = Partial<Record<"name" | "category" | "fabric" | "brand" | "hsn" | "price" | "mrp" | "cost" | "occasions" | "colours" | "sizes" | "description" | "care", string>>;
export type ProductInput = { name: string; category: string; fabric: string; brand: string | null; hsn: string | null; price: number; mrp: number | null; /** Absent when the person who saves it may not see it. It then stays as it was. */ cost?: number | null; description: string | null; care: string | null; occasions: string[]; colours: string[]; sizes: string[]; active: boolean; isNew: boolean; isBest: boolean };

const line = (v: unknown, most: number) => (typeof v === "string" ? v.replace(/\p{C}/gu, " ").replace(/\s+/g, " ").trim().slice(0, most + 1) : "");
const lines = (v: unknown, most: number) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").replace(/[^\P{C}\n]/gu, " ").trim().slice(0, most + 1) : "");
/** Whole rupees, however they were typed: 1299, 1,299 or ₹1,299. NaN when it is something else. */
export const rupees = (v: unknown) => { const s = line(v, 20).replace(/[₹,\s]/g, ""); return s === "" ? null : /^\d{1,7}$/.test(s) ? Number(s) : NaN; };
const chosen = (v: unknown, from: string[]) => from.filter((x) => Array.isArray(v) && v.includes(x));

export function checkProduct(raw: Record<string, unknown>): { value: ProductInput; errors?: undefined } | { value?: undefined; errors: ProductErrors } {
  const errors: ProductErrors = {};
  const name = line(raw.name, 80), fabric = line(raw.fabric, 60), brand = line(raw.brand, 40), hsn = line(raw.hsn, 12).replace(/\s/g, ""), category = line(raw.category, 40), description = lines(raw.description, 1500), care = lines(raw.care, 500);
  const price = rupees(raw.price), mrp = rupees(raw.mrp), cost = rupees(raw.cost);
  const occasions = chosen(raw.occasions, OCCASIONS), sizes = chosen(raw.sizes, SIZES);
  const colours = chosen(raw.colours, COLOURS);
  const wrong = sizes.filter((s) => !sizesOf(departmentOf(category)?.name).includes(s));
  if (name.length < 3 || name.length > 80) errors.name = "Give it a name of 3 to 80 characters.";
  else if (!slugify(name)) errors.name = "Use some English letters or numbers. They make the page's address.";
  if (!CATEGORIES.includes(category)) errors.category = "Choose a category.";
  if (!fabric || fabric.length > 60) errors.fabric = "Say what it is made of, in 60 characters or fewer.";
  if (brand.length > 40) errors.brand = "Use 40 characters or fewer.";
  if (hsn && !/^(\d{4}|\d{6}|\d{8})$/.test(hsn)) errors.hsn = "An HSN code has 4, 6 or 8 digits. Leave it empty if you do not know it yet.";
  if (!price) errors.price = "Enter the price in whole rupees, for example 1299.";
  if (mrp !== null && !(mrp > (price || 0))) errors.mrp = "The price before the sale must be higher than the price now. Leave it empty when there is no sale.";
  if (Number.isNaN(cost)) errors.cost = "Enter what one piece costs you, in whole rupees, or leave it empty.";
  if (description.length > 1500) errors.description = "Use 1,500 characters or fewer.";
  if (care.length > 500) errors.care = "Use 500 characters or fewer.";
  if (!occasions.length) errors.occasions = "Choose at least one. Shoppers use it to find things.";
  if (!colours.length) errors.colours = "Choose at least one colour.";
  if (!sizes.length) errors.sizes = "Choose at least one size.";
  else if (sizes.includes(FREE_SIZE) && sizes.length > 1) errors.sizes = "A product is either free size or comes in sizes, not both.";
  else if (wrong.length) errors.sizes = `${wrong.join(", ")} is not a size for ${category.toLowerCase()}. Take it off.`;
  if (Object.keys(errors).length) return { errors };
  return { value: { name, category, fabric, brand: brand || null, hsn: hsn || null, price: price!, mrp, ...("cost" in raw && { cost }), description: description || null, care: care || null, occasions, colours, sizes, active: raw.active === true, isNew: raw.isNew === true, isBest: raw.isBest === true } };
}

/** Puts a product first among the new or best-selling ones, or takes it out. The others move along. */
async function rank(tx: Tx, id: string, column: "newRank" | "bestRank", on: boolean) {
  const [now] = await tx.select({ rank: t.products[column] }).from(t.products).where(eq(t.products.id, id));
  if (on === (now.rank !== null)) return;
  if (on) await tx.update(t.products).set({ [column]: sql`${t.products[column]} + 1` }).where(isNotNull(t.products[column]));
  await tx.update(t.products).set({ [column]: on ? 1 : null }).where(eq(t.products.id, id));
}

export async function saveProduct(db: Db, id: string | null, input: ProductInput): Promise<{ ok: true; id: string; slug: string; parked: number } | { ok: false; message: string }> {
  return db.transaction(async (tx) => {
    /* One product at a time, so two new ones cannot get the same number or address. */
    await tx.execute(sql`select pg_advisory_xact_lock(4, 1)`);
    const { colours, sizes, isNew, isBest, ...own } = input;
    let slug: string;
    if (id) {
      /* The address stays the same when the name changes, so links that people saved still work. */
      const [saved] = await tx.update(t.products).set({ ...own, updatedAt: new Date() }).where(eq(t.products.id, id)).returning({ slug: t.products.slug });
      if (!saved) return { ok: false, message: "This product no longer exists." } as const;
      slug = saved.slug;
    } else {
      const base = slugify(own.name).slice(0, 80);
      const taken = new Set((await tx.select({ slug: t.products.slug }).from(t.products)).map((r) => r.slug));
      slug = base;
      for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
      const [{ last }] = await tx.select({ last: max(sql<number>`substring(${t.products.id} from '^p(\\d+)$')::int`) }).from(t.products);
      /* The first numbers belong to the sample products, which have made-up reviews and stock photos. A real product must never get one of them, even in a shop that never had samples. */
      id = `p${Math.max(Number(last) || 0, samples.length) + 1}`;
      await tx.insert(t.products).values({ ...own, id, slug });
    }
    await rank(tx, id, "newRank", isNew);
    await rank(tx, id, "bestRank", isBest);

    /* Every chosen colour in every chosen size. What is no longer chosen is switched off, with its stock and history kept. */
    const have = await tx.select().from(t.variants).where(eq(t.variants.productId, id)).orderBy(t.variants.id).for("update");
    const order = [...new Set(have.sort((a, b) => a.colourOrder - b.colourOrder).map((v) => v.colour)), ...COLOURS].filter((c, i, all) => all.indexOf(c) === i);
    let parked = 0;
    for (const v of have) {
      const active = colours.includes(v.colour) && sizes.includes(v.size);
      if (!active) parked += v.stock;
      const place = { active, colourOrder: order.indexOf(v.colour), sizeOrder: SIZES.indexOf(v.size) };
      if (v.active !== place.active || v.colourOrder !== place.colourOrder || v.sizeOrder !== place.sizeOrder) await tx.update(t.variants).set(place).where(eq(t.variants.id, v.id));
    }
    const missing = colours.flatMap((colour) => sizes.filter((size) => !have.some((v) => v.colour === colour && v.size === size)).map((size) => ({ productId: id!, colour, size, colourOrder: order.indexOf(colour), sizeOrder: SIZES.indexOf(size), stock: 0 })));
    if (missing.length) await tx.insert(t.variants).values(missing);
    return { ok: true, id, slug, parked } as const;
  });
}

export type Bulk = { do: "show" | "hide" | "end-sale" } | { do: "sale"; percent: number };

export async function changeMany(db: Db, ids: string[], what: Bulk): Promise<number> {
  const these = inArray(t.products.id, ids);
  const updatedAt = new Date(), full = sql`coalesce(${t.products.mrp}, ${t.products.price})`;
  const change = () => {
    if (what.do === "sale") /* Always worked out from the full price, so a second sale does not stack on the first. */ return db.update(t.products).set({ mrp: full, price: sql`greatest(1, round(${full} * ${100 - what.percent} / 100.0))::int`, updatedAt }).where(these);
    if (what.do === "end-sale") return db.update(t.products).set({ price: sql`${t.products.mrp}`, mrp: null, updatedAt }).where(and(these, isNotNull(t.products.mrp)));
    return db.update(t.products).set({ active: what.do === "show", updatedAt }).where(and(these, ne(t.products.active, what.do === "show")));
  };
  const done = await change().returning({ id: t.products.id });
  return done.length;
}

/* ---------- Photos ---------- */

export const PHOTO_BYTES = 2 * 1024 * 1024;
export const PHOTOS_MOST = 40;
type PhotoType = (typeof t.photos.$inferSelect)["type"];

/** What kind of picture the bytes really are. The name and type a browser sends can say anything. */
export function pictureType(b: Buffer): PhotoType | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length > 12 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function addPhoto(db: Db, productId: string, colour: string | null, data: Buffer): Promise<{ ok: true; id: number } | { ok: false; message: string }> {
  if (data.length > PHOTO_BYTES) return { ok: false, message: "This photo is too large. Use one under 2 MB." };
  const type = pictureType(data);
  if (!type) return { ok: false, message: "This file is not a JPEG, PNG or WebP photo." };
  return db.transaction(async (tx) => {
    const [product] = await tx.select({ id: t.products.id }).from(t.products).where(eq(t.products.id, productId)).for("update");
    if (!product) return { ok: false, message: "This product no longer exists." } as const;
    if (colour && !(await tx.$count(t.variants, and(eq(t.variants.productId, productId), eq(t.variants.colour, colour))))) return { ok: false, message: "This product does not come in that colour." } as const;
    const [{ n, last }] = await tx.select({ n: sql<number>`count(*)::int`, last: max(t.photos.place) }).from(t.photos).where(eq(t.photos.productId, productId));
    if (n >= PHOTOS_MOST) return { ok: false, message: `${PHOTOS_MOST} photos is the most for one product. Delete one first.` } as const;
    const [row] = await tx.insert(t.photos).values({ productId, colour, place: (last ?? 0) + 1, type, data }).returning({ id: t.photos.id });
    return { ok: true, id: row.id } as const;
  });
}

/** Swaps a photo with the one before it in the same colour. */
export async function photoEarlier(db: Db, id: number) {
  await db.transaction(async (tx) => {
    const [me] = await tx.select({ productId: t.photos.productId, colour: t.photos.colour }).from(t.photos).where(eq(t.photos.id, id));
    if (!me) return;
    const all = await tx.select({ id: t.photos.id, colour: t.photos.colour }).from(t.photos).where(eq(t.photos.productId, me.productId)).orderBy(t.photos.place, t.photos.id).for("update");
    const same = all.filter((p) => p.colour === me.colour);
    const i = same.findIndex((p) => p.id === id);
    if (i < 1) return;
    const swap = same[i - 1].id;
    const next = all.map((p) => (p.id === id ? swap : p.id === swap ? id : p.id));
    for (const [place, pid] of next.entries()) await tx.update(t.photos).set({ place: place + 1 }).where(eq(t.photos.id, pid));
  });
}
export const removePhoto = async (db: Db, id: number) => (await db.delete(t.photos).where(eq(t.photos.id, id)).returning({ id: t.photos.id })).length > 0;

/* ---------- Stock ---------- */

export type Adjust = { how: "received" | "damaged" | "counted"; number: number; note: string | null; by: string };

export async function adjustStock(db: Db, variantId: number, { how, number, note, by }: Adjust): Promise<{ ok: true; stock: number } | { ok: false; message: string }> {
  if (!Number.isInteger(number) || number < (how === "counted" ? 0 : 1) || number > 10_000) return { ok: false, message: how === "counted" ? "Enter how many you counted, from 0 to 10,000." : "Enter a whole number from 1 to 10,000." };
  return db.transaction(async (tx) => {
    const [v] = await tx.select().from(t.variants).where(eq(t.variants.id, variantId)).for("update");
    if (!v) return { ok: false, message: "This size no longer exists." } as const;
    let change = how === "received" ? number : -number;
    if (how === "counted") {
      /* What someone counts on the shelf includes pieces already promised to orders that have not left yet. */
      const kept = (await promised(tx, [variantId])).get(variantId) ?? 0;
      if (number < kept) return { ok: false, message: `${plural(kept, "piece on this shelf is", "pieces on this shelf are")} promised to open orders. If you really have only ${number}, cancel an order first.` } as const;
      change = number - kept - v.stock;
    }
    if (change === 0) return { ok: true, stock: v.stock } as const;
    if (v.stock + change < 0) return { ok: false, message: `Only ${plural(v.stock, "piece is", "pieces are")} free to take away. The rest are promised to orders.` } as const;
    return { ok: true, stock: await moveStock(tx, variantId, change, how, { note, by }) } as const;
  });
}
