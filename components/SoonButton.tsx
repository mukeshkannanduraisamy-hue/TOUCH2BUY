"use client";

import { useStore } from "./StoreProvider";

/* Stands in for pages that arrive in later steps, and says so. Remove each use as its page is built. */
export function SoonButton({ page, className, children }: { page: string; className?: string; children: React.ReactNode }) {
  const { say } = useStore();
  return <button type="button" className={className} data-soon={page} onClick={() => say(`The ${page} page is coming in a later step.`)}>{children}</button>;
}
