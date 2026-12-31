"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Cloth } from "@/lib/cloth";
import { Photo } from "./bits";

/** Three cloths. On a wide screen the picture stays while the words pass, and changes with them. On a phone they are cards in a row. */
export function ClothStory({ cloths }: { cloths: Cloth[] }) {
  const box = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    /* The one crossing the middle of the screen */
    const eye = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) setAt([...box.current!.children].indexOf(e.target)); }), { rootMargin: "-50% 0px -50% 0px" });
    [...box.current!.children].forEach((c) => eye.observe(c));
    return () => eye.disconnect();
  }, []);
  return (
    <section className="cloth" id="cloth" aria-labelledby="cloth-title">
      <div className="wrap cloth-in">
        <h2 id="cloth-title">Choose by cloth</h2>
        <div className="cloth-frame only-desktop" aria-hidden="true">
          {cloths.map((c, i) => <Photo key={c.fabric} alt="" photo={c.photo} sizes="(min-width: 1024px) 46vw, 1px" className={i <= at ? "is-shown" : ""} />)}
          <p>{cloths[at]?.piece}</p>
        </div>
        <ul ref={box} className="cloth-list">
          {cloths.map((c) => (
            <li key={c.fabric}>
              <div className="only-mobile"><Photo alt="" photo={c.photo} sizes="min(78vw, 340px)" /></div>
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
