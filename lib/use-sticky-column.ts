import { useEffect, type RefObject } from "react";

/** Keeps a side column in view. If it is taller than the screen, it is held by its bottom edge instead. */
export function useStickyColumn(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => el.style.setProperty("--stick", `${Math.min(104, innerHeight - el.offsetHeight - 24)}px`);
    const size = new ResizeObserver(set);
    size.observe(el);
    addEventListener("resize", set);
    return () => { size.disconnect(); removeEventListener("resize", set); };
  }, [ref]);
}
