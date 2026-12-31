import { store } from "./config.ts";
import type { BagLine } from "./types.ts";

const short = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 60;

/** Reads a bag sent by the browser. Anything that is not a sensible line is dropped, and repeats are joined. */
export function readBag(raw: unknown): BagLine[] {
  if (!Array.isArray(raw)) return [];
  const lines = new Map<string, BagLine>();
  for (const l of raw.slice(0, 200)) {
    if (typeof l !== "object" || l === null || !short(l.id) || !short(l.colour) || !short(l.size) || !Number.isInteger(l.qty) || l.qty < 1) continue;
    const key = JSON.stringify([l.id, l.colour, l.size]);
    const qty = Math.min((lines.get(key)?.qty ?? 0) + l.qty, store.maxQty);
    lines.set(key, { id: l.id, colour: l.colour, size: l.size, qty });
  }
  return [...lines.values()].slice(0, store.maxLines);
}

export const readCode = (raw: unknown) => (typeof raw === "string" ? raw.trim().toUpperCase().slice(0, 30) : "");
export const readUuid = (raw: unknown) => (typeof raw === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw) ? raw.toLowerCase() : null);
