import Link from "next/link";
import { Icon } from "./Icon";

/** Previous and next, with the page numbers around the one shown. Nothing when there is only one page. */
export function Pages({ page, pages, href }: { page: number; pages: number; href: (n: number) => string }) {
  if (pages < 2) return null;
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages);
  return (
    <nav className="pages" aria-label="Pages"><ul>
      {page > 1 && <li><Link className="tap" href={href(page - 1)} aria-label="Previous page"><Icon name="chevron-left" /></Link></li>}
      {near.map((n, i) => <li key={n}>{i > 0 && n - near[i - 1] > 1 && <span aria-hidden="true">…</span>}<Link className="tap" href={href(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined}>{n}</Link></li>)}
      {page < pages && <li><Link className="tap" href={href(page + 1)} aria-label="Next page"><Icon name="chevron-right" /></Link></li>}
    </ul></nav>
  );
}
