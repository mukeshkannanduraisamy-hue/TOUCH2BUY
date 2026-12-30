"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useStore } from "./StoreProvider";

const LOST = { ok: false, message: "We could not reach the store. Check your connection and try again." };

/** Runs an action and says what happened once the page shows it, so nobody acts on what was there before.
    Puts the keyboard back on the page if its button is gone. */
export function useDo() {
  const { say } = useStore();
  const [pending, start] = useTransition();
  const [problem, setProblem] = useState<string | null>(null);
  const after = useRef<(() => void) | null>(null);
  const tell = () => { const f = after.current; after.current = null; f?.(); };
  useEffect(() => { if (!pending) tell(); }, [pending]);
  /* The button may be gone before the answer comes, or with the new page. Say it all the same. */
  const gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; tell(); }; }, []);
  const run = (action: () => Promise<{ ok: boolean; message?: string }>, done: string, then?: () => void) => start(async () => {
    setProblem(null);
    const r = await action().catch(() => LOST);
    if (!r.ok) return setProblem(r.message ?? "That did not work. Reload the page and try again.");
    after.current = () => {
      say(r.message ?? done);
      then?.();
      setTimeout(() => { if (document.activeElement === document.body) document.getElementById("main")?.focus({ preventScroll: true }); }, 50);
    };
    if (gone.current) tell();
  });
  return { pending, problem, setProblem, run };
}
