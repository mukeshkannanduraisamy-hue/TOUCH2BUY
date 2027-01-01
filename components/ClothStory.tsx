"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Cloth } from "@/lib/cloth";
import { Photo } from "./bits";
import { MovingCloth } from "./MovingCloth";

/** Three cloths, each moving the way it does. On a wide screen the cloth stays while the words pass, and changes with them. On a phone they are cards in a row.
    Where it cannot move, the picture of a piece takes its place. */
export function ClothStory({ cloths }: { cloths: Cloth[] }) {
  const box = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    /* The one crossing the middle of the screen */
    const eye = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting && box.current) { const i = [...box.current.children].indexOf(e.target); if (i >= 0) setAt(i); } }), { rootMargin: "-50% 0px -50% 0px" });
    [...box.current!.children].forEach((c) => eye.observe(c));
    return () => eye.disconnect();
  }, []);
  return (
    <section className="cloth" id="cloth" aria-labelledby="cloth-title">
      <div className="wrap cloth-in">
        <div className="cloth-head"><h2 id="cloth-title">Choose by cloth</h2><p>Touch the cloth to see how it moves. It is a drawing, and the small picture is a piece made of it.</p></div>
        <div className="cloth-frame only-desktop" aria-hidden="true">
          <MovingCloth kind={cloths[at].fabric} className="cloth-stage">
            {cloths.map((c, i) => <Photo key={c.fabric} alt="" photo={c.photo} sizes="(min-width: 1024px) 46vw, 1px" className={i <= at ? "is-shown" : ""} />)}
          </MovingCloth>
          <p>{cloths[at].piece}</p>
        </div>
        <ul ref={box} className="cloth-list">
          {cloths.map((c) => (
            <li key={c.fabric}>
              <MovingCloth kind={c.fabric} className="cloth-stage only-mobile"><Photo alt="" photo={c.photo} sizes="min(78vw, 340px)" /></MovingCloth>
              <h3>{c.fabric}</h3>
              <p>{c.says}</p>
              <Link className="btn btn-light" href={c.href}>{c.count} in {c.fabric.toLowerCase()}, from {c.from}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
