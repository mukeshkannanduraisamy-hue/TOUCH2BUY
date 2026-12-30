import { ICONS, type IconName } from "./icons";

/* The markup is our own constant from icons.ts, never user input. */
export function Icon({ name, full }: { name: IconName; full?: boolean }) {
  return <svg className={full ? "icon is-full" : "icon"} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name] }} />;
}
