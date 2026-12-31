/* Safe DEMO database reset script.
   Refuses to run unless DEMO_MODE=true AND DATABASE_URL is set.
   Removes ONLY records prefixed with "demo-" (products/variants/demo coupons) — never real records. */
import { inArray, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "../lib/db/schema.ts";
import { demoCoupons } from "../lib/demo-data.ts";

if (process.env.DEMO_MODE !== "true") {
  console.error("Refusing to reset demo data: set DEMO_MODE=true explicitly.");
  process.exit(1);
}
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("Refusing to reset demo data: DATABASE_URL is not set.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: url, max: 1 });
const db = drizzle(pool, { schema });

await db.transaction(async (tx) => {
  const demoOrders = await tx.select({ id: schema.orders.id }).from(schema.orders).where(like(schema.orders.number, "DEMO-%"));
  if (demoOrders.length) {
    await tx.delete(schema.orders).where(inArray(schema.orders.id, demoOrders.map((o) => o.id)));
  }
  await tx.delete(schema.variants).where(like(schema.variants.productId, "demo-%"));
  await tx.delete(schema.products).where(like(schema.products.id, "demo-%"));
  await tx.delete(schema.coupons).where(inArray(schema.coupons.code, demoCoupons.map((c) => c.code)));
});

console.log("Demo reset complete: removed only demo-* products, variants, DEMO-* orders, and demo coupons.");
await pool.end();
