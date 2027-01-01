import { useEffect, useLayoutEffect, type RefObject } from "react";

/* The first screen lies under the header, and the header takes the colour of the words on it. <html data-stage> says so, and data-solid once the page has scrolled.
   The page itself sets it while it is being read (see stageScript in lib/hero.ts), so the header is right from the first moment. Without scripts the header stays white, above the first screen. */
const before = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useStage(ref: RefObject<HTMLElement | null>, stage: string) {
  before(() => {
    const root = document.documentElement;
    const check = () => { if (scrollY > 24) root.dataset.solid = ""; else delete root.dataset.solid; };
    root.setAttribute("data-stage", stage); check();
    addEventListener("scroll", check, { passive: true });
    return () => { removeEventListener("scroll", check); delete root.dataset.stage; delete root.dataset.solid; };
  }, [stage]);
  /* What moves by itself stops when nobody sees it */
  useEffect(() => {
    const el = ref.current!, eye = new IntersectionObserver(([e]) => el.classList.toggle("is-away", !e.isIntersecting));
    eye.observe(el);
    return () => eye.disconnect();
  }, [ref]);
}
