"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Cloth } from "@/lib/cloth";
import { Photo } from "./bits";
import { MoveButton, MovingCloth } from "./MovingCloth";

/** Three cloths, each in a photo of the cloth itself. On a wide screen the photo stays while the words pass, and changes with them. On a phone they are cards in a row.
    Someone who wants to see how they move can ask for it: then a drawing of that cloth, which answers to the touch, takes the place of the photo. */
export function ClothStory({ cloths }: { cloths: Cloth[] }) {
  const box = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [asked, setAsked] = useState(false), [failed, setFailed] = useState(false);
  const fail = () => { setAsked(false); setFailed(true); };
  useEffect(() => {
    /* The one crossing the middle of the screen */
    const eye = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting && box.current) { const i = [...box.current.children].indexOf(e.target); if (i >= 0) setAt(i); } }), { rootMargin: "-50% 0px -50% 0px" });
    [...box.current!.children].forEach((c) => eye.observe(c));
    return () => eye.disconnect();
  }, []);
  return (
    <section className="cloth" id="cloth" aria-labelledby="cloth-title">
      <div className="wrap cloth-in">
        <div className="cloth-head"><h2 id="cloth-title">Choose by cloth</h2>
          <MoveButton asked={asked} failed={failed} onClick={() => setAsked(!asked)}>See how each one moves</MoveButton>
          {asked && <p role="status">This is a drawing of the cloth, made on your device. Touch it to move it.</p>}
        </div>
        <div className="cloth-frame only-desktop" aria-hidden="true">
          <MovingCloth kind={cloths[at].fabric} asked={asked} onFail={fail} className="cloth-stage">
            {cloths.map((c, i) => <Photo key={c.fabric} alt="" photo={c.photo} sizes="(min-width: 1024px) 46vw, 1px" className={i <= at ? "is-shown" : ""} />)}
          </MovingCloth>
        </div>
        <ul ref={box} className="cloth-list">
          {cloths.map((c) => (
            <li key={c.fabric}>
              <MovingCloth kind={c.fabric} asked={asked} onFail={fail} className="cloth-stage only-mobile"><Photo alt={c.photo.alt} photo={c.photo} sizes="min(78vw, 340px)" /></MovingCloth>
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
