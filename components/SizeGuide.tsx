"use client";

import { useState } from "react";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

const CHART: [string, number, number, number][] = [
  ["XS", 32, 26, 35],
  ["S", 34, 28, 37],
  ["M", 36, 30, 39],
  ["L", 38, 32, 41],
  ["XL", 40, 34, 43],
  ["XXL", 42, 36, 45],
];

export function SizeGuideButton({ icon, className = "link" }: { icon?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const [cm, setCm] = useState(false);
  return (
    <>
      <button className={className} style={{ display: "inline-flex", alignItems: "center", gap: 5 }} type="button" data-guide onClick={() => setOpen(true)}>
        {icon && <Icon name="ruler" />}Size guide
      </button>
      {open && (
        <Sheet title="Size guide (DEMO reference)" titleId="guide-title" onClose={() => setOpen(false)}>
          <p className="note" style={{ marginBottom: 14 }}>Body measurements, not garment measurements. If between sizes, choose the larger size.</p>
          <div className="sizes" role="group" aria-label="Units" style={{ marginBottom: 14 }}>
            <button type="button" data-unit="in" aria-pressed={!cm} onClick={() => setCm(false)}>Inches</button>
            <button type="button" data-unit="cm" aria-pressed={cm} onClick={() => setCm(true)}>Centimetres</button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <caption className="sr">Body measurements in {cm ? "centimetres" : "inches"}</caption>
              <thead><tr><th scope="col">Size</th><th scope="col">Bust / Chest</th><th scope="col">Waist</th><th scope="col">Hip</th></tr></thead>
              <tbody>
                {CHART.map(([size, ...m]) => (
                  <tr key={size}>
                    <th scope="row">{size}</th>
                    {m.map((n, i) => <td key={i}>{cm ? Math.round(n * 2.54) : n}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="note" style={{ marginTop: 12 }}>Demo reference chart. Measure around the fullest part of chest/bust, narrowest waist, and widest hip.</p>
        </Sheet>
      )}
    </>
  );
}
