"use client";

import Form from "next/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Suggestions } from "@/app/api/search/route";
import { MAX_QUERY } from "@/lib/filters";
import { inr, plural } from "@/lib/format";
import type { ProductPhoto } from "@/lib/types";
import { Photo } from "./bits";
import { Icon } from "./Icon";

type Option = { href: string; name: string; note: string; photo?: ProductPhoto };

/** Search with suggestions. Enter without choosing one searches everything. */
export function SearchForm({ id }: { id: string }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [options, setOptions] = useState<Option[]>([]);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`, { signal: stop.signal });
        if (!r.ok) throw new Error(`Search answered ${r.status}`);
        const s = (await r.json()) as Suggestions;
        setOptions([...s.categories.map((c) => ({ href: c.href, name: c.name, note: plural(c.count, "style", "styles") })), ...s.products.map((p) => ({ href: p.href, name: p.name, note: inr(p.price), photo: p.photo }))]);
        setAt(-1);
      } catch { /* Suggestions are a bonus: Enter still searches. But do not leave the ones for something else. */ if (!stop.signal.aborted) setOptions([]); }
    }, 150);
    return () => { stop.abort(); clearTimeout(timer); };
  }, [q]);

  const list = q.trim().length < 2 ? [] : options;
  const shown = open && list.length > 0;
  const close = () => { setOpen(false); setAt(-1); };

  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && shown) { e.preventDefault(); return close(); }
    if (!list.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp" && !(e.key === "Enter" && shown && at >= 0))) return;
    e.preventDefault();
    if (e.key === "Enter") { close(); return router.push(list[at].href); }
    setOpen(true);
    /* -1 is the field itself, so arrows pass through what was typed */
    const n = list.length + 1;
    setAt((i) => ((i + 1 + (e.key === "ArrowDown" ? 1 : n - 1)) % n) - 1);
  };

  return (
    <div ref={box} className="search-box" onBlur={(e) => { if (!box.current?.contains(e.relatedTarget)) close(); }}>
      <Form className="search" role="search" action="/shop" onSubmit={close}>
        <label className="sr" htmlFor={id}>Search products</label>
        <Icon name="search" />
        <input
          id={id} name="q" type="search" placeholder="Search kurtas, sarees, linen" autoComplete="off" maxLength={MAX_QUERY}
          role="combobox" aria-expanded={shown} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={shown && at >= 0 ? `${id}-${at}` : undefined}
          value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); setAt(-1); }} onFocus={() => setOpen(true)} onKeyDown={keys}
        />
      </Form>
      <ul id={`${id}-list`} className="suggest" role="listbox" aria-label="Suggestions" hidden={!shown} onMouseDown={/* Safari would take the focus away and close the list before the click arrives. */ (e) => e.preventDefault()}>
        {list.map((o, i) => (
          <li key={o.href} id={`${id}-${i}`} role="option" aria-selected={i === at}>
            <Link href={o.href} tabIndex={-1} prefetch={false} onClick={close}>{o.photo && <Photo alt="" photo={o.photo} sizes="40px" />}<span>{o.name}</span><small>{o.note}</small></Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
