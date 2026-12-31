"use client";

import { letGo, pull } from "@/lib/motion";

/** Holds one important button, which leans towards the mouse. Everywhere else it is only a button. */
export const Magnet = ({ children }: { children: React.ReactNode }) => <span className="magnet" onPointerMove={pull} onPointerLeave={letGo}>{children}</span>;
