"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isFreeSize, leadColour } from "@/lib/format";
import { pictureOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Photo, Price } from "./bits";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";
import { SizeGuideButton } from "./SizeGuide";
import { LowStock, Sizes } from "./Sizes";
import { useStore } from "./StoreProvider";

/** Opens size selector: popover on desktop card media, native bottom sheet on mobile. */
export function QuickAdd({
  product,
  colour,
  children,
  className,
}: {
  product: Product;
  colour?: string;
  children: React.ReactNode;
  className: string;
}) {
  const shade = colour ?? leadColour(product);
  const title = product.colours.length > 1 ? `Choose a size (${shade})` : "Choose a size";
  const titleId = useId();
  const { addToBag } = useStore();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<"sheet" | HTMLElement | null>(null);

  function toggle() {
    if (open) return setOpen(null);
    const el = button.current!;
    const place = el.closest(".card")?.querySelector<HTMLElement>(".card-media") ?? el.closest<HTMLElement>(".row-item");
    setOpen(place && matchMedia("(min-width: 1024px)").matches ? place : "sheet");
  }

  const pick = (size: string) => {
    addToBag(product, shade, size, 1);
    setOpen(null);
    if (open !== "sheet") button.current?.focus();
  };

  return (
    <>
      <button
        ref={button}
        className={className}
        type="button"
        data-quick={product.id}
        aria-haspopup="dialog"
        aria-expanded={Boolean(open)}
        aria-label={`Add ${product.name}, choose size`}
        onClick={toggle}
      >
        {children}
      </button>
      {open === "sheet" && (
        <Sheet title={title} titleId={titleId} onClose={() => setOpen(null)}>
          <div className="mini" style={{ marginBottom: 14 }}>
            <li style={{ listStyle: "none", display: "grid", gridTemplateColumns: "58px 1fr", gap: 12, alignItems: "center" }}>
              <Photo label="Photo" alt={product.name} photo={pictureOf(product, shade)} sizes="72px" />
              <div>
                <p style={{ fontWeight: 500 }}>{product.name}</p>
                <Price product={product} />
              </div>
            </li>
          </div>
          <Sizes stock={product.stock[shade] ?? {}} onPick={pick} />
          <div className="stock"><LowStock stock={product.stock[shade] ?? {}} /></div>
          {!isFreeSize(product) && <div style={{ marginTop: 12 }}><SizeGuideButton /></div>}
        </Sheet>
      )}
      {open && open !== "sheet" && createPortal(
        <Popover title={title} titleId={titleId} opener={button} onClose={() => setOpen(null)}>
          <Sizes stock={product.stock[shade] ?? {}} onPick={pick} />
          <div className="stock"><LowStock stock={product.stock[shade] ?? {}} /></div>
          {!isFreeSize(product) && <div style={{ marginTop: 8 }}><SizeGuideButton /></div>}
        </Popover>,
        open,
      )}
    </>
  );
}

function Popover({
  title,
  titleId,
  opener,
  onClose,
  children,
}: {
  title: string;
  titleId: string;
  opener: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    box.current?.querySelector<HTMLElement>(".size:not(:disabled)")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      close.current();
      opener.current?.focus();
    };
    const outside = (e: Event) => {
      const t = e.target as Node;
      if (!box.current?.contains(t) && !opener.current?.contains(t) && !document.querySelector("dialog[open]")) close.current();
    };
    const desktop = matchMedia("(min-width: 1024px)");
    const resize = () => close.current();
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    desktop.addEventListener("change", resize);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      desktop.removeEventListener("change", resize);
    };
  }, [opener]);

  return (
    <div ref={box} className="popover" role="dialog" aria-labelledby={titleId}>
      <div className="popover-head">
        <span id={titleId}>{title}</span>
        <button className="tap" style={{ minWidth: 32, minHeight: 32 }} type="button" aria-label="Close" onClick={() => { onClose(); opener.current?.focus(); }}>
          <Icon name="x" />
        </button>
      </div>
      {children}
    </div>
  );
}

export function AddButton({ product, colour }: { product: Product; colour?: string }) {
  return (
    <QuickAdd product={product} colour={colour} className="card-quick">
      <Icon name="plus" />
      <span>Add</span>
    </QuickAdd>
  );
}
