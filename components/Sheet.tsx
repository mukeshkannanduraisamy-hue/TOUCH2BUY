"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";

/** Native <dialog>: the browser keeps focus inside, closes on Esc and returns focus afterwards. */
export function Sheet({ title, titleId, className = "sheet", closeLabel = "Close", onClose, children }: { title: string; titleId: string; className?: string; closeLabel?: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    const opener = document.activeElement;
    d?.showModal();
    return () => { d?.close(); if (opener instanceof HTMLElement && opener.isConnected) opener.focus(); };
  }, []);
  return createPortal(
    <dialog ref={ref} className={className} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pick-head">
        <h2 id={titleId}>{title}</h2>
        <button className="tap" type="button" aria-label={closeLabel} onClick={onClose}><Icon name="x" /></button>
      </div>
      {children}
    </dialog>,
    document.body,
  );
}
