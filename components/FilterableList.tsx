"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import type { Band } from "@/lib/band";
import { plural, slugify } from "@/lib/format";
import { PAGE_SIZE, SORTS, toQuery, type Chip, type FilterGroup, type Selection } from "@/lib/filters";
import { stickyColumn } from "@/lib/sticky-column";
import { Photo } from "./bits";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

type Props = { title: string; total: number; /** Some of these are the sample products. */ samples: boolean; band: Band; crumbs: React.ReactNode; selection: Selection; groups: FilterGroup[]; chips: Chip[]; children: React.ReactNode[]; /** Shown when nothing matches a search. */ instead?: React.ReactNode };

/** The address holds the filters. Ticking a box shows at once; the list follows when the server answers. */
export function FilterableList({ title, total, samples, band, crumbs, selection, groups, chips, children, instead }: Props) {
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [now, setNow] = useOptimistic(selection);
  const [panel, setPanel] = useState<"sort" | "filter" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  /* On a wide screen the filters are beside the list, so an open sheet has nothing left to do. */
  useEffect(() => {
    if (!panel) return;
    const wide = matchMedia("(min-width: 1024px)");
    const close = () => { if (wide.matches) setPanel(null); };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [panel]);

  const go = (next: Selection) => start(() => { setNow(next); router.replace(path + toQuery(next), { scroll: false }); });
  const choose = (g: FilterGroup, value: string, on: boolean) => {
    const rest = g.single ? [] : now.chosen[g.key].filter((v) => v !== value);
    go({ ...now, show: PAGE_SIZE, chosen: { ...now.chosen, [g.key]: on && value ? [...rest, value] : rest } });
  };
  const clear = () => go({ ...now, show: PAGE_SIZE, chosen: Object.fromEntries(Object.keys(now.chosen).map((k) => [k, []])) });
  const sort = (value: string) => go({ ...now, sort: value });

  /* After "Show more", move keyboard focus to the first new product. */
  const shown = useRef(children.length);
  const grew = useRef(false);
  useEffect(() => {
    if (grew.current && children.length > shown.current) grid.current?.querySelectorAll<HTMLElement>(".card h3 a")[shown.current]?.focus();
    grew.current = false;
    shown.current = children.length;
  }, [children.length]);

  const filters = <Filters groups={groups} chosen={now.chosen} onChange={choose} />;
  const seen = children.length;

  return (
    <>
      <header className={`band band-${band.tone}`}>
        <div className="wrap band-in">
          {crumbs}
          <h1 ref={heading} tabIndex={-1} className={`${title.length > 16 ? "is-long" : title.length > 9 ? "is-mid" : ""}${title.split(" ").some((w) => w.length > 8) ? " has-long" : ""}`.trim() || undefined}>{title}</h1>
          <p className="count" role="status">{plural(total, "item", "items")}{total > 0 && `. ${samples ? "Sample pictures, prices and ratings. " : ""}Prices include all taxes`}.</p>
          {band.links.length > 0 && <ul className="band-links" aria-label="Near this list">{band.links.map((l) => <li key={l.name}><Link href={l.href} aria-current={l.on ? "page" : undefined}>{l.name}</Link></li>)}</ul>}
          </div>
        {band.photo && <div key={band.photo.src} className={`band-photo${band.tall ? " is-tall" : ""}`} aria-hidden="true"><Photo alt="" photo={band.photo} sizes={band.tall ? "(min-width: 1024px) 34vw, 36vw" : "(min-width: 1024px) 50vw, 60vw"} eager /></div>}
      </header>

      <div className="list-sheet"><div className="wrap list-body">
        <aside ref={stickyColumn} className="filters only-desktop" aria-label="Filters">{filters}</aside>
        <div className="results" aria-busy={pending}>
          <label className="sort only-desktop">Sort by <select id="sort" value={now.sort} onChange={(e) => sort(e.target.value)}>{SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
          {chips.length > 0 && (
            <div className="chips">
              {chips.map((c) => (
                <button key={c.key + c.value} className="chip" type="button" aria-label={`Remove filter: ${c.label}`} onClick={() => { choose(groups.find((g) => g.key === c.key)!, c.value, false); heading.current?.focus({ preventScroll: true }); }}>{c.label}<Icon name="x" /></button>
              ))}
              <button className="link" type="button" data-clear onClick={() => { clear(); heading.current?.focus({ preventScroll: true }); }}>Clear all</button>
            </div>
          )}
          <h2 className="sr">Products</h2>
          <div ref={grid} className="product-grid">
            {seen > 0 ? children : (
              <div className="empty">
                <h2>Nothing matches {selection.q ? "that search" : "these filters"}</h2>
                <p>{selection.q ? "Check the spelling, or search by fabric, colour or garment." : "Remove a filter, or clear them all to see everything."}</p>
                {chips.length ? <button className="btn btn-line" type="button" onClick={clear}>Clear filters</button> : <Link className="btn btn-line" href="/shop">See all products</Link>}
              </div>
            )}
          </div>
          {!seen && instead}
          {seen > 0 && (
            <div className="more">
              <p>Showing {seen} of {plural(total, "item", "items")}</p>
              {seen < total && <button className="btn btn-line" type="button" data-more onClick={() => { grew.current = true; go({ ...now, show: seen + PAGE_SIZE }); }}>Show {Math.min(PAGE_SIZE, total - seen)} more</button>}
            </div>
          )}
        </div>
      </div></div>

      <div className="bottom-bar two only-mobile">
        <button type="button" data-open="sort" onClick={() => setPanel("sort")}><Icon name="arrow-down-up" />Sort</button>
        <button type="button" data-open="filter" onClick={() => setPanel("filter")}><Icon name="sliders-horizontal" />{chips.length ? `Filter (${chips.length})` : "Filter"}</button>
      </div>

      {panel === "sort" && (
        <Sheet title="Sort by" titleId="sort-title" onClose={() => setPanel(null)}>
          <fieldset className="opts"><legend className="sr">Sort by</legend>
            {/* A tap finishes the job. Arrow keys only move the choice, so the sheet stays: `detail` counts taps and is 0 for keys. */}
            {SORTS.map((s) => <label key={s.value} className="opt" onClick={(e) => { if (e.detail > 0) setPanel(null); }}><input type="radio" name="sort-mobile" value={s.value} checked={now.sort === s.value} onChange={() => sort(s.value)} /><span>{s.label}</span></label>)}
          </fieldset>
        </Sheet>
      )}
      {panel === "filter" && (
        <Sheet title="Filter" titleId="filter-title" className="full" closeLabel="Close filters" onClose={() => setPanel(null)}>
          <div className="full-body">{filters}</div>
          <div className="full-foot">
            <button className="btn btn-line" type="button" data-clear onClick={clear}>Clear</button>
            <button className="btn" type="button" data-show aria-busy={pending} onClick={() => setPanel(null)}>{total ? `Show ${plural(total, "item", "items")}` : "No items match"}</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function Filters({ groups, chosen, onChange }: { groups: FilterGroup[]; chosen: Record<string, string[]>; onChange: (g: FilterGroup, value: string, on: boolean) => void }) {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      {groups.map((g) => <Group key={g.key} group={g} chosen={chosen[g.key]} onChange={onChange} />)}
    </form>
  );
}

function Group({ group: g, chosen, onChange }: { group: FilterGroup; chosen: string[]; onChange: (g: FilterGroup, value: string, on: boolean) => void }) {
  const [open, setOpen] = useState(g.startOpen || chosen.length > 0);
  /* A link in the menu can choose something in a closed group. Open it, so the choice can be seen. */
  const [had, setHad] = useState(chosen.length);
  if (chosen.length !== had) { setHad(chosen.length); if (chosen.length > had) setOpen(true); }
  return (
    <details className="fgroup" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{g.name}<Icon name="chevron-down" /></summary>
      <fieldset className={`opts opts-${g.key}`}>
        <legend className="sr">{g.name}</legend>
        {g.single && <label className="opt"><input type="radio" name={g.key} value="" checked={!chosen.length} onChange={() => onChange(g, "", false)} /><span>Any</span></label>}
        {g.options.map((o) => {
          const on = chosen.includes(o.value);
          return (
            <label key={o.value} className="opt">
              <input type={g.single ? "radio" : "checkbox"} name={g.key} value={o.value} checked={on} disabled={!o.count && !on} onChange={(e) => onChange(g, o.value, e.target.checked)} />
              {g.key === "colour" && <i className={`dot dot-${slugify(o.value)}`} />}
              <span>{o.label}</span><small>{o.count}</small>
            </label>
          );
        })}
      </fieldset>
    </details>
  );
}
