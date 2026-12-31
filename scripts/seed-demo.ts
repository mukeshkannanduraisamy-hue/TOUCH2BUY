/* Safe DEMO database seeder.
   Refuses to run unless DEMO_MODE=true AND DATABASE_URL is set.
   Uses id prefix "demo-" for every inserted record so reset-demo.ts can remove only demo data. */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import * as schema from "../lib/db/schema.ts";
import { demoCoupons, demoProducts } from "../lib/demo-data.ts";

if (process.env.DEMO_MODE !== "true") {
  console.error("Refusing to seed demo data: set DEMO_MODE=true explicitly.");
  process.exit(1);
}
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("Refusing to seed demo data: DATABASE_URL is not set.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: url, max: 1 });
const db = drizzle(pool, { schema });
await migrate(db, { migrationsFolder: new URL("../lib/db/migrations", import.meta.url).pathname });

const result = await db.transaction(async (tx) => {
  let added = 0;
  for (const p of demoProducts) {
    const demoId = `demo-${p.id}`;
    const [inserted] = await tx
      .insert(schema.products)
      .values({
        id: demoId,
        slug: p.slug,
        name: p.name,
        category: p.category,
        fabric: p.fabric,
        occasions: p.occasions,
        price: p.price,
        mrp: p.mrp ?? null,
        newRank: p.newRank ?? null,
        bestRank: p.bestRank ?? null,
        active: true,
      })
      .onConflictDoNothing()
      .returning({ id: schema.products.id });
    if (!inserted) continue;
    added += 1;
    await tx
      .insert(schema.variants)
      .values(
        p.colours.flatMap((colour, colourOrder) =>
          Object.entries(p.stock[colour]).map(([size, stock], sizeOrder) => ({
            productId: demoId,
            colour,
            size,
            colourOrder,
            sizeOrder,
            stock,
          }))
        )
      )
      .onConflictDoNothing();
  }
  for (const c of demoCoupons) {
    await tx
      .insert(schema.coupons)
      .values({
        code: c.code,
        kind: c.kind,
        value: c.value,
        minOrder: c.minOrder,
        maxDiscount: c.maxDiscount,
        maxUses: c.maxUses,
        active: c.active,
      })
      .onConflictDoNothing();
  }
  return added;
});

console.log(`Demo seed complete: inserted ${result} demo products (existing records untouched).`);
await pool.end();
