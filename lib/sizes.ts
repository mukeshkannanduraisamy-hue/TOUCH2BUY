/* Body measurements in inches: bust, waist, hip. Sample measurements. */
export const CHART: [size: string, bust: number, waist: number, hip: number][] = [["XS", 32, 26, 35], ["S", 34, 28, 37], ["M", 36, 30, 39], ["L", 38, 32, 41], ["XL", 40, 34, 43], ["XXL", 42, 36, 45]];

export const PARTS = ["bust", "waist", "hip"] as const;
export type Fit = Record<(typeof PARTS)[number], number>;

/** The smallest size that fits all three, and which one decides it. Null when that is larger than the largest size. */
export function sizeFor(fit: Fit): { size: string | null; by: keyof Fit } {
  const rows = PARTS.map((part, i) => { const row = CHART.findIndex((r) => (r[i + 1] as number) >= fit[part]); return { part, row: row < 0 ? CHART.length : row }; });
  const most = rows.reduce((a, b) => (b.row > a.row ? b : a));
  return { size: CHART[most.row]?.[0] ?? null, by: most.part };
}
