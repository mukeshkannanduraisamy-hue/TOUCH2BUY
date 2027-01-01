"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useEffectEvent, useRef, useState } from "react";
import { calm } from "@/lib/motion";
import { Icon } from "./Icon";

export type Message = { text: string; href: string };
const EACH = 5000;

/** The messages at the top, one at a time. On a computer they change by themselves, wait while someone points at them or reads with the keyboard, and can be stopped.
    On a phone the next one comes with the next page. */
export function Strip({ messages }: { messages: Message[] }) {
  const [at, setAt] = useState(0), [stopped, setStopped] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const next = () => setAt((n) => (n + 1) % messages.length);
  useEffect(() => {
    if (stopped || messages.length < 2 || calm()) return;
    const wide = matchMedia("(min-width: 1024px)");
    const id = setInterval(() => { if (wide.matches && !document.hidden && !box.current?.matches(":hover, :focus-within")) setAt((n) => (n + 1) % messages.length); }, EACH);
    return () => clearInterval(id);
  }, [stopped, messages.length]);
  return (
    <div ref={box} className="strip">
      <Suspense fallback={null}><OnNewPage run={() => { if (!matchMedia("(min-width: 1024px)").matches) next(); }} /></Suspense>
      <ul>{messages.map((m, i) => <li key={`${m.href}-${i}`} className={i === at ? "is-on" : undefined}><Link href={m.href}>{m.text}</Link></li>)}</ul>
      {messages.length > 1 && <button className="only-desktop-flex" type="button" aria-label={stopped ? "Let the messages change" : "Stop the messages from changing"} onClick={() => setStopped(!stopped)}><Icon name={stopped ? "play" : "pause"} /></button>}
    </div>
  );
}

/** Runs when another page opens. On its own, because pages whose address is not known in advance learn it late. */
function OnNewPage({ run }: { run: () => void }) {
  const path = usePathname(), seen = useRef(path);
  const changed = useEffectEvent(run);
  useEffect(() => { if (seen.current !== path) { seen.current = path; changed(); } }, [path]);
  return null;
}
