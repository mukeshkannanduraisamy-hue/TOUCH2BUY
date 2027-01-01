"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ClothView, Kind } from "@/lib/cloth-gl";
import { calm } from "@/lib/motion";
import { Icon } from "./Icon";

const never = () => () => {};
/** The button that asks for it. It is only there where a cloth could move: not without scripts, and not for someone who asked for less motion. */
export function MoveButton({ asked, failed, onClick, children }: { asked: boolean; failed: boolean; onClick: () => void; children: string }) {
  const can = useSyncExternalStore(never, () => !calm() && "WebGL2RenderingContext" in window, () => false);
  if (!can) return null;
  return failed ? <p role="status">This device cannot draw moving cloth, so the photo stays.</p>
    : <button type="button" className="btn btn-clear" data-cloth-move aria-pressed={asked} onClick={onClick}><Icon name={asked ? "pause" : "play"} />{asked ? "Show the photo again" : children}</button>;
}

/** Lays cloth that moves over the photo inside, once someone has asked for it. Until then, and where the device cannot draw it, the photo stays. `onFail` says that it cannot. */
export function MovingCloth({ kind, asked, onFail, className = "", children }: { kind: Kind; asked: boolean; onFail: () => void; className?: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null), view = useRef<ClothView | null>(null), wanted = useRef(kind), fail = useRef(onFail);
  const [live, setLive] = useState(false);
  useEffect(() => { fail.current = onFail; }, [onFail]);

  useEffect(() => {
    if (!asked) return;
    /* A canvas is used once. Next keeps this page, hidden, when someone goes on to another, and a canvas that was put away stays blank. */
    const el = box.current!, canvas = document.createElement("canvas");
    canvas.ariaHidden = "true"; el.prepend(canvas);
    let gone = false, seen = false, begun = false, y = scrollY;
    /* A cloth on a part of the page that is not on the screen, or not shown at this width, costs nothing */
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting && !begun) { begun = true; begin(); } const was = seen; seen = e.intersectionRatio > 0.35; if (seen !== was) { view.current?.pause(!seen); if (seen) view.current?.stir(1); } }, { threshold: [0, 0.35, 0.7] });
    const place = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width] as const; };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { const [x, y] = place(e); view.current?.hold({ x, y }); } };
    const leave = () => view.current?.hold(null);
    const press = (e: PointerEvent) => view.current?.touch(...place(e));
    const scroll = () => { if (seen) view.current?.stir(Math.min(0.9, Math.abs(scrollY - y) / 90)); y = scrollY; };
    const stop = () => { setLive(false); fail.current(); };
    const begin = () => import("@/lib/cloth-gl").then(({ weave }) => weave(canvas, wanted.current, stop)).then((v) => {
      if (gone) return v?.end();
      if (!v) return stop();
      view.current = v; v.show(wanted.current); v.pause(!seen); v.stir(1); setLive(true);
    }, () => { if (!gone) stop(); });
    eye.observe(el);
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave); el.addEventListener("pointerdown", press); addEventListener("scroll", scroll, { passive: true });
    return () => { gone = true; eye.disconnect(); view.current?.end(); view.current = null; canvas.remove(); setLive(false); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); el.removeEventListener("pointerdown", press); removeEventListener("scroll", scroll); };
  }, [asked]);

  useEffect(() => { wanted.current = kind; view.current?.show(kind); }, [kind]);

  return <div ref={box} className={`${className} moving${live ? " is-live" : ""}`} data-cloth={live ? kind : undefined}>{children}</div>;
}
