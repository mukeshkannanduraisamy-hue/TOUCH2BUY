import { LETTERS, MARK, TWO_AT, WIDE } from "@/brand/drawing";
import { store } from "@/lib/config";

/** The outlines of the logo, once for the whole page. Every logo on it points here. */
export const LogoShapes = () => (
  <svg className="sr" width="0" height="0" aria-hidden="true"><defs>
    <g id="t2b-name">{LETTERS.map((l) => <path key={TWO_AT + l.d.slice(0, 12)} d={l.d} />)}</g>
    <path id="t2b-two" d={MARK} />
  </defs></svg>
);

/** The shop's logo, in the colour of the text around it. The 2 is rani pink, or what `--two` says. It is a drawing: if the name in lib/config.ts changes, it needs a new one. */
export const Brand = () => (
  <svg viewBox={`4 -6 ${WIDE - 4} 112`} role="img" aria-label={store.name}><use href="#t2b-name" className="logo-name" /><use href="#t2b-two" className="logo-two" transform={`translate(${TWO_AT})`} /></svg>
);

/** The symbol alone. */
export const Mark = ({ className }: { className?: string }) => <svg viewBox="0 0 100 100" className={className} aria-hidden="true"><use href="#t2b-two" fill="currentColor" /></svg>;
