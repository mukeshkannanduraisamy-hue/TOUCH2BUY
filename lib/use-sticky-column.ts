import { useCallback, useEffect, useState } from "react";

/** Keeps a side column in view. Uses a callback ref so it attaches even when mounted after loading skeletons. */
export function useStickyColumn() {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const ref = useCallback((node: HTMLElement | null) => setEl(node), []);

  useEffect(() => {
    if (!el) return;
    const set = () => el.style.setProperty("--stick", `${Math.min(104, window.innerHeight - el.offsetHeight - 24)}px`);
    set();
    const size = new ResizeObserver(set);
    size.observe(el);
    window.addEventListener("resize", set);
    return () => { size.disconnect(); window.removeEventListener("resize", set); };
  }, [el]);

  return ref;
}
