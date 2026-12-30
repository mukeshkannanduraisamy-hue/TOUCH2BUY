/* Same shape as the finished product page, so nothing jumps when it arrives. */
export default function ProductSkeleton() {
  return (
    <div role="status">
      <span className="sr">Loading product</span>
      <div aria-hidden="true" className="wrap">
        <div className="crumbs"><ol><li>Home</li></ol></div>
        <div className="pdp">
          <div className="gallery-box"><div className="gallery">{Array.from({ length: 5 }, (_, i) => <div key={i} className="photo bone" />)}</div></div>
          <div className="mt-3 lg:mt-0"><div className="bone h-5" /><div className="bone mt-1 h-3 w-16" /><div className="bone mt-3 h-4 w-20" /><div className="bone mt-4 h-10" /><div className="bone mt-3 h-6" /><div className="bone mt-3 h-6" /></div>
        </div>
      </div>
    </div>
  );
}
