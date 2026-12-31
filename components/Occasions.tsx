"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductPhoto } from "@/lib/types";
import { Photo } from "./bits";

type Row = { name: string; href: string; summary: string; look: string; photo?: ProductPhoto };

/** Interactive occasion directory with synchronized editorial preview card. */
export function Occasions({ rows }: { rows: Row[] }) {
  const [on, setOn] = useState<Row | undefined>(rows[0]);
  if (!rows.length || !on) return null;

  return (
    <div className="occ-grid">
      <ul className="occ-list">
        {rows.map((r) => (
          <li key={r.name}>
            <Link
              href={r.href}
              data-occ={r.name}
              className="occ-row"
              aria-selected={r.name === on.name}
              onPointerEnter={() => setOn(r)}
              onFocus={() => setOn(r)}
            >
              <h3>{r.name}</h3>
              <span>{r.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="occ-stage" aria-hidden="true">
        <Photo key={on.name} alt={on.look} photo={on.photo} sizes="(min-width: 1024px) 420px, 100vw" />
        <div className="occ-cap">
          <div>
            <b>{on.name}</b>
            <p className="note">{on.look}</p>
          </div>
          <span className="link">Explore</span>
        </div>
      </div>
    </div>
  );
}
