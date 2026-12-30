"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Hanging } from "@/lib/rail";

/** Sarees on a rail. Pointing at one, or tabbing to it, lets it down and shows its price. A click opens it.
    On a touch screen the first tap lets it down and the second opens it. */
export function SareeRail({ sarees }: { sarees: Hanging[] }) {
  const [down, setDown] = useState("");
  const [touch, setTouch] = useState(false);
  return (
    <div className="saree-rail">
      <ul aria-label="Sarees on the rail">
        {sarees.map((s) => {
          const picture = <Image src={s.src} alt="" width={192} height={660} loading="eager" />;
          const long = { "--long": s.long, "--long-phone": s.longPhone } as React.CSSProperties;
          return (
            <li key={s.key} style={long}>
              {s.product ? (
                <Link href={s.product.href} className={down === s.key ? "is-down" : undefined} data-saree={s.key} aria-label={s.product.label}
                  onPointerDown={(e) => setTouch(e.pointerType === "touch")}
                  onClick={(e) => { if (touch && down !== s.key) { e.preventDefault(); setDown(s.key); } }}>
                  {picture}
                  <span className="swing">{s.tag}<b>{s.product.price}</b></span>
                </Link>
              ) : picture}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
