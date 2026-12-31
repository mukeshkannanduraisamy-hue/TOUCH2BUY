import type { Metadata } from "next";
import Link from "next/link";
import { hrefWith, Office, one, PageHead } from "@/components/office/Office";
import { RangePicker } from "@/components/office/RangePicker";
import { SalesChart, type Bar } from "@/components/office/SalesChart";
import { Icon } from "@/components/Icon";
import { store } from "@/lib/config";
import { dayOf, daysIn, longDay, presets, readRange, shortDay } from "@/lib/dates";
import { inr, plural } from "@/lib/format";
import { dailySales, report, type DaySales } from "@/lib/reports";

export const metadata: Metadata = { title: "Reports" };
const money = (n: number) => (Math.round(n) < 0 ? `−${inr(-Math.round(n))}` : inr(Math.round(n) || 0));
const less = (n: number) => (Math.round(n) ? money(-n) : inr(0));

export default function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  return <Office need="money">{async ({ db, may }) => {
    const p = await searchParams;
    const today = dayOf(new Date());
    const { range, problem } = readRange(one(p.from), one(p.to), today);
    const [r, daily] = await Promise.all([report(db, range), dailySales(db, range)]);
    const span = range.from === range.to ? longDay(range.from) : `${longDay(range.from)} to ${longDay(range.to)}`;
    const file = (name: string) => hrefWith(`/admin/download/${name}`, range);
    const at = (method: string, ...status: string[]) => r.paidBy.filter((x) => x.method === method && (!status.length || status.includes(x.status)));
    const sum = (list: { sum: number }[]) => list.reduce((a, x) => a + x.sum, 0), count = (list: { n: number }[]) => list.reduce((a, x) => a + x.n, 0);
    return (
      <>
        <PageHead title="Reports" note={`${span}. ${plural(r.orders, "order", "orders")}, ${plural(r.pieces, "piece", "pieces")}.`} />
        <RangePicker key={range.from + range.to} path="/admin/reports" range={range} today={today} presets={presets(today)} problem={problem} />

        <section className="office-part" aria-labelledby="chart"><h2 id="chart">Sales</h2><SalesChart {...barsOf(daily, today)} /></section>

        <div className="office-two">
          <section className="office-part" aria-labelledby="profit"><h2 id="profit">Sales, costs and profit</h2>
            <table className="statement"><tbody>
              <Row name="Pieces sold, at their price" value={money(r.goods)} />
              <Row name="Coupons" value={less(r.coupons)} />
              <Row name="Delivery charges" value={money(r.delivery)} />
              <Row name="Refunds for returns" value={less(r.refunded)} />
              <Row name="Sales after refunds" value={money(r.net)} strong />
              <Row name="GST inside those prices" value={less(r.tax)} />
              <Row name="Cost of the pieces" value={r.piecesCost === null ? "Not known" : less(r.piecesCost)} />
              <Row name={`Damaged or missing stock${r.lostPieces ? `, ${plural(Math.abs(r.lostPieces), "piece", "pieces")}${r.lostPieces < 0 ? " more than expected" : ""}` : ""}`} value={r.lostCost === null ? "Not known" : less(r.lostCost)} />
              {r.spent.map((e) => <Row key={e.kind} name={`Expenses: ${e.kind.toLowerCase()}`} value={less(e.sum)} />)}
              {!r.spent.length && <Row name="Expenses" value="None entered" />}
              <Row name={r.profit !== null && r.profit < 0 ? "Loss" : "Profit"} value={r.profit === null ? "Not known" : money(r.profit)} strong />
            </tbody></table>
            {r.missing.length > 0 && <div className="say"><Icon name="circle-alert" /><p>Profit needs the cost of every piece sold. Fill in “What it costs you” for <Few of={r.missing} all="/admin/products?show=nocost" open={may("products")} />.</p></div>}
            <p className="note">Before income tax. Fees your payment company keeps are counted only if you add them under <Link className="link" href="/admin/expenses">Expenses</Link>.</p>
          </section>

          <div>
            <section className="office-part" aria-labelledby="gst"><h2 id="gst">GST</h2>
              <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="gst"><table><thead><tr><th scope="col">Rate</th><th scope="col" className="r">Before tax</th><th scope="col" className="r">GST</th></tr></thead><tbody>
                {r.gst.map((g) => <tr key={g.rate}><th scope="row">{g.rate}%<span className="note block">{g.on}</span></th><td className="r">{money(g.sold - g.soldGst - g.back + g.backGst)}</td><td className="r">{money(g.soldGst - g.backGst)}</td></tr>)}
                <tr className="grand"><th scope="row">Total</th><td className="r">{money(r.net - r.tax)}</td><td className="r">{money(r.tax)}</td></tr></tbody></table></div>
              <p className="note">After refunds. The rates and the {inr(store.gst.upTo)} limit are settings. Have an accountant confirm them before you file anything with these figures.</p>
              {r.noCode.length > 0 && <div className="say"><Icon name="circle-alert" /><p>GST returns also ask for the HSN code of what you sold. Fill it in for <Few of={r.noCode} all="/admin/products?show=nohsn" open={may("products")} />.</p></div>}
            </section>
            <section className="office-part" aria-labelledby="paid"><h2 id="paid">How orders were paid</h2>
              <table><thead><tr><th scope="col">Payment</th><th scope="col" className="r">Orders</th><th scope="col" className="r">Amount</th></tr></thead><tbody>
                <tr><th scope="row">Online</th><td className="r">{count(at("online"))}</td><td className="r">{inr(sum(at("online")))}</td></tr>
                <tr><th scope="row">Cash, collected</th><td className="r">{count(at("cod", "paid"))}</td><td className="r">{inr(sum(at("cod", "paid")))}</td></tr>
                <tr><th scope="row">Cash, still to collect</th><td className="r">{count(at("cod", "due"))}</td><td className="r">{inr(sum(at("cod", "due")))}</td></tr></tbody></table>
            </section>
          </div>
        </div>

        <section className="office-part" aria-labelledby="products"><h2 id="products">By product</h2>
          {r.products.length ? <div className="table-wrap" tabIndex={0} role="region" aria-labelledby="products"><table className="list"><thead><tr><th scope="col">Product</th><th scope="col" className="wide">Category</th><th scope="col" className="r">Pieces</th><th scope="col" className="r wide">Returned</th><th scope="col" className="r">Sales</th><th scope="col" className="r wide">Cost</th></tr></thead><tbody>{r.products.slice(0, 15).map((x) => <tr key={x.id}><th scope="row">{may("products") ? <Link className="row-link" href={`/admin/products/${x.id}`}>{x.name}</Link> : x.name}</th><td className="wide">{x.category}</td><td className="r">{x.pieces}</td><td className="r wide">{x.returned}</td><td className="r">{money(x.sales)}</td><td className="r wide">{x.cost === null ? "Not known" : money(x.cost)}</td></tr>)}</tbody></table></div> : <p className="office-none">Nothing was sold in this period.</p>}
          {r.products.length > 15 && <p className="note">The first 15 of {r.products.length}. The file of pieces sold has them all.</p>}
        </section>

        <section className="office-part" aria-labelledby="files"><h2 id="files">Download</h2><p>Files for Excel or Google Sheets, for {span}.</p>
          <ul className="files">{[["orders", "Orders", "One line for each order"], ["pieces", "Pieces sold", "One line for each piece, with discount, GST and cost"], ["refunds", "Refunds", "One line for each returned piece, with its GST"], ["hsn", "GST by HSN code", "One line for each code and rate, after refunds"], ["expenses", "Expenses", "Everything entered under Expenses"]].map(([key, name, what]) => <li key={key}><a href={file(key)}><Icon name="download" /><span><b>{name}</b><span className="note">{what}</span></span></a></li>)}</ul>
        </section>
      </>
    );
  }}</Office>;
}

/** The first three products, and how many more there are. Links only for someone who may change products. */
const Few = ({ of: list, all, open }: { of: { id: string; name: string }[]; all: string; open: boolean }) => <>{list.slice(0, 3).map((m, i) => <span key={m.id}>{i > 0 && ", "}{open ? <Link className="link" href={`/admin/products/${m.id}`}>{m.name}</Link> : m.name}</span>)}{list.length > 3 && <> and {open ? <Link className="link" href={all}>{list.length - 3} more</Link> : `${list.length - 3} more`}</>}</>;

const Row = ({ name, value, strong }: { name: string; value: string; strong?: boolean }) => <tr className={strong ? "grand" : undefined}><th scope="row">{name}</th><td className="r">{value}</td></tr>;

/** One bar a day for up to a month, a week for up to three months, then a calendar month. */
function barsOf(daily: DaySales[], today: string): { bars: Bar[]; unit: "Day" | "Week" | "Month" } {
  if (daily.length <= 31) return { unit: "Day", bars: daily.map((d) => ({ key: d.day, short: shortDay(d.day), long: longDay(d.day), sales: d.sales, orders: d.orders, open: d.day === today })) };
  const groups = new Map<string, DaySales[]>();
  const weekly = daily.length <= 92;
  daily.forEach((d, i) => { const key = weekly ? String(Math.floor(i / 7)) : d.day.slice(0, 7); groups.set(key, [...(groups.get(key) ?? []), d]); });
  const month = (day: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...o }).format(Date.parse(day));
  return { unit: weekly ? "Week" : "Month", bars: [...groups].map(([key, days]) => ({
    key, sales: days.reduce((a, d) => a + d.sales, 0), orders: days.reduce((a, d) => a + d.orders, 0), open: days[days.length - 1].day === today,
    short: weekly ? shortDay(days[0].day) : month(days[0].day, { month: "short" }), long: weekly && daysIn({ from: days[0].day, to: days[days.length - 1].day }) > 1 ? `${shortDay(days[0].day)} to ${longDay(days[days.length - 1].day)}` : weekly ? longDay(days[0].day) : month(days[0].day, { month: "long", year: "numeric" }),
  })) };
}
