import Link from "next/link";
import { Icon } from "./Icon";
import type { IconName } from "./icons";

/** One line of a list of places to go: what it is, and a few words about it. Inside <ul className="rows">. */
export const Row = ({ icon, href, title, note }: { icon: IconName; href: string; title: string; note: string }) => <li><Link href={href}><Icon name={icon} /><span><b>{title}</b><span className="note">{note}</span></span><Icon name="chevron-right" /></Link></li>;
