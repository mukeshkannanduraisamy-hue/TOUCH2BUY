/* Body measurements in inches. Sample measurements. The size finder uses the first chart: bust, waist, hip. */
export const CHART: [size: string, bust: number, waist: number, hip: number][] = [["XS", 32, 26, 35], ["S", 34, 28, 37], ["M", 36, 30, 39], ["L", 38, 32, 41], ["XL", 40, 34, 43], ["XXL", 42, 36, 45]];
/** The size guide of each department that has sizes. */
export const GUIDES: Record<string, { parts: [string, string, string]; rows: [size: string, a: number, b: number, c: number][]; /** Columns that are not a length, so they are the same in centimetres. */ plain?: number[]; note: string }> = {
  Women: { parts: ["Bust", "Waist", "Hip"], rows: CHART, note: "Bust: around the fullest part. Waist: at the narrowest point. Hip: around the widest part." },
  Men: { parts: ["Chest", "Waist", "Hip"], rows: [["XS", 36, 30, 36], ["S", 38, 32, 38], ["M", 40, 34, 40], ["L", 42, 36, 42], ["XL", 44, 38, 44], ["XXL", 46, 40, 46]], note: "Chest: under the arms, around the fullest part. Waist: where trousers sit. Hip: around the widest part." },
  Kids: { parts: ["Height", "Chest", "Waist"], rows: [["2-3 years", 38, 21, 20], ["4-5 years", 43, 23, 21], ["6-7 years", 48, 25, 22.5], ["8-9 years", 52, 27, 24], ["10-11 years", 56, 29, 25.5]], note: "Go by height first, not by age. Height: without shoes, against a wall." },
  Footwear: { parts: ["Foot length", "EU size, women", "EU size, men"], rows: [["UK 3", 8.7, 36, 36], ["UK 4", 9, 37, 37], ["UK 5", 9.3, 38, 38.5], ["UK 6", 9.7, 39, 40], ["UK 7", 10, 40, 41], ["UK 8", 10.3, 41, 42], ["UK 9", 10.7, 42, 43], ["UK 10", 11, 43, 44.5], ["UK 11", 11.3, 44, 46]], plain: [1, 2], note: "Foot length: stand on paper in the evening and measure from the heel to the longest toe." },
};

export const PARTS = ["bust", "waist", "hip"] as const;
export type Fit = Record<(typeof PARTS)[number], number>;

/** The smallest size that fits all three, and which one decides it. Null when that is larger than the largest size. */
export function sizeFor(fit: Fit): { size: string | null; by: keyof Fit } {
  const rows = PARTS.map((part, i) => { const row = CHART.findIndex((r) => (r[i + 1] as number) >= fit[part]); return { part, row: row < 0 ? CHART.length : row }; });
  const most = rows.reduce((a, b) => (b.row > a.row ? b : a));
  return { size: CHART[most.row]?.[0] ?? null, by: most.part };
}
