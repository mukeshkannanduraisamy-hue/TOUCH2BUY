"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

/** Horizontal scroll-snap product rail with keyboard-accessible prev/next buttons. */
export function Rail({ label, head, children }: { label: string; head: React.ReactNode; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [end, setEnd] = useState({ start: true, last: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const check = () => setEnd({ start: el.scrollLeft < 8, last: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    check();
    const size = new ResizeObserver(check);
    size.observe(el);
    el.addEventListener("scroll", check, { passive: true });
    return () => {
      size.disconnect();
      el.removeEventListener("scroll", check);
    };
  }, []);

  const move = (by: number) => {
    const el = row.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: by * (first.offsetWidth + 24) * 2, behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div className="wrap rail-wrap">
      <div className="rail-head">
        {head}
        <div className="rail-btns">
          <button type="button" data-move="-1" aria-label={`Previous ${label}`} disabled={end.start} onClick={() => move(-1)}>
            <Icon name="chevron-left" />
          </button>
          <button type="button" data-move="1" aria-label={`Next ${label}`} disabled={end.last} onClick={() => move(1)}>
            <Icon name="chevron-right" />
          </button>
        </div>
      </div>
      <div ref={row} className="rail" tabIndex={0} role="region" aria-label={`${label}, scroll sideways`}>
        {children}
      </div>
    </div>
  );
}
