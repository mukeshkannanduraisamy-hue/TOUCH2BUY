"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { RAIL_PHOTO, type Hanging } from "@/lib/rail";

/** Sarees on a rail. Pointing at one, or tabbing to it, shows what it is and its price. A click opens it.
    On a touch screen the first tap shows the price and the second opens it. */
export function SareeRail({ sarees }: { sarees: Hanging[] }) {
  const [picked, setPicked] = useState("");
  const [touch, setTouch] = useState(false);
  return (
    <div className="saree-rail">
      <div className="saree-scroll"><div className="saree-photo">
        <Image src={RAIL_PHOTO.src} alt="" fill sizes="(min-width: 1024px) 100vw, 880px" preload />
        <ul aria-label="Sarees on the rail">
          {sarees.map((s) => (
            <li key={s.key} style={{ "--from": `${s.from}%`, "--wide": `${s.to - s.from}%`, "--dot": `${s.dot}%` } as React.CSSProperties}>
              <Link href={s.href} className={picked === s.key ? "is-picked" : undefined} data-saree={s.key} aria-label={s.label}
                onPointerDown={(e) => setTouch(e.pointerType === "touch")}
                onClick={(e) => { if (touch && picked !== s.key) { e.preventDefault(); setPicked(s.key); } }}>
                <i /><span className="swing">{s.tag}<b>{s.price}</b></span>
              </Link>
            </li>
          ))}
        </ul>
      </div></div>
    </div>
  );
}
