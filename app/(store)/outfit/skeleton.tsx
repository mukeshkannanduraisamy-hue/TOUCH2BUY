/* Same shape as the finished builder, so nothing jumps when it is ready. */
export default function OutfitSkeleton() {
  return (
    <div role="status">
      <span className="sr">Loading the outfit builder</span>
      <div aria-hidden="true" className="outfit">
        <div className="outfit-head"><div className="bone h-5 w-32" /></div>
        <div className="board">{["top", "bottom", "dupatta"].map((k) => <div key={k} className={`reel reel-${k} photo bone`} />)}</div>
        <div className="outfit-side">{[0, 1, 2].map((i) => <div key={i} className="bone mt-2 h-10" />)}</div>
      </div>
    </div>
  );
}
