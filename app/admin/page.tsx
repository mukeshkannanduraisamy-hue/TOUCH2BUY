import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/icons";
import type { Team } from "@/lib/auth";
import { hrefWith, Office, PageHead, pick, Tabs } from "@/components/office/Office";
import { SalesChart, type Bar } from "@/components/office/SalesChart";
import { Status } from "@/components/office/Status";
import { addDays, before, dayOf, longDay, shortDay, type Range } from "@/lib/dates";
import { inr, plural, showDay } from "@/lib/format";
import { lowStock, orderList, toDo } from "@/lib/office";
import { byProduct, dailySales, figures, refundLines, saleLines, type DaySales, type Figures, type SaleLine } from "@/lib/reports";
import type { Need } from "@/lib/rights";
import { skuOf } from "@/lib/stock-code";

export const metadata: Metadata = { title: "Dashboard" };

const PERIODS = [{ key: "30", name: "30 days" }, { key: "7", name: "7 days" }, { key: "90", name: "90 days" }] as const;

export default function DashboardPage({ searchParams }: PageProps<"/admin">) {
  return <Office>{async (team) => <Dashboard team={team} days={Number(pick(PERIODS, (await searchParams).days))} />}</Office>;
}

/** Each person sees the parts that belong to their work. The rest is not even read. */
async function Dashboard({ team: { db, may }, days }: { team: Team; days: number }) {
  const today = dayOf(new Date());
  const range: Range = { from: addDays(today, 1 - days), to: today };
  const [todo, day, sales, low, recent] = await Promise.all([
    toDo(db), figures(db, { from: today, to: today }),
    may("money") ? Promise.all([figures(db, range), figures(db, before(range)), dailySales(db, range), saleLines(db, range), refundLines(db, range)]) : null,
    may("products") ? lowStock(db, 6) : null, may("orders") ? orderList(db, { tab: "all", q: "", pay: "", page: 1 }) : null,
  ]);
  return (
    <>
      <PageHead title="Dashboard" note={!day.orders ? "No orders yet today." : `Today so far: ${plural(day.orders, "order", "orders")}${sales ? `, ${inr(day.sales)}` : ""}.`} />

      <section className="office-part" aria-labelledby="todo"><h2 id="todo">Waiting for you</h2><ToDo n={todo} may={may} /></section>

      {sales && <Sales of={sales} days={days} today={today} />}

      {(sales || low) && <div className={sales && low ? "office-two" : "contents"}>
        {sales && <Best of={sales} days={days} open={may("products")} />}
        {low && <section className="office-part" aria-labelledby="low"><div className="head-row m-0"><h2 id="low">Lowest stock</h2><Link className="link" href="/admin/stock?show=low">All stock</Link></div>
          {low.length ? <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="low"><table className="list"><thead><tr><th scope="col">Piece</th><th scope="col" className="r">Left</th></tr></thead><tbody>{low.map((v) => <tr key={v.id}><th scope="row"><Link className="row-link" href={`/admin/stock?q=${v.productId}`}>{v.name}</Link><span className="note block">{v.colour}, {v.size}. {skuOf(v)}</span></th><td className="r"><b>{v.stock || "Sold out"}</b></td></tr>)}</tbody></table></div> : <p className="office-none">Every size has more than enough.</p>}
        </section>}
      </div>}

      {recent && <section className="office-part" aria-labelledby="recent"><div className="head-row m-0"><h2 id="recent">Newest orders</h2>{recent.total > 0 && <Link className="link" href="/admin/orders">All orders</Link>}</div>
        {recent.rows.length ? <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="recent"><table className="list"><thead><tr><th scope="col">Order</th><th scope="col" className="wide">Shopper</th><th scope="col" className="wide">Placed</th><th scope="col">Status</th><th scope="col" className="r">Total</th></tr></thead><tbody>{recent.rows.slice(0, 6).map((o) => <tr key={o.id}><th scope="row"><Link className="row-link nobr" href={`/admin/orders/${o.number}`}>{o.number}</Link><span className="note narrow">{o.name}</span></th><td className="wide">{o.name}</td><td className="wide">{showDay(o.createdAt.getTime())}</td><td><Status order={o} /></td><td className="r">{inr(o.total)}</td></tr>)}</tbody></table></div> : <p className="office-none">No orders yet. The first one appears here as soon as it is placed.</p>}
      </section>}
    </>
  );
}

type Read = [Figures, Figures, DaySales[], SaleLine[], Awaited<ReturnType<typeof refundLines>>];

function Sales({ of: [now, past, daily], days, today }: { of: Read; days: number; today: string }) {
  const average = (f: Figures) => (f.orders ? Math.round(f.sales / f.orders) : 0);
  const span = `the ${days} days before`;
  return (
    <section className="office-part" aria-labelledby="sales">
      <div className="head-row m-0"><h2 id="sales">Sales</h2><Tabs label="Period" now={String(days)} tabs={["7", "30", "90"].map((k) => ({ key: k, name: `${k} days`, href: hrefWith("/admin", { days: k === "30" ? "" : k }) }))} /></div>
      <dl className="key-figures">
        <Tile name="Sales" value={inr(now.sales)} now={now.sales} past={past.sales} show={inr} span={span} />
        <Tile name="Orders" value={String(now.orders)} now={now.orders} past={past.orders} show={String} span={span} />
        <Tile name="Average order" value={now.orders ? inr(average(now)) : "None yet"} now={average(now)} past={average(past)} show={inr} span={span} />
        <Tile name="Refunds sent" value={inr(now.refunds)} now={now.refunds} past={past.refunds} show={inr} span={span} />
      </dl>
      <SalesChart {...barsOf(daily, today)} />
      <p className="note">Sales are what shoppers were charged, delivery included, for orders placed in these days. Cancelled and unpaid orders do not count. <Link className="link" href="/admin/reports">Costs, GST and profit are in Reports</Link>.</p>
    </section>
  );
}

function Best({ of: [, , , lines, refunds], days, open }: { of: Read; days: number; open: boolean }) {
  const best = byProduct(lines, refunds).slice(0, 5);
  return (
    <section className="office-part" aria-labelledby="best"><div className="head-row m-0"><h2 id="best">Sold most in {days} days</h2></div>
      {best.length ? <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="best"><table className="list"><thead><tr><th scope="col">Product</th><th scope="col" className="r">Pieces</th><th scope="col" className="r">Sales</th></tr></thead><tbody>{best.map((p) => <tr key={p.id}><th scope="row">{open ? <Link className="row-link" href={`/admin/products/${p.id}`}>{p.name}</Link> : p.name}{p.returned > 0 && <span className="note block">{p.returned} returned</span>}</th><td className="r">{p.pieces}</td><td className="r">{inr(Math.round(p.sales))}</td></tr>)}</tbody></table></div> : <p className="office-none">Nothing sold in this period.</p>}
    </section>
  );
}

function ToDo({ n, may }: { n: Awaited<ReturnType<typeof toDo>>; may: Team["may"] }) {
  const all: [number, string, string, string, IconName, Need][] = [
    [n.refund, "refund did not go through", "refunds did not go through", "/admin/orders?tab=refund", "triangle-alert", "orders"],
    [n.late, "order is late", "orders are late", "/admin/orders?tab=late", "triangle-alert", "orders"],
    [n.pack, "order to pack", "orders to pack", "/admin/orders?tab=pack", "package", "orders"],
    [n.send, "parcel to send", "parcels to send", "/admin/orders?tab=send", "truck", "orders"],
    [n.ask, "return to answer", "returns to answer", "/admin/returns", "rotate-ccw", "orders"],
    [n.finish, "return to finish", "returns to finish", "/admin/returns?tab=finish", "rotate-ccw", "orders"],
    [n.read, "review to read", "reviews to read", "/admin/reviews", "star", "products"],
    [n.out, "size sold out", "sizes sold out", "/admin/stock?show=out", "boxes", "products"],
    [n.low, "size running low", "sizes running low", "/admin/stock?show=low", "boxes", "products"],
    [n.noPhoto, "product without a photo", "products without a photo", "/admin/products?show=nophoto", "image-plus", "products"],
  ];
  const waiting = all.filter(([k, , , , , need]) => k > 0 && may(need));
  if (!waiting.length) return <p className="office-none">Nothing is waiting. New work appears here.</p>;
  return <ul className="todo">{waiting.map(([k, one, many, href, icon]) => <li key={href}><Link href={href}><Icon name={icon} /><span><b className="num">{k}</b> {k === 1 ? one : many}</span><Icon name="chevron-right" /></Link></li>)}</ul>;
}

function Tile({ name, value, now, past, show, span }: { name: string; value: string; now: number; past: number; show: (n: number) => string; span: string }) {
  const change = past ? Math.round((now / past - 1) * 100) : null;
  return <div><dt>{name}</dt><dd><b>{value}</b><span className="note">{change === null ? `None in ${span}` : change === 0 ? `The same as ${span}` : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)}% from ${show(past)} in ${span}`}</span></dd></div>;
}

/** One bar a day for up to a month, then one a week, so bars stay wide enough to point at. */
function barsOf(daily: DaySales[], today: string): { bars: Bar[]; unit: "Day" | "Week" } {
  if (daily.length <= 31) return { unit: "Day", bars: daily.map((d) => ({ key: d.day, short: shortDay(d.day), long: longDay(d.day), sales: d.sales, orders: d.orders, open: d.day === today })) };
  const bars: Bar[] = [];
  /* Counted back from today, so the last week is a whole one. */
  for (let end = daily.length; end > 0; end -= 7) {
    const week = daily.slice(Math.max(0, end - 7), end);
    bars.unshift({ key: week[0].day, short: shortDay(week[0].day), long: `${shortDay(week[0].day)} to ${longDay(week[week.length - 1].day)}`, sales: week.reduce((a, d) => a + d.sales, 0), orders: week.reduce((a, d) => a + d.orders, 0), open: end === daily.length });
  }
  return { unit: "Week", bars };
}
