"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAfterLoad } from "@/lib/after-load";
import { calm } from "@/lib/motion";
import type { Slide } from "@/lib/scenes";
import { useStage } from "@/lib/stage";
import { Icon } from "./Icon";
import { Magnet } from "./Magnet";

/** One photo in two crops: wide for a computer, tall for a phone. Only the one that fits is downloaded. */
function Shot({ slide, first }: { slide: Slide; first: boolean }) {
  const common = { alt: slide.alt, sizes: "100vw", quality: 75, ...(first ? { fetchPriority: "high" as const, loading: "eager" as const } : { loading: "eager" as const, fetchPriority: "low" as const }) };
  const wide = getImageProps({ ...common, src: slide.wide, width: 1920, height: 1080 }).props, tall = getImageProps({ ...common, src: slide.tall, width: 1080, height: 1600 }).props;
  const { alt, ...img } = tall;
  return <picture><source media="(min-width: 768px)" srcSet={wide.srcSet} sizes="100vw" width={1920} height={1080} /><img {...img} alt={alt} /></picture>;
}

/** The first screen: one large photo after another, each with its own words and its own list to go to.
    It moves on by itself, and waits while someone points at it, is in it with the keyboard, or cannot see it. The button stops it, and so does choosing a photo.
    The bar of the photo on show fills up: that movement is the clock, so what pauses one pauses the other. */
export function Hero({ slides }: { slides: Slide[] }) {
  const box = useRef<HTMLElement>(null), start = useRef(0);
  const [{ now, before }, setAt] = useState({ now: 0, before: 0 });
  const [stopped, setStopped] = useState(false);
  /* The other photos are fetched when the page has settled, so the first one does not have to share the connection. */
  const ready = useAfterLoad(), [all, setAll] = useState(false);
  const slide = slides[now], many = slides.length > 1;
  useStage(box, "photo");
  useEffect(() => {
    if (!ready) return;
    /* Someone who asked for less motion or less data gets one photo, and the others when they choose them. */
    const few = calm() || Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);
    const id = setTimeout(() => { if (few) setStopped(true); else setAll(true); }, 0);
    return () => clearTimeout(id);
  }, [ready]);
  const show = (to: number) => setAt((x) => (to === x.now ? x : { now: to, before: x.now }));
  const choose = (to: number) => { setStopped(true); show((to + slides.length) % slides.length); };
  const layer = (i: number) => (i === now ? " is-now" : i === before ? " is-before" : "");

  return (
    <section ref={box} className={`hero${all && !stopped ? " is-moving" : ""}`} id="hero" aria-labelledby="hero-title" aria-roledescription={many ? "carousel" : undefined} data-slide={slide.id} data-side={slide.side}
      onTouchStart={(e) => { start.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const far = e.changedTouches[0].clientX - start.current; if (many && Math.abs(far) > 56) choose(now + (far < 0 ? 1 : -1)); }}>
      <div className="hero-photos">
        {slides.map((s, i) => (i === now || i === before || all) && <div key={s.id} className={`hero-photo${layer(i)}`} data-photo={s.id} aria-hidden={i !== now}><Shot slide={s} first={i === 0} /></div>)}
      </div>
      <div className="hero-in">
        <div className="hero-words" aria-live={stopped ? "polite" : "off"}>
          <div key={slide.id} className="hero-say">
            <h1 className="hero-title" id="hero-title"><span>{slide.title}</span></h1>
            <p className="hero-line">{slide.line}</p>
            <div className="hero-go"><Magnet><Link className="btn btn-light" href={slide.href}>{slide.button}</Link></Magnet><Link className="btn btn-clear" href="/shop">See everything</Link></div>
          </div>
        </div>
        {many && <div className="hero-tabs" role="group" aria-label="Photos">
          {slides.map((s, i) => <button key={s.id} type="button" data-slide-tab={s.id} aria-current={i === now ? "true" : undefined} onPointerEnter={() => { if (ready) setAll(true); }} onClick={() => choose(i)}><i>{i === now && <b key={`${s.id}${stopped}`} onAnimationEnd={() => show((now + 1) % slides.length)} />}</i><span>{s.name}</span></button>)}
          <button className="tap hero-stop" type="button" aria-label={stopped ? "Let the photos change" : "Stop the photos changing"} onClick={() => { setAll(true); setStopped(!stopped); }}><Icon name={stopped ? "play" : "pause"} /></button>
        </div>}
      </div>
    </section>
  );
}
