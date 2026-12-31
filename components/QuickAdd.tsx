"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { departmentOf } from "@/lib/departments";
import { useMySize } from "@/lib/device-store";
import { inStockIn, isFreeSize, leadColour } from "@/lib/format";
import { pictureOf } from "@/lib/pictures";
import type { Product } from "@/lib/types";
import { Photo, Price } from "./bits";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";
import { SizeGuideButton } from "./SizeGuide";
import { LowStock, Sizes } from "./Sizes";
import { useStore } from "./StoreProvider";
import { Swatches } from "./Swatches";

/** Opens the size choice: a popover over the photo on desktop, a bottom sheet on mobile. */
export function QuickAdd({ product, colour, children, className, onChoose, does = "Add" }: { product: Product; colour?: string; children: React.ReactNode; className: string; /** What to do with the chosen size. It goes in the bag when this is left out. */ onChoose?: (colour: string, size: string) => void; does?: string }) {
  /* In the sheet the colour can still be changed. Everywhere else it follows the card. */
  const [other, setOther] = useState<string | null>(null);
  const shade = other ?? colour ?? leadColour(product);
  /* Say which colour is being added when there is a choice. */
  const title = product.colours.length > 1 ? `Choose a size in ${shade.toLowerCase()}` : "Choose a size";
  const { addToBag } = useStore();
  const button = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const mine = useMySize(product.category);
  const [open, setOpen] = useState<"sheet" | HTMLElement | null>(null);

  function toggle() {
    setOther(null);
    if (open) return setOpen(null);
    const el = button.current!;
    const place = el.closest(".card")?.querySelector<HTMLElement>(".card-media") ?? el.closest<HTMLElement>(".row-item");
    setOpen(place && matchMedia("(min-width: 1024px)").matches ? place : "sheet");
  }
  const pick = (size: string) => { setOpen(null); if (onChoose) return onChoose(shade, size); addToBag(product, shade, size, 1, button.current?.closest(".card")?.querySelector(".card-pics") ?? button.current?.closest(".row-item")); if (open !== "sheet") button.current?.focus(); };

  return (
    <>
      <button ref={button} className={className} type="button" data-quick={product.id} aria-haspopup="dialog" aria-expanded={Boolean(open)} aria-label={`${does} ${product.name}, choose size`} onClick={toggle}>{children}</button>
      {open === "sheet" && (
        <Sheet title={title} titleId={titleId} onClose={() => setOpen(null)}>
          <div className="pick-item"><Photo label="Photo" alt="" photo={pictureOf(product, shade)} sizes="72px" /><div><p>{product.name}</p><Price product={product} /></div></div>
          {product.colours.length > 1 && <Swatches product={product} colour={shade} onPick={setOther} />}
          {!inStockIn(product, shade) && <p className="note">Sold out in {shade.toLowerCase()}. Choose another colour.</p>}
          <Sizes stock={product.stock[shade]} mine={mine} onPick={pick} />
          <LowStock stock={product.stock[shade]} />
          {!isFreeSize(product) && <SizeGuideButton departments={[departmentOf(product.category)?.name ?? ""]} />}
        </Sheet>
      )}
      {open && open !== "sheet" && createPortal(
        <Popover title={title} titleId={titleId} opener={button} onClose={() => setOpen(null)}>
          <Sizes stock={product.stock[shade]} mine={mine} onPick={pick} />
          <LowStock stock={product.stock[shade]} />
          {!isFreeSize(product) && <SizeGuideButton departments={[departmentOf(product.category)?.name ?? ""]} />}
        </Popover>, open)}
    </>
  );
}

function Popover({ title, titleId, opener, onClose, children }: { title: string; titleId: string; opener: React.RefObject<HTMLButtonElement | null>; onClose: () => void; children: React.ReactNode }) {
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
    /* Closes on a press outside, and when the Tab key moves on to something else. */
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
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); document.removeEventListener("focusin", outside); desktop.removeEventListener("change", resize); };
  }, [opener]);
  return (
    <div ref={box} className="popover" role="dialog" aria-labelledby={titleId}>
      <div className="pick-head"><h2 id={titleId}>{title}</h2><button className="tap" type="button" aria-label="Close" onClick={() => { onClose(); opener.current?.focus(); }}><Icon name="x" /></button></div>
      {children}
    </div>
  );
}

export function AddButton({ product, colour }: { product: Product; colour?: string }) {
  return <QuickAdd product={product} colour={colour} className="tap quick"><b><Icon name="plus" />Add</b></QuickAdd>;
}
