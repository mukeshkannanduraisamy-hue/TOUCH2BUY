"use client";

import Link from "next/link";
import { useEffect } from "react";

export function ErrorMessage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="wrap empty" role="alert">
      <h1>This page did not load</h1>
      <p>Your bag and wishlist are safe. Try again, or go back to the shop.</p>
      <div className="flex gap-2"><button className="btn" type="button" onClick={() => retry()}>Try again</button><Link className="btn btn-line" href="/shop">See all clothing</Link></div>
    </div>
  );
}
