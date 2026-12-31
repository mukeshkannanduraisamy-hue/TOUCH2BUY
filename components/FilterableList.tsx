"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { PAGE_SIZE, SORTS, toQuery, type Chip, type FilterGroup, type Selection } from "@/lib/filters";
import { plural, slugify } from "@/lib/format";
import { useStickyColumn } from "@/lib/use-sticky-column";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

type Props = {
  title: string;
  description?: string;
  total: number;
  selection: Selection;
  groups: FilterGroup[];
  chips: Chip[];
  children: React.ReactNode[];
};

/** URL-backed filterable product listing with optimistic feedback, mobile drawer, and keyboard-safe sort sheet. */
export function FilterableList({ title, description, total, selection, groups, chips, children }: Props) {
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();
  const [now, setNow] = useOptimistic(selection);
  const [panel, setPanel] = useState<"sort" | "filter" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const stickRef = useStickyColumn();

  const go = (next: Selection) =>
    start(() => {
      setNow(next);
      router.replace(path + toQuery(next), { scroll: false });
    });

  const choose = (g: FilterGroup, value: string, on: boolean) => {
    const rest = g.single ? [] : now.chosen[g.key].filter((v) => v !== value);
    go({ ...now, show: PAGE_SIZE, chosen: { ...now.chosen, [g.key]: on && value ? [...rest, value] : rest } });
  };
  const clear = () =>
    go({ ...now, show: PAGE_SIZE, chosen: Object.fromEntries(Object.keys(now.chosen).map((k) => [k, []])) });
  const sort = (value: string) => go({ ...now, sort: value });

  /* Close mobile drawers automatically when resizing up to desktop (P2-17). */
  useEffect(() => {
    if (!panel) return;
    const mq = matchMedia("(min-width: 1024px)");
    const onMatch = () => { if (mq.matches) setPanel(null); };
    mq.addEventListener("change", onMatch);
    return () => mq.removeEventListener("change", onMatch);
  }, [panel]);

  /* Move focus to first newly appended product after Show more. */
  const shown = useRef(children.length);
  const grew = useRef(false);
  useEffect(() => {
    if (grew.current && children.length > shown.current) {
      grid.current?.querySelectorAll<HTMLElement>(".card h3 a")[shown.current]?.focus();
    }
    grew.current = false;
    shown.current = children.length;
  }, [children.length]);

  const filters = <Filters groups={groups} chosen={now.chosen} onChange={choose} />;
  const seen = children.length;

  return (
    <>
      <div className="list-head">
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        {description && <p className="list-desc">{description}</p>}
      </div>

      <div className="list-layout">
        <aside ref={stickRef} className="filters" aria-label="Filters">
          {filters}
        </aside>

        <div className="results" aria-busy={pending}>
          <div className="toolbar">
            <p className="note" role="status">
              {plural(total, "style", "styles")} · Demo prices inclusive of all taxes
            </p>
            <div className="toolbar-right">
              <button
                type="button"
                className="btn btn-line btn-sm only-mobile"
                data-open="sort"
                onClick={() => setPanel("sort")}
              >
                <Icon name="arrow-down-up" />
                Sort
              </button>
              <button
                type="button"
                className="btn btn-line btn-sm only-mobile"
                data-open="filter"
                onClick={() => setPanel("filter")}
              >
                <Icon name="sliders-horizontal" />
                {chips.length ? `Filter (${chips.length})` : "Filter"}
              </button>
              <label className="only-desktop" style={{ alignItems: "center", gap: 8, fontSize: 13 }}>
                <span className="note">Sort by</span>
                <select id="sort" className="sort-select" value={now.sort} onChange={(e) => sort(e.target.value)}>
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="chips">
              {chips.map((c) => (
                <button
                  key={c.key + c.value}
                  className="chip"
                  type="button"
                  aria-label={`Remove filter: ${c.label}`}
                  onClick={() => {
                    const g = groups.find((x) => x.key === c.key);
                    if (g) choose(g, c.value, false);
                    heading.current?.focus({ preventScroll: true });
                  }}
                >
                  {c.label}
                  <Icon name="x" />
                </button>
              ))}
              <button
                className="link"
                type="button"
                data-clear
                onClick={() => {
                  clear();
                  heading.current?.focus({ preventScroll: true });
                }}
              >
                Clear all
              </button>
            </div>
          )}

          {seen > 0 ? (
            <div ref={grid} className="product-grid">
              {children}
            </div>
          ) : (
            <div className="empty">
              <h2>Nothing matches {selection.q ? "that search" : "these filters"}</h2>
              <p>
                {selection.q
                  ? "Try checking the spelling, or search by garment, fabric, colour, or department."
                  : "Remove one of your filters or clear them all to browse the full catalogue."}
              </p>
              {chips.length ? (
                <button className="btn btn-line" type="button" onClick={clear}>Clear filters</button>
              ) : (
                <Link className="btn btn-line" href="/shop">Browse all products</Link>
              )}
            </div>
          )}

          {seen > 0 && (
            <div className="more">
              <p className="note">Showing {seen} of {plural(total, "item", "items")}</p>
              {seen < total && (
                <button
                  className="btn btn-line"
                  type="button"
                  data-more
                  onClick={() => {
                    grew.current = true;
                    go({ ...now, show: seen + PAGE_SIZE });
                  }}
                >
                  Show {Math.min(PAGE_SIZE, total - seen)} more
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {panel === "sort" && (
        <Sheet title="Sort by" titleId="sort-title" onClose={() => setPanel(null)}>
          <fieldset className="fgroup-body">
            <legend className="sr">Sort by</legend>
            {SORTS.map((s) => (
              <label key={s.value} className="opt">
                <input
                  type="radio"
                  name="sort-mobile"
                  value={s.value}
                  checked={now.sort === s.value}
                  onChange={() => sort(s.value)}
                  onClick={() => setPanel(null)}
                />
                <span>{s.label}</span>
              </label>
            ))}
          </fieldset>
        </Sheet>
      )}

      {panel === "filter" && (
        <Sheet title="Filter" titleId="filter-title" className="drawer-right" closeLabel="Close filters" onClose={() => setPanel(null)}>
          {filters}
          <div className="cta-row" style={{ marginTop: 20 }}>
            <button className="btn btn-line" type="button" data-clear onClick={clear}>Clear</button>
            <button className="btn btn-add" type="button" data-show aria-busy={pending} onClick={() => setPanel(null)}>
              {pending ? "Updating…" : total ? `Show ${plural(total, "item", "items")}` : "No items match"}
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function Filters({
  groups,
  chosen,
  onChange,
}: {
  groups: FilterGroup[];
  chosen: Record<string, string[]>;
  onChange: (g: FilterGroup, value: string, on: boolean) => void;
}) {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      {groups.map((g) => (
        <Group key={g.key} group={g} chosen={chosen[g.key] ?? []} onChange={onChange} />
      ))}
    </form>
  );
}

function Group({
  group: g,
  chosen,
  onChange,
}: {
  group: FilterGroup;
  chosen: string[];
  onChange: (g: FilterGroup, value: string, on: boolean) => void;
}) {
  const [open, setOpen] = useState(g.startOpen || chosen.length > 0);
  const [prevHas, setPrevHas] = useState(chosen.length > 0);
  if (chosen.length > 0 && !prevHas) {
    setPrevHas(true);
    if (!open) setOpen(true);
  } else if (chosen.length === 0 && prevHas) {
    setPrevHas(false);
  }

  return (
    <details className="fgroup" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span>{g.name}</span>
        <Icon name="chevron-down" />
      </summary>
      <fieldset className="fgroup-body">
        <legend className="sr">{g.name}</legend>
        {g.single && (
          <label className="opt">
            <input type="radio" name={g.key} value="" checked={!chosen.length} onChange={() => onChange(g, "", false)} />
            <span>{g.anyLabel ?? "Any"}</span>
          </label>
        )}
        {g.options.map((o) => {
          const on = chosen.includes(o.value);
          return (
            <label key={o.value} className="opt">
              <input
                type={g.single ? "radio" : "checkbox"}
                name={g.key}
                value={o.value}
                checked={on}
                disabled={!o.count && !on}
                onChange={(e) => onChange(g, o.value, e.target.checked)}
              />
              {g.key === "colour" && <i className={`dot dot-${slugify(o.value)}`} />}
              <span>{o.label}</span>
              <small>{o.count}</small>
            </label>
          );
        })}
      </fieldset>
    </details>
  );
}
