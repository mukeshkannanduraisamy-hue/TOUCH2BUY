import type { CSSProperties } from "react";
import "../loader/loader.css";
import { BALL, LETTERS, MARK, PLACE, SCRIPT, SHOULDER, SHOULDER_PEN, TWO, TWO_PEN, VIEW } from "./drawing";

type Props = {
  theme?: "light" | "dark";
  /** Show it every time a page is opened, not only the first time in a visit. */
  everyVisit?: boolean;
  /** Leave as soon as the page has loaded, even when the logo is not complete yet. */
  leaveEarly?: boolean;
  /** The most it may take, in milliseconds. */
  longest?: number;
  /** Never show it on this address and those under it, such as "/admin". */
  notUnder?: string;
  /** The logo in the page, as a selector. The finished logo is carried onto it, instead of only fading. */
  landOn?: string;
};

const vars = (v: Record<string, number>) => v as CSSProperties;

/** The loading screen for the first page of a visit. Put it first in <body>, in app/layout.tsx.
    It is plain HTML with a few lines of script, so it shows before React has loaded, and the page loads and can be read under it.
    Moving between pages does not show it. */
export function BrandLoader({ theme = "light", everyVisit = false, leaveEarly = false, longest = 4000, notUnder, landOn }: Props) {
  return (
    <>
      {/* Hidden until the script below shows it. A page that React has to build in the browser does not run that script, and does without. */}
      <div id="t2b-loader" className="t2b-loader is-off" data-theme={theme} data-every-visit={everyVisit || undefined} data-leave-early={leaveEarly || undefined} data-longest={longest} data-not-under={notUnder} data-land={landOn} aria-hidden="true" suppressHydrationWarning>
        <svg className="t2b-loader__logo" viewBox={VIEW}>
          <defs>
            <mask id="t2b-m1" maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="110"><path className="t2b-draw" pathLength="1" d={TWO_PEN} /></mask>
            <mask id="t2b-m2" maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="110"><path className="t2b-draw t2b-draw--short" pathLength="1" d={SHOULDER_PEN} /></mask>
            <clipPath id="t2b-all">{LETTERS.map((l, i) => <use key={i} href={`#t2b-${i}`} />)}<path d={MARK} /></clipPath>
          </defs>
          <g className="t2b-letters">{LETTERS.map((l, i) => <path key={i} id={`t2b-${i}`} d={l.d} style={vars({ "--n": l.n, "--from": l.from })} />)}</g>
          <g className="t2b-mark"><g transform={PLACE}><g className="t2b-hang">
            <circle className="t2b-ring" {...BALL} />
            <circle className="t2b-ball" {...BALL} />
            <g mask="url(#t2b-m1)"><path d={TWO} /></g>
            <g mask="url(#t2b-m2)"><path d={SHOULDER} /></g>
          </g></g></g>
          <g clipPath="url(#t2b-all)"><g className="t2b-sweep"><path opacity="0.25" d="M0 -60H110L60 120H-50Z" /><path opacity="0.4" d="M40 -60H80L30 120H-10Z" /></g></g>
        </svg>
        <p className="t2b-stitches">{Array.from({ length: 9 }, (_, i) => <i key={i} style={vars({ "--n": i })} />)}</p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
