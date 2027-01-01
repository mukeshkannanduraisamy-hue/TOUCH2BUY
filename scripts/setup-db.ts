/* Creates or updates the database tables. Safe to run again: finished migrations are skipped. Runs before every build on Vercel.
   With SAMPLE_PRODUCTS=yes it also fills an empty shop with the sample products and the code SAMPLE10. Never by itself: people could order things that do not exist. */
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import * as schema from "../lib/db/schema.ts";
import { coupons, products } from "../lib/sample-data.ts";

/* Neon's direct address suits migrations better than its pooled one. "||", not "??", because a setting can be there and be empty. */
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.log("DATABASE_URL is not set. Skipping database set-up: the store will show sample data with checkout closed.");
  process.exit(0);
}
if (!/^postgres(ql)?:\/\/\S+$/.test(url)) {
  /* The value itself is not printed: part of it may be a password. */
  console.error("DATABASE_URL is set, but it is not the address of a database. It starts with postgresql:// and has no spaces or quotes. Copy it again from where the database is, or remove it.");
  process.exit(1);
}
const pool = new pg.Pool({ connectionString: url, max: 1 });
const db = drizzle(pool, { schema });
await migrate(db, { migrationsFolder: new URL("../lib/db/migrations", import.meta.url).pathname });
const samples = process.env.SAMPLE_PRODUCTS === "yes";
const added = await db.transaction(async (tx) => {
  if (!samples) return 0;
  /* Two builds at once must not both add them. */
  await tx.execute(sql`select pg_advisory_xact_lock(4, 1)`);
  if (await tx.$count(schema.products)) return 0;
  await tx.insert(schema.products).values(products);
  const made = await tx.insert(schema.variants).values(products.flatMap((p) => p.colours.flatMap((colour, colourOrder) =>
    Object.entries(p.stock[colour]).map(([size, stock], sizeOrder) => ({ productId: p.id, colour, size, colourOrder, sizeOrder, stock }))))).returning();
  await tx.insert(schema.stockMoves).values(made.map((v) => ({ variantId: v.id, change: v.stock, left: v.stock, reason: "opening" as const })));
  await tx.insert(schema.coupons).values(coupons);
  return products.length;
});
const all = await db.$count(schema.products);
console.log(added ? `Database ready. Added ${added} sample products.` : all ? "Database ready." : "Database ready. The shop is empty: add products in the office, or set SAMPLE_PRODUCTS=yes to try it with samples.");
await pool.end();
