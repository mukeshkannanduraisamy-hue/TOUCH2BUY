import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { photos } from "@/lib/db/schema";

/** One product photo. A photo never changes: a new one gets a new number, so browsers may keep it for good. */
export async function GET(_: Request, { params }: RouteContext<"/photos/[id]">) {
  const { id } = await params;
  const [photo] = db && /^\d{1,9}$/.test(id) ? await db.select({ type: photos.type, data: photos.data }).from(photos).where(eq(photos.id, Number(id))) : [];
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo.data), { headers: { "Content-Type": photo.type, "Cache-Control": "public, max-age=31536000, immutable" } });
}
