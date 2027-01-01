/* Same shape as the finished list, so nothing jumps when products arrive. */
export default function ShopSkeleton() {
  return (
    <div role="status">
      <span className="sr">Loading products</span>
      <div aria-hidden="true">
        <div className="band band-plain"><div className="wrap band-in"><div className="crumbs"><ol><li>Home</li></ol></div><div className="bone h-8 w-40" /><div className="bone mt-2 h-3 w-24" /></div></div>
        <div className="list-sheet"><div className="wrap list-body">
          <div className="only-desktop grid content-start gap-2">{Array.from({ length: 8 }, (_, i) => <div key={i} className="bone h-3" />)}</div>
          <div className="product-grid">{Array.from({ length: 8 }, (_, i) => <div key={i} className="mb-4"><div className="bone aspect-3/4" /><div className="bone mt-1 h-3" /><div className="bone mt-1 h-3 w-10" /></div>)}</div>
        </div></div>
      </div>
    </div>
  );
}
