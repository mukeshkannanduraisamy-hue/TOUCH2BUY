"use client";

import { useEffect } from "react";
import "./globals.css";

/** For when even the header cannot be shown. It takes the place of the whole page, so it brings its own <html>. */
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <html lang="en-IN">
      <body>
        <title>The store did not load</title>
        <main><div className="wrap page"><div className="empty" role="alert">
          <h1>The store did not load</h1>
          <p>Your bag and wishlist are safe. Try again in a moment.</p>
          <button className="btn" type="button" onClick={() => reset()}>Try again</button>
        </div></div></main>
      </body>
    </html>
  );
}
