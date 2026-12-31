export default function ShopSkeleton() {
  return (
    <div role="status">
      <span className="sr">Loading products</span>
      <div aria-hidden="true">
        <div className="crumbs"><ol><li>Home</li></ol></div>
        <div className="list-head"><div className="bone h-8 w-48" /><div className="bone mt-2 h-4 w-72" /></div>
        <div className="list-layout">
          <div className="filters grid gap-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="bone h-8" />)}</div>
          <div className="product-grid">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i}>
                <div className="bone aspect-3/4" />
                <div className="bone mt-2 h-4" />
                <div className="bone mt-1 h-3 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
