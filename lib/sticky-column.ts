/** Keeps a side column in view. If it is taller than the screen, it is held by its bottom edge instead.
    Give it to the column as its ref. That way it also starts when the column appears later, such as after the bag has loaded. */
export function stickyColumn(el: HTMLElement | null) {
  if (!el) return;
  const header = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header")) || 88;
  const set = () => el.style.setProperty("--stick", `${Math.min(header + 16, innerHeight - el.offsetHeight - 24)}px`);
  const size = new ResizeObserver(set);
  size.observe(el);
  addEventListener("resize", set);
  return () => { size.disconnect(); removeEventListener("resize", set); };
}
