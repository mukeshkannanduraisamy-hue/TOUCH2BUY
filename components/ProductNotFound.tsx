import Link from "next/link";
import { Ideas } from "./Ideas";

export default function ProductNotFound() {
  return (
    <div className="wrap page">
      <div className="empty">
        <h1>We can’t find that product</h1>
        <p>The link may be old, or the product may have been removed.</p>
        <Link className="btn" href="/shop">See all products</Link>
      </div>
      <Ideas />
    </div>
  );
}
