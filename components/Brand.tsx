import { store } from "@/lib/config";

/** The shop's name as it is written in the header and footer: a figure in it takes the button colour. */
export const Brand = () => <>{store.name.split(/(\d+)/).map((part, i) => (i % 2 ? <span key={i} className="logo-figure">{part}</span> : part))}</>;
