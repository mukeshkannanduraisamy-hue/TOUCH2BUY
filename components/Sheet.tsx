"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";

/** Native <dialog>: traps focus, closes on Esc / backdrop click, and restores focus to the opener. */
export function Sheet({
  title,
  titleId,
  className = "sheet",
  closeLabel = "Close",
  onClose,
  children,
}: {
  title: string;
  titleId: string;
  className?: string;
  closeLabel?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    const opener = document.activeElement;
    d?.showModal();
    return () => {
      d?.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="sheet-head">
        <h2 id={titleId}>{title}</h2>
        <button className="tap" type="button" aria-label={closeLabel} onClick={onClose}>
          <Icon name="x" />
        </button>
      </div>
      <div className="sheet-body">{children}</div>
    </dialog>,
    document.body,
  );
}
