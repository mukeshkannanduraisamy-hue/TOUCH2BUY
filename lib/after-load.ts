import { useSyncExternalStore } from "react";

/* True once the page has everything it needs to be looked at and used, and the introduction has gone. Pictures nobody sees yet
   and the live cloth wait for it: they do not hold up what is on the screen, and do not make the introduction stutter. */
let ready = false;
const waiting = new Set<() => void>();
const finish = () => { ready = true; waiting.forEach((tell) => tell()); };
/* `is-off`: it was not shown on this page */
const introGone = (then: () => void) => {
  const el = document.getElementById("t2b-loader"), gone = () => !el || el.matches(".is-off, .is-done");
  if (gone()) return then();
  const watch = new MutationObserver(() => { if (gone()) { watch.disconnect(); /* It fades first */ setTimeout(then, 400); } });
  watch.observe(el!, { attributeFilter: ["class"] });
};
/* What rises and comes in with the page does so undisturbed. What follows the scroll has no end to wait for. */
const arrived = (then: () => void) => {
  const coming = document.getAnimations?.().filter((a) => a.timeline === document.timeline && Number.isFinite(a.effect?.getComputedTiming().endTime)) ?? [];
  void Promise.race([Promise.allSettled(coming.map((a) => a.finished)), new Promise((r) => setTimeout(r, 2000))]).then(then);
};
const rest = () => introGone(() => arrived(() => { if ("requestIdleCallback" in window) requestIdleCallback(finish, { timeout: 2000 }); else setTimeout(finish, 200); }));

let started = false;
function subscribe(tell: () => void) {
  waiting.add(tell);
  if (!started) { started = true; if (document.readyState === "complete") rest(); else addEventListener("load", rest, { once: true }); }
  return () => { waiting.delete(tell); };
}
export const useAfterLoad = () => useSyncExternalStore(subscribe, () => ready, () => false);
