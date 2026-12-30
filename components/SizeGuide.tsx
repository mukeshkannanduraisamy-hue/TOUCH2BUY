"use client";

import { useState } from "react";
import { fitStore, useDeviceStore } from "@/lib/device-store";
import { CHART, PARTS, sizeFor } from "@/lib/sizes";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

const START = { bust: 36, waist: 30, hip: 39 };
const RANGE = { bust: [28, 46], waist: [22, 40], hip: [30, 50] } as const;

/** Size guide with a size finder. Three sliders work out the size, and it is remembered on this device. */
export function SizeGuideButton({ icon, className = "link", children = "Size guide" }: { icon?: boolean; className?: string; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={className} type="button" data-guide onClick={() => setOpen(true)}>{icon && <Icon name="ruler" />}{children}</button>
      {open && <Guide onClose={() => setOpen(false)} />}
    </>
  );
}

function Guide({ onClose }: { onClose: () => void }) {
  const [cm, setCm] = useState(false);
  const saved = useDeviceStore(fitStore);
  const fit = saved ?? START;
  const answer = saved && sizeFor(saved);
  const show = (inches: number) => (cm ? `${Math.round(inches * 2.54)} cm` : `${inches} in`);
  return (
    <Sheet title="Size guide" titleId="guide-title" onClose={onClose}>
      <div className="units" role="group" aria-label="Units">
        <button type="button" className="size" data-unit="in" aria-pressed={!cm} onClick={() => setCm(false)}>Inches</button>
        <button type="button" className="size" data-unit="cm" aria-pressed={cm} onClick={() => setCm(true)}>Centimetres</button>
      </div>
      <fieldset className="finder"><legend>Find your size</legend>
        {PARTS.map((part) => (
          <label key={part}><span>{part[0].toUpperCase() + part.slice(1)}</span>
            <input type="range" min={RANGE[part][0]} max={RANGE[part][1]} step={0.5} value={fit[part]} data-fit={part} aria-valuetext={show(fit[part])} onChange={(e) => fitStore.set({ ...fit, [part]: Number(e.target.value) })} />
            <output>{show(fit[part])}</output></label>
        ))}
        <p role="status" className="finder-answer">
          {!answer ? "Move the sliders to your body measurements."
            : answer.size ? <><b>Take {answer.size}.</b> {answer.by === "bust" ? "Your bust" : answer.by === "waist" ? "Your waist" : "Your hip"} decides it. We mark this size on every product.</>
            : <><b>Larger than our largest size.</b> We make up to {CHART[CHART.length - 1][0]} for now.</>}
          {saved && <> <button type="button" className="link" onClick={() => fitStore.set(null)}>Forget my measurements</button></>}
        </p>
      </fieldset>
      <table>
        <caption className="sr">Body measurements in {cm ? "centimetres" : "inches"}</caption>
        <thead><tr><th scope="col">Size</th><th scope="col">Bust</th><th scope="col">Waist</th><th scope="col">Hip</th></tr></thead>
        <tbody>{CHART.map(([size, ...m]) => <tr key={size} className={answer?.size === size ? "is-mine" : undefined}><th scope="row">{size}{answer?.size === size && <span className="note"> yours</span>}</th>{m.map((n, i) => <td key={i}>{cm ? Math.round(n * 2.54) : n}</td>)}</tr>)}</tbody>
      </table>
      <p className="note">Sample measurements, of the body and not the garment. Bust: around the fullest part. Waist: at the narrowest point. Hip: around the widest part. Between sizes, take the larger one.</p>
    </Sheet>
  );
}
