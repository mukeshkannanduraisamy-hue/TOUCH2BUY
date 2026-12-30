import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import type { Db } from "../orders.ts";
import * as schema from "./schema.ts";

function connect(): Db | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  const pool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 8_000 });
  /* A dropped idle connection must not take the whole server down. */
  pool.on("error", (e) => console.error("Database connection lost:", e.message));
  return drizzle(pool, { schema });
}

const shared = globalThis as { shopDb?: Db | null };
/** Null until DATABASE_URL is set. Then the store shows sample data and checkout stays closed. */
export const db = (shared.shopDb ??= connect());
