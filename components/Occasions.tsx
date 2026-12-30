"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductPhoto } from "@/lib/types";
import { Photo } from "./bits";

type Row = { name: string; href: string; summary: string; look: string; photo?: ProductPhoto };

/** A list that shows one outfit for each occasion. On desktop the large photo follows the pointer or the keyboard. */
export function Occasions({ rows }: { rows: Row[] }) {
  const [on, setOn] = useState(rows[0]);
  const [moved, setMoved] = useState(false);
  const show = (r: Row) => { if (r.name !== on.name) { setOn(r); setMoved(true); } };
  return (
    <>
      <ul className="occ-list">
        {rows.map((r) => (
          <li key={r.name}>
            <Link href={r.href} data-occ={r.name} className={r.name === on.name ? "is-on" : undefined} onPointerEnter={() => show(r)} onFocus={() => show(r)}>
              <Photo alt={r.look} photo={r.photo} sizes="72px" className="occ-thumb" />
              <b>{r.name}</b><span>{r.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      <figure className="occ-photo" aria-hidden="true">
        <Photo key={on.name} alt={on.look} photo={on.photo} sizes="33vw" className={moved ? "is-new" : ""} />
        <figcaption>{on.look}</figcaption>
      </figure>
    </>
  );
}
