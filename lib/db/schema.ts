import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, serial, smallint, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

/* All money is in whole rupees, inclusive of all taxes. */
const at = (name: string) => timestamp(name, { withTimezone: true });

export const products = pgTable("products", {
  id: text().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  category: text().notNull(),
  fabric: text().notNull(),
  occasions: text().array().notNull(),
  price: integer().notNull(),
  mrp: integer(),
  newRank: smallint("new_rank"),
  bestRank: smallint("best_rank"),
  /** Products are switched off, not deleted, because old orders point to them. */
  active: boolean().notNull().default(true),
  createdAt: at("created_at").notNull().defaultNow(),
  updatedAt: at("updated_at").notNull().defaultNow(),
}, (t) => [
  check("products_price", sql`${t.price} > 0`),
  check("products_mrp", sql`${t.mrp} is null or ${t.mrp} > ${t.price}`),
]);

/** Stock for one colour in one size. */
export const variants = pgTable("variants", {
  id: serial().primaryKey(),
  productId: text("product_id").notNull().references(() => products.id),
  colour: text().notNull(),
  size: text().notNull(),
  colourOrder: smallint("colour_order").notNull(),
  sizeOrder: smallint("size_order").notNull(),
  stock: integer().notNull(),
}, (t) => [
  unique("variants_one_each").on(t.productId, t.colour, t.size),
  /* The last line of defence against overselling: the database refuses to go below zero. */
  check("variants_stock", sql`${t.stock} >= 0`),
]);

export const coupons = pgTable("coupons", {
  code: text().primaryKey(),
  kind: text({ enum: ["percent", "amount"] }).notNull(),
  value: integer().notNull(),
  minOrder: integer("min_order").notNull().default(0),
  maxDiscount: integer("max_discount"),
  startsAt: at("starts_at"),
  endsAt: at("ends_at"),
  maxUses: integer("max_uses"),
  used: integer().notNull().default(0),
  active: boolean().notNull().default(true),
}, (t) => [
  check("coupons_code", sql`${t.code} = upper(${t.code})`),
  check("coupons_value", sql`${t.value} > 0 and (${t.kind} <> 'percent' or ${t.value} <= 100)`),
]);

export const ORDER_STATUS = ["awaiting_payment", "placed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled", "expired"] as const;
export const PAYMENT_STATUS = ["due", "pending", "paid", "refund_due", "refunded"] as const;

export const orders = pgTable("orders", {
  id: uuid().primaryKey().defaultRandom(),
  /** What the customer sees and quotes on the phone. */
  number: text().notNull().unique(),
  /** Hash of the key in the customer's cookie. Without that key the order page shows nothing. */
  keyHash: text("key_hash").notNull(),
  /** One per press of "Place order", so a repeated request cannot make a second order. */
  attempt: uuid().notNull().unique(),
  status: text({ enum: ORDER_STATUS }).notNull(),
  paymentMethod: text("payment_method", { enum: ["online", "cod"] }).notNull(),
  paymentStatus: text("payment_status", { enum: PAYMENT_STATUS }).notNull(),
  name: text().notNull(),
  mobile: text().notNull(),
  email: text(),
  line1: text().notNull(),
  line2: text().notNull(),
  landmark: text(),
  city: text().notNull(),
  state: text().notNull(),
  pincode: text().notNull(),
  itemsTotal: integer("items_total").notNull(),
  couponCode: text("coupon_code").references(() => coupons.code),
  discount: integer().notNull(),
  deliveryFee: integer("delivery_fee").notNull(),
  total: integer().notNull(),
  deliverBy: at("deliver_by").notNull(),
  heldUntil: at("held_until"),
  razorpayOrderId: text("razorpay_order_id").unique(),
  razorpayPaymentId: text("razorpay_payment_id").unique(),
  /** Scrambled internet address, only for spotting many orders from one place. */
  connection: text(),
  createdAt: at("created_at").notNull().defaultNow(),
  updatedAt: at("updated_at").notNull().defaultNow(),
}, (t) => [
  index("orders_connection").on(t.connection, t.createdAt),
  index("orders_mobile").on(t.mobile, t.createdAt),
  index("orders_held").on(t.heldUntil).where(sql`${t.status} = 'awaiting_payment'`),
  check("orders_total", sql`${t.total} = ${t.itemsTotal} - ${t.discount} + ${t.deliveryFee} and ${t.discount} between 0 and ${t.itemsTotal}`),
]);

/** Name and price are copied at the time of purchase, so later edits never change an old order. */
export const orderItems = pgTable("order_items", {
  id: serial().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  variantId: integer("variant_id").notNull().references(() => variants.id),
  productId: text("product_id").notNull().references(() => products.id),
  slug: text().notNull(),
  name: text().notNull(),
  colour: text().notNull(),
  size: text().notNull(),
  price: integer().notNull(),
  qty: smallint().notNull(),
}, (t) => [index("order_items_order").on(t.orderId), check("order_items_qty", sql`${t.qty} between 1 and 10`)]);

/** What happened to an order, and when. */
export const orderEvents = pgTable("order_events", {
  id: serial().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  status: text({ enum: ORDER_STATUS }).notNull(),
  note: text(),
  at: at("at").notNull().defaultNow(),
}, (t) => [index("order_events_order").on(t.orderId)]);

/** One row for each try at something that is limited, such as tracking an order. Old rows are removed as new ones come in. */
export const attempts = pgTable("attempts", {
  id: serial().primaryKey(),
  /** What was tried and by whom, for example "track:" and a code for the connection. Never an email address or a mobile number in plain text. */
  key: text().notNull(),
  at: at("at").notNull().defaultNow(),
}, (t) => [index("attempts_key").on(t.key, t.at)]);
