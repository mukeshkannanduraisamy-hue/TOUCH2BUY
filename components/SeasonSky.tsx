"use client";

import { useRef } from "react";
import { store } from "@/lib/config";
import { useDrift } from "@/lib/motion";

/* Paper kites, the way they fly on Sankranti: two papers, a spine, a bent bow and a small tail. The colours are those of the cloth on the rail. */
const KITES: [paper: string, half: string, left: number, top: number, size: number, turn: number, far: number][] = [
  ["mustard", "maroon", 5, 14, 64, -14, 1], ["teal", "ivory", 18, 12, 36, 11, 0.5], ["rust", "mustard", 28, 17, 50, -6, 0.75],
];

/** Something small that belongs to the festival in `store.season`. It moves only with the scroll and the mouse. */
export function SeasonSky() {
  const box = useRef<HTMLDivElement>(null);
  useDrift(box, true);
  if (store.seasonSign !== "kites") return null;
  return (
    <div ref={box} className="sky only-desktop" aria-hidden="true">
      {KITES.map(([paper, half, left, top, size, turn, far]) => (
        <div key={paper} className="kite" style={{ left: `${left}%`, top: `${top}%`, width: size, "--turn": `${turn}deg`, "--near": far } as React.CSSProperties}>
          <svg viewBox="0 0 100 230">
            <path className="kite-line" d="M50 62C46 120 62 160 40 230" />
            <path fill={`var(--dot-${paper})`} d="M50 2L96 54L50 112L4 54Z" /><path fill={`var(--dot-${half})`} d="M50 2L96 54L50 112Z" />
            <path fill={`var(--dot-${paper})`} d="M50 34L68 54L50 77Z" /><path fill={`var(--dot-${half})`} d="M50 34L32 54L50 77Z" />
            <path fill={`var(--dot-${half})`} d="M50 108L62 128H38Z" /><path className="kite-stick" d="M50 2V112M4 54Q50 20 96 54" />
          </svg>
        </div>
      ))}
    </div>
  );
}
