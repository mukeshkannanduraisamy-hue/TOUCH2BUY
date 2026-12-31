import { useEffect, type RefObject } from "react";

/* The few movements CSS cannot do alone. Each one only sets a number that the styles use, or runs one short animation.
   None of them runs for someone who asked for less motion. */

const wants = (query: string) => matchMedia(query).matches;
export const calm = () => wants("(prefers-reduced-motion: reduce)");
const mouse = () => wants("(hover: hover) and (pointer: fine)") && !calm();

/** Follows the mouse across a large area: --px and --py go from -1 to 1. It catches up softly, and stops when it has or when the area is off the screen. */
export function useDrift(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !mouse()) return;
    let x = 0, y = 0, toX = 0, toY = 0, frame = 0, seen = true;
    const step = () => {
      x += (toX - x) * 0.08; y += (toY - y) * 0.08;
      const there = Math.abs(toX - x) + Math.abs(toY - y) < 0.002;
      el.style.setProperty("--px", x.toFixed(4)); el.style.setProperty("--py", y.toFixed(4));
      frame = there || !seen ? 0 : requestAnimationFrame(step);
    };
    const go = () => { if (!frame && seen) frame = requestAnimationFrame(step); };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const r = el.getBoundingClientRect(); toX = ((e.clientX - r.left) / r.width) * 2 - 1; toY = ((e.clientY - r.top) / r.height) * 2 - 1; go(); };
    const rest = () => { toX = 0; toY = 0; go(); };
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    eye.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", rest);
    return () => { cancelAnimationFrame(frame); eye.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", rest); };
  }, [ref]);
}
