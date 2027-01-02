import { useEffect, type RefObject } from "react";

/* The few movements CSS cannot do alone. Each one only sets a number that the styles use, or runs one short animation.
   None of them runs for someone who asked for less motion. */

const wants = (query: string) => matchMedia(query).matches;
export const calm = () => wants("(prefers-reduced-motion: reduce)");
const mouse = () => wants("(hover: hover) and (pointer: fine)") && !calm();

/** Follows the mouse across a large area: --px and --py go from -1 to 1. `around` listens on the section it is in, for something the mouse cannot touch. It catches up softly, and stops when it has or when the area is off the screen. */
export function useDrift(ref: RefObject<HTMLElement | null>, around = false) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !mouse()) return;
    const on = (around && el.closest("section")) || el;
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
    on.addEventListener("pointermove", move);
    on.addEventListener("pointerleave", rest);
    return () => { cancelAnimationFrame(frame); eye.disconnect(); on.removeEventListener("pointermove", move); on.removeEventListener("pointerleave", rest); };
  }, [ref, around]);
}

/** The box of a card turns towards the mouse. --rx and --ry go from -1 to 1. Measured on the card, which stands still: the box itself moves under the mouse. */
export function tilt(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || calm()) return;
  const media = e.currentTarget.querySelector<HTMLElement>(".card-media"), r = e.currentTarget.getBoundingClientRect();
  if (!media) return;
  const within = (n: number) => Math.max(-1, Math.min(1, n)).toFixed(3);
  media.style.setProperty("--rx", within(((e.clientX - r.left) / r.width) * 2 - 1));
  media.style.setProperty("--ry", within(((e.clientY - r.top) / media.offsetHeight) * 2 - 1));
}
export function untilt(e: React.PointerEvent<HTMLElement>) {
  const style = e.currentTarget.querySelector<HTMLElement>(".card-media")?.style;
  style?.removeProperty("--rx"); style?.removeProperty("--ry");
}

/** A button leans towards the mouse, at most 7 pixels. --mx and --my are its shift. */
export function pull(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || calm()) return;
  const el = e.currentTarget, r = el.getBoundingClientRect(), most = (n: number) => `${Math.max(-7, Math.min(7, n * 0.22)).toFixed(1)}px`;
  el.style.setProperty("--mx", most(e.clientX - r.left - r.width / 2)); el.style.setProperty("--my", most(e.clientY - r.top - r.height / 2));
}
export function letGo(e: React.PointerEvent<HTMLElement>) { e.currentTarget.style.removeProperty("--mx"); e.currentTarget.style.removeProperty("--my"); }

/** A small copy of the picture flies to the bag in the header, which gives a nod when it arrives. `from` holds the picture. */
export function flyToBag(from?: Element | null) {
  const bag = [...document.querySelectorAll<HTMLElement>('.header a[href="/bag"]')].find((a) => a.checkVisibility());
  const img = [...(from?.querySelectorAll("img") ?? [])].find((i) => { const r = i.getBoundingClientRect(), box = from!.getBoundingClientRect(); return i.naturalWidth && i.checkVisibility() && r.width > 20 && r.right > box.left + 8 && r.left < box.right - 8; });
  if (!bag || !img || calm()) return;
  const a = img.getBoundingClientRect(), b = bag.getBoundingClientRect();
  if (a.bottom < 0 || a.top > innerHeight) return;
  /* From a large picture only a part as big as a thumbnail sets off. */
  const w = Math.min(a.width, 200), h = w / 0.75, x = a.left + (a.width - w) / 2, y = Math.max(8, a.top + (a.height - h) / 2);
  const copy = document.createElement("img");
  copy.src = img.currentSrc || img.src; copy.alt = ""; copy.className = "flyer"; copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  document.body.append(copy);
  const dx = b.left + b.width / 2 - (x + w / 2), dy = b.top + b.height / 2 - (y + h / 2);
  const end = () => { if (!copy.isConnected) return; copy.remove(); bag.animate([{ transform: "none" }, { transform: "scale(1.22)" }, { transform: "none" }], { duration: 280, easing: "ease-out" }); };
  copy.animate([
    { transform: "none", opacity: 1 },
    { transform: `translate(${dx * 0.12}px, ${dy * 0.02 - 24}px) scale(0.72)`, opacity: 1, offset: 0.3 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.1)`, opacity: 0.6 },
  ], { duration: 640, easing: "cubic-bezier(0.45, 0, 0.25, 1)", fill: "forwards" }).onfinish = end;
  setTimeout(end, 1000);
}
