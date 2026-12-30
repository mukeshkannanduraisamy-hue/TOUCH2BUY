"use client";

import { useState } from "react";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

/* Inches: bust, waist, hip. Sample measurements. */
const CHART: [string, number, number, number][] = [["XS", 32, 26, 35], ["S", 34, 28, 37], ["M", 36, 30, 39], ["L", 38, 32, 41], ["XL", 40, 34, 43], ["XXL", 42, 36, 45]];

export function SizeGuideButton({ icon, className = "link" }: { icon?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const [cm, setCm] = useState(false);
  return (
    <>
      <button className={className} type="button" data-guide onClick={() => setOpen(true)}>{icon && <Icon name="ruler" />}Size guide</button>
      {open && (
        <Sheet title="Size guide" titleId="guide-title" onClose={() => setOpen(false)}>
          <p>Body measurements, not garment measurements. If you are between sizes, take the larger one.</p>
          <div className="units" role="group" aria-label="Units">
            <button type="button" className="size" data-unit="in" aria-pressed={!cm} onClick={() => setCm(false)}>Inches</button>
            <button type="button" className="size" data-unit="cm" aria-pressed={cm} onClick={() => setCm(true)}>Centimetres</button>
          </div>
          <table>
            <caption className="sr">Body measurements in {cm ? "centimetres" : "inches"}</caption>
            <thead><tr><th scope="col">Size</th><th scope="col">Bust</th><th scope="col">Waist</th><th scope="col">Hip</th></tr></thead>
            <tbody>{CHART.map(([size, ...m]) => <tr key={size}><th scope="row">{size}</th>{m.map((n, i) => <td key={i}>{cm ? Math.round(n * 2.54) : n}</td>)}</tr>)}</tbody>
          </table>
          <p className="note">Sample measurements. Bust: around the fullest part. Waist: at the narrowest point. Hip: around the widest part.</p>
        </Sheet>
      )}
    </>
  );
}
