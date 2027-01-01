/* Marigold petals, as they are thrown at a festival. Each turns in space as it falls. They move by themselves, so they stop when the first screen is out of sight,
   and someone who asked for less motion does not see them. Where each one falls is fixed, so the page is the same every time. */
const PETALS: [left: number, size: number, seconds: number, start: number, near: number][] = [
  [2, 22, 18, 0.1, 0.2], [37, 30, 14, 0.35, 0.5], [46, 18, 19, 0.85, 0.15], [48, 44, 11, 0.05, 1], [68, 22, 16, 0.5, 0.3], [79, 20, 20, 0.28, 0.2], [87, 38, 12, 0.74, 0.8], [95, 24, 17, 0.6, 0.3],
];
/** Most of them fall behind the saree, and the `near` ones in front of it, where her face is not. */
export const Petals = ({ near: front = false }: { near?: boolean }) => (
  <div className={front ? "petals petals-near" : "petals"} aria-hidden="true">
    {PETALS.filter((p) => p[4] > 0.5 === front).map(([left, size, seconds, start, near]) => (
      <i key={left} className="petal" style={{ left: `${left}%`, width: size, "--t": `${seconds}s`, "--at": `${-seconds * start}s`, "--near": near } as React.CSSProperties}>
        <svg viewBox="0 0 40 48"><path d="M20 47C6 38 -2 20 5 7C10 -1 17 3 20 7C23 3 30 -1 35 7C42 20 34 38 20 47Z" /><path className="petal-fold" d="M20 47C17 32 17 18 20 7C23 3 30 -1 35 7C42 20 34 38 20 47Z" /></svg>
      </i>
    ))}
  </div>
);
