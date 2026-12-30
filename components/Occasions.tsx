"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "./bits";

type Row = { name: string; href: string; summary: string; look: string };

export function Occasions({ rows }: { rows: Row[] }) {
  const [on, setOn] = useState(rows[0]);
  return (
    <>
      <ul className="occ-list">
        {rows.map((r) => (
          <li key={r.name}>
            <Link href={r.href} data-occ={r.name} className={r.name === on.name ? "is-on" : undefined} onPointerEnter={() => setOn(r)} onFocus={() => setOn(r)}>
              <Photo alt={`${r.look}, styled for ${r.name.toLowerCase()} wear`} className="occ-thumb" />
              <b>{r.name}</b><span>{r.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="occ-photo" aria-hidden="true"><Photo label={`Photo: ${on.look}`} alt={on.look} /></div>
    </>
  );
}
