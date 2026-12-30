"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ProductPhoto } from "@/lib/types";
import { Photo } from "./bits";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

/** Photos over the whole screen. Swipe or use the arrows to move, tap a photo to zoom in on that spot, then drag or point to look around. */
export function PhotoViewer({ photos, start, name, onClose }: { photos: ProductPhoto[]; start: number; name: string; onClose: () => void }) {
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(start);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const shown = useRef(start);
  useEffect(() => { shown.current = at; }, [at]);

  /* The row has no width until the dialog opens, so this places it then, and again if the phone is turned. */
  useEffect(() => {
    const el = row.current!;
    let ready = false;
    const size = new ResizeObserver(() => { if (el.clientWidth) { el.scrollLeft = shown.current * el.clientWidth; ready = true; } });
    size.observe(el);
    const move = () => { if (ready) setAt(Math.round(el.scrollLeft / el.clientWidth)); };
    el.addEventListener("scroll", move, { passive: true });
    return () => { size.disconnect(); el.removeEventListener("scroll", move); };
  }, []);

  /* Zooming keeps the tapped spot in the middle. */
  useLayoutEffect(() => {
    const page = row.current!.children[at] as HTMLElement | undefined;
    if (!zoom || !page) return;
    page.scrollLeft = zoom.x * page.scrollWidth - page.clientWidth / 2;
    page.scrollTop = zoom.y * page.scrollHeight - page.clientHeight / 2;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the zoom changes
  }, [zoom]);

  const go = (i: number) => {
    if (i < 0 || i >= photos.length) return;
    setZoom(null);
    row.current!.scrollTo({ left: i * row.current!.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  /* The arrow keys work wherever the focus is. While zoomed in they scroll the photo instead. */
  const keys = useRef<(e: KeyboardEvent) => void>(undefined);
  useEffect(() => { keys.current = (e) => { const step = zoom ? 0 : e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (step) { e.preventDefault(); go(at + step); } }; });
  useEffect(() => { const press = (e: KeyboardEvent) => keys.current?.(e); document.addEventListener("keydown", press); return () => document.removeEventListener("keydown", press); }, []);
  const toggle = (e: React.MouseEvent) => {
    if (zoom) return setZoom(null);
    const r = e.currentTarget.getBoundingClientRect();
    /* A click from the keyboard has no position, so it zooms in on the middle. */
    setZoom(e.detail === 0 ? { x: 0.5, y: 0.5 } : { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  };
  const look = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!zoom || e.pointerType !== "mouse") return;
    const page = e.currentTarget, r = page.getBoundingClientRect();
    page.scrollLeft = ((e.clientX - r.left) / r.width) * (page.scrollWidth - page.clientWidth);
    page.scrollTop = ((e.clientY - r.top) / r.height) * (page.scrollHeight - page.clientHeight);
  };

  return (
    <Sheet title={name} titleId="viewer-title" className="viewer" closeLabel="Close photos" onClose={onClose}>
      <div className="viewer-body">
        <div ref={row} className={zoom ? "viewer-row is-zoomed" : "viewer-row"}>
          {photos.map((photo, i) => (
            <div key={photo.src} className="viewer-page" inert={i !== at} onPointerMove={look}>
              <button type="button" aria-label={zoom ? "Zoom out" : `Zoom in on photo ${i + 1}`} onClick={toggle}><Photo photo={photo} alt={photo.alt} sizes={zoom ? "250vw" : "100vw"} /></button>
            </div>
          ))}
        </div>
        <button className="tap viewer-move" type="button" data-photo="-1" aria-label="Previous photo" disabled={at === 0} onClick={() => go(at - 1)}><b><Icon name="chevron-left" /></b></button>
        <button className="tap viewer-move" type="button" data-photo="1" aria-label="Next photo" disabled={at === photos.length - 1} onClick={() => go(at + 1)}><b><Icon name="chevron-right" /></b></button>
      </div>
      <div className="viewer-foot">
        <p role="status">{at + 1} of {photos.length}</p>
        <ul>{photos.map((photo, i) => <li key={photo.src}><button type="button" aria-label={`Photo ${i + 1}`} aria-current={i === at} onClick={() => go(i)}><Photo photo={{ ...photo, alt: "" }} alt="" sizes="48px" /></button></li>)}</ul>
        <button className="tap" type="button" aria-label={zoom ? "Zoom out" : "Zoom in"} data-zoom onClick={() => setZoom(zoom ? null : { x: 0.5, y: 0.5 })}><Icon name={zoom ? "zoom-out" : "zoom-in"} /></button>
      </div>
    </Sheet>
  );
}
