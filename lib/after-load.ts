import { useSyncExternalStore } from "react";

/* True once the page has everything it needs to be looked at and used. Pictures nobody sees yet wait for it,
   so on a slow connection they do not hold up the ones on the screen. */
let ready = false;
const waiting = new Set<() => void>();
const finish = () => { ready = true; waiting.forEach((tell) => tell()); };
const rest = () => { if ("requestIdleCallback" in window) requestIdleCallback(finish, { timeout: 2000 }); else setTimeout(finish, 200); };

let started = false;
function subscribe(tell: () => void) {
  waiting.add(tell);
  if (!started) { started = true; if (document.readyState === "complete") rest(); else addEventListener("load", rest, { once: true }); }
  return () => { waiting.delete(tell); };
}
export const useAfterLoad = () => useSyncExternalStore(subscribe, () => ready, () => false);
