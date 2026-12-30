"use client";

import Form from "next/form";
import Link from "next/link";
import type { Range } from "@/lib/dates";
import { Problem } from "./Ask";

export function RangePicker({ path, range, today, presets, problem }: { path: string; range: Range; today: string; presets: { key: string; name: string; range: Range }[]; problem?: string }) {
  return (
    <>
      <nav className="office-tabs" aria-label="Period"><ul>{presets.map((p) => <li key={p.key}><Link href={`${path}?from=${p.range.from}&to=${p.range.to}`} scroll={false} aria-current={p.range.from === range.from && p.range.to === range.to ? "page" : undefined}>{p.name}</Link></li>)}</ul></nav>
      <Form action={path} className="office-filters" scroll={false}>
        <label className="office-choice"><span>From</span><input type="date" name="from" defaultValue={range.from} min="2020-01-01" max={today} required /></label>
        <label className="office-choice"><span>To</span><input type="date" name="to" defaultValue={range.to} min="2020-01-01" max={today} required /></label>
        <button className="btn btn-line" type="submit">Show these days</button>
      </Form>
      <Problem>{problem}</Problem>
    </>
  );
}
