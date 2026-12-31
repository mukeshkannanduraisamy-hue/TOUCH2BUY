import { sql } from "drizzle-orm";
import { boolean, check, customType, date, index, integer, jsonb, pgTable, primaryKey, serial, smallint, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

/* All money is in whole rupees, inclusive of all taxes. */
const at = (name: string) => timestamp(name, { withTimezone: true });
const bytes = customType<{ data: Buffer }>({ dataType: () => "bytea" });

export const products = pgTable("products", {
  id: text().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  category: text().notNull(),
  fabric: text().notNull(),
  /** Only when the piece has a brand of its own. */
  brand: text(),
  /** The tax office's code for this kind of goods. Needed for GST returns. Empty until the owner fills it in. */
  hsn: text(),
  occasions: text().array().notNull(),
  price: integer().notNull(),
  mrp: integer(),
  newRank: smallint("new_rank"),
  bestRank: smallint("best_rank"),
  /** What one piece costs the store. Never shown to shoppers. Empty until the owner fills it in. */
  cost: integer(),
  description: text(),
  care: text(),
  /** Products are switched off, not deleted, because old orders point to them. */
  active: boolean().notNull().default(true),
  createdAt: at("created_at").notNull().defaultNow(),
  updatedAt: at("updated_at").notNull().defaultNow(),
}, (t) => [
  check("products_price", sql`${t.price} > 0`),
  check("products_mrp", sql`${t.mrp} is null or ${t.mrp} > ${t.price}`),
  check("products_cost", sql`${t.cost} is null or ${t.cost} >= 0`),
  check("products_hsn", sql`${t.hsn} ~ '^([0-9]{4}|[0-9]{6}|[0-9]{8})$'`),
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
  /** Sizes and colours are switched off, not deleted, because old orders point to them. */
  active: boolean().notNull().default(true),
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
  check("coupons_limits", sql`${t.used} >= 0 and ${t.minOrder} >= 0 and coalesce(${t.maxDiscount}, 1) > 0 and coalesce(${t.maxUses}, 1) > 0`),
]);

export const ORDER_STATUS = ["awaiting_payment", "placed", "packed", "shipped", "out_for_delivery", "delivered", "cancelled", "expired"] as const;
export const PAYMENT_STATUS = ["due", "pending", "paid", "refund_due", "refunded"] as const;

/** Someone who has signed in at least once. */
export const customers = pgTable("customers", {
  id: uuid().primaryKey().defaultRandom(),
  /** Always in small letters, and proved by a code sent to it. */
  email: text().notNull().unique(),
  name: text(),
  mobile: text(),
  createdAt: at("created_at").notNull().defaultNow(),
}, (t) => [check("customers_email", sql`${t.email} = lower(${t.email})`)]);

/** Codes sent by email. A code works only in the browser that asked for it. */
export const loginCodes = pgTable("login_codes", {
  /** Hash of the key in that browser's cookie. */
  browserHash: text("browser_hash").primaryKey(),
  email: text().notNull(),
  codeHash: text("code_hash").notNull(),
  tries: smallint().notNull().default(0),
  expiresAt: at("expires_at").notNull(),
});

export const sessions = pgTable("sessions", {
  /** Hash of the key in the cookie, so reading this table lets nobody sign in. */
  keyHash: text("key_hash").primaryKey(),
  customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  createdAt: at("created_at").notNull().defaultNow(),
  expiresAt: at("expires_at").notNull(),
}, (t) => [index("sessions_customer").on(t.customerId)]);

export const addresses = pgTable("addresses", {
  id: serial().primaryKey(),
  customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  name: text().notNull(),
  mobile: text().notNull(),
  line1: text().notNull(),
  line2: text().notNull(),
  landmark: text(),
  city: text().notNull(),
  state: text().notNull(),
  pincode: text().notNull(),
  /** The one used last comes first at checkout. */
  usedAt: at("used_at").notNull().defaultNow(),
}, (t) => [index("addresses_customer").on(t.customerId)]);

export const orders = pgTable("orders", {
  id: uuid().primaryKey().defaultRandom(),
  /** What the customer sees and quotes on the phone. */
  number: text().notNull().unique(),
  /** Hash of the key in the customer's cookie. Without that key the order page shows nothing. */
  keyHash: text("key_hash").notNull(),
  /** One per press of "Place order", so a repeated request cannot make a second order. */
  attempt: uuid().notNull().unique(),
  /** Empty for orders placed without signing in. */
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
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
  courier: text(),
  /** The courier's own number for the parcel. */
  trackingNumber: text("tracking_number"),
  razorpayOrderId: text("razorpay_order_id").unique(),
  razorpayPaymentId: text("razorpay_payment_id").unique(),
  /** Written by the team, for the team. The shopper never sees it. */
  teamNote: text("team_note"),
  /** Scrambled internet address, only for spotting many orders from one place. */
  connection: text(),
  createdAt: at("created_at").notNull().defaultNow(),
  updatedAt: at("updated_at").notNull().defaultNow(),
}, (t) => [
  index("orders_connection").on(t.connection, t.createdAt),
  index("orders_customer").on(t.customerId, t.createdAt),
  index("orders_created").on(t.createdAt),
  index("orders_mobile").on(t.mobile, t.createdAt),
  index("orders_held").on(t.heldUntil).where(sql`${t.status} = 'awaiting_payment'`),
  /* The office looks for these all day. There are only ever a few. */
  index("orders_refund_due").on(t.createdAt).where(sql`${t.paymentStatus} = 'refund_due'`),
  index("orders_open").on(t.status, t.createdAt).where(sql`${t.status} in ('placed', 'packed', 'shipped', 'out_for_delivery')`),
  check("orders_total", sql`${t.total} = ${t.itemsTotal} - ${t.discount} + ${t.deliveryFee} and ${t.discount} between 0 and ${t.itemsTotal}`),
]);

/** Name and price are copied at the time of purchase, so later edits never change an old order. */
export const orderItems = pgTable("order_items", {
  id: serial().primaryKey(),
  /* An order that has pieces, a history or returns cannot be deleted. These are the store's books. */
  orderId: uuid("order_id").notNull().references(() => orders.id),
  variantId: integer("variant_id").notNull().references(() => variants.id),
  productId: text("product_id").notNull().references(() => products.id),
  slug: text().notNull(),
  name: text().notNull(),
  colour: text().notNull(),
  size: text().notNull(),
  price: integer().notNull(),
  /** What the piece cost the store on that day, if it was known. */
  cost: integer(),
  /** The tax code it was sold under, if it was known. */
  hsn: text(),
  qty: smallint().notNull(),
}, (t) => [index("order_items_order").on(t.orderId), unique("order_items_one_each").on(t.orderId, t.variantId), check("order_items_qty", sql`${t.qty} between 1 and 10`), check("order_items_price", sql`${t.price} > 0`)]);

/** What happened to an order, and when. */
export const orderEvents = pgTable("order_events", {
  id: serial().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id),
  /** Empty when the order did not move and there is only something to note. */
  status: text({ enum: ORDER_STATUS }),
  note: text(),
  /** Email of the team member who did it. Empty when the shopper or the store itself did. */
  by: text(),
  at: at("at").notNull().defaultNow(),
}, (t) => [index("order_events_order").on(t.orderId)]);

/** One row for each try at something that is limited, such as tracking an order. Old rows are removed as new ones come in. */
export const attempts = pgTable("attempts", {
  id: serial().primaryKey(),
  /** What was tried and by whom, for example "track:" and a code for the connection. Never an email address or a mobile number in plain text. */
  key: text().notNull(),
  at: at("at").notNull().defaultNow(),
}, (t) => [index("attempts_key").on(t.key, t.at)]);

export const RETURN_STATUS = ["requested", "approved", "received", "done", "rejected", "withdrawn"] as const;

/** A request to send something back, for a refund or another size. */
export const returns = pgTable("returns", {
  id: serial().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id),
  kind: text({ enum: ["refund", "exchange"] }).notNull(),
  status: text({ enum: RETURN_STATUS }).notNull().default("requested"),
  reason: text().notNull(),
  comment: text(),
  /** Where to send the money for an order paid in cash. */
  upi: text(),
  /** Worked out when it is asked for. 0 for an exchange. */
  refund: integer().notNull(),
  refundedAt: at("refunded_at"),
  /** Razorpay's refund number, or the UPI reference typed in by the team. */
  refundRef: text("refund_ref"),
  /** Why it was turned down. The shopper sees this. */
  answer: text(),
  steps: jsonb().$type<{ status: string; at: string; by?: string }[]>().notNull().default([]),
  createdAt: at("created_at").notNull().defaultNow(),
}, (t) => [index("returns_order").on(t.orderId), index("returns_status").on(t.status), check("returns_refund", sql`${t.refund} >= 0`)]);

export const returnItems = pgTable("return_items", {
  id: serial().primaryKey(),
  returnId: integer("return_id").notNull().references(() => returns.id, { onDelete: "cascade" }),
  orderItemId: integer("order_item_id").notNull().references(() => orderItems.id, { onDelete: "cascade" }),
  qty: smallint().notNull(),
  /** The size wanted instead, for an exchange. */
  newVariantId: integer("new_variant_id").references(() => variants.id),
  /** Whether the returned piece went back on sale. Empty until it has been checked. */
  restocked: boolean(),
}, (t) => [index("return_items_return").on(t.returnId), check("return_items_qty", sql`${t.qty} > 0`)]);

/** Product photos, always 3:4. The browser makes them smaller before they are sent. */
export const photos = pgTable("photos", {
  id: serial().primaryKey(),
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  /** Empty when the photo suits every colour. */
  colour: text(),
  place: smallint().notNull(),
  type: text({ enum: ["image/jpeg", "image/webp", "image/png"] }).notNull(),
  data: bytes().notNull(),
}, (t) => [index("photos_product").on(t.productId, t.place)]);

export const MOVE_REASON = ["opening", "order", "order_ended", "return", "exchange", "received", "damaged", "counted", "corrected"] as const;

/** Every change to stock: how many, why, and by whom. Added up, they always equal the stock. */
export const stockMoves = pgTable("stock_moves", {
  id: serial().primaryKey(),
  variantId: integer("variant_id").notNull().references(() => variants.id, { onDelete: "cascade" }),
  change: integer().notNull(),
  /** The stock straight after this change. */
  left: integer("stock_after").notNull(),
  reason: text({ enum: MOVE_REASON }).notNull(),
  note: text(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
  by: text(),
  at: at("at").notNull().defaultNow(),
}, (t) => [index("stock_moves_variant").on(t.variantId, t.id), index("stock_moves_at").on(t.at)]);

/** Money the store spends that is not the cost of a product, such as rent or courier bills. */
export const expenses = pgTable("expenses", {
  id: serial().primaryKey(),
  day: date({ mode: "string" }).notNull(),
  kind: text().notNull(),
  amount: integer().notNull(),
  note: text(),
  by: text().notNull(),
  createdAt: at("created_at").notNull().defaultNow(),
}, (t) => [index("expenses_day").on(t.day), check("expenses_amount", sql`${t.amount} > 0`)]);

/** What a person on the team may do. The owners are in ADMIN_EMAILS and may do everything. */
export const STAFF_RIGHTS = ["orders", "products", "money"] as const;

export const staff = pgTable("staff", {
  /** Always in small letters. They sign in with a code sent to it, like everyone else. */
  email: text().primaryKey(),
  name: text().notNull(),
  rights: text({ enum: STAFF_RIGHTS }).array().notNull(),
  addedBy: text("added_by").notNull(),
  createdAt: at("created_at").notNull().defaultNow(),
}, (t) => [check("staff_email", sql`${t.email} = lower(${t.email})`), check("staff_rights", sql`cardinality(${t.rights}) > 0 and ${t.rights} <@ array['orders', 'products', 'money']`)]);

/** The wishlist of someone with an account. Everyone else's is only on their own device. */
export const wishes = pgTable("wishes", {
  customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  addedAt: at("added_at").notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.customerId, t.productId] })]);

export const REVIEW_STATUS = ["waiting", "shown", "hidden"] as const;

/** What someone thinks of a piece they bought. One for each line of an order, so nobody can review what they did not buy. */
export const reviews = pgTable("reviews", {
  id: serial().primaryKey(),
  orderItemId: integer("order_item_id").notNull().unique().references(() => orderItems.id),
  productId: text("product_id").notNull().references(() => products.id),
  stars: smallint().notNull(),
  /** Empty when only stars were given. */
  text: text(),
  status: text({ enum: REVIEW_STATUS }).notNull().default("waiting"),
  /** Why it is not shown. The shopper sees this. */
  why: text(),
  /** Who on the team read it. */
  by: text(),
  createdAt: at("created_at").notNull().defaultNow(),
  /** Counts the times the shopper changed it, so the team never approves words it has not read. */
  version: integer().notNull().default(1),
}, (t) => [
  index("reviews_product").on(t.productId, t.createdAt).where(sql`${t.status} = 'shown'`),
  index("reviews_waiting").on(t.createdAt).where(sql`${t.status} = 'waiting'`),
  check("reviews_stars", sql`${t.stars} between 1 and 5`),
  check("reviews_why", sql`(${t.status} = 'hidden') = (${t.why} is not null)`),
]);
