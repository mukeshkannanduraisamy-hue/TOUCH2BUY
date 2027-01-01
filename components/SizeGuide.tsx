"use client";

import { useState } from "react";
import { fitStore, useDeviceStore } from "@/lib/device-store";
import { CHART, GUIDES, PARTS, sizeFor } from "@/lib/sizes";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

const START = { bust: 36, waist: 30, hip: 39 };
const RANGE = { bust: [28, 46], waist: [22, 40], hip: [30, 50] } as const;

/** Size guide for the given departments, with a size finder for women’s sizes. Three sliders work out the size, and it is remembered on this device. */
export function SizeGuideButton({ departments, icon, className = "link", children = "Size guide" }: { departments: string[]; icon?: boolean; className?: string; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const guides = departments.filter((d) => d in GUIDES);
  if (!guides.length) return null;
  return (
    <>
      <button className={className} type="button" data-guide onClick={() => setOpen(true)}>{icon && <Icon name="ruler" />}{children}</button>
      {open && <Guide guides={guides} onClose={() => setOpen(false)} />}
    </>
  );
}

function Guide({ guides, onClose }: { guides: string[]; onClose: () => void }) {
  const [who, setWho] = useState(guides[0]);
  const guide = GUIDES[who], women = who === "Women";
  const [cm, setCm] = useState(false);
  const saved = useDeviceStore(fitStore);
  const fit = saved ?? START;
  const answer = women && saved ? sizeFor(saved) : null;
  const show = (inches: number) => (cm ? `${Math.round(inches * 2.54)} cm` : `${inches} in`);
  return (
    <Sheet title="Size guide" titleId="guide-title" onClose={onClose}>
      {guides.length > 1 && <div className="units" role="group" aria-label="Who it is for">{guides.map((g) => <button key={g} type="button" className="size" data-who={g} aria-pressed={g === who} onClick={() => setWho(g)}>{g}</button>)}</div>}
      <div className="units" role="group" aria-label="Units">
        <button type="button" className="size" data-unit="in" aria-pressed={!cm} onClick={() => setCm(false)}>Inches</button>
        <button type="button" className="size" data-unit="cm" aria-pressed={cm} onClick={() => setCm(true)}>Centimetres</button>
      </div>
      {women && <fieldset className="finder"><legend>Find your size</legend>
        {PARTS.map((part) => (
          <label key={part}><span>{part[0].toUpperCase() + part.slice(1)}</span>
            <input type="range" min={RANGE[part][0]} max={RANGE[part][1]} step={0.5} value={fit[part]} data-fit={part} aria-valuetext={show(fit[part])} onChange={(e) => fitStore.set({ ...fit, [part]: Number(e.target.value) })} />
            <output>{show(fit[part])}</output></label>
        ))}
        <p role="status" className="finder-answer">
          {!answer ? "Move the sliders to your body measurements."
            : answer.size ? <><b>Take {answer.size}.</b> {answer.by === "bust" ? "Your bust" : answer.by === "waist" ? "Your waist" : "Your hip"} decides it. We mark this size on all women’s clothing.</>
            : <><b>Larger than our largest size.</b> We make up to {CHART[CHART.length - 1][0]} for now.</>}
          {saved && <> <button type="button" className="link" onClick={() => fitStore.set(null)}>Forget my measurements</button></>}
        </p>
      </fieldset>}
      <table>
        <caption className="sr">{who}: body measurements in {cm ? "centimetres" : "inches"}</caption>
        <thead><tr><th scope="col">Size</th>{guide.parts.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead>
        <tbody>{guide.rows.map(([size, ...m]) => <tr key={size} className={answer?.size === size ? "is-mine" : undefined}><th scope="row">{size}{answer?.size === size && <span className="note"> yours</span>}</th>{m.map((n, i) => <td key={i}>{!cm || guide.plain?.includes(i) ? n : who === "Footwear" ? (n * 2.54).toFixed(1) : Math.round(n * 2.54)}</td>)}</tr>)}</tbody>
      </table>
      <p className="note">Sample measurements, of the body and not of the product. {guide.note} Between sizes, take the larger one.</p>
    </Sheet>
  );
}
