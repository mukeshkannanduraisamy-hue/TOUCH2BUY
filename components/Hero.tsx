"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { WALL, type HeroData } from "@/lib/hero";
import { useDrift } from "@/lib/motion";
import { Dot } from "./bits";
import { Magnet } from "./Magnet";

/** The first screen: a wall, the headline, the saree in front of it, and the words. Each layer moves a little differently with the mouse and the scroll.
    Choosing a colour pours it over the saree. */
export function Hero({ words, line, name, price, looks }: HeroData) {
  const box = useRef<HTMLElement>(null);
  const [{ now, before }, setLook] = useState({ now: 0, before: 0 });
  /* The other colours are fetched when the page has settled, so the first one does not have to share the connection. */
  const [all, setAll] = useState(false);
  useDrift(box);
  useEffect(() => { const id = setTimeout(() => setAll(true), 2500); return () => clearTimeout(id); }, []);
  const look = looks[now];
  const pick = (i: number) => { if (i !== now) { setAll(true); setLook({ now: i, before: now }); } };

  return (
    <section ref={box} className="hero" id="hero" aria-labelledby="hero-title">
      <div className="hero-wall"><div><Image src={WALL.src} alt="" fill sizes="100vw" preload /></div></div>
      <h1 className="hero-title" id="hero-title">{words.map((w, i) => <span key={w} className="hero-word"><span style={{ "--i": i } as React.CSSProperties}>{w}</span>{" "}</span>)}</h1>
      <div className="hero-figure"><div className="hero-stand">
        <i className="hero-floor" />
        {looks.map((l, i) => (i === now || i === before || all) && (
          <div key={l.colour} className={`hero-look${i === now ? " is-now" : i === before ? " is-before" : ""}`} data-look={l.colour} aria-hidden={i !== now}>
            <Image src={l.photo.src} alt={l.photo.alt} fill sizes="(min-width: 1024px) 28vw, 56vw" preload={i === 0} loading={i === 0 ? undefined : "eager"} />
          </div>
        ))}
      </div></div>
      <div className="wrap hero-words">
        <div className="hero-say">
          <p className="hero-line">{line}</p>
          <div className="hero-go"><Magnet><Link className="btn btn-light" href="/shop?category=sarees">Shop sarees</Link></Magnet><Link className="btn btn-clear" href="/shop?fabric=silk">Explore silk</Link></div>
        </div>
        <div className="hero-piece">
          {looks.length > 1 && <fieldset className="hero-colours"><legend className="sr">Colour of the saree</legend>
            {looks.map((l, i) => (
              <label key={l.colour} title={l.colour} data-hero-colour={l.colour} onPointerEnter={() => setAll(true)}>
                <input type="radio" name="hero-colour" value={l.colour} checked={i === now} onChange={() => pick(i)} /><Dot colour={l.colour} /><span className="sr">{l.colour}</span>
              </label>
            ))}
          </fieldset>}
          <Link className="hero-link" href={look.href}><span>{name}</span><span><b>{price}</b> in {look.colour.toLowerCase()}</span></Link>
        </div>
      </div>
    </section>
  );
}
