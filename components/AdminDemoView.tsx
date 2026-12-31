"use client";

import Link from "next/link";
import { useState } from "react";
import type { DemoCoupon, DemoCustomer, DemoOrder } from "@/lib/demo-data";
import { inr } from "@/lib/format";
import { Icon } from "./Icon";

export type AdminSnapshot = {
  productCount: number;
  customerCount: number;
  totalVariants: number;
  totalUnits: number;
  totalOrders: number;
  totalSales: number;
  grossBooked: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  lowStockCount: number;
  lowStockVariants: { productId: string; name: string; category: string; colour: string; size: string; sku: string; stock: number }[];
  categorySales: { category: string; revenue: number }[];
  monthlySales: { month: string; revenue: number }[];
  bestSellers: { id: string; name: string; category: string; units: number; revenue: number }[];
  recentOrders: DemoOrder[];
};

export type InventoryRow = {
  productId: string;
  slug: string;
  name: string;
  category: string;
  sku: string;
  colour: string;
  size: string;
  stock: number;
  price: number;
};

type Tab = "overview" | "inventory" | "orders" | "customers" | "coupons";

function statusTone(status: string) {
  if (status === "delivered" || status === "paid") return "pill ok";
  if (status === "cancelled" || status === "refunded") return "pill bad";
  return "pill warn";
}

/** Read-only Admin Dashboard reconciled strictly from the isolated DEMO dataset. */
export function AdminDemoView({
  snapshot,
  inventory,
  orders,
  customers,
  coupons,
}: {
  snapshot: AdminSnapshot;
  inventory: InventoryRow[];
  orders: DemoOrder[];
  customers: DemoCustomer[];
  coupons: DemoCoupon[];
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const [query, setQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const maxCat = Math.max(1, ...snapshot.categorySales.map((c) => c.revenue));
  const maxMonth = Math.max(1, ...snapshot.monthlySales.map((m) => m.revenue));

  const q = query.trim().toLowerCase();
  const filteredInventory = inventory.filter((r) => {
    if (stockFilter === "low" && r.stock > 3) return false;
    if (stockFilter === "out" && r.stock !== 0) return false;
    if (!q) return true;
    return `${r.name} ${r.sku} ${r.category} ${r.colour} ${r.size}`.toLowerCase().includes(q);
  });
  const filteredOrders = orders.filter((o) => statusFilter === "all" || o.status === statusFilter);

  const tabs: [Tab, string][] = [
    ["overview", "Overview"],
    ["inventory", `Inventory (${inventory.length} SKUs)`],
    ["orders", `Orders (${orders.length})`],
    ["customers", `Customers (${customers.length})`],
    ["coupons", `Coupons (${coupons.length})`],
  ];

  return (
    <div className="wrap page">
      <div className="demo-ribbon" role="alert" style={{ marginBottom: 20, borderRadius: "var(--radius)" }}>
        <b>DEMO DATA — READ-ONLY SIMULATION.</b> Figures below reconcile live against <code>lib/demo-data.ts</code> only. No real database mutations, payments, authentication, or RBAC are connected on this route.
      </div>

      <div className="head-row">
        <div>
          <p className="kicker">Operations Snapshot · Simulated</p>
          <h1 style={{ fontSize: "clamp(28px, 3vw, 40px)" }}>TOUCH2BUY Admin Dashboard</h1>
        </div>
        <Link className="btn btn-line btn-sm" href="/">Back to storefront</Link>
      </div>

      <div className="chips" role="tablist" aria-label="Admin dashboard sections">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "btn btn-sm" : "btn btn-line btn-sm"}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <>
          <div className="admin-kpis">
            <div className="kpi">
              <span>Collected demo sales</span>
              <b>{inr(snapshot.totalSales)}</b>
              <small>Paid orders only · Gross booked {inr(snapshot.grossBooked)}</small>
            </div>
            <div className="kpi">
              <span>Total demo orders</span>
              <b>{snapshot.totalOrders}</b>
              <small>{snapshot.deliveredOrders} delivered · {snapshot.pendingOrders} active · {snapshot.cancelledOrders} cancelled</small>
            </div>
            <div className="kpi">
              <span>Demo products &amp; SKUs</span>
              <b>{snapshot.productCount}</b>
              <small>{snapshot.totalVariants} variants · {snapshot.totalUnits} total units</small>
            </div>
            <div className="kpi">
              <span>Low-stock variants (≤3)</span>
              <b>{snapshot.lowStockCount}</b>
              <small>{snapshot.customerCount} fictional demo customers</small>
            </div>
          </div>

          <div className="admin-grid">
            <section className="panel">
              <h2>Category-wise paid sales</h2>
              {snapshot.categorySales.map((c) => (
                <div key={c.category} className="bar-row">
                  <span>{c.category}</span>
                  <div className="bar-track" aria-hidden="true">
                    <i className="bar-fill" style={{ width: `${Math.round((c.revenue / maxCat) * 100)}%` }} />
                  </div>
                  <b style={{ textAlign: "right" }}>{inr(c.revenue)}</b>
                </div>
              ))}
            </section>
            <section className="panel">
              <h2>Monthly paid sales</h2>
              {snapshot.monthlySales.map((m) => (
                <div key={m.month} className="bar-row">
                  <span>{m.month}</span>
                  <div className="bar-track" aria-hidden="true">
                    <i className="bar-fill" style={{ width: `${Math.round((m.revenue / maxMonth) * 100)}%` }} />
                  </div>
                  <b style={{ textAlign: "right" }}>{inr(m.revenue)}</b>
                </div>
              ))}
            </section>
          </div>

          <div className="admin-grid">
            <section className="panel">
              <h2>Best-selling products (paid orders)</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Product</th><th>Category</th><th>Units</th><th>Revenue</th></tr></thead>
                  <tbody>
                    {snapshot.bestSellers.map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td>{p.units}</td>
                        <td>{inr(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <section className="panel">
              <h2>Low-stock alerts (top 10)</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>SKU</th><th>Product</th><th>Variant</th><th>Stock</th></tr></thead>
                  <tbody>
                    {snapshot.lowStockVariants.slice(0, 10).map((v) => (
                      <tr key={v.sku}>
                        <td><code>{v.sku}</code></td>
                        <td>{v.name}</td>
                        <td>{v.colour} / {v.size}</td>
                        <td><span className={v.stock === 0 ? "pill bad" : "pill warn"}>{v.stock === 0 ? "Out" : `${v.stock} left`}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <section className="panel">
            <h2>Recent demo orders</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Order</th><th>Customer</th><th>City</th><th>Date</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead>
                <tbody>
                  {snapshot.recentOrders.map((o) => (
                    <tr key={o.number}>
                      <td><code>{o.number}</code></td>
                      <td>{o.customerName}</td>
                      <td>{o.city}</td>
                      <td>{o.date}</td>
                      <td><span className={statusTone(o.status)}>{o.status.replace("_", " ")}</span></td>
                      <td><span className={statusTone(o.paymentStatus)}>{o.paymentStatus}</span></td>
                      <td>{inr(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {tab === "inventory" && (
        <section className="panel">
          <div className="toolbar">
            <h2 style={{ margin: 0 }}>Variant SKU Inventory ({filteredInventory.length} shown)</h2>
            <div className="toolbar-right">
              <input
                type="search"
                className="sort-select"
                placeholder="Search SKU, product, colour…"
                aria-label="Search inventory SKUs"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select className="sort-select" aria-label="Filter stock level" value={stockFilter} onChange={(e) => setStockFilter(e.target.value as "all" | "low" | "out")}>
                <option value="all">All stock</option>
                <option value="low">Low stock (≤3)</option>
                <option value="out">Out of stock (0)</option>
              </select>
            </div>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th>Colour</th><th>Size</th><th>Price</th><th>Stock</th></tr></thead>
              <tbody>
                {filteredInventory.slice(0, 120).map((r) => (
                  <tr key={r.sku}>
                    <td><code>{r.sku}</code></td>
                    <td><Link className="link" href={`/product/${r.slug}`}>{r.name}</Link></td>
                    <td>{r.category}</td>
                    <td>{r.colour}</td>
                    <td>{r.size}</td>
                    <td>{inr(r.price)}</td>
                    <td><span className={r.stock === 0 ? "pill bad" : r.stock <= 3 ? "pill warn" : "pill ok"}>{r.stock}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredInventory.length > 120 && <p className="note" style={{ marginTop: 10 }}>Showing first 120 of {filteredInventory.length} matching SKUs. Refine search to inspect others.</p>}
        </section>
      )}

      {tab === "orders" && (
        <section className="panel">
          <div className="toolbar">
            <h2 style={{ margin: 0 }}>Demo Orders ({filteredOrders.length})</h2>
            <select className="sort-select" aria-label="Filter order status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="awaiting_payment">Awaiting payment</option>
              <option value="placed">Placed</option>
              <option value="packed">Packed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Location</th><th>Date</th><th>Items</th><th>Method</th><th>Payment</th><th>Status</th><th>Coupon</th><th>Total</th></tr></thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr key={o.number}>
                    <td><code>{o.number}</code></td>
                    <td>{o.customerName}</td>
                    <td>{o.city}, {o.state}</td>
                    <td>{o.date}</td>
                    <td>{o.items.reduce((a, i) => a + i.qty, 0)}</td>
                    <td>{o.paymentMethod.toUpperCase()}</td>
                    <td><span className={statusTone(o.paymentStatus)}>{o.paymentStatus}</span></td>
                    <td><span className={statusTone(o.status)}>{o.status.replace("_", " ")}</span></td>
                    <td>{o.couponCode ?? "—"}</td>
                    <td>{inr(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "customers" && (
        <section className="panel">
          <h2>Fictional Demo Customers ({customers.length})</h2>
          <p className="note" style={{ marginBottom: 14 }}>All names, phones, emails and cities below are synthetic demo entries — never real personal data.</p>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>State</th><th>Pincode</th></tr></thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td><code>{c.id}</code></td>
                    <td>{c.name}</td>
                    <td>{c.email}</td>
                    <td>{c.phone}</td>
                    <td>{c.city}</td>
                    <td>{c.state}</td>
                    <td>{c.pincode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "coupons" && (
        <section className="panel">
          <h2>Simulated Demo Coupons ({coupons.length})</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Code</th><th>Offer</th><th>Min order</th><th>Max discount</th><th>Usage</th><th>Ends</th><th>Status</th></tr></thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c.code}>
                    <td><code>{c.code}</code></td>
                    <td>{c.label}</td>
                    <td>{inr(c.minOrder)}</td>
                    <td>{inr(c.maxDiscount)}</td>
                    <td>{c.used} / {c.maxUses}</td>
                    <td>{c.endsAt}</td>
                    <td><span className={c.active ? "pill ok" : "pill bad"}>{c.active ? "Active" : "Inactive"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <p className="note" style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 6 }}>
        <Icon name="shield" />
        Production admin mutations, role-based access control (RBAC), GST ledger reports, and real order fulfilment require backend auth + PostgreSQL integration.
      </p>
    </div>
  );
}
