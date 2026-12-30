"use client";

import { useEffect } from "react";

export default function OfficeError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="empty" role="alert"><h1>This page did not load</h1>
      <p>Nothing was changed. Try again. If it keeps happening, check that the database is running.</p>
      <button className="btn" type="button" onClick={() => retry()}>Try again</button></div>
  );
}
