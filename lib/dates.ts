/* Days as "2026-12-31", always in Indian time. India has one time zone and no summer time, so a fixed shift is right all year. */
const DAY = 86_400_000;
const INDIA = 19_800_000;

export type Range = { from: string; to: string };
export const dayOf = (t: Date | number) => new Date(+t + INDIA).toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
export const startOf = (day: string) => new Date(Date.parse(day) - INDIA);
export const daysIn = ({ from, to }: Range) => Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;
export const eachDay = (r: Range) => Array.from({ length: daysIn(r) }, (_, i) => addDays(r.from, i));
/** The same number of days, straight before. */
export const before = (r: Range): Range => ({ from: addDays(r.from, -daysIn(r)), to: addDays(r.from, -1) });
export const isDay = (v: unknown): v is string => typeof v === "string" && /^20\d\d-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(Date.parse(v)).toISOString().startsWith(v);

const show = (day: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...o }).format(Date.parse(day));
/** 9 Jan 2027 */
export const longDay = (day: string) => show(day, { day: "numeric", month: "short", year: "numeric" });
/** 9 Jan */
export const shortDay = (day: string) => show(day, { day: "numeric", month: "short" });

export const LONGEST = 366;
/** The ranges offered on the reports page. The financial year in India runs from April to March. */
export function presets(today: string): { key: string; name: string; range: Range }[] {
  const [y, m] = today.split("-").map(Number);
  const first = (year: number, month: number) => new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 10);
  const year = m >= 4 ? y : y - 1;
  return [
    { key: "this-month", name: "This month", range: { from: first(y, m), to: today } },
    { key: "last-month", name: "Last month", range: { from: first(y, m - 1), to: addDays(first(y, m), -1) } },
    { key: "this-year", name: `Financial year ${year}-${String(year + 1).slice(2)}`, range: { from: first(year, 4), to: today } },
    { key: "last-year", name: `Financial year ${year - 1}-${String(year).slice(2)}`, range: { from: first(year - 1, 4), to: addDays(first(year, 4), -1) } },
  ];
}
/** What was asked for in the address, or this month. `problem` says why the asked range was not used. */
export function readRange(from: unknown, to: unknown, today: string): { range: Range; problem?: string } {
  const usual = presets(today)[0].range;
  if (!from && !to) return { range: usual };
  if (!isDay(from) || !isDay(to)) return { range: usual, problem: "Choose both dates. Showing this month instead." };
  if (from > to) return { range: usual, problem: "The first date is after the last one. Showing this month instead." };
  if (daysIn({ from, to }) > LONGEST) return { range: usual, problem: "Choose a year or less. Showing this month instead." };
  return { range: { from, to } };
}
