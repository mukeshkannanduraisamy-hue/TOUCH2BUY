"use client";

import Link from "next/link";
import { useState } from "react";
import type { Scene } from "@/lib/scenes";
import { Photo } from "./bits";

type Row = { name: string; href: string; summary: string; photo?: Scene };

/** A list with one photo for each occasion. On desktop the large photo follows the pointer or the keyboard. */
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
              <Photo alt="" photo={r.photo} sizes="72px" className="occ-thumb" />
              <b>{r.name}</b><span>{r.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="occ-photo" aria-hidden="true">
        <Photo key={on.name} alt="" photo={on.photo} sizes="(min-width: 1024px) 34vw, 1px" className={moved ? "is-new" : ""} />
      </div>
    </>
  );
}
