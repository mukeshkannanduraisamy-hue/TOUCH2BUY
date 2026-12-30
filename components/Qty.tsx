import { Icon } from "./Icon";

/** Quantity with minus and plus. `label` says what it counts, for people who cannot see the page. */
export function Qty({ value, most, label, onChange }: { value: number; most: number; label: string; onChange: (n: number) => void }) {
  return (
    <span className="qty" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" data-less aria-label="One less" disabled={value <= 1} onClick={() => onChange(value - 1)}><Icon name="minus" /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" data-more-of aria-label="One more" disabled={value >= most} onClick={() => onChange(value + 1)}><Icon name="plus" /></button>
    </span>
  );
}
