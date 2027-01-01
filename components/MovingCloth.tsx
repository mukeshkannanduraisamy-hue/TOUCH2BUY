"use client";

import { useEffect, useRef, useState } from "react";
import { useAfterLoad } from "@/lib/after-load";
import type { ClothView, Kind } from "@/lib/cloth-gl";
import { calm } from "@/lib/motion";

/** Lays cloth that moves over what is inside. That stays as it is when the device cannot draw it, when someone asked for less motion or less data,
    and until the page is ready and this comes near the screen. `around`: it answers to the mouse in the whole section, for cloth that lies under words.
    `from`: where the next cloth starts to spread, in parts of its width from the top left. `still`: someone stopped it, so what lies inside is shown. */
export function MovingCloth({ kind, from, around, still = false, className = "", children }: { kind: Kind; from?: { x: number; y: number }; around?: boolean; still?: boolean; className?: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null), view = useRef<ClothView | null>(null), wanted = useRef(kind), stopped = useRef(still);
  const [near, setNear] = useState(false), [live, setLive] = useState(false);
  const ready = useAfterLoad();

  useEffect(() => {
    if (!ready || calm() || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); eye.disconnect(); } }, { rootMargin: "400px" });
    eye.observe(box.current!);
    return () => eye.disconnect();
  }, [ready]);

  useEffect(() => {
    if (!near) return;
    /* A canvas is used once. Next keeps this page, hidden, when someone goes on to another, and a canvas that was put away stays blank. */
    const el = box.current!, on = (around && el.closest("section")) || el, canvas = document.createElement("canvas");
    canvas.ariaHidden = "true"; el.prepend(canvas);
    let gone = false, seen = false, y = scrollY;
    const eye = new IntersectionObserver(([e]) => { const was = seen; seen = e.intersectionRatio > 0.35; if (seen !== was) { view.current?.pause(!seen || stopped.current); if (seen) view.current?.stir(1); } }, { threshold: [0, 0.35, 0.7] });
    const place = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width] as const; };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { const [x, y] = place(e); view.current?.hold({ x, y }); } };
    const leave = () => view.current?.hold(null);
    const press = (e: PointerEvent) => view.current?.touch(...place(e));
    const scroll = () => { if (seen) view.current?.stir(Math.min(0.9, Math.abs(scrollY - y) / 90)); y = scrollY; };
    import("@/lib/cloth-gl").then(({ weave }) => weave(canvas, wanted.current, () => setLive(false))).then((v) => {
      if (!v) return;
      if (gone) return v.end();
      view.current = v; v.show(wanted.current); v.pause(!seen || stopped.current); v.stir(1); setLive(true);
    }, () => { /* Not downloaded: the picture stays */ });
    eye.observe(el);
    on.addEventListener("pointermove", move); on.addEventListener("pointerleave", leave); on.addEventListener("pointerdown", press); addEventListener("scroll", scroll, { passive: true });
    return () => { gone = true; eye.disconnect(); view.current?.end(); view.current = null; canvas.remove(); setLive(false); setNear(false); on.removeEventListener("pointermove", move); on.removeEventListener("pointerleave", leave); on.removeEventListener("pointerdown", press); removeEventListener("scroll", scroll); };
  }, [near, around]);

  useEffect(() => { wanted.current = kind; view.current?.show(kind, from); }, [kind, from]);

  useEffect(() => { stopped.current = still; view.current?.pause(still); if (!still) view.current?.stir(1); }, [still]);

  return <div ref={box} className={`${className} moving${live && !still ? " is-live" : ""}`} data-cloth={live && !still ? kind : undefined}>{children}</div>;
}
