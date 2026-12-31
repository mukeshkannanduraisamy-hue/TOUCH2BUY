import "server-only";
import { after } from "next/server";
import { revalidateTag, updateTag } from "next/cache";

const clear = () => revalidateTag("products", { expire: 0 });
/** When to clear again, in milliseconds after the change. The last is longer than it takes to build any page. */
const AGAIN = [400, 3000];

/** Call after products or stock changed, so the shop shows it. "route" is for route handlers, which may not use updateTag.
    It clears the shop's pages again a little later. Next.js stamps a page with the time it was finished, so a page that was being built while
    the change was saved counts as newer than the change, and its old price or stock would stay for up to an hour. */
export function shopChanged(from: "action" | "route" = "action") {
  if (from === "action") updateTag("products"); else clear();
  after(() => Promise.all(AGAIN.map(async (ms) => { await new Promise((r) => setTimeout(r, ms)); clear(); })));
}

let lastBuilt = -Infinity;
/** Called whenever a page of the shop is being built. */
export const pageBuilt = () => { lastBuilt = performance.now(); };

/** For the office: waits until pages that were already being built are done, then clears. So once the office says "Saved", the shop shows it.
    A busy server needs longer for a page, and pages are only built when something changed, so the wait is longer right after one was started. */
export async function shopEdited() {
  await new Promise((r) => setTimeout(r, performance.now() - lastBuilt < 1500 ? 1200 : 300));
  shopChanged();
}
