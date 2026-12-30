"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

/** New arrivals: heading column with arrows, and a row that swipes. */
export function Rail({ label, head, children }: { label: string; head: React.ReactNode; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [end, setEnd] = useState({ start: true, last: false });
  useEffect(() => {
    const el = row.current!;
    const check = () => setEnd({ start: el.scrollLeft < 8, last: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    const size = new ResizeObserver(check);
    size.observe(el);
    el.addEventListener("scroll", check, { passive: true });
    return () => { size.disconnect(); el.removeEventListener("scroll", check); };
  }, []);
  const move = (by: number) => {
    const el = row.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: by * ((el.firstElementChild as HTMLElement).offsetWidth + 24) * 2, behavior: calm ? "auto" : "smooth" });
  };
  return (
    <>
      <div className="arrivals-head">
        {head}
        <div className="arrows only-desktop">
          <button className="tap" type="button" data-move="-1" aria-label="Previous products" disabled={end.start} onClick={() => move(-1)}><Icon name="chevron-left" /></button>
          <button className="tap" type="button" data-move="1" aria-label="Next products" disabled={end.last} onClick={() => move(1)}><Icon name="chevron-right" /></button>
        </div>
      </div>
      <div ref={row} className="rail" tabIndex={0} role="region" aria-label={`${label}, scroll sideways`}>{children}</div>
    </>
  );
}
