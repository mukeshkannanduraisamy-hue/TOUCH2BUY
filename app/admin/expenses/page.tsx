import type { Metadata } from "next";
import { addExpense, removeExpense } from "@/app/actions/admin";
import { Ask } from "@/components/office/Ask";
import { Office, one, PageHead } from "@/components/office/Office";
import { RangePicker } from "@/components/office/RangePicker";
import { dayOf, longDay, presets, readRange } from "@/lib/dates";
import { inr } from "@/lib/format";
import { expenseList } from "@/lib/office";
import { EXPENSE_KINDS } from "@/lib/office-words";

export const metadata: Metadata = { title: "Expenses" };

export default function ExpensesPage({ searchParams }: PageProps<"/admin/expenses">) {
  return <Office need="money">{async ({ db }) => {
    const p = await searchParams;
    const today = dayOf(new Date());
    const { range, problem } = readRange(one(p.from), one(p.to), today);
    const rows = await expenseList(db, range.from, range.to);
    return (
      <>
        <PageHead title="Expenses" note="What the shop pays for, apart from the clothes themselves. Reports take it off the profit.">
          <Ask className="btn" icon="plus" label="Add an expense" title="Add an expense" submit="Save" done="Expense saved" action={addExpense}>
            <div className="pair"><div className="field"><label htmlFor="e-day">Paid on</label><input id="e-day" name="day" type="date" defaultValue={today} min="2020-01-01" max={today} /></div><div className="field"><label htmlFor="e-amount">Amount in ₹</label><input id="e-amount" name="amount" inputMode="numeric" maxLength={10} autoComplete="off" /></div></div>
            <div className="field"><label htmlFor="e-kind">For</label><select id="e-kind" name="kind" defaultValue=""><option value="" disabled>Choose one</option>{EXPENSE_KINDS.map((k) => <option key={k}>{k}</option>)}</select></div>
            <div className="field"><label htmlFor="e-note">Note (optional)</label><input id="e-note" name="note" maxLength={200} autoComplete="off" /></div>
          </Ask>
        </PageHead>
        <RangePicker key={range.from + range.to} path="/admin/expenses" range={range} today={today} presets={presets(today)} problem={problem} />
        {rows.length ? <div className="table-wrap" tabIndex={0} role="region" aria-label="Expenses"><table className="list"><thead><tr><th scope="col">Paid on</th><th scope="col">For</th><th scope="col" className="r">Amount</th><th scope="col"><span className="sr">Delete</span></th></tr></thead><tbody>{rows.map((e) => (
          <tr key={e.id}><td>{longDay(e.day)}</td><th scope="row">{e.kind}{e.note && <span className="note block">{e.note}</span>}</th><td className="r">{inr(e.amount)}</td><td className="r"><Ask className="tap" icon="trash-2" label={<span className="sr">Delete {e.kind.toLowerCase()}, {inr(e.amount)}</span>} title="Delete this expense?" text={<p>{e.kind}, {inr(e.amount)}, paid on {longDay(e.day)}. Reports for that time change with it.</p>} submit="Delete" done="Expense deleted" action={removeExpense.bind(null, e.id)} /></td></tr>
        ))}</tbody><tfoot><tr className="grand"><th scope="row" colSpan={2}>Total</th><td className="r">{inr(rows.reduce((a, e) => a + e.amount, 0))}</td><td /></tr></tfoot></table></div> : <p className="office-none">No expenses entered for these days.</p>}
      </>
    );
  }}</Office>;
}
