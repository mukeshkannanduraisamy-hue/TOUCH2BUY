import { and, asc, eq, gte, lt } from "drizzle-orm";
import { officeEntry } from "@/lib/auth";
import { addDays, dayOf, readRange, startOf } from "@/lib/dates";
import { orders, products, variants } from "@/lib/db/schema";
import { expenseList, promised } from "@/lib/office";
import { ORDER_WORD, paymentWord } from "@/lib/office-words";
import { byTaxCode, csvLine, refundLines, saleLines } from "@/lib/reports";
import type { Need } from "@/lib/rights";
import { skuOf } from "@/lib/stock-code";

type Cells = (string | number | null | undefined)[];

const FOR: Record<string, Need> = { orders: "orders", stock: "products", pieces: "money", refunds: "money", hsn: "money", expenses: "money" };

/** Spreadsheet files for the team. */
export async function GET(request: Request, { params }: RouteContext<"/admin/download/[file]">) {
  const entry = await officeEntry();
  if (typeof entry === "string") return new Response("Sign in to the store office first.", { status: 403 });
  const { db, may } = entry, { file } = await params, need = Object.hasOwn(FOR, file) && FOR[file];
  if (!need) return new Response("No such file", { status: 404 });
  if (!may(need)) return new Response("This file is not part of your work. Ask the owner if you need it.", { status: 403 });
  const q = new URL(request.url).searchParams, today = dayOf(new Date());
  const { range } = readRange(q.get("from"), q.get("to"), today);
  let head: string[], rows: Cells[];
  if (file === "orders") {
    const list = await db.select().from(orders).where(and(gte(orders.createdAt, startOf(range.from)), lt(orders.createdAt, startOf(addDays(range.to, 1))))).orderBy(asc(orders.createdAt));
    head = ["Order", "Day", "Status", "Payment", "Name", "Mobile", "Email", "City", "State", "Pincode", "Pieces total", "Coupon", "Discount", "Delivery", "Total", "Courier", "Parcel number", "Razorpay payment"];
    rows = list.map((o) => [o.number, dayOf(o.createdAt), ORDER_WORD[o.status], paymentWord(o), o.name, o.mobile, o.email, o.city, o.state, o.pincode, o.itemsTotal, o.couponCode, o.discount, o.deliveryFee, o.total, o.courier, o.trackingNumber, o.razorpayPaymentId]);
  } else if (file === "pieces") {
    head = ["Order", "Day", "State", "Code", "Product", "Category", "HSN", "Colour", "Size", "Pieces", "Price", "Discount", "Delivery share", "Charged", "GST rate", "GST", "Before tax", "Cost of one"];
    rows = (await saleLines(db, range)).map((l) => [l.number, dayOf(l.at), l.state, skuOf(l), l.name, l.category, l.hsn, l.colour, l.size, l.qty, l.price, l.discount, l.delivery, l.paid + l.delivery, l.rate, l.gst, l.paid + l.delivery - l.gst, l.cost]);
  } else if (file === "refunds") {
    head = ["Order", "Day", "Code", "Product", "HSN", "Colour", "Size", "Pieces", "Refund", "GST rate", "GST", "Before tax", "Reference"];
    rows = (await refundLines(db, range)).map((r) => [r.number, dayOf(r.at!), skuOf(r), r.name, r.hsn, r.colour, r.size, r.qty, r.back, r.rate, r.gst, r.back - r.gst, r.ref]);
  } else if (file === "hsn") {
    head = ["HSN", "GST rate", "Pieces", "Before tax", "GST", "With tax"];
    rows = byTaxCode(...(await Promise.all([saleLines(db, range), refundLines(db, range)]))).map((c) => [c.hsn ?? "Not filled in", c.rate, c.pieces, c.before, c.gst, c.before + c.gst]);
  } else if (file === "expenses") {
    head = ["Day", "For", "Amount", "Note", "Entered by"];
    rows = (await expenseList(db, range.from, range.to)).map((e) => [e.day, e.kind, e.amount, e.note, e.by]);
  } else {
    const [list, kept] = await Promise.all([db.select({ v: variants, name: products.name, category: products.category, cost: products.cost, shown: products.active }).from(variants).innerJoin(products, eq(products.id, variants.productId)).orderBy(products.name, variants.colourOrder, variants.sizeOrder), promised(db)]);
    head = ["Code", "Product", "Category", "Colour", "Size", "For sale", "Promised", "On the shelf", ...(may("money") ? ["Cost of one"] : []), "In the shop"];
    rows = list.map(({ v, ...p }) => { const k = kept.get(v.id) ?? 0; return [skuOf(v), p.name, p.category, v.colour, v.size, v.stock, k, v.stock + k, ...(may("money") ? [p.cost] : []), p.shown && v.active ? "Yes" : "No"]; });
  }
  const name = file === "stock" ? `stock-${today}` : `${file}-${range.from}-to-${range.to}`;
  /* The mark at the start tells Excel the text is UTF-8. */
  return new Response("\ufeff" + [head, ...rows].map(csvLine).join("\r\n") + "\r\n", { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"`, "Cache-Control": "private, no-store" } });
}
