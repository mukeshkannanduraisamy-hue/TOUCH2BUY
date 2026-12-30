/* Creates or updates the database tables, then adds the sample products if there are none.
   Safe to run again: finished migrations are skipped. Runs before every build on Vercel. */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import * as schema from "../lib/db/schema.ts";
import { coupons, products } from "../lib/sample-data.ts";

/* Neon's direct address suits migrations better than its pooled one. */
const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.log("DATABASE_URL is not set. Skipping database set-up: the store will show sample data with checkout closed.");
  process.exit(0);
}
const pool = new pg.Pool({ connectionString: url, max: 1 });
const db = drizzle(pool, { schema });
await migrate(db, { migrationsFolder: new URL("../lib/db/migrations", import.meta.url).pathname });
const added = await db.transaction(async (tx) => {
  if (await tx.$count(schema.products)) return 0;
  await tx.insert(schema.products).values(products);
  const made = await tx.insert(schema.variants).values(products.flatMap((p) => p.colours.flatMap((colour, colourOrder) =>
    Object.entries(p.stock[colour]).map(([size, stock], sizeOrder) => ({ productId: p.id, colour, size, colourOrder, sizeOrder, stock }))))).returning();
  await tx.insert(schema.stockMoves).values(made.map((v) => ({ variantId: v.id, change: v.stock, left: v.stock, reason: "opening" as const })));
  await tx.insert(schema.coupons).values(coupons);
  return products.length;
});
console.log(added ? `Database ready. Added ${added} sample products.` : "Database ready.");
await pool.end();
