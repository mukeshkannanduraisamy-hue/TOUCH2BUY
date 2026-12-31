"use client";

import Form from "next/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Suggestions } from "@/app/api/search/route";
import { recentSearchStore, rememberSearch, useDeviceStore } from "@/lib/device-store";
import { MAX_QUERY } from "@/lib/filters";
import { inr, plural } from "@/lib/format";
import type { MenuItem } from "@/lib/menu";
import type { ProductPhoto } from "@/lib/types";
import { Photo } from "./bits";
import { Icon } from "./Icon";

type Option = { href: string; name: string; note: string; photo?: ProductPhoto; group?: "recent" | "popular" | "category" | "product" };

/** Live search combobox with suggestions, recent searches, and popular categories. */
export function SearchForm({ id, popular = [] }: { id: string; popular?: MenuItem[] }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const recent = useDeviceStore(recentSearchStore);
  const [q, setQ] = useState("");
  const [fetched, setFetched] = useState<{ q: string; options: Option[] }>({ q: "", options: [] });
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const trimmed = q.trim();

  useEffect(() => {
    if (trimmed.length < 2) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: stop.signal });
        if (!r.ok) {
          setFetched({ q: trimmed, options: [] });
          return;
        }
        const s = (await r.json()) as Suggestions;
        setFetched({
          q: trimmed,
          options: [
            ...s.categories.map((c) => ({ href: c.href, name: c.name, note: plural(c.count, "style", "styles"), group: "category" as const })),
            ...s.products.map((p) => ({ href: p.href, name: p.name, note: inr(p.price), photo: p.photo, group: "product" as const })),
          ],
        });
        setAt(-1);
      } catch {
        if (!stop.signal.aborted) setFetched({ q: trimmed, options: [] });
      }
    }, 150);
    return () => { stop.abort(); clearTimeout(timer); };
  }, [trimmed]);

  const loading = trimmed.length >= 2 && fetched.q !== trimmed;
  const options = trimmed.length >= 2 && fetched.q === trimmed ? fetched.options : [];
  const emptyList: Option[] = [
    ...recent.slice(0, 4).map((term) => ({ href: `/shop?q=${encodeURIComponent(term)}`, name: term, note: "Recent", group: "recent" as const })),
    ...popular.slice(0, 5).map((c) => ({ href: c.href, name: c.name, note: c.from ? `From ${c.from}` : `${c.count} styles`, photo: c.photo, group: "popular" as const })),
  ];
  const list = trimmed.length < 2 ? emptyList : options;
  const shown = open && (list.length > 0 || (trimmed.length >= 2 && !loading));
  const close = () => { setOpen(false); setAt(-1); };

  const submitSearch = () => {
    if (trimmed) rememberSearch(trimmed);
    close();
  };

  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && shown) {
      e.preventDefault();
      return close();
    }
    if (!list.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp" && !(e.key === "Enter" && shown && at >= 0))) return;
    e.preventDefault();
    if (e.key === "Enter") {
      const target = list[at];
      if (trimmed) rememberSearch(trimmed);
      close();
      return router.push(target.href);
    }
    setOpen(true);
    const n = list.length + 1;
    setAt((i) => ((i + 1 + (e.key === "ArrowDown" ? 1 : n - 1)) % n) - 1);
  };

  return (
    <div
      ref={box}
      className="search-box"
      onBlur={(e) => {
        if (!box.current?.contains(e.relatedTarget as Node | null)) close();
      }}
    >
      <Form className="search" role="search" action="/shop" onSubmit={submitSearch}>
        <label className="sr" htmlFor={id}>Search products</label>
        <Icon name="search" />
        <input
          id={id}
          name="q"
          type="search"
          placeholder="Search sarees, kurtis, shirts, kids"
          autoComplete="off"
          maxLength={MAX_QUERY}
          role="combobox"
          aria-expanded={shown}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={shown && at >= 0 ? `${id}-${at}` : undefined}
          value={q}
          onChange={(e) => { setQ(e.target.value); setAt(-1); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={keys}
        />
      </Form>
      <ul id={`${id}-list`} className="suggest" role="listbox" aria-label="Search suggestions" hidden={!shown}>
        {trimmed.length < 2 && recent.length > 0 && (
          <li className="suggest-head" role="presentation">
            <span>Recent searches</span>
            <button type="button" className="link" onMouseDown={(e) => e.preventDefault()} onClick={() => recentSearchStore.set([])}>Clear</button>
          </li>
        )}
        {trimmed.length < 2 && recent.length === 0 && popular.length > 0 && (
          <li className="suggest-head" role="presentation">Popular categories</li>
        )}
        {list.map((o, i) => (
          <li key={`${o.group}-${o.href}-${o.name}`} id={`${id}-${i}`} role="option" aria-selected={i === at}>
            <Link
              href={o.href}
              tabIndex={-1}
              prefetch={false}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { if (trimmed) rememberSearch(trimmed); close(); }}
            >
              {o.photo && <Photo alt="" photo={{ ...o.photo, alt: "" }} sizes="40px" />}
              <span>{o.name}</span>
              <small>{o.note}</small>
            </Link>
          </li>
        ))}
        {trimmed.length >= 2 && !loading && list.length === 0 && (
          <li role="presentation">
            <Link href={`/shop?q=${encodeURIComponent(trimmed)}`} onMouseDown={(e) => e.preventDefault()} onClick={submitSearch}>
              <span>Search all products for “{trimmed}”</span>
              <small>Press Enter</small>
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}
