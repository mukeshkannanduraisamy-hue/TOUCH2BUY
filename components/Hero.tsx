"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { stillOf, type HeroData } from "@/lib/hero";
import { useDrift } from "@/lib/motion";
import { useStage } from "@/lib/stage";
import { Dot } from "./bits";
import { Icon } from "./Icon";
import { Magnet } from "./Magnet";
import { MovingCloth } from "./MovingCloth";
import { Petals } from "./Petals";

/** The first screen: satin that moves and can be touched, the headline on it, the saree in front of that, petals, and the words.
    Each layer moves a little differently with the mouse and the scroll. Choosing another colour of the saree changes the whole stage: the new satin spreads from where it was chosen. */
export function Hero({ words, line, name, price, looks }: HeroData) {
  const box = useRef<HTMLElement>(null);
  const [{ now, before, from }, setLook] = useState({ now: 0, before: 0, from: { x: 0.5, y: 0.3 } });
  /* The other colours are fetched when the page has settled, so the first one does not have to share the connection. */
  const [all, setAll] = useState(false);
  const [still, setStill] = useState(false);
  const look = looks[now];
  useDrift(box);
  useStage(box, look.stage);
  useEffect(() => { const id = setTimeout(() => setAll(true), 2500); return () => clearTimeout(id); }, []);
  const pick = (i: number, el: Element) => {
    if (i === now) return;
    const a = el.getBoundingClientRect(), b = box.current!.getBoundingClientRect();
    setAll(true);
    setLook({ now: i, before: now, from: { x: (a.left + a.width / 2 - b.left) / b.width, y: (a.top + a.height / 2 - b.top) / b.width } });
  };
  const layer = (i: number) => (i === now ? " is-now" : i === before ? " is-before" : "");

  return (
    <section ref={box} className={still ? "hero is-still" : "hero"} id="hero" aria-labelledby="hero-title" data-look={look.stage} style={{ "--fx": `${from.x * 100}cqw`, "--fy": `${from.y * 100}cqw` } as React.CSSProperties}>
      <MovingCloth kind={look.stage} from={from} around still={still} className="hero-cloth">
        {looks.map((l, i) => (i === now || i === before || all) && <Image key={l.stage} className={`hero-still${layer(i)}`} src={stillOf(l.stage)} alt="" fill sizes="100vw" preload={i === 0} loading={i === 0 ? undefined : "eager"} />)}
      </MovingCloth>
      <h1 className="hero-title" id="hero-title">{words.map((w, i) => <span key={w} className="hero-word"><span style={{ "--i": i } as React.CSSProperties}>{w}</span>{" "}</span>)}</h1>
      <Petals />
      <div className="hero-figure"><div className="hero-stand">
        {looks.map((l, i) => (i === now || i === before || all) && (
          <div key={l.colour} className={`hero-look${layer(i)}`} data-look={l.colour} aria-hidden={i !== now}>
            <Image src={l.photo.src} alt={l.photo.alt} fill sizes="(min-width: 1024px) 36vw, 74vw" preload={i === 0} loading={i === 0 ? undefined : "eager"} />
          </div>
        ))}
      </div></div>
      <Petals near />
      <div className="hero-words">
        <p className="hero-line">{line}</p>
        <div className="hero-go"><Magnet><Link className="btn btn-light" href="/shop">Shop now</Link></Magnet><Link className="btn btn-clear" href="/shop?category=sarees">Explore the sarees</Link></div>
        <div className="hero-piece">
          <div className="hero-row">{looks.length > 1 && <fieldset className="hero-colours"><legend className="sr">Colour of the saree</legend>
            {looks.map((l, i) => (
              <label key={l.colour} title={l.colour} data-hero-colour={l.colour} onPointerEnter={() => setAll(true)}>
                <input type="radio" name="hero-colour" value={l.colour} checked={i === now} onChange={(e) => pick(i, e.currentTarget)} /><Dot colour={l.colour} /><span className="sr">{l.colour}</span>
              </label>
            ))}
          </fieldset>}
          <button className="tap hero-stop" type="button" aria-label={still ? "Let the petals and the silk move" : "Stop the petals and the silk"} onClick={() => setStill(!still)}><Icon name={still ? "play" : "pause"} /></button></div>
          <Link className="hero-link" href={look.href}><span>{name}</span><span><b>{price}</b> in {look.colour.toLowerCase()}</span></Link>
        </div>
      </div>
    </section>
  );
}
