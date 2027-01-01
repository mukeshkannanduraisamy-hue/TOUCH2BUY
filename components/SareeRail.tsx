"use client";

import Link from "next/link";
import { useState } from "react";
import type { Hanging } from "@/lib/rail";
import { Photo } from "./bits";

/** Sarees side by side, each a narrow strip of its photo. The one that is pointed at, or reached with the keyboard, opens and shows its name and price. A click goes to it.
    On a touch screen the first tap opens a strip and the second goes to the saree. */
export function SareeRail({ sarees }: { sarees: Hanging[] }) {
  const [picked, setPicked] = useState(sarees[0].key);
  const [touch, setTouch] = useState(false);
  return (
    <ul className="strips" aria-label="Sarees">
      {sarees.map((s) => (
        <li key={s.key} className={picked === s.key ? "is-open" : undefined} onPointerEnter={(e) => { if (e.pointerType === "mouse") setPicked(s.key); }}>
          <Link href={s.href} data-saree={s.key} aria-label={s.label} onFocus={() => { if (!touch) setPicked(s.key); }} onPointerDown={(e) => setTouch(e.pointerType === "touch")}
            onClick={(e) => { if (touch && picked !== s.key) { e.preventDefault(); setPicked(s.key); } }}>
            <Photo alt="" photo={s.photo} sizes="(min-width: 1024px) 460px, 260px" />
            <span className="strip-name">{s.name}<b>{s.price}</b></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
